import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { revalidateTagMock, parseBodyMock } = vi.hoisted(() => ({
  revalidateTagMock: vi.fn(),
  parseBodyMock: vi.fn(),
}));

vi.mock('next/cache', () => ({
  revalidateTag: revalidateTagMock,
}));

vi.mock('next-sanity/webhook', () => ({
  parseBody: parseBodyMock,
}));

import { POST } from './route';

const ORIGINAL_SECRET = process.env.SANITY_REVALIDATE_SECRET;
const TEST_SECRET = 'super-secret-webhook-key-for-tests';

function buildRequest(url = 'https://7dmc.ae/api/revalidate', body = '{}') {
  return new NextRequest(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body,
  });
}

beforeEach(() => {
  revalidateTagMock.mockReset();
  parseBodyMock.mockReset();
  process.env.SANITY_REVALIDATE_SECRET = TEST_SECRET;
});

afterEach(() => {
  if (ORIGINAL_SECRET === undefined) {
    delete process.env.SANITY_REVALIDATE_SECRET;
  } else {
    process.env.SANITY_REVALIDATE_SECRET = ORIGINAL_SECRET;
  }
});

describe('POST /api/revalidate', () => {
  it('returns 500 without calling parseBody or leaking env details when secret is absent or blank', async () => {
    delete process.env.SANITY_REVALIDATE_SECRET;
    const response = await POST(buildRequest());
    const payload = await response.json();

    expect(response.status).toBe(500);
    expect(payload.revalidated).toBe(false);
    expect(JSON.stringify(payload)).not.toContain('SANITY_REVALIDATE_SECRET');
    expect(parseBodyMock).not.toHaveBeenCalled();

    process.env.SANITY_REVALIDATE_SECRET = '   ';
    const blankResponse = await POST(buildRequest());
    expect(blankResponse.status).toBe(500);
    expect(parseBodyMock).not.toHaveBeenCalled();
  });

  it('returns 401 when signature is false or null and ignores query-string secrets', async () => {
    parseBodyMock.mockResolvedValueOnce({
      isValidSignature: false,
      body: { _type: 'post', slug: { current: 'checkup' } },
    });

    const reqWithQuerySecret = buildRequest(
      `https://7dmc.ae/api/revalidate?secret=${TEST_SECRET}`,
    );
    const falseResponse = await POST(reqWithQuerySecret);
    const falsePayload = await falseResponse.json();

    expect(falseResponse.status).toBe(401);
    expect(falsePayload.revalidated).toBe(false);
    expect(JSON.stringify(falsePayload)).not.toContain(TEST_SECRET);
    expect(revalidateTagMock).not.toHaveBeenCalled();

    parseBodyMock.mockResolvedValueOnce({
      isValidSignature: null,
      body: { _type: 'post' },
    });

    const nullResponse = await POST(buildRequest());
    expect(nullResponse.status).toBe(401);
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });

  it('returns 400 with a generic message when payload JSON is malformed without leaking err.message', async () => {
    const internalErrorText = 'Unexpected token } in JSON at position 12 (internal)';
    parseBodyMock.mockRejectedValueOnce(new SyntaxError(internalErrorText));

    const response = await POST(buildRequest(undefined, '{bad-json'));
    const payload = await response.json();

    expect(response.status).toBe(400);
    expect(payload.revalidated).toBe(false);
    expect(JSON.stringify(payload)).not.toContain(internalErrorText);
    expect(JSON.stringify(payload)).not.toContain(TEST_SECRET);
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });

  it('returns 400 when document _type is not in the 8-schema allowlist', async () => {
    parseBodyMock.mockResolvedValueOnce({
      isValidSignature: true,
      body: { _type: 'sanity.imageAsset' },
    });

    const response = await POST(buildRequest());
    const payload = await response.json();

    expect(response.status).toBe(400);
    expect(payload.revalidated).toBe(false);
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });

  it('returns 400 when slug contains invalid or malicious characters', async () => {
    const maliciousSlugs = [
      '../admin',
      'UpperCase-Slug',
      'slug with spaces',
      'slug?inject=1',
      '',
    ];

    for (const badSlug of maliciousSlugs) {
      parseBodyMock.mockResolvedValueOnce({
        isValidSignature: true,
        body: { _type: 'service', slug: { current: badSlug } },
      });

      const response = await POST(buildRequest());
      expect(response.status).toBe(400);
    }

    expect(revalidateTagMock).not.toHaveBeenCalled();
  });

  it('revalidates tags with profile "max" and returns 200 on a valid signed webhook', async () => {
    parseBodyMock.mockResolvedValueOnce({
      isValidSignature: true,
      body: {
        _type: 'post',
        slug: { current: 'annual-health-checkup' },
      },
    });

    const request = buildRequest();
    const response = await POST(request);
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(parseBodyMock).toHaveBeenCalledWith(request, TEST_SECRET, false);
    expect(revalidateTagMock).toHaveBeenCalledTimes(2);
    expect(revalidateTagMock).toHaveBeenNthCalledWith(1, 'cms:post', 'max');
    expect(revalidateTagMock).toHaveBeenNthCalledWith(
      2,
      'cms:post:annual-health-checkup',
      'max',
    );
    expect(payload).toEqual({
      revalidated: true,
      type: 'post',
      tags: ['cms:post', 'cms:post:annual-health-checkup'],
    });
  });

  it('returns 500 without leaking internal error messages if revalidateTag throws', async () => {
    const internalMessage = 'Cache store connection refused at 10.0.0.5';
    parseBodyMock.mockResolvedValueOnce({
      isValidSignature: true,
      body: { _type: 'branch', slug: 'arjan' },
    });
    revalidateTagMock.mockImplementationOnce(() => {
      throw new Error(internalMessage);
    });

    const response = await POST(buildRequest());
    const payload = await response.json();

    expect(response.status).toBe(500);
    expect(payload.revalidated).toBe(false);
    expect(JSON.stringify(payload)).not.toContain(internalMessage);
    expect(JSON.stringify(payload)).not.toContain(TEST_SECRET);
  });
});
