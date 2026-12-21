import { NextResponse } from 'next/server';
import {
  createInMemoryRateLimiter,
  extractClientIpKey,
  type RateLimiter,
} from '@/lib/booking/rate-limit';
import {
  PREVIEW_ACCESS_COOKIE_NAME,
  PREVIEW_ACCESS_TTL_SECONDS,
  createPreviewAccessToken,
  getPreviewAccessPassword,
  sanitizePreviewRedirectPath,
  verifyPreviewPassword,
} from './access.server';

export const MAX_PREVIEW_ACCESS_BODY_BYTES = 2_048;
export const PREVIEW_ACCESS_RATE_LIMIT_MAX_REQUESTS = 10;
export const PREVIEW_ACCESS_RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;

const NO_STORE_HEADERS: Readonly<Record<string, string>> = {
  'Cache-Control': 'no-store, max-age=0',
  'X-Robots-Tag': 'noindex, nofollow',
};

export type PreviewAccessErrorCode =
  | 'rate_limited'
  | 'unsupported_media_type'
  | 'payload_too_large'
  | 'invalid_json'
  | 'invalid_request'
  | 'invalid_password';

export type PreviewAccessPostResponse =
  | { readonly ok: true; readonly redirectTo: string }
  | {
      readonly ok: false;
      readonly code: PreviewAccessErrorCode;
      readonly error: string;
    };

export interface PreviewAccessDeleteResponse {
  readonly ok: true;
}

export interface PreviewAccessPostDependencies {
  readonly rateLimiter?: RateLimiter;
  readonly env?: Readonly<Record<string, string | undefined>>;
  readonly nowSeconds?: () => number;
}

const defaultPreviewRateLimiter = createInMemoryRateLimiter({
  maxRequests: PREVIEW_ACCESS_RATE_LIMIT_MAX_REQUESTS,
  windowMs: PREVIEW_ACCESS_RATE_LIMIT_WINDOW_MS,
});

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

function jsonNoStore<T>(
  payload: T,
  status: number,
  extraHeaders?: Readonly<Record<string, string>>,
): NextResponse<T> {
  return NextResponse.json(payload, {
    status,
    headers: {
      ...NO_STORE_HEADERS,
      ...(extraHeaders ?? {}),
    },
  });
}

function getPreviewCookieBaseOptions() {
  return {
    name: PREVIEW_ACCESS_COOKIE_NAME,
    httpOnly: true,
    sameSite: 'lax' as const,
    path: '/',
    secure: process.env.NODE_ENV === 'production',
  };
}

export async function handlePreviewAccessPost(
  req: Request,
  deps: PreviewAccessPostDependencies = {},
): Promise<NextResponse<PreviewAccessPostResponse>> {
  const rateLimiter = deps.rateLimiter ?? defaultPreviewRateLimiter;
  const env = deps.env ?? process.env;
  const nowSeconds = deps.nowSeconds ?? (() => Math.floor(Date.now() / 1000));

  // 1. Rate-limit by IP BEFORE reading request body
  const clientIpKey = extractClientIpKey(req.headers);
  const rateLimitResult = rateLimiter.check(clientIpKey);
  if (!rateLimitResult.allowed) {
    return jsonNoStore<PreviewAccessPostResponse>(
      {
        ok: false,
        code: 'rate_limited',
        error:
          'Too many access attempts. Please wait a few minutes before trying again.',
      },
      429,
      {
        'Retry-After': String(rateLimitResult.retryAfterSeconds),
      },
    );
  }

  // 2. Enforce application/json Content-Type
  const rawContentType = req.headers.get('content-type') ?? '';
  const mediaType = rawContentType.split(';', 1)[0]?.trim().toLowerCase() ?? '';
  if (mediaType !== 'application/json') {
    return jsonNoStore<PreviewAccessPostResponse>(
      {
        ok: false,
        code: 'unsupported_media_type',
        error: 'Content-Type must be application/json.',
      },
      415,
    );
  }

  // 3. Bounded streaming read (max 2,048 bytes) + JSON object parse
  const bodyResult = await readBoundedJsonObject(
    req,
    MAX_PREVIEW_ACCESS_BODY_BYTES,
  );
  if (!bodyResult.ok) {
    if (bodyResult.reason === 'too_large') {
      return jsonNoStore<PreviewAccessPostResponse>(
        {
          ok: false,
          code: 'payload_too_large',
          error: 'Request payload exceeds the maximum allowed size.',
        },
        413,
      );
    }

    return jsonNoStore<PreviewAccessPostResponse>(
      {
        ok: false,
        code: 'invalid_json',
        error: 'Request body must be a valid JSON object.',
      },
      400,
    );
  }

  const rawNext =
    typeof bodyResult.body.next === 'string' ? bodyResult.body.next : undefined;
  const redirectTo = sanitizePreviewRedirectPath(rawNext);

  // 4. When preview access gate is disabled, succeed immediately
  const expectedPassword = getPreviewAccessPassword(env);
  if (!expectedPassword) {
    return jsonNoStore<PreviewAccessPostResponse>(
      {
        ok: true,
        redirectTo,
      },
      200,
    );
  }

  // 5. Validate non-empty password string without logging or echoing its value
  const rawPassword = bodyResult.body.password;
  if (typeof rawPassword !== 'string' || rawPassword.trim().length === 0) {
    return jsonNoStore<PreviewAccessPostResponse>(
      {
        ok: false,
        code: 'invalid_request',
        error: 'Please enter the preview access password.',
      },
      400,
    );
  }

  // 6. Constant-time SHA-256 comparison
  const matches = await verifyPreviewPassword(rawPassword, expectedPassword);
  if (!matches) {
    return jsonNoStore<PreviewAccessPostResponse>(
      {
        ok: false,
        code: 'invalid_password',
        error:
          'Invalid access code. Please check the password provided for this preview.',
      },
      401,
    );
  }

  // 7. Issue signed HMAC-SHA256 HttpOnly session cookie
  const token = await createPreviewAccessToken(expectedPassword, nowSeconds());
  const response = jsonNoStore<PreviewAccessPostResponse>(
    {
      ok: true,
      redirectTo,
    },
    200,
  );

  response.cookies.set({
    ...getPreviewCookieBaseOptions(),
    value: token,
    maxAge: PREVIEW_ACCESS_TTL_SECONDS,
  });

  return response;
}

export function handlePreviewAccessDelete(): NextResponse<PreviewAccessDeleteResponse> {
  const response = jsonNoStore<PreviewAccessDeleteResponse>({ ok: true }, 200);

  response.cookies.set({
    ...getPreviewCookieBaseOptions(),
    value: '',
    maxAge: 0,
  });

  return response;
}
