import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { dynamic, GET } from './route';

const TRACKED_ENV_KEYS = [
  'NEXT_PUBLIC_SANITY_PROJECT_ID',
  'NEXT_PUBLIC_SANITY_DATASET',
  'SANITY_API_READ_TOKEN',
  'SANITY_REVALIDATE_SECRET',
  'RESEND_API_KEY',
] as const;

type TrackedEnvKey = (typeof TRACKED_ENV_KEYS)[number];

let originalEnvSnapshot: Record<TrackedEnvKey, string | undefined>;

function captureEnvSnapshot(): Record<TrackedEnvKey, string | undefined> {
  return {
    NEXT_PUBLIC_SANITY_PROJECT_ID: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    NEXT_PUBLIC_SANITY_DATASET: process.env.NEXT_PUBLIC_SANITY_DATASET,
    SANITY_API_READ_TOKEN: process.env.SANITY_API_READ_TOKEN,
    SANITY_REVALIDATE_SECRET: process.env.SANITY_REVALIDATE_SECRET,
    RESEND_API_KEY: process.env.RESEND_API_KEY,
  };
}

function restoreEnvSnapshot(
  snapshot: Record<TrackedEnvKey, string | undefined>,
): void {
  for (const key of TRACKED_ENV_KEYS) {
    const originalValue = snapshot[key];
    if (originalValue === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = originalValue;
    }
  }
}

beforeEach(() => {
  originalEnvSnapshot = captureEnvSnapshot();
  for (const key of TRACKED_ENV_KEYS) {
    delete process.env[key];
  }
});

afterEach(() => {
  restoreEnvSnapshot(originalEnvSnapshot);
});

describe('GET /api/health', () => {
  it('marks the route as force-dynamic', () => {
    expect(dynamic).toBe('force-dynamic');
  });

  it('returns 200 with no-store header and minimal payload when Sanity is not configured', async () => {
    const response = await GET();
    const rawBody = await response.text();
    const payload = JSON.parse(rawBody) as Record<string, unknown>;

    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toContain('no-store');
    expect(Object.keys(payload).sort()).toEqual(['cmsConfigured', 'status']);
    expect(payload).toEqual({
      status: 'ok',
      cmsConfigured: false,
    });
  });

  it('returns cmsConfigured: true when Sanity is configured without leaking env values or secrets', async () => {
    const fakeEnvValues: Record<TrackedEnvKey, string> = {
      NEXT_PUBLIC_SANITY_PROJECT_ID: 'demo7dmc-proj',
      NEXT_PUBLIC_SANITY_DATASET: 'staging-dataset-check',
      SANITY_API_READ_TOKEN: 'sk_test_fake_sanity_read_token_12345',
      SANITY_REVALIDATE_SECRET: 'whsec_test_fake_revalidate_secret_67890',
      RESEND_API_KEY: 're_test_fake_resend_api_key_abcde',
    };

    for (const key of TRACKED_ENV_KEYS) {
      process.env[key] = fakeEnvValues[key];
    }

    const response = await GET();
    const rawBody = await response.text();
    const payload = JSON.parse(rawBody) as Record<string, unknown>;

    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toContain('no-store');
    expect(Object.keys(payload).sort()).toEqual(['cmsConfigured', 'status']);
    expect(payload).toEqual({
      status: 'ok',
      cmsConfigured: true,
    });

    for (const key of TRACKED_ENV_KEYS) {
      expect(rawBody).not.toContain(key);
      expect(rawBody).not.toContain(fakeEnvValues[key]);
    }
    expect(rawBody).not.toContain(process.version);
  });

  it('returns cmsConfigured: false when projectId has an invalid format', async () => {
    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = 'INVALID PROJECT!';
    process.env.NEXT_PUBLIC_SANITY_DATASET = 'production';

    const response = await GET();
    const payload = (await response.json()) as Record<string, unknown>;

    expect(response.status).toBe(200);
    expect(Object.keys(payload).sort()).toEqual(['cmsConfigured', 'status']);
    expect(payload).toEqual({
      status: 'ok',
      cmsConfigured: false,
    });
  });
});
