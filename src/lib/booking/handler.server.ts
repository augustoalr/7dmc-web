import { randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';
import {
  getActiveOffers,
  getBranches,
  getDoctors,
  getServices,
  isOfferActiveAt,
  type Branch,
  type Doctor,
  type Offer,
  type Service,
} from '@/lib/cms';
import {
  createInMemoryRateLimiter,
  extractClientIpKey,
  type RateLimiter,
} from './rate-limit';
import { createResendBookingProvider } from './resend.provider';
import { getDubaiTodayIsoDate, parseAppointmentRequest } from './schema';
import type {
  AppointmentApiResponse,
  BookingProvider,
  BookingSubmissionResult,
  ResolvedAppointmentContext,
} from './types';

export const MAX_APPOINTMENT_BODY_BYTES = 16_384;

const NO_STORE_HEADERS: Readonly<Record<string, string>> = {
  'Cache-Control': 'no-store, max-age=0',
};

export interface BookingCatalogSnapshot {
  readonly branches: readonly Branch[];
  readonly services: readonly Service[];
  readonly doctors: readonly Doctor[];
  readonly offers: readonly Offer[];
}

export interface AppointmentPostDependencies {
  readonly rateLimiter?: RateLimiter;
  readonly provider?: BookingProvider;
  readonly loadCatalog?: (now: Date) => Promise<BookingCatalogSnapshot>;
  readonly now?: () => Date;
  readonly generateReferenceId?: (todayDubaiIso: string) => string;
}

const defaultRateLimiter = createInMemoryRateLimiter();
const defaultBookingProvider = createResendBookingProvider();

async function loadDefaultCatalog(now: Date): Promise<BookingCatalogSnapshot> {
  const [branchesResult, servicesResult, doctorsResult, offersResult] =
    await Promise.all([
      getBranches(),
      getServices(),
      getDoctors(),
      getActiveOffers(now),
    ]);

  return {
    branches: branchesResult.data,
    services: servicesResult.data,
    doctors: doctorsResult.data,
    offers: offersResult.data,
  };
}

export function generateAppointmentReferenceId(todayDubaiIso: string): string {
  const compactDate = todayDubaiIso.replaceAll('-', '');
  const randomToken = randomBytes(4).toString('hex').toUpperCase();
  return `7DMC-${compactDate}-${randomToken}`;
}

type BoundedBodyReadResult =
  | { readonly ok: true; readonly body: Record<string, unknown> }
  | { readonly ok: false; readonly reason: 'too_large' | 'invalid_json' };

async function readBoundedJsonObject(
  req: Request,
  maxBytes: number,
): Promise<BoundedBodyReadResult> {
  const contentLengthHeader = req.headers.get('content-length');
  if (contentLengthHeader !== null) {
    const declaredLength = Number(contentLengthHeader.trim());
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      return { ok: false, reason: 'too_large' };
    }
  }

  if (!req.body) {
    return { ok: false, reason: 'invalid_json' };
  }

  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }

      if (value && value.byteLength > 0) {
        totalBytes += value.byteLength;
        if (totalBytes > maxBytes) {
          await reader.cancel().catch(() => undefined);
          return { ok: false, reason: 'too_large' };
        }
        chunks.push(value);
      }
    }
  } catch {
    return { ok: false, reason: 'invalid_json' };
  }

  if (totalBytes === 0) {
    return { ok: false, reason: 'invalid_json' };
  }

  const merged = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  const rawText = new TextDecoder('utf-8', { fatal: false }).decode(merged);
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, reason: 'invalid_json' };
  }

  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, reason: 'invalid_json' };
  }

  return {
    ok: true,
    body: parsed as Record<string, unknown>,
  };
}

function jsonNoStore(
  payload: AppointmentApiResponse,
  status: number,
  extraHeaders?: Readonly<Record<string, string>>,
): NextResponse<AppointmentApiResponse> {
  return NextResponse.json(payload, {
    status,
    headers: {
      ...NO_STORE_HEADERS,
      ...(extraHeaders ?? {}),
    },
  });
}

function isAvailableAtBranch(
  restrictedBranches: readonly { readonly slug: string }[],
  branchSlug: string,
): boolean {
  if (restrictedBranches.length === 0) {
    return true;
  }

  const normalized = branchSlug.toLowerCase();
  return restrictedBranches.some(
    (entry) => entry.slug.trim().toLowerCase() === normalized,
  );
}

/**
 * Handles POST /api/appointments following strict Early Return security checks:
 * 1. Rate limit by IP before reading body (429 + Retry-After)
 * 2. Content-Type media-type check (415)
 * 3. Bounded 16 KB streaming body read + JSON object parse (413 / 400)
 * 4. Silent honeypot before Zod & CMS (200 with indistinguishable contract)
 * 5. Zod v4 strict validation (400)
 * 6. CMS catalog verification of branch, specialty, doctor, and offer (503 / 400)
 * 7. Decoupled BookingProvider submission (200 / 503 unconfigured / 502 error)
 *
 * Security invariant (R-11): zero PII and zero secrets in logs or error payloads.
 */
export async function handleAppointmentPost(
  req: Request,
  deps: AppointmentPostDependencies = {},
): Promise<NextResponse<AppointmentApiResponse>> {
  const rateLimiter = deps.rateLimiter ?? defaultRateLimiter;
  const provider = deps.provider ?? defaultBookingProvider;
  const loadCatalog = deps.loadCatalog ?? loadDefaultCatalog;
  const currentDate = (deps.now ?? (() => new Date()))();
  const todayDubaiIso = getDubaiTodayIsoDate(currentDate);
  const makeReferenceId =
    deps.generateReferenceId ?? generateAppointmentReferenceId;

  // 1. Rate limit by client IP BEFORE reading body
  const clientIpKey = extractClientIpKey(req.headers);
  const rateLimitResult = rateLimiter.check(clientIpKey);
  if (!rateLimitResult.allowed) {
    return jsonNoStore(
      {
        ok: false,
        code: 'rate_limited',
        error:
          'Too many appointment requests right now. Please wait a few minutes or continue on WhatsApp.',
      },
      429,
      {
        'Retry-After': String(rateLimitResult.retryAfterSeconds),
      },
    );
  }

  // 2. Enforce application/json Content-Type (allowing parameters like charset=utf-8)
  const rawContentType = req.headers.get('content-type') ?? '';
  const mediaType = rawContentType.split(';', 1)[0]?.trim().toLowerCase() ?? '';
  if (mediaType !== 'application/json') {
    return jsonNoStore(
      {
        ok: false,
        code: 'unsupported_media_type',
        error: 'Content-Type must be application/json.',
      },
      415,
    );
  }

  // 3. Bounded 16 KB streaming read and JSON parsing
  const bodyResult = await readBoundedJsonObject(
    req,
    MAX_APPOINTMENT_BODY_BYTES,
  );
  if (!bodyResult.ok) {
    if (bodyResult.reason === 'too_large') {
      return jsonNoStore(
        {
          ok: false,
          code: 'payload_too_large',
          error: 'Appointment request payload exceeds the maximum allowed size.',
        },
        413,
      );
    }

    return jsonNoStore(
      {
        ok: false,
        code: 'invalid_json',
        error: 'Request body must be a valid JSON object.',
      },
      400,
    );
  }

  // 4. Silent honeypot BEFORE Zod & CMS
  const rawWebsite = bodyResult.body.website;
  if (typeof rawWebsite === 'string' && rawWebsite.trim().length > 0) {
    return jsonNoStore(
      {
        ok: true,
        referenceId: makeReferenceId(todayDubaiIso),
      },
      200,
    );
  }

  // 5. Strict Zod v4 validation
  const validation = parseAppointmentRequest(bodyResult.body, todayDubaiIso);
  if (!validation.ok) {
    return jsonNoStore(
      {
        ok: false,
        code: 'validation_error',
        error: 'Please review the highlighted appointment details and try again.',
        fieldErrors: validation.fieldErrors,
      },
      400,
    );
  }

  const validData = validation.data;

  // 6. Verify all slugs against live/sample CMS catalog
  let catalog: BookingCatalogSnapshot;
  try {
    catalog = await loadCatalog(currentDate);
  } catch {
    return jsonNoStore(
      {
        ok: false,
        code: 'catalog_unavailable',
        error:
          'Clinic scheduling information is temporarily unavailable. Please try again or continue on WhatsApp.',
      },
      503,
    );
  }

  const matchedBranch = catalog.branches.find(
    (branch) =>
      branch.active &&
      branch.slug.trim().toLowerCase() === validData.branchSlug,
  );
  if (!matchedBranch) {
    return jsonNoStore(
      {
        ok: false,
        code: 'validation_error',
        error: 'Please select an active clinic branch.',
        fieldErrors: {
          branchSlug: ['Selected clinic branch is not available.'],
        },
      },
      400,
    );
  }

  let matchedService: Service | undefined;
  if (validData.serviceSlug) {
    matchedService = catalog.services.find(
      (service) => service.slug.trim().toLowerCase() === validData.serviceSlug,
    );
    if (
      !matchedService ||
      !isAvailableAtBranch(matchedService.branches, matchedBranch.slug)
    ) {
      return jsonNoStore(
        {
          ok: false,
          code: 'validation_error',
          error: 'Selected specialty is not available at this clinic branch.',
          fieldErrors: {
            serviceSlug: [
              'Selected specialty is not available at this clinic branch.',
            ],
          },
        },
        400,
      );
    }
  }

  let matchedDoctor: Doctor | undefined;
  if (validData.doctorSlug) {
    matchedDoctor = catalog.doctors.find(
      (doctor) =>
        doctor.active &&
        doctor.slug.trim().toLowerCase() === validData.doctorSlug,
    );
    if (
      !matchedDoctor ||
      !isAvailableAtBranch(matchedDoctor.branches, matchedBranch.slug)
    ) {
      return jsonNoStore(
        {
          ok: false,
          code: 'validation_error',
          error: 'Selected doctor is not available at this clinic branch.',
          fieldErrors: {
            doctorSlug: [
              'Selected doctor is not available at this clinic branch.',
            ],
          },
        },
        400,
      );
    }
  }

  let matchedOffer: Offer | undefined;
  if (validData.offerSlug) {
    matchedOffer = catalog.offers.find(
      (offer) =>
        offer.slug.trim().toLowerCase() === validData.offerSlug &&
        isOfferActiveAt(offer, currentDate),
    );
    if (
      !matchedOffer ||
      !isAvailableAtBranch(matchedOffer.branches, matchedBranch.slug)
    ) {
      return jsonNoStore(
        {
          ok: false,
          code: 'validation_error',
          error: 'Selected offer is no longer active at this clinic branch.',
          fieldErrors: {
            offerSlug: [
              'Selected offer is no longer active at this clinic branch.',
            ],
          },
        },
        400,
      );
    }
  }

  const referenceId = makeReferenceId(todayDubaiIso);
  const resolvedContext: ResolvedAppointmentContext = {
    referenceId,
    branchSlug: matchedBranch.slug,
    branchName: matchedBranch.name,
    ...(matchedService
      ? { serviceSlug: matchedService.slug, serviceTitle: matchedService.title }
      : {}),
    ...(matchedDoctor
      ? { doctorSlug: matchedDoctor.slug, doctorName: matchedDoctor.name }
      : {}),
    ...(matchedOffer
      ? { offerSlug: matchedOffer.slug, offerTitle: matchedOffer.title }
      : {}),
    preferredDate: validData.preferredDate,
    timeSlot: validData.timeSlot,
    fullName: validData.fullName,
    phone: validData.phone,
    ...(validData.email ? { email: validData.email } : {}),
    ...(validData.notes ? { notes: validData.notes } : {}),
  };

  // 7. Submit through decoupled BookingProvider
  let submission: BookingSubmissionResult;
  try {
    submission = await provider.submitAppointment(resolvedContext);
  } catch {
    submission = {
      ok: false,
      code: 'provider_error',
      retryable: true,
    };
  }

  if (submission.ok) {
    return jsonNoStore(
      {
        ok: true,
        referenceId: submission.referenceId,
      },
      200,
    );
  }

  if (submission.code === 'unconfigured') {
    return jsonNoStore(
      {
        ok: false,
        code: 'email_provider_unconfigured',
        error:
          'Online email booking is not configured in this environment yet. Please continue on WhatsApp with your selected details.',
      },
      503,
    );
  }

  return jsonNoStore(
    {
      ok: false,
      code: 'provider_error',
      error:
        'We could not deliver your appointment request right now. Please try again or continue directly on WhatsApp.',
    },
    502,
  );
}
