export const ALLOWED_WORDPRESS_HOSTS: ReadonlySet<string> = new Set([
  '7dmc.ae',
  'www.7dmc.ae',
]);

export const ALLOWED_IMAGE_MIME_TYPES: ReadonlySet<string> = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

export const MAX_DOWNLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_REDIRECT_HOPS = 3;
export const DEFAULT_REQUEST_TIMEOUT_MS = 15_000;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isIpLiteral(hostname: string): boolean {
  const normalized = hostname.trim().toLowerCase();
  if (!normalized) {
    return true;
  }

  if (normalized.startsWith('[') || normalized.includes(':')) {
    return true;
  }

  return /^(?:\d{1,3}\.){3}\d{1,3}$/.test(normalized) || /^0x[0-9a-f]+$/i.test(normalized) || /^\d+$/.test(normalized);
}

/**
 * Self-contained HTTPS URL sanitizer for external Portable Text links.
 * Rejects non-https schemes (http:, javascript:, data:, etc.) and embedded credentials.
 */
export function sanitizeExternalHttpsUrl(rawUrl: unknown): string | null {
  if (typeof rawUrl !== 'string') {
    return null;
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') {
      return null;
    }

    if (parsed.username !== '' || parsed.password !== '') {
      return null;
    }

    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Strict anti-SSRF allowlist guard for WordPress API and media fetches.
 * Only allows https:// requests to exact hosts 7dmc.ae or www.7dmc.ae on port 443.
 */
export function validateAllowedWordPressUrl(rawUrl: unknown): string {
  if (typeof rawUrl !== 'string') {
    throw new Error('Blocked WordPress URL: expected a string.');
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    throw new Error('Blocked WordPress URL: value is empty.');
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('Blocked WordPress URL: malformed URL.');
  }

  if (parsed.protocol !== 'https:') {
    throw new Error(`Blocked WordPress URL: disallowed protocol "${parsed.protocol}".`);
  }

  if (parsed.username !== '' || parsed.password !== '') {
    throw new Error('Blocked WordPress URL: embedded credentials are not allowed.');
  }

  if (parsed.port !== '' && parsed.port !== '443') {
    throw new Error(`Blocked WordPress URL: non-standard port "${parsed.port}" is not allowed.`);
  }

  const hostname = parsed.hostname.toLowerCase();
  if (isIpLiteral(hostname) || !ALLOWED_WORDPRESS_HOSTS.has(hostname)) {
    throw new Error(`Blocked WordPress URL: disallowed host "${hostname}".`);
  }

  return parsed.toString();
}

/**
 * Validates an HTTP Content-Type header against the strict raster image allowlist.
 * Explicitly rejects image/svg+xml (XSS risk) and non-image MIME types such as text/html.
 */
export function parseAllowedImageMimeType(
  rawContentType: string | null | undefined,
): string | null {
  if (typeof rawContentType !== 'string') {
    return null;
  }

  const mediaType = rawContentType.split(';')[0]?.trim().toLowerCase() ?? '';
  if (!mediaType || !ALLOWED_IMAGE_MIME_TYPES.has(mediaType)) {
    return null;
  }

  return mediaType;
}

function collectKnownSecrets(
  explicitSecrets: readonly (string | undefined)[] = [],
): readonly string[] {
  const candidates = new Set<string>();
  const runtimeSecrets = [
    process.env.SANITY_API_WRITE_TOKEN,
    process.env.SANITY_API_READ_TOKEN,
    process.env.SANITY_REVALIDATE_SECRET,
    process.env.RESEND_API_KEY,
    ...explicitSecrets,
  ];

  for (const item of runtimeSecrets) {
    if (typeof item === 'string') {
      const trimmed = item.trim();
      if (trimmed.length >= 4) {
        candidates.add(trimmed);
      }
    }
  }

  return Array.from(candidates).sort((left, right) => right.length - left.length);
}

/**
 * Redacts known secret values and Authorization / Bearer credentials from any log or error text.
 */
export function redactSecret(
  text: string,
  secrets: readonly (string | undefined)[] = [],
): string {
  let sanitized = text;

  for (const secret of collectKnownSecrets(secrets)) {
    sanitized = sanitized.replace(new RegExp(escapeRegExp(secret), 'g'), '[REDACTED]');
  }

  sanitized = sanitized.replace(
    /(authorization\s*[:=]\s*bearer\s+)[^\s"',;]+/gi,
    '$1[REDACTED]',
  );
  sanitized = sanitized.replace(
    /(authorization\s*[:=]\s*(?!bearer\b))[^\s"',;]+/gi,
    '$1[REDACTED]',
  );
  sanitized = sanitized.replace(
    /(\bbearer\s+)[A-Za-z0-9._~+/=-]{6,}/gi,
    '$1[REDACTED]',
  );

  return sanitized;
}

/**
 * Converts an unknown error into a concise, redacted message safe for stderr/stdout.
 * Never prints raw Error objects or HTTP headers that may carry Bearer tokens.
 */
export function formatSafeError(
  error: unknown,
  secrets: readonly (string | undefined)[] = [],
): string {
  if (error instanceof Error) {
    const rawMessage = error.message || error.name || 'Unknown error';
    return redactSecret(rawMessage, secrets);
  }

  if (typeof error === 'string') {
    return redactSecret(error, secrets);
  }

  return 'Unexpected error during migration execution.';
}
