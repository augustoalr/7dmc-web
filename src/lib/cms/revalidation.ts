import {
  SCHEMA_DOCUMENT_TYPES,
  type SanityDocumentType,
} from '@/sanity/schemaTypes/constants';

export const ALLOWED_REVALIDATE_TYPES = SCHEMA_DOCUMENT_TYPES;

export const REVALIDATE_SLUG_PATTERN = /^[a-z0-9-]+$/;
const MAX_SLUG_LENGTH = 128;

const ALLOWED_TYPE_SET: ReadonlySet<string> = new Set(ALLOWED_REVALIDATE_TYPES);

export function isAllowedRevalidateType(
  value: unknown,
): value is SanityDocumentType {
  return typeof value === 'string' && ALLOWED_TYPE_SET.has(value);
}

export function getCacheTagForType(type: SanityDocumentType): string {
  return `cms:${type}`;
}

export function getCacheTagForDocument(
  type: SanityDocumentType,
  slug: string,
): string {
  return `cms:${type}:${slug}`;
}

export interface RevalidateWebhookPayload {
  readonly _type?: unknown;
  readonly slug?: unknown;
}

export type RevalidationTargetResult =
  | {
      readonly ok: true;
      readonly type: SanityDocumentType;
      readonly slug: string | null;
      readonly tags: readonly string[];
      readonly paths: readonly string[];
    }
  | {
      readonly ok: false;
      readonly reason: 'invalid_payload' | 'invalid_type' | 'invalid_slug';
    };

function extractRawSlug(rawSlug: unknown): {
  readonly provided: boolean;
  readonly value: string | null;
} {
  if (rawSlug === undefined || rawSlug === null) {
    return { provided: false, value: null };
  }

  if (typeof rawSlug === 'string') {
    const trimmed = rawSlug.trim();
    return { provided: true, value: trimmed };
  }

  if (typeof rawSlug === 'object' && 'current' in rawSlug) {
    const current = (rawSlug as { current?: unknown }).current;
    if (current === undefined || current === null) {
      return { provided: false, value: null };
    }
    if (typeof current === 'string') {
      return { provided: true, value: current.trim() };
    }
    return { provided: true, value: null };
  }

  return { provided: true, value: null };
}

function getAffectedPaths(
  type: SanityDocumentType,
  slug: string | null,
): readonly string[] {
  switch (type) {
    case 'siteSettings':
      return ['/'];
    case 'branch':
      return slug ? ['/', '/locations', `/locations/${slug}`] : ['/', '/locations'];
    case 'service':
      return slug ? ['/', '/services', `/services/${slug}`] : ['/', '/services'];
    case 'doctor':
      return slug ? ['/', '/doctors', `/doctors/${slug}`] : ['/', '/doctors'];
    case 'offer':
      return ['/', '/offers'];
    case 'insurancePartner':
      return ['/', '/insurance'];
    case 'blogCategory':
      return ['/blog'];
    case 'post':
      return slug ? ['/', '/blog', `/blog/${slug}`] : ['/', '/blog'];
  }
}

export function resolveRevalidationTargets(
  payload: RevalidateWebhookPayload | null | undefined,
): RevalidationTargetResult {
  if (!payload || typeof payload !== 'object') {
    return { ok: false, reason: 'invalid_payload' };
  }

  if (!isAllowedRevalidateType(payload._type)) {
    return { ok: false, reason: 'invalid_type' };
  }

  const extractedSlug = extractRawSlug(payload.slug);
  let validatedSlug: string | null = null;

  if (extractedSlug.provided) {
    if (
      extractedSlug.value === null ||
      extractedSlug.value.length === 0 ||
      extractedSlug.value.length > MAX_SLUG_LENGTH ||
      !REVALIDATE_SLUG_PATTERN.test(extractedSlug.value)
    ) {
      return { ok: false, reason: 'invalid_slug' };
    }

    validatedSlug = extractedSlug.value;
  }

  const tags: string[] = [getCacheTagForType(payload._type)];
  if (validatedSlug) {
    tags.push(getCacheTagForDocument(payload._type, validatedSlug));
  }

  return {
    ok: true,
    type: payload._type,
    slug: validatedSlug,
    tags,
    paths: getAffectedPaths(payload._type, validatedSlug),
  };
}
