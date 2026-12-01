import type { Branch } from '@/lib/cms';

const MIN_PHONE_DIGITS = 7;
const MAX_PHONE_DIGITS = 15;

export interface BuildWhatsAppUrlParams {
  readonly phone: string | null | undefined;
  readonly branchName?: string;
  readonly message?: string;
}

export interface WhatsAppEnvFallbacks {
  readonly arjan?: string;
  readonly jumeirah?: string;
}

export interface GoogleMapsDirectionsParams {
  readonly latitude?: number | null;
  readonly longitude?: number | null;
  readonly address?: string | null;
  readonly branchName?: string | null;
}

export function sanitizePhoneDigits(
  rawPhone: string | null | undefined,
): string | null {
  if (typeof rawPhone !== 'string') {
    return null;
  }

  const trimmed = rawPhone.trim();
  if (!trimmed) {
    return null;
  }

  let digits = trimmed.replace(/\D+/g, '');
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }

  if (digits.length < MIN_PHONE_DIGITS || digits.length > MAX_PHONE_DIGITS) {
    return null;
  }

  return digits;
}

export function buildTelHref(
  rawPhone: string | null | undefined,
): string | null {
  if (typeof rawPhone !== 'string') {
    return null;
  }

  const trimmed = rawPhone.trim();
  if (!trimmed) {
    return null;
  }

  const digits = sanitizePhoneDigits(trimmed);
  if (!digits) {
    return null;
  }

  const hasInternationalPrefix =
    trimmed.startsWith('+') || trimmed.startsWith('00');

  return hasInternationalPrefix ? `tel:+${digits}` : `tel:${digits}`;
}

export function formatWhatsAppMessage(
  template: string | undefined,
  variables: Readonly<Record<string, string | undefined>>,
): string {
  const base = template?.trim() ?? '';
  if (!base) {
    return '';
  }

  return Object.entries(variables).reduce((acc, [key, value]) => {
    const replacement = value?.trim() ?? '';
    return acc.replaceAll(`{${key}}`, replacement);
  }, base);
}

export function buildWhatsAppUrl({
  phone,
  branchName,
  message,
}: BuildWhatsAppUrlParams): string | null {
  const digits = sanitizePhoneDigits(phone);
  if (!digits) {
    return null;
  }

  const url = new URL(`https://wa.me/${digits}`);
  const cleanBranch = branchName?.trim();
  const resolvedMessage = message?.trim()
    ? formatWhatsAppMessage(message, { branch: cleanBranch })
    : cleanBranch
      ? `Hello 7DMC, I would like to book an appointment at the ${cleanBranch} branch.`
      : '';

  if (resolvedMessage) {
    url.searchParams.set('text', resolvedMessage);
  }

  return url.toString();
}

export function resolveBranchWhatsAppPhone(
  branch: Pick<Branch, 'slug' | 'whatsappNumber'>,
  fallbacks?: WhatsAppEnvFallbacks,
): string | null {
  const direct = sanitizePhoneDigits(branch.whatsappNumber);
  if (direct) {
    return branch.whatsappNumber.trim();
  }

  const normalizedSlug = branch.slug.trim().toLowerCase();
  const envCandidate =
    normalizedSlug === 'arjan'
      ? (fallbacks?.arjan ?? process.env.NEXT_PUBLIC_WHATSAPP_ARJAN)
      : normalizedSlug === 'jumeirah'
        ? (fallbacks?.jumeirah ?? process.env.NEXT_PUBLIC_WHATSAPP_JUMEIRAH)
        : undefined;

  if (!sanitizePhoneDigits(envCandidate)) {
    return null;
  }

  return envCandidate?.trim() ?? null;
}

export function buildGoogleMapsDirectionsUrl({
  latitude,
  longitude,
  address,
  branchName,
}: GoogleMapsDirectionsParams): string | null {
  const hasValidCoordinates =
    typeof latitude === 'number' &&
    typeof longitude === 'number' &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180;

  if (hasValidCoordinates) {
    const url = new URL('https://www.google.com/maps/search/');
    url.searchParams.set('api', '1');
    url.searchParams.set('query', `${latitude},${longitude}`);
    return url.toString();
  }

  const cleanAddress = address?.trim() ?? '';
  const cleanBranch = branchName?.trim() ?? '';
  const textQuery = [cleanBranch, cleanAddress].filter(Boolean).join(', ');

  if (!textQuery) {
    return null;
  }

  const url = new URL('https://www.google.com/maps/search/');
  url.searchParams.set('api', '1');
  url.searchParams.set('query', textQuery);
  return url.toString();
}
