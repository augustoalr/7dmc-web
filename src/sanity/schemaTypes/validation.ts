import type { CustomValidatorResult, UrlRule } from 'sanity';

export const SLUG_VALUE_PATTERN = /^[a-z0-9-]+$/;

export const TRUSTED_GOOGLE_MAPS_EMBED_ORIGINS = [
  'https://www.google.com',
  'https://maps.google.com',
] as const;

export function isTrustedHttpsUrl(value: unknown): boolean {
  if (typeof value !== 'string') {
    return false;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return false;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isTrustedGoogleMapsEmbedUrl(value: unknown): boolean {
  if (!isTrustedHttpsUrl(value) || typeof value !== 'string') {
    return false;
  }

  const parsed = new URL(value.trim());

  if (parsed.origin === 'https://www.google.com') {
    return (
      parsed.pathname === '/maps/embed' ||
      parsed.pathname.startsWith('/maps/embed/')
    );
  }

  if (parsed.origin === 'https://maps.google.com') {
    return true;
  }

  return false;
}

export function validateOptionalHttpsUrl(
  value: unknown,
): CustomValidatorResult {
  if (value === undefined || value === null || value === '') {
    return true;
  }

  return isTrustedHttpsUrl(value)
    ? true
    : 'URL must use the https:// protocol.';
}

export function validateRequiredHttpsUrl(
  value: unknown,
): CustomValidatorResult {
  return isTrustedHttpsUrl(value)
    ? true
    : 'A valid https:// URL is required.';
}

export function validateOptionalGoogleMapsEmbedUrl(
  value: unknown,
): CustomValidatorResult {
  if (value === undefined || value === null || value === '') {
    return true;
  }

  return isTrustedGoogleMapsEmbedUrl(value)
    ? true
    : 'Map embed URL must start with https://www.google.com/maps/embed or https://maps.google.com/.';
}

export function validateOfferDateRange(
  endsAt: unknown,
  startsAt: unknown,
): CustomValidatorResult {
  if (typeof endsAt !== 'string' || !endsAt.trim()) {
    return true;
  }

  if (typeof startsAt !== 'string' || !startsAt.trim()) {
    return true;
  }

  const startMs = Date.parse(startsAt);
  const endMs = Date.parse(endsAt);

  if (Number.isNaN(startMs) || Number.isNaN(endMs)) {
    return 'Offer start and end dates must be valid timestamps.';
  }

  if (endMs < startMs) {
    return 'End date must be on or after the start date.';
  }

  return true;
}

export function validateSlugFormat(
  value: { current?: string } | undefined,
): CustomValidatorResult {
  const current = value?.current?.trim();
  if (!current) {
    return 'Slug is required.';
  }

  if (!SLUG_VALUE_PATTERN.test(current)) {
    return 'Slug may only contain lowercase letters, numbers, and hyphens.';
  }

  return true;
}

export function validateRequiredImageWithAlt(
  value: { asset?: { _ref?: string }; alt?: string } | undefined,
): CustomValidatorResult {
  if (!value?.asset?._ref?.trim()) {
    return 'An image asset is required.';
  }

  const alt = value.alt?.trim();
  if (!alt || alt.length < 3) {
    return 'Descriptive alternative text (alt) is required for accessibility.';
  }

  return true;
}

export function validateOptionalImageWithAlt(
  value: { asset?: { _ref?: string } | null; alt?: string } | null | undefined,
): CustomValidatorResult {
  if (value === undefined || value === null) {
    return true;
  }

  const hasAssetObject = value.asset !== undefined && value.asset !== null;
  const hasAlt = typeof value.alt === 'string' && value.alt.trim().length > 0;

  if (!hasAssetObject && !hasAlt) {
    return true;
  }

  return validateRequiredImageWithAlt({
    asset: value.asset ?? undefined,
    alt: value.alt,
  });
}

export function applyHttpsUrlRule(rule: UrlRule): UrlRule {
  return rule.uri({ scheme: ['https'] }).custom(validateOptionalHttpsUrl);
}
