export const DEFAULT_RATE_LIMIT_MAX_REQUESTS = 5;
export const DEFAULT_RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
export const DEFAULT_RATE_LIMIT_MAX_TRACKED_KEYS = 2000;

const MAX_CLIENT_KEY_LENGTH = 64;

export interface RateLimiterOptions {
  readonly maxRequests?: number;
  readonly windowMs?: number;
  readonly maxTrackedKeys?: number;
  readonly now?: () => number;
}

export interface RateLimitCheckResult {
  readonly allowed: boolean;
  readonly remaining: number;
  readonly retryAfterSeconds: number;
}

export interface RateLimiter {
  check(key: string): RateLimitCheckResult;
  reset(): void;
  size(): number;
}

function sanitizeClientIpCandidate(rawValue: string | null): string | null {
  if (!rawValue) {
    return null;
  }

  const firstSegment = rawValue.split(',', 1)[0]?.trim() ?? '';
  if (!firstSegment) {
    return null;
  }

  const cleaned = firstSegment
    .replace(/[^0-9a-fA-F:.]/g, '')
    .slice(0, MAX_CLIENT_KEY_LENGTH);

  return cleaned.length > 0 ? cleaned : null;
}

/**
 * Extracts a bounded, sanitized client IP key from request headers,
 * prioritizing single-hop proxy headers over x-forwarded-for.
 */
export function extractClientIpKey(headers: Pick<Headers, 'get'>): string {
  const candidates = [
    headers.get('x-real-ip'),
    headers.get('x-vercel-forwarded-for'),
    headers.get('x-forwarded-for'),
  ];

  for (const candidate of candidates) {
    const sanitized = sanitizeClientIpCandidate(candidate);
    if (sanitized) {
      return sanitized;
    }
  }

  return 'unknown';
}

/**
 * Sliding-window in-memory rate limiter with expired-entry sweeping and a hard
 * key ceiling to protect against unbounded memory growth.
 *
 * Production note (T-13 / Risk Level 3): In multi-instance commercial deployments,
 * replace this implementation with a distributed store (e.g. Upstash Redis) behind
 * the same `RateLimiter` interface without modifying the API route handler.
 */
export function createInMemoryRateLimiter(
  options: RateLimiterOptions = {},
): RateLimiter {
  const maxRequests = Math.max(
    1,
    Math.trunc(options.maxRequests ?? DEFAULT_RATE_LIMIT_MAX_REQUESTS),
  );
  const windowMs = Math.max(
    1000,
    Math.trunc(options.windowMs ?? DEFAULT_RATE_LIMIT_WINDOW_MS),
  );
  const maxTrackedKeys = Math.max(
    1,
    Math.trunc(options.maxTrackedKeys ?? DEFAULT_RATE_LIMIT_MAX_TRACKED_KEYS),
  );
  const now = options.now ?? (() => Date.now());

  const buckets = new Map<string, number[]>();

  function pruneExpired(currentTime: number): void {
    const cutoff = currentTime - windowMs;
    for (const [entryKey, timestamps] of buckets.entries()) {
      const active = timestamps.filter((stamp) => stamp > cutoff);
      if (active.length === 0) {
        buckets.delete(entryKey);
      } else if (active.length !== timestamps.length) {
        buckets.set(entryKey, active);
      }
    }
  }

  return {
    check(rawKey: string): RateLimitCheckResult {
      const key =
        rawKey.trim().slice(0, MAX_CLIENT_KEY_LENGTH) || 'unknown';
      const currentTime = now();
      const cutoff = currentTime - windowMs;

      const existing = buckets.get(key);
      const activeTimestamps = existing
        ? existing.filter((stamp) => stamp > cutoff)
        : [];

      if (activeTimestamps.length === 0 && existing) {
        buckets.delete(key);
      }

      if (activeTimestamps.length >= maxRequests) {
        buckets.set(key, activeTimestamps);
        const oldestActive = activeTimestamps[0] ?? currentTime;
        const retryAfterMs = Math.max(1000, oldestActive + windowMs - currentTime);
        return {
          allowed: false,
          remaining: 0,
          retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
        };
      }

      if (!buckets.has(key) && buckets.size >= maxTrackedKeys) {
        pruneExpired(currentTime);
        while (buckets.size >= maxTrackedKeys) {
          const oldestKey = buckets.keys().next().value;
          if (oldestKey === undefined) {
            break;
          }
          buckets.delete(oldestKey);
        }
      }

      const nextTimestamps = [...activeTimestamps, currentTime];
      buckets.delete(key);
      buckets.set(key, nextTimestamps);

      return {
        allowed: true,
        remaining: Math.max(0, maxRequests - nextTimestamps.length),
        retryAfterSeconds: 0,
      };
    },

    reset(): void {
      buckets.clear();
    },

    size(): number {
      return buckets.size;
    },
  };
}
