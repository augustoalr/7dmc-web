import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NextRequest } from 'next/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createInMemoryRateLimiter } from '@/lib/booking/rate-limit';
import { proxy } from '@/proxy';
import {
  PREVIEW_ACCESS_COOKIE_NAME,
  PREVIEW_ACCESS_TTL_SECONDS,
  createPreviewAccessToken,
  getPreviewAccessPassword,
  isAllowedPublicBrandImageRequest,
  isDoctorPortraitImageRequest,
  isPreviewAccessEnabled,
  sanitizePreviewRedirectPath,
  verifyPreviewAccessToken,
  verifyPreviewPassword,
} from './access.server';
import {
  handlePreviewAccessDelete,
  handlePreviewAccessPost,
} from './handler.server';

const REPO_ROOT = fileURLToPath(new URL('../../../', import.meta.url));

const ORIGINAL_ENV = {
  DEMO_ACCESS_PASSWORD: process.env.DEMO_ACCESS_PASSWORD,
  DEMO_ANONYMIZE_DOCTORS: process.env.DEMO_ANONYMIZE_DOCTORS,
};

function restoreEnv() {
  for (const [key, value] of Object.entries(ORIGINAL_ENV)) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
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
    const whitespaceMatch = /^\s+/.exec(rest);
    if (whitespaceMatch) {
      cursor += whitespaceMatch[0].length;
      continue;
    }

    if (rest.startsWith('//')) {
      const nextNewline = rest.indexOf('\n');
      cursor = nextNewline === -1 ? source.length : cursor + nextNewline + 1;
      continue;
    }

    if (rest.startsWith('/*')) {
      const endComment = rest.indexOf('*/');
      cursor = endComment === -1 ? source.length : cursor + endComment + 2;
      continue;
    }

    break;
  }

  return /^(['"])use client\1\s*(?:;|$|\r?\n)/.test(source.slice(cursor));
}

function buildJsonPostRequest(
  body: string,
  headers: Record<string, string> = {},
): Request {
  return new Request('https://7dmc.ae/api/preview-access', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-real-ip': '203.0.113.42',
      ...headers,
    },
    body,
  });
}

afterEach(() => {
  restoreEnv();
  vi.restoreAllMocks();
});

describe('preview access cryptography and configuration', () => {
  it('reads and trims DEMO_ACCESS_PASSWORD and reports enabled state accurately', () => {
    expect(getPreviewAccessPassword({})).toBeUndefined();
    expect(getPreviewAccessPassword({ DEMO_ACCESS_PASSWORD: '   ' })).toBeUndefined();
    expect(isPreviewAccessEnabled({ DEMO_ACCESS_PASSWORD: '' })).toBe(false);

    expect(
      getPreviewAccessPassword({ DEMO_ACCESS_PASSWORD: '  demo-secret-123  ' }),
    ).toBe('demo-secret-123');
    expect(
      isPreviewAccessEnabled({ DEMO_ACCESS_PASSWORD: '  demo-secret-123  ' }),
    ).toBe(true);
  });

  it('verifies passwords in constant time using SHA-256 digests', async () => {
    expect(await verifyPreviewPassword('clinic-preview-2026', 'clinic-preview-2026')).toBe(
      true,
    );
    expect(await verifyPreviewPassword('clinic-preview-2025', 'clinic-preview-2026')).toBe(
      false,
    );
    expect(await verifyPreviewPassword('', 'clinic-preview-2026')).toBe(false);
    expect(await verifyPreviewPassword('anything', '')).toBe(false);
  });

  it('signs and verifies HMAC-SHA256 tokens, enforces expiration, and invalidates tokens on password rotation', async () => {
    const nowSeconds = 1_760_000_000;
    const token = await createPreviewAccessToken('initial-secret-key', nowSeconds);

    expect(token).toMatch(/^v1\.[0-9]+\.[0-9a-f]{64}$/);
    expect(
      await verifyPreviewAccessToken(token, 'initial-secret-key', nowSeconds + 60),
    ).toBe(true);

    // Expired at exact expSeconds boundary and beyond
    expect(
      await verifyPreviewAccessToken(
        token,
        'initial-secret-key',
        nowSeconds + PREVIEW_ACCESS_TTL_SECONDS,
      ),
    ).toBe(false);
    expect(
      await verifyPreviewAccessToken(
        token,
        'initial-secret-key',
        nowSeconds + PREVIEW_ACCESS_TTL_SECONDS + 1,
      ),
    ).toBe(false);

    // Rotated password immediately invalidates prior tokens
    expect(
      await verifyPreviewAccessToken(token, 'rotated-secret-key', nowSeconds + 60),
    ).toBe(false);

    // Malformed / tampered tokens are rejected
    expect(await verifyPreviewAccessToken(undefined, 'initial-secret-key', nowSeconds)).toBe(
      false,
    );
    expect(
      await verifyPreviewAccessToken('v2.9999999999.' + 'a'.repeat(64), 'initial-secret-key', nowSeconds),
    ).toBe(false);
    const tampered = `${token.slice(0, -1)}${token.endsWith('0') ? '1' : '0'}`;
    expect(
      await verifyPreviewAccessToken(tampered, 'initial-secret-key', nowSeconds + 10),
    ).toBe(false);

    // Empty password cannot sign tokens
    await expect(createPreviewAccessToken('', nowSeconds)).rejects.toThrow(
      'Preview access password is required.',
    );
  });
});

describe('sanitizePreviewRedirectPath()', () => {
  it('accepts safe relative paths with query strings and hash fragments', () => {
    expect(sanitizePreviewRedirectPath('/')).toBe('/');
    expect(sanitizePreviewRedirectPath('/doctors')).toBe('/doctors');
    expect(sanitizePreviewRedirectPath('/doctors?branch=arjan&q=dental#directory')).toBe(
      '/doctors?branch=arjan&q=dental#directory',
    );
    expect(sanitizePreviewRedirectPath('/book?service=dental-care')).toBe(
      '/book?service=dental-care',
    );
  });

  it('rejects open redirects, protocol-relative URLs, backslashes, control characters, and loop/API paths', () => {
    const rejectedInputs = [
      undefined,
      null,
      '',
      '   ',
      '//evil.com',
      '//evil.com/path',
      'https://evil.com',
      'http://evil.com/doctors',
      'javascript:alert(1)',
      '/\\evil.com',
      '/doctors\\evil',
      '/preview-access',
      '/preview-access?foo=1',
      '/preview-access#top',
      '/PREVIEW-ACCESS',
      '/preview-access/nested',
      '/api',
      '/api/appointments',
      '/API/health',
      '/doctors\r\nX-Injected: 1',
      '/doctors\u0000',
      '/a/..//evil.com',
      '/./..//evil.com',
      '/a/..///evil.com',
      '/a/%2e%2e//evil.com',
    ];

    for (const candidate of rejectedInputs) {
      expect(sanitizePreviewRedirectPath(candidate), `Input: ${String(candidate)}`).toBe('/');
    }
  });
});

describe('doctor portrait & public brand image path guards', () => {
  it('detects direct, traversal, encoded, malformed, and duplicate _next/image doctor portrait paths', () => {
    expect(isDoctorPortraitImageRequest('/images/doctors/dr-roaa-talal.webp')).toBe(true);
    expect(isDoctorPortraitImageRequest('/images/doctors')).toBe(true);
    expect(
      isDoctorPortraitImageRequest('/images/editorial/../doctors/dr-roaa-talal.webp'),
    ).toBe(true);
    expect(
      isDoctorPortraitImageRequest('/_next/image', [
        '%252Fimages%252Fdoctors%252Fdr-roaa-talal.webp',
      ]),
    ).toBe(true);
    expect(
      isDoctorPortraitImageRequest('/_next/image', [
        '/images/brand/../doctors/dr-roaa-talal.webp',
      ]),
    ).toBe(true);
    expect(
      isDoctorPortraitImageRequest('/_next/image', [
        '/images/brand/7dmc-logo.svg',
        '/images/doctors/dr-roaa-talal.webp',
      ]),
    ).toBe(true);
    expect(isDoctorPortraitImageRequest('/images/doctors/%E0%A4%A')).toBe(true);
    expect(isDoctorPortraitImageRequest('/images/editorial/hero-clinic.jpg')).toBe(false);
    expect(
      isDoctorPortraitImageRequest('/_next/image', ['/images/brand/7dmc-logo.svg']),
    ).toBe(false);
  });

  it('strictly allowlists only clean brand image requests', () => {
    expect(isAllowedPublicBrandImageRequest('/images/brand/7dmc-logo.svg')).toBe(true);
    expect(
      isAllowedPublicBrandImageRequest('/_next/image', ['/images/brand/7dmc-logo.svg']),
    ).toBe(true);

    expect(
      isAllowedPublicBrandImageRequest('/images/brand/../doctors/dr-roaa-talal.webp'),
    ).toBe(false);
    expect(
      isAllowedPublicBrandImageRequest('/_next/image', [
        '/images/brand/7dmc-logo.svg',
        '/images/doctors/dr-roaa-talal.webp',
      ]),
    ).toBe(false);
    expect(
      isAllowedPublicBrandImageRequest('/_next/image', ['%2Fimages%2Fbrand%2F7dmc-logo.svg']),
    ).toBe(false);
    expect(
      isAllowedPublicBrandImageRequest('/_next/image', [
        'https://evil.example/images/brand/logo.svg',
      ]),
    ).toBe(false);
    expect(isAllowedPublicBrandImageRequest('/images/editorial/hero-clinic.jpg')).toBe(false);
  });
});

describe('Next.js 16 global proxy()', () => {
  it('passes through untouched when neither DEMO_ACCESS_PASSWORD nor DEMO_ANONYMIZE_DOCTORS is active', async () => {
    delete process.env.DEMO_ACCESS_PASSWORD;
    delete process.env.DEMO_ANONYMIZE_DOCTORS;

    const response = await proxy(new NextRequest('https://7dmc.ae/doctors'));
    expect(response.status).toBe(200);
    expect(response.headers.get('location')).toBeNull();
    expect(response.headers.get('x-robots-tag')).toBeNull();
  });

  it('enforces password gate across site routes, returns 401 for protected APIs, and permits minimal public routes', async () => {
    const secret = 'test-gate-pass-987';
    process.env.DEMO_ACCESS_PASSWORD = secret;
    delete process.env.DEMO_ANONYMIZE_DOCTORS;

    // Protected routes redirect to /preview-access?next=...
    for (const target of ['/', '/doctors?branch=arjan', '/studio']) {
      const response = await proxy(new NextRequest(`https://7dmc.ae${target}`));
      expect(response.status).toBe(307);
      expect(response.headers.get('x-robots-tag')).toBe('noindex, nofollow');
      expect(response.headers.get('cache-control')).toBe('no-store, max-age=0');

      const location = response.headers.get('location');
      expect(location).not.toBeNull();
      const locationUrl = new URL(location!);
      expect(locationUrl.pathname).toBe('/preview-access');
      expect(locationUrl.searchParams.get('next')).toBe(target);
    }

    // Protected API returns 401 JSON
    const apiResponse = await proxy(
      new NextRequest('https://7dmc.ae/api/appointments', { method: 'POST' }),
    );
    expect(apiResponse.status).toBe(401);
    expect(apiResponse.headers.get('x-robots-tag')).toBe('noindex, nofollow');
    expect(apiResponse.headers.get('cache-control')).toBe('no-store, max-age=0');
    expect(await apiResponse.json()).toEqual({
      ok: false,
      error: 'Preview access required.',
    });

    // Minimal public routes pass through without cookie
    const allowedPublicPaths = [
      '/api/health',
      '/api/revalidate',
      '/robots.txt',
      '/preview-access',
      '/api/preview-access',
      '/images/brand/7dmc-logo.svg',
    ];
    for (const publicPath of allowedPublicPaths) {
      const res = await proxy(new NextRequest(`https://7dmc.ae${publicPath}`));
      expect(res.status, `Public path ${publicPath} should pass`).toBe(200);
      expect(res.headers.get('location')).toBeNull();
    }

    // Valid session cookie unlocks site with private no-store + noindex headers
    const validToken = await createPreviewAccessToken(secret);
    const authedRequest = new NextRequest('https://7dmc.ae/doctors', {
      headers: {
        cookie: `${PREVIEW_ACCESS_COOKIE_NAME}=${validToken}`,
      },
    });
    const authedResponse = await proxy(authedRequest);
    expect(authedResponse.status).toBe(200);
    expect(authedResponse.headers.get('x-robots-tag')).toBe('noindex, nofollow');
    expect(authedResponse.headers.get('cache-control')).toBe(
      'private, no-store, max-age=0',
    );

    // Visiting /preview-access with valid cookie redirects directly to sanitized next
    const alreadyAuthedLoginReq = new NextRequest(
      'https://7dmc.ae/preview-access?next=%2Fdoctors%3Fbranch%3Djumeirah',
      {
        headers: {
          cookie: `${PREVIEW_ACCESS_COOKIE_NAME}=${validToken}`,
        },
      },
    );
    const alreadyAuthedRes = await proxy(alreadyAuthedLoginReq);
    expect(alreadyAuthedRes.status).toBe(307);
    expect(alreadyAuthedRes.headers.get('location')).toBe(
      'https://7dmc.ae/doctors?branch=jumeirah',
    );
    expect(alreadyAuthedRes.headers.get('cache-control')).toBe('no-store, max-age=0');
    expect(alreadyAuthedRes.headers.get('x-robots-tag')).toBe('noindex, nofollow');

    // Visiting /preview-access?next=/a/..//evil.com with valid cookie never redirects to evil.com
    const openRedirectAttemptReq = new NextRequest(
      'https://7dmc.ae/preview-access?next=/a/..//evil.com',
      {
        headers: {
          cookie: `${PREVIEW_ACCESS_COOKIE_NAME}=${validToken}`,
        },
      },
    );
    const openRedirectAttemptRes = await proxy(openRedirectAttemptReq);
    expect(openRedirectAttemptRes.status).toBe(307);
    expect(openRedirectAttemptRes.headers.get('location')).toBe('https://7dmc.ae/');
    expect(openRedirectAttemptRes.headers.get('location')).not.toContain('evil.com');
    expect(openRedirectAttemptRes.headers.get('cache-control')).toBe('no-store, max-age=0');
    expect(openRedirectAttemptRes.headers.get('x-robots-tag')).toBe('noindex, nofollow');
  });

  it('blocks real doctor portrait images with 404 (including traversal, double-encoding, and duplicate url params) even with a valid cookie', async () => {
    const secret = 'test-gate-pass-anon-456';
    process.env.DEMO_ACCESS_PASSWORD = secret;
    process.env.DEMO_ANONYMIZE_DOCTORS = 'true';

    const validToken = await createPreviewAccessToken(secret);
    const authHeaders = {
      cookie: `${PREVIEW_ACCESS_COOKIE_NAME}=${validToken}`,
    };

    const blockedDoctorImageUrls = [
      'https://7dmc.ae/images/doctors/dr-roaa-talal.webp',
      'https://7dmc.ae/images/editorial/../doctors/dr-roaa-talal.webp',
      'https://7dmc.ae/_next/image?url=%252Fimages%252Fdoctors%252Fdr-roaa-talal.webp&w=640&q=75',
      'https://7dmc.ae/_next/image?url=%2Fimages%2Fbrand%2F..%2Fdoctors%2Fdr-roaa-talal.webp&w=640&q=75',
      'https://7dmc.ae/_next/image?url=/images/brand/7dmc-logo.svg&url=/images/doctors/dr-roaa-talal.webp',
    ];

    for (const targetUrl of blockedDoctorImageUrls) {
      const response = await proxy(new NextRequest(targetUrl, { headers: authHeaders }));
      expect(response.status, `Expected 404 for ${targetUrl}`).toBe(404);
      expect(response.headers.get('cache-control')).toBe('no-store, max-age=0');
      expect(response.headers.get('x-robots-tag')).toBe('noindex, nofollow');
    }
  });
});

describe('POST & DELETE /api/preview-access handlers', () => {
  it('enforces 415, 413, 400, 401, 429 rate-limit, 200 HttpOnly cookie, symmetrical DELETE, and never leaks DEMO_ACCESS_PASSWORD (R-11)', async () => {
    const fakeSecret = 'SUPER_SECRET_PREVIEW_PASS_9911';
    process.env.DEMO_ACCESS_PASSWORD = fakeSecret;

    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const limiter = createInMemoryRateLimiter({
      maxRequests: 10,
      windowMs: 10 * 60 * 1000,
    });

    const observedBodies: string[] = [];

    // 415 Unsupported Media Type
    const res415 = await handlePreviewAccessPost(
      new Request('https://7dmc.ae/api/preview-access', {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain', 'x-real-ip': '198.51.100.1' },
        body: 'password=foo',
      }),
      { rateLimiter: limiter },
    );
    expect(res415.status).toBe(415);
    observedBodies.push(await res415.text());

    // 413 Payload Too Large (> 2,048 bytes)
    const oversizedBody = JSON.stringify({
      password: 'x'.repeat(2_200),
      next: '/',
    });
    const res413 = await handlePreviewAccessPost(
      buildJsonPostRequest(oversizedBody, { 'x-real-ip': '198.51.100.2' }),
      { rateLimiter: limiter },
    );
    expect(res413.status).toBe(413);
    observedBodies.push(await res413.text());

    // 400 Invalid JSON
    const res400Json = await handlePreviewAccessPost(
      buildJsonPostRequest('{not-json', { 'x-real-ip': '198.51.100.3' }),
      { rateLimiter: limiter },
    );
    expect(res400Json.status).toBe(400);
    observedBodies.push(await res400Json.text());

    // 400 Empty password
    const res400Empty = await handlePreviewAccessPost(
      buildJsonPostRequest(JSON.stringify({ password: '   ', next: '/doctors' }), {
        'x-real-ip': '198.51.100.4',
      }),
      { rateLimiter: limiter },
    );
    expect(res400Empty.status).toBe(400);
    observedBodies.push(await res400Empty.text());

    // 401 Wrong password
    const res401 = await handlePreviewAccessPost(
      buildJsonPostRequest(
        JSON.stringify({ password: 'wrong-password', next: '/doctors' }),
        { 'x-real-ip': '198.51.100.5' },
      ),
      { rateLimiter: limiter },
    );
    expect(res401.status).toBe(401);
    const body401Text = await res401.text();
    observedBodies.push(body401Text);
    expect(JSON.parse(body401Text)).toMatchObject({
      ok: false,
      code: 'invalid_password',
    });

    // 200 Valid password sets signed HttpOnly SameSite=Lax cookie & sanitizes redirectTo
    const res200 = await handlePreviewAccessPost(
      buildJsonPostRequest(
        JSON.stringify({ password: fakeSecret, next: '/doctors?branch=arjan' }),
        { 'x-real-ip': '198.51.100.6' },
      ),
      { rateLimiter: limiter },
    );
    expect(res200.status).toBe(200);
    expect(res200.headers.get('cache-control')).toBe('no-store, max-age=0');
    expect(res200.headers.get('x-robots-tag')).toBe('noindex, nofollow');
    const body200Text = await res200.text();
    observedBodies.push(body200Text);
    expect(JSON.parse(body200Text)).toEqual({
      ok: true,
      redirectTo: '/doctors?branch=arjan',
    });

    const setCookieHeader = res200.headers.get('set-cookie') ?? '';
    expect(setCookieHeader).toContain(`${PREVIEW_ACCESS_COOKIE_NAME}=v1.`);
    expect(setCookieHeader.toLowerCase()).toContain('httponly');
    expect(setCookieHeader.toLowerCase()).toContain('samesite=lax');
    expect(setCookieHeader.toLowerCase()).toContain('path=/');
    expect(setCookieHeader).not.toContain(fakeSecret);

    // Rate limit: 10 allowed attempts from one IP, 11th returns 429 + Retry-After
    const bruteForceIp = '198.51.100.99';
    for (let attempt = 1; attempt <= 10; attempt += 1) {
      const attemptRes = await handlePreviewAccessPost(
        buildJsonPostRequest(
          JSON.stringify({ password: `guess-${attempt}`, next: '/' }),
          { 'x-real-ip': bruteForceIp },
        ),
        { rateLimiter: limiter },
      );
      expect(attemptRes.status).toBe(401);
      observedBodies.push(await attemptRes.text());
    }

    const res429 = await handlePreviewAccessPost(
      buildJsonPostRequest(JSON.stringify({ password: fakeSecret, next: '/' }), {
        'x-real-ip': bruteForceIp,
      }),
      { rateLimiter: limiter },
    );
    expect(res429.status).toBe(429);
    expect(Number(res429.headers.get('retry-after'))).toBeGreaterThan(0);
    expect(res429.headers.get('cache-control')).toBe('no-store, max-age=0');
    observedBodies.push(await res429.text());

    // DELETE clears cookie with symmetrical attributes
    const resDelete = handlePreviewAccessDelete();
    expect(resDelete.status).toBe(200);
    expect(resDelete.headers.get('cache-control')).toBe('no-store, max-age=0');
    expect(await resDelete.json()).toEqual({ ok: true });

    const clearCookieHeader = resDelete.headers.get('set-cookie') ?? '';
    expect(clearCookieHeader).toContain(`${PREVIEW_ACCESS_COOKIE_NAME}=`);
    expect(clearCookieHeader.toLowerCase()).toContain('httponly');
    expect(clearCookieHeader.toLowerCase()).toContain('samesite=lax');
    expect(clearCookieHeader.toLowerCase()).toContain('path=/');
    expect(clearCookieHeader.toLowerCase()).toContain('max-age=0');

    // Secret non-leak verification across logs and all response payloads (R-11)
    for (const body of observedBodies) {
      expect(body).not.toContain(fakeSecret);
    }

    const allLogArgs = [
      ...logSpy.mock.calls,
      ...warnSpy.mock.calls,
      ...errorSpy.mock.calls,
    ]
      .flat()
      .map((entry) => String(entry))
      .join(' ');
    expect(allLogArgs).not.toContain(fakeSecret);
  });
});

describe('Static client-bundle anti-leak guard (R-11)', () => {
  it('ensures no Client Component in src/ imports access.server/handler.server or references DEMO_ACCESS_PASSWORD / DEMO_ANONYMIZE_DOCTORS', () => {
    const allSrcFiles = collectSourceFiles(path.join(REPO_ROOT, 'src'));
    const clientFiles = allSrcFiles.filter((filePath) =>
      hasUseClientDirective(readFileSync(filePath, 'utf8')),
    );

    expect(clientFiles.length).toBeGreaterThan(0);

    for (const filePath of clientFiles) {
      const source = readFileSync(filePath, 'utf8');
      expect(source, `${filePath} must not import access.server`).not.toMatch(
        /access\.server/,
      );
      expect(source, `${filePath} must not import handler.server`).not.toMatch(
        /handler\.server/,
      );
      expect(
        source,
        `${filePath} must not reference DEMO_ACCESS_PASSWORD`,
      ).not.toContain('DEMO_ACCESS_PASSWORD');
      expect(
        source,
        `${filePath} must not reference DEMO_ANONYMIZE_DOCTORS`,
      ).not.toContain('DEMO_ANONYMIZE_DOCTORS');
    }
  });
});
