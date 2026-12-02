import type { Branch } from '@/lib/cms';

const MIN_PHONE_DIGITS = 7;
const MAX_PHONE_DIGITS = 15;
const MAX_EMAIL_LENGTH = 254;
const MAX_EMAIL_LOCAL_LENGTH = 64;
const STRICT_EMAIL_PATTERN =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

export interface BuildWhatsAppUrlParams {
  readonly phone: string | null | undefined;
  readonly branchName?: string;
  readonly message?: string;
}

export interface BuildMailtoHrefParams {
  readonly email: string | null | undefined;
  readonly subject?: string;
  readonly body?: string;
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

function stripControlCharacters(value: string): string {
  return value.replace(/[\r\n\u0000-\u001F\u007F]+/g, '');
}

function sanitizeMailHeaderValue(value: string | undefined): string {
  if (typeof value !== 'string') {
    return '';
  }

  return value
    .replace(/[\r\n]+/g, ' ')
    .replace(/[\u0000-\u001F\u007F]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function sanitizeMailBodyValue(value: string | undefined): string {
  if (typeof value !== 'string') {
    return '';
  }

  return value
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]+/g, '')
    .trim();
}

export function isValidStrictEmail(candidate: string): boolean {
  if (!candidate || candidate.length > MAX_EMAIL_LENGTH) {
    return false;
  }

  if (candidate.includes('..')) {
    return false;
  }

  const atIndex = candidate.indexOf('@');
  if (atIndex <= 0 || atIndex > MAX_EMAIL_LOCAL_LENGTH) {
    return false;
  }

  if (candidate.startsWith('.') || candidate[atIndex - 1] === '.') {
    return false;
  }

  return STRICT_EMAIL_PATTERN.test(candidate);
}

export function buildMailtoHref({
  email,
  subject,
  body,
}: BuildMailtoHrefParams): string | null {
  if (typeof email !== 'string') {
    return null;
  }

  const cleanedEmail = stripControlCharacters(email).trim();
  if (!isValidStrictEmail(cleanedEmail)) {
    return null;
  }

  const queryParts: string[] = [];
  const cleanSubject = sanitizeMailHeaderValue(subject);
  const cleanBody = sanitizeMailBodyValue(body);

  if (cleanSubject) {
    queryParts.push(`subject=${encodeURIComponent(cleanSubject)}`);
  }

  if (cleanBody) {
    queryParts.push(`body=${encodeURIComponent(cleanBody)}`);
  }

  if (queryParts.length === 0) {
    return `mailto:${cleanedEmail}`;
  }

  return `mailto:${cleanedEmail}?${queryParts.join('&')}`;
}
