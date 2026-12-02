import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Branch, Doctor, Offer, Service } from '@/lib/cms';
import {
  BOOKING_MAX_PHONE_LENGTH,
  addDaysToIsoDate,
  buildBookingWhatsAppUrl,
  getDubaiTodayIsoDate,
  parseAppointmentRequest,
  type BookingProvider,
  type ResolvedAppointmentContext,
} from './index';
import {
  MAX_APPOINTMENT_BODY_BYTES,
  buildAppointmentEmail,
  createInMemoryRateLimiter,
  createResendBookingProvider,
  extractClientIpKey,
  getBookingEmailConfig,
  handleAppointmentPost,
  type BookingCatalogSnapshot,
} from './server';

const REPO_ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const FIXED_NOW = new Date('2026-06-15T10:00:00.000Z'); // 2026-06-15 14:00 Dubai (UTC+4)
const FIXED_TODAY_DUBAI = getDubaiTodayIsoDate(FIXED_NOW);

const MOCK_BRANCHES: readonly Branch[] = [
  {
    id: 'branch-arjan',
    name: 'Arjan',
    slug: 'arjan',
    address: 'Al Sayyah Residence, Arjan, Dubai',
    map: { latitude: 25.0604, longitude: 55.2425, embedUrl: null },
    phones: ['+971 4 000 0001'],
    whatsappNumber: '+971500000001',
    hours: [{ days: 'Daily', hours: '09:00 AM – 09:00 PM' }],
    active: true,
  },
  {
    id: 'branch-jumeirah',
    name: 'Jumeirah',
    slug: 'jumeirah',
    address: 'Jumeirah Road, Jumeirah 1, Dubai',
    map: { latitude: 25.2285, longitude: 55.2636, embedUrl: null },
    phones: ['+971 4 000 0002'],
    whatsappNumber: '+971500000002',
    hours: [{ days: 'Daily', hours: '09:00 AM – 09:00 PM' }],
    active: true,
  },
  {
    id: 'branch-inactive',
    name: 'Inactive Clinic',
    slug: 'inactive-clinic',
    address: 'Closed',
    map: { latitude: null, longitude: null, embedUrl: null },
    phones: [],
    whatsappNumber: '',
    hours: [],
    active: false,
  },
];

const MOCK_SERVICES: readonly Service[] = [
  {
    id: 'srv-dental',
    title: 'Dental Care',
    slug: 'dental-care',
    category: 'dental',
    summary: 'Dental care',
    description: [],
    treatments: [],
    faqs: [],
    mainImage: null,
    branches: [
      { id: 'branch-arjan', name: 'Arjan', slug: 'arjan' },
      { id: 'branch-jumeirah', name: 'Jumeirah', slug: 'jumeirah' },
    ],
    featured: true,
    order: 1,
  },
  {
    id: 'srv-radiology',
    title: 'Radiology Department',
    slug: 'radiology-department',
    category: 'medical',
    summary: 'Diagnostic imaging',
    description: [],
    treatments: [],
    faqs: [],
    mainImage: null,
    branches: [{ id: 'branch-arjan', name: 'Arjan', slug: 'arjan' }],
    featured: false,
    order: 2,
  },
];

const MOCK_DOCTORS: readonly Doctor[] = [
  {
    id: 'doc-roaa',
    name: 'Dr. Roaa Talal',
    slug: 'dr-roaa-talal',
    photo: null,
    role: 'Dentist',
    specialties: [
      {
        id: 'srv-dental',
        title: 'Dental Care',
        slug: 'dental-care',
        category: 'dental',
      },
    ],
    branches: [{ id: 'branch-arjan', name: 'Arjan', slug: 'arjan' }],
    languages: ['English', 'Arabic'],
    bio: 'Dentist',
    order: 1,
    active: true,
  },
  {
    id: 'doc-inactive',
    name: 'Dr. Former',
    slug: 'dr-former',
    photo: null,
    role: 'Dentist',
    specialties: [
      {
        id: 'srv-dental',
        title: 'Dental Care',
        slug: 'dental-care',
        category: 'dental',
      },
    ],
    branches: [{ id: 'branch-arjan', name: 'Arjan', slug: 'arjan' }],
    languages: ['English'],
    bio: 'Former',
    order: 2,
    active: false,
  },
];

const MOCK_OFFERS: readonly Offer[] = [
  {
    id: 'offer-smile',
    title: 'Dental Checkup & Polish Package',
    slug: 'dental-checkup-package',
    description: 'Comprehensive dental cleaning',
    priceBadge: 'AED 299',
    service: {
      id: 'srv-dental',
      title: 'Dental Care',
      slug: 'dental-care',
      category: 'dental',
    },
    branches: [{ id: 'branch-jumeirah', name: 'Jumeirah', slug: 'jumeirah' }],
    startsAt: '2026-06-01T00:00:00.000Z',
    endsAt: '2026-07-01T00:00:00.000Z',
    active: true,
  },
  {
    id: 'offer-expired',
    title: 'Expired Package',
    slug: 'expired-package',
    description: 'Expired',
    priceBadge: 'AED 199',
    service: null,
    branches: [],
    startsAt: '2026-01-01T00:00:00.000Z',
    endsAt: '2026-05-01T00:00:00.000Z',
    active: true,
  },
];

const MOCK_CATALOG: BookingCatalogSnapshot = {
  branches: MOCK_BRANCHES,
  services: MOCK_SERVICES,
  doctors: MOCK_DOCTORS,
  offers: MOCK_OFFERS,
};

function createValidPayload(overrides: Record<string, unknown> = {}) {
  return {
    branchSlug: 'arjan',
    serviceSlug: 'dental-care',
    doctorSlug: 'dr-roaa-talal',
    preferredDate: addDaysToIsoDate(FIXED_TODAY_DUBAI, 3),
    timeSlot: 'morning',
    fullName: 'Nadia Al Mansoori',
    phone: '+971 50 123 4567',
    email: 'nadia@example.com',
    notes: 'First visit.\nPrefer English-speaking reception.',
    ...overrides,
  };
}

function createJsonRequest(
  body: unknown,
  headers: Record<string, string> = {},
): Request {
  return new Request('https://7dmc.ae/api/appointments', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-real-ip': '203.0.113.10',
      ...headers,
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

function collectSourceFiles(directory: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(directory)) {
    const fullPath = path.join(directory, entry);
    const stats = statSync(fullPath);
    if (stats.isDirectory()) {
      results.push(...collectSourceFiles(fullPath));
    } else if (
      (fullPath.endsWith('.ts') || fullPath.endsWith('.tsx')) &&
      !fullPath.endsWith('.test.ts') &&
      !fullPath.endsWith('.test.tsx')
    ) {
      results.push(fullPath);
    }
  }
  return results;
}

function hasUseClientDirective(source: string): boolean {
  let cursor = 0;
  while (cursor < source.length) {
    const rest = source.slice(cursor);
    const ws = /^\s+/.exec(rest);
    if (ws) {
      cursor += ws[0].length;
      continue;
    }
    if (rest.startsWith('//')) {
      const nl = rest.indexOf('\n');
      cursor = nl === -1 ? source.length : cursor + nl + 1;
      continue;
    }
    if (rest.startsWith('/*')) {
      const end = rest.indexOf('*/');
      cursor = end === -1 ? source.length : cursor + end + 2;
      continue;
    }
    break;
  }
  return /^(['"])use client\1\s*(?:;|$|\r?\n)/.test(source.slice(cursor));
}

const ORIGINAL_ENV = {
  RESEND_API_KEY: process.env.RESEND_API_KEY,
  APPOINTMENTS_TO_EMAIL: process.env.APPOINTMENTS_TO_EMAIL,
  APPOINTMENTS_FROM_EMAIL: process.env.APPOINTMENTS_FROM_EMAIL,
};

afterEach(() => {
  vi.restoreAllMocks();
  for (const [key, value] of Object.entries(ORIGINAL_ENV)) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
});

describe('Zod v4 appointment validation schema', () => {
  it('accepts valid payloads with and without optional email/notes and normalizes CRLF in notes', () => {
    const full = parseAppointmentRequest(
      createValidPayload({ notes: 'Line 1\r\nLine 2\nLine 3' }),
      FIXED_TODAY_DUBAI,
    );
    expect(full.ok).toBe(true);
    if (full.ok) {
      expect(full.data.notes).toBe('Line 1\nLine 2\nLine 3');
      expect(full.data.email).toBe('nadia@example.com');
    }

    const minimal = parseAppointmentRequest(
      {
        branchSlug: 'jumeirah',
        offerSlug: 'dental-checkup-package',
        preferredDate: FIXED_TODAY_DUBAI,
        timeSlot: 'evening',
        fullName: 'Omar Hassan',
        phone: '050 987 6543',
        email: '',
        notes: '   ',
      },
      FIXED_TODAY_DUBAI,
    );
    expect(minimal.ok).toBe(true);
    if (minimal.ok) {
      expect(minimal.data.email).toBeUndefined();
      expect(minimal.data.notes).toBeUndefined();
      expect(minimal.data.offerSlug).toBe('dental-checkup-package');
    }
  });

  it('rejects past Dubai dates, impossible calendar dates (2026-02-31), and dates > 180 days ahead', () => {
    expect(
      parseAppointmentRequest(
        createValidPayload({
          preferredDate: addDaysToIsoDate(FIXED_TODAY_DUBAI, -1),
        }),
        FIXED_TODAY_DUBAI,
      ).ok,
    ).toBe(false);

    expect(
      parseAppointmentRequest(
        createValidPayload({ preferredDate: '2026-02-31' }),
        '2026-02-01',
      ).ok,
    ).toBe(false);

    expect(
      parseAppointmentRequest(
        createValidPayload({
          preferredDate: addDaysToIsoDate(FIXED_TODAY_DUBAI, 181),
        }),
        FIXED_TODAY_DUBAI,
      ).ok,
    ).toBe(false);

    expect(
      parseAppointmentRequest(
        createValidPayload({
          preferredDate: addDaysToIsoDate(FIXED_TODAY_DUBAI, 180),
        }),
        FIXED_TODAY_DUBAI,
      ).ok,
    ).toBe(true);
  });

  it('rejects invalid phone numbers, CRLF injection in fullName/email, unknown fields, and missing care selection', () => {
    expect(
      parseAppointmentRequest(
        createValidPayload({ phone: '12345' }),
        FIXED_TODAY_DUBAI,
      ).ok,
    ).toBe(false);

    // Raw phone string exceeding BOOKING_MAX_PHONE_LENGTH (32 chars) even with valid digit count
    const oversizedRawPhone = `${' '.repeat(BOOKING_MAX_PHONE_LENGTH - 10)}+971501234567`;
    expect(oversizedRawPhone.length).toBeGreaterThan(BOOKING_MAX_PHONE_LENGTH);
    const oversizedPhoneResult = parseAppointmentRequest(
      createValidPayload({ phone: oversizedRawPhone }),
      FIXED_TODAY_DUBAI,
    );
    expect(oversizedPhoneResult.ok).toBe(false);
    if (!oversizedPhoneResult.ok) {
      expect(oversizedPhoneResult.fieldErrors.phone?.length).toBeGreaterThan(0);
    }

    expect(
      parseAppointmentRequest(
        createValidPayload({ fullName: 'Nadia\r\nBcc: attacker@evil.com' }),
        FIXED_TODAY_DUBAI,
      ).ok,
    ).toBe(false);

    expect(
      parseAppointmentRequest(
        createValidPayload({ email: 'nadia@example.com\r\n' }),
        FIXED_TODAY_DUBAI,
      ).ok,
    ).toBe(false);

    expect(
      parseAppointmentRequest(
        createValidPayload({ unexpectedAdminField: true }),
        FIXED_TODAY_DUBAI,
      ).ok,
    ).toBe(false);

    const noCareSelection = parseAppointmentRequest(
      {
        branchSlug: 'arjan',
        preferredDate: FIXED_TODAY_DUBAI,
        timeSlot: 'afternoon',
        fullName: 'Nadia Al Mansoori',
        phone: '+971 50 123 4567',
      },
      FIXED_TODAY_DUBAI,
    );
    expect(noCareSelection.ok).toBe(false);
    if (!noCareSelection.ok) {
      expect(noCareSelection.fieldErrors.serviceSlug?.length).toBeGreaterThan(0);
    }
  });
});

describe('getBookingEmailConfig()', () => {
  it('accepts pure email and display-name formats for APPOINTMENTS_FROM_EMAIL', () => {
    expect(
      getBookingEmailConfig({
        RESEND_API_KEY: 're_valid_key_123',
        APPOINTMENTS_TO_EMAIL: 'reception@7dmc.ae',
        APPOINTMENTS_FROM_EMAIL: 'appointments@7dmc.ae',
      }),
    ).toEqual({
      apiKey: 're_valid_key_123',
      to: 'reception@7dmc.ae',
      from: 'appointments@7dmc.ae',
    });

    expect(
      getBookingEmailConfig({
        RESEND_API_KEY: 're_valid_key_123',
        APPOINTMENTS_TO_EMAIL: 'reception@7dmc.ae',
        APPOINTMENTS_FROM_EMAIL: '7DMC Appointments <appointments@7dmc.ae>',
      }),
    ).toEqual({
      apiKey: 're_valid_key_123',
      to: 'reception@7dmc.ae',
      from: '7DMC Appointments <appointments@7dmc.ae>',
    });
  });

  it('rejects missing variables, CRLF characters, and invalid email addresses', () => {
    expect(getBookingEmailConfig({})).toBeNull();
    expect(
      getBookingEmailConfig({
        RESEND_API_KEY: 're_valid_key_123',
        APPOINTMENTS_TO_EMAIL: 'reception@7dmc.ae\r\nBcc: evil@example.com',
        APPOINTMENTS_FROM_EMAIL: 'appointments@7dmc.ae',
      }),
    ).toBeNull();
    expect(
      getBookingEmailConfig({
        RESEND_API_KEY: 're_valid_key_123',
        APPOINTMENTS_TO_EMAIL: 'reception@7dmc.ae',
        APPOINTMENTS_FROM_EMAIL: '7DMC <not-an-email>',
      }),
    ).toBeNull();
    expect(
      getBookingEmailConfig({
        RESEND_API_KEY: 're_valid_key_123',
        APPOINTMENTS_TO_EMAIL: 'reception@7dmc.ae',
        APPOINTMENTS_FROM_EMAIL: '7DMC\nHeader <appointments@7dmc.ae>',
      }),
    ).toBeNull();
  });
});

describe('Email template escaping and header sanitization', () => {
  it('escapes HTML payloads and strips CRLF from subject and replyTo', () => {
    const context: ResolvedAppointmentContext = {
      referenceId: '7DMC-20260615-ABCD1234',
      branchSlug: 'arjan',
      branchName: 'Arjan\r\nBcc: evil@example.com',
      serviceSlug: 'dental-care',
      serviceTitle: 'Dental <script>alert(1)</script>',
      doctorSlug: 'dr-roaa-talal',
      doctorName: 'Dr. Roaa "Care" & Team',
      preferredDate: '2026-06-18',
      timeSlot: 'morning',
      fullName: '<img src=x onerror=alert(1)>',
      phone: '+971 50 123 4567',
      email: 'patient@example.com',
      notes: 'Allergy: <script>alert("xss")</script>\nSecond line',
    };

    const email = buildAppointmentEmail(context);

    expect(email.subject).not.toMatch(/[\r\n]/);
    expect(email.replyTo).toBe('patient@example.com');
    expect(email.html).not.toContain('<script>');
    expect(email.html).not.toContain('<img src=x');
    expect(email.html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(email.html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(email.html).toContain('<br />Second line');
  });

  it('drops replyTo when context.email contains CRLF header injection', () => {
    const context: ResolvedAppointmentContext = {
      referenceId: '7DMC-20260615-EFGH5678',
      branchSlug: 'jumeirah',
      branchName: 'Jumeirah',
      serviceSlug: 'dental-care',
      serviceTitle: 'Dental Care',
      preferredDate: '2026-06-18',
      timeSlot: 'afternoon',
      fullName: 'Nadia Al Mansoori',
      phone: '+971 50 123 4567',
      email: 'patient@example.com\r\nBcc: evil@example.com',
    };

    const email = buildAppointmentEmail(context);

    expect(email.replyTo).toBeUndefined();
    expect(email.html).not.toContain('evil@example.com');
    expect(email.text).not.toContain('evil@example.com');
  });
});

describe('Contextual WhatsApp builder', () => {
  it('builds a clean wa.me link targeting the selected branch with all chosen details', () => {
    const url = buildBookingWhatsAppUrl({
      branch: MOCK_BRANCHES[1]!,
      offerTitle: 'Dental Checkup & Polish Package',
      serviceTitle: 'Dental Care',
      doctorName: 'Dr. Roaa Talal',
      preferredDate: '2026-06-18',
      timeSlotLabel: 'Morning (09:00 AM – 01:00 PM)',
      fullName: 'Nadia Al Mansoori',
      notes: 'NextCare Gold',
    });

    expect(url).not.toBeNull();
    const parsed = new URL(url!);
    expect(parsed.origin).toBe('https://wa.me');
    expect(parsed.pathname).toBe('/971500000002');

    const text = parsed.searchParams.get('text') ?? '';
    expect(text).toContain('Jumeirah');
    expect(text).toContain('Offer: Dental Checkup & Polish Package');
    expect(text).toContain('Specialty: Dental Care');
    expect(text).toContain('Doctor: Dr. Roaa Talal');
    expect(text).toContain('Preferred date: 2026-06-18');
    expect(text).toContain('Preferred time: Morning (09:00 AM – 01:00 PM)');
    expect(text).toContain('Name: Nadia Al Mansoori');
    expect(text).toContain('Notes: NextCare Gold');
  });
});

describe('In-memory sliding-window rate limiter', () => {
  it('allows 5 requests, blocks the 6th with retryAfterSeconds > 0, expires after window, and bounds tracked keys', () => {
    let clock = 1_000_000;
    const limiter = createInMemoryRateLimiter({
      maxRequests: 5,
      windowMs: 60_000,
      maxTrackedKeys: 3,
      now: () => clock,
    });

    for (let i = 0; i < 5; i += 1) {
      expect(limiter.check('198.51.100.1').allowed).toBe(true);
    }

    const blocked = limiter.check('198.51.100.1');
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

    clock += 61_000;
    expect(limiter.check('198.51.100.1').allowed).toBe(true);

    limiter.check('198.51.100.2');
    limiter.check('198.51.100.3');
    limiter.check('198.51.100.4');
    expect(limiter.size()).toBeLessThanOrEqual(3);

    const headers = new Headers({
      'x-forwarded-for': '203.0.113.5, 10.0.0.1',
      'x-real-ip': '198.51.100.9',
    });
    expect(extractClientIpKey(headers)).toBe('198.51.100.9');
  });
});

describe('POST /api/appointments integration (handleAppointmentPost)', () => {
  function createMockProvider(
    impl?: BookingProvider['submitAppointment'],
  ): BookingProvider {
    return {
      name: 'mock',
      isConfigured: () => true,
      submitAppointment:
        impl ??
        (async (ctx) => ({
          ok: true,
          referenceId: ctx.referenceId,
          channel: 'email',
        })),
    };
  }

  it('enforces 429 rate limit BEFORE reading body with Retry-After and Cache-Control: no-store', async () => {
    const limiter = createInMemoryRateLimiter({ maxRequests: 1, windowMs: 60_000 });
    limiter.check('203.0.113.10');

    const req = createJsonRequest(createValidPayload(), {
      'x-real-ip': '203.0.113.10',
    });
    const getReaderSpy = vi.spyOn(req.body!, 'getReader');

    const res = await handleAppointmentPost(req, {
      rateLimiter: limiter,
      loadCatalog: async () => MOCK_CATALOG,
      provider: createMockProvider(),
      now: () => FIXED_NOW,
    });

    expect(res.status).toBe(429);
    expect(res.headers.get('retry-after')).toBeTruthy();
    expect(res.headers.get('cache-control')).toContain('no-store');
    expect(req.bodyUsed).toBe(false);
    expect(getReaderSpy).not.toHaveBeenCalled();
  });

  it('returns 415 for non-JSON Content-Type and accepts application/json; charset=utf-8', async () => {
    const res415 = await handleAppointmentPost(
      createJsonRequest(createValidPayload(), { 'content-type': 'text/plain' }),
      {
        rateLimiter: createInMemoryRateLimiter(),
        loadCatalog: async () => MOCK_CATALOG,
        provider: createMockProvider(),
        now: () => FIXED_NOW,
      },
    );
    expect(res415.status).toBe(415);

    const res200 = await handleAppointmentPost(
      createJsonRequest(createValidPayload(), {
        'content-type': 'application/json; charset=utf-8',
      }),
      {
        rateLimiter: createInMemoryRateLimiter(),
        loadCatalog: async () => MOCK_CATALOG,
        provider: createMockProvider(),
        now: () => FIXED_NOW,
      },
    );
    expect(res200.status).toBe(200);
  });

  it('returns 413 when streamed body exceeds 16 KB without Content-Length header', async () => {
    const oversizedChunk = new Uint8Array(MAX_APPOINTMENT_BODY_BYTES + 128).fill(
      97,
    );
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(oversizedChunk);
        controller.close();
      },
    });
    const req = new Request('https://7dmc.ae/api/appointments', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: stream,
      // @ts-expect-error Node fetch requires duplex for ReadableStream body
      duplex: 'half',
    });

    const res = await handleAppointmentPost(req, {
      rateLimiter: createInMemoryRateLimiter(),
      loadCatalog: async () => MOCK_CATALOG,
      provider: createMockProvider(),
      now: () => FIXED_NOW,
    });
    expect(res.status).toBe(413);
  });

  it('returns silent 200 with indistinguishable contract on honeypot without calling CMS or provider', async () => {
    const loadCatalogSpy = vi.fn(async () => MOCK_CATALOG);
    const submitSpy = vi.fn(async (ctx: ResolvedAppointmentContext) => ({
      ok: true as const,
      referenceId: ctx.referenceId,
      channel: 'email' as const,
    }));

    const res = await handleAppointmentPost(
      createJsonRequest({
        website: 'https://spam-bot.example',
        branchSlug: 'INVALID',
      }),
      {
        rateLimiter: createInMemoryRateLimiter(),
        loadCatalog: loadCatalogSpy,
        provider: createMockProvider(submitSpy),
        now: () => FIXED_NOW,
      },
    );

    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toContain('no-store');
    const json = (await res.json()) as Record<string, unknown>;
    expect(Object.keys(json).sort()).toEqual(['ok', 'referenceId']);
    expect(json.ok).toBe(true);
    expect(String(json.referenceId)).toMatch(/^7DMC-\d{8}-[A-F0-9]{8}$/);
    expect(loadCatalogSpy).not.toHaveBeenCalled();
    expect(submitSpy).not.toHaveBeenCalled();
  });

  it('rejects unknown/incompatible CMS slugs with 400 and handles CMS failure with 503 catalog_unavailable', async () => {
    // Inactive branch
    const resInactiveBranch = await handleAppointmentPost(
      createJsonRequest(createValidPayload({ branchSlug: 'inactive-clinic' })),
      {
        rateLimiter: createInMemoryRateLimiter(),
        loadCatalog: async () => MOCK_CATALOG,
        provider: createMockProvider(),
        now: () => FIXED_NOW,
      },
    );
    expect(resInactiveBranch.status).toBe(400);

    // Service restricted to Arjan requested at Jumeirah
    const resWrongBranchService = await handleAppointmentPost(
      createJsonRequest(
        createValidPayload({
          branchSlug: 'jumeirah',
          serviceSlug: 'radiology-department',
          doctorSlug: undefined,
        }),
      ),
      {
        rateLimiter: createInMemoryRateLimiter(),
        loadCatalog: async () => MOCK_CATALOG,
        provider: createMockProvider(),
        now: () => FIXED_NOW,
      },
    );
    expect(resWrongBranchService.status).toBe(400);

    // Doctor restricted to Arjan requested at Jumeirah
    const resWrongBranchDoctor = await handleAppointmentPost(
      createJsonRequest(
        createValidPayload({
          branchSlug: 'jumeirah',
          serviceSlug: 'dental-care',
          doctorSlug: 'dr-roaa-talal',
        }),
      ),
      {
        rateLimiter: createInMemoryRateLimiter(),
        loadCatalog: async () => MOCK_CATALOG,
        provider: createMockProvider(),
        now: () => FIXED_NOW,
      },
    );
    expect(resWrongBranchDoctor.status).toBe(400);

    // Expired offer
    const resExpiredOffer = await handleAppointmentPost(
      createJsonRequest(
        createValidPayload({
          branchSlug: 'arjan',
          serviceSlug: undefined,
          doctorSlug: undefined,
          offerSlug: 'expired-package',
        }),
      ),
      {
        rateLimiter: createInMemoryRateLimiter(),
        loadCatalog: async () => MOCK_CATALOG,
        provider: createMockProvider(),
        now: () => FIXED_NOW,
      },
    );
    expect(resExpiredOffer.status).toBe(400);

    // CMS failure -> 503 catalog_unavailable
    const resCmsDown = await handleAppointmentPost(
      createJsonRequest(createValidPayload()),
      {
        rateLimiter: createInMemoryRateLimiter(),
        loadCatalog: async () => {
          throw new Error('Sanity timeout');
        },
        provider: createMockProvider(),
        now: () => FIXED_NOW,
      },
    );
    expect(resCmsDown.status).toBe(503);
    const cmsDownJson = (await resCmsDown.json()) as { code: string };
    expect(cmsDownJson.code).toBe('catalog_unavailable');
  });

  it('returns 503 email_provider_unconfigured without Resend config, 502 on provider error, and 200 on success', async () => {
    delete process.env.RESEND_API_KEY;
    delete process.env.APPOINTMENTS_TO_EMAIL;
    delete process.env.APPOINTMENTS_FROM_EMAIL;

    const resUnconfigured = await handleAppointmentPost(
      createJsonRequest(createValidPayload()),
      {
        rateLimiter: createInMemoryRateLimiter(),
        loadCatalog: async () => MOCK_CATALOG,
        provider: createResendBookingProvider(),
        now: () => FIXED_NOW,
      },
    );
    expect(resUnconfigured.status).toBe(503);
    const unconfiguredJson = (await resUnconfigured.json()) as { code: string };
    expect(unconfiguredJson.code).toBe('email_provider_unconfigured');

    const resProviderError = await handleAppointmentPost(
      createJsonRequest(createValidPayload()),
      {
        rateLimiter: createInMemoryRateLimiter(),
        loadCatalog: async () => MOCK_CATALOG,
        provider: createResendBookingProvider({
          getConfig: () => ({
            apiKey: 're_test_key',
            to: 'reception@7dmc.ae',
            from: '7DMC <appointments@7dmc.ae>',
          }),
          createClient: () => ({
            emails: {
              send: async () => ({
                data: null,
                error: { message: 'Resend 500' },
              }),
            },
          }),
        }),
        now: () => FIXED_NOW,
      },
    );
    expect(resProviderError.status).toBe(502);
    const providerErrorJson = (await resProviderError.json()) as { code: string };
    expect(providerErrorJson.code).toBe('provider_error');

    let capturedSendPayload: unknown = null;
    const resSuccess = await handleAppointmentPost(
      createJsonRequest(createValidPayload()),
      {
        rateLimiter: createInMemoryRateLimiter(),
        loadCatalog: async () => MOCK_CATALOG,
        provider: createResendBookingProvider({
          getConfig: () => ({
            apiKey: 're_test_key',
            to: 'reception@7dmc.ae',
            from: '7DMC <appointments@7dmc.ae>',
          }),
          createClient: () => ({
            emails: {
              send: async (payload) => {
                capturedSendPayload = payload;
                return { data: { id: 'email_123' }, error: null };
              },
            },
          }),
        }),
        now: () => FIXED_NOW,
      },
    );
    expect(resSuccess.status).toBe(200);
    expect(resSuccess.headers.get('cache-control')).toContain('no-store');
    const successJson = (await resSuccess.json()) as {
      ok: boolean;
      referenceId: string;
    };
    expect(successJson.ok).toBe(true);
    expect(successJson.referenceId).toMatch(/^7DMC-20260615-[A-F0-9]{8}$/);
    expect(capturedSendPayload).toMatchObject({
      from: '7DMC <appointments@7dmc.ae>',
      to: ['reception@7dmc.ae'],
      replyTo: 'nadia@example.com',
    });
  });
});

describe('Security invariants: zero secret/PII leakage and strict client/server isolation (R-11, R-16)', () => {
  it('never logs or exposes RESEND_API_KEY or patient PII across success, provider error, CMS error, and validation error', async () => {
    const secretKey = 're_test_secret_do_not_leak_999';
    process.env.RESEND_API_KEY = secretKey;
    process.env.APPOINTMENTS_TO_EMAIL = 'reception@7dmc.ae';
    process.env.APPOINTMENTS_FROM_EMAIL = 'appointments@7dmc.ae';

    const pii = {
      fullName: 'Layla Al Hashimi Sensitive',
      phone: '+971559998877',
      email: 'layla.private.patient@example.com',
      notes: 'Confidential knee MRI note 998811',
    };

    const sensitiveTokens = [
      secretKey,
      pii.fullName,
      pii.phone,
      pii.email,
      pii.notes,
    ];

    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const warnSpy = vi
      .spyOn(console, 'warn')
      .mockImplementation(() => undefined);
    const errorSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);

    const responses: Response[] = [];

    // 1. Success
    responses.push(
      await handleAppointmentPost(
        createJsonRequest(createValidPayload(pii)),
        {
          rateLimiter: createInMemoryRateLimiter(),
          loadCatalog: async () => MOCK_CATALOG,
          provider: createResendBookingProvider({
            createClient: () => ({
              emails: {
                send: async () => ({ data: { id: 'ok' }, error: null }),
              },
            }),
          }),
          now: () => FIXED_NOW,
        },
      ),
    );

    // 2. Provider failure echoing secret/PII in thrown Error
    responses.push(
      await handleAppointmentPost(
        createJsonRequest(createValidPayload(pii)),
        {
          rateLimiter: createInMemoryRateLimiter(),
          loadCatalog: async () => MOCK_CATALOG,
          provider: createResendBookingProvider({
            createClient: () => ({
              emails: {
                send: async () => {
                  throw new Error(
                    `Upstream failed with ${secretKey} for ${pii.email}`,
                  );
                },
              },
            }),
          }),
          now: () => FIXED_NOW,
        },
      ),
    );

    // 3. CMS failure
    responses.push(
      await handleAppointmentPost(
        createJsonRequest(createValidPayload(pii)),
        {
          rateLimiter: createInMemoryRateLimiter(),
          loadCatalog: async () => {
            throw new Error(`CMS crash ${secretKey}`);
          },
          provider: createResendBookingProvider(),
          now: () => FIXED_NOW,
        },
      ),
    );

    // 4. Validation failure
    responses.push(
      await handleAppointmentPost(
        createJsonRequest(
          createValidPayload({
            ...pii,
            preferredDate: '2020-01-01',
          }),
        ),
        {
          rateLimiter: createInMemoryRateLimiter(),
          loadCatalog: async () => MOCK_CATALOG,
          provider: createResendBookingProvider(),
          now: () => FIXED_NOW,
        },
      ),
    );

    const allConsoleOutput = [
      ...logSpy.mock.calls,
      ...warnSpy.mock.calls,
      ...errorSpy.mock.calls,
    ]
      .flat()
      .map((arg) => String(arg))
      .join(' ');

    for (const token of sensitiveTokens) {
      expect(allConsoleOutput).not.toContain(token);
    }

    for (const response of responses) {
      const text = await response.text();
      for (const token of sensitiveTokens) {
        expect(text).not.toContain(token);
      }
    }
  });

  it('guarantees no Client Component, Studio file, or booking/index.ts imports server booking modules or resend', () => {
    const allSrcFiles = collectSourceFiles(path.join(REPO_ROOT, 'src'));
    const studioFiles = collectSourceFiles(
      path.join(REPO_ROOT, 'src', 'app', 'studio'),
    );
    const clientFiles = allSrcFiles.filter((filePath) =>
      hasUseClientDirective(readFileSync(filePath, 'utf8')),
    );
    const bookingIndexPath = path.join(
      REPO_ROOT,
      'src',
      'lib',
      'booking',
      'index.ts',
    );

    const forbiddenServerImports = [
      /from\s+['"][^'"]*env\.server['"]/,
      /from\s+['"][^'"]*resend\.provider['"]/,
      /from\s+['"][^'"]*handler\.server['"]/,
      /from\s+['"][^'"]*booking\/server['"]/,
      /from\s+['"]\.\/server['"]/,
      /from\s+['"]resend['"]/,
    ];

    const guardedFiles = new Set<string>([
      ...studioFiles,
      ...clientFiles,
      bookingIndexPath,
    ]);
    expect(guardedFiles.size).toBeGreaterThan(0);

    for (const filePath of guardedFiles) {
      const content = readFileSync(filePath, 'utf8');
      for (const pattern of forbiddenServerImports) {
        expect(content, `Forbidden server import in ${filePath}`).not.toMatch(
          pattern,
        );
      }
      expect(
        content,
        `RESEND_API_KEY must never appear in ${filePath}`,
      ).not.toContain('RESEND_API_KEY');
    }

    // Verify ONLY resend.provider.ts imports the `resend` SDK across the entire repo
    const resendImporters = allSrcFiles.filter((filePath) =>
      /from\s+['"]resend['"]/.test(readFileSync(filePath, 'utf8')),
    );
    expect(resendImporters.map((f) => path.basename(f))).toEqual([
      'resend.provider.ts',
    ]);
  });
});
