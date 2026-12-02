/**
 * Server-only Sanity secrets reader.
 * Never import this module from Client Components ('use client') or /studio.
 */

function readOptionalServerSecret(rawValue: string | undefined): string | undefined {
  if (typeof rawValue !== 'string') {
    return undefined;
  }

  const trimmed = rawValue.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function getSanityReadToken(): string | undefined {
  return readOptionalServerSecret(process.env.SANITY_API_READ_TOKEN);
}

/**
 * Migration-only write token. Lives exclusively in local `.env.local` during
 * `T-10` migration runs and must never be configured in Vercel or imported
 * from Client Components or `/studio`.
 */
export function getSanityWriteToken(): string | undefined {
  return readOptionalServerSecret(process.env.SANITY_API_WRITE_TOKEN);
}

export function getSanityRevalidateSecret(): string | undefined {
  return readOptionalServerSecret(process.env.SANITY_REVALIDATE_SECRET);
}
