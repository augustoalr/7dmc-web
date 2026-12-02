import { isValidStrictEmail } from '@/lib/contact/links';

const CONTROL_CHARS_PATTERN = /[\r\n\u0000-\u001F\u007F]/;
const DISPLAY_NAME_EMAIL_PATTERN = /^([^<>]+?)\s*<([^<>]+)>$/;
const MAX_DISPLAY_NAME_LENGTH = 100;

export interface BookingEmailConfig {
  readonly apiKey: string;
  readonly to: string;
  readonly from: string;
}

function parseStrictToEmail(rawValue: string | undefined): string | null {
  if (typeof rawValue !== 'string' || CONTROL_CHARS_PATTERN.test(rawValue)) {
    return null;
  }

  const trimmed = rawValue.trim();
  if (!isValidStrictEmail(trimmed)) {
    return null;
  }

  return trimmed;
}

function parseStrictFromAddress(rawValue: string | undefined): string | null {
  if (typeof rawValue !== 'string' || CONTROL_CHARS_PATTERN.test(rawValue)) {
    return null;
  }

  const trimmed = rawValue.trim();
  if (!trimmed) {
    return null;
  }

  if (isValidStrictEmail(trimmed)) {
    return trimmed;
  }

  const displayMatch = DISPLAY_NAME_EMAIL_PATTERN.exec(trimmed);
  if (!displayMatch) {
    return null;
  }

  const displayName = displayMatch[1]?.trim() ?? '';
  const emailAddress = displayMatch[2]?.trim() ?? '';

  if (
    displayName.length === 0 ||
    displayName.length > MAX_DISPLAY_NAME_LENGTH ||
    displayName.includes('"') ||
    displayName.includes('\\') ||
    !isValidStrictEmail(emailAddress)
  ) {
    return null;
  }

  return `${displayName} <${emailAddress}>`;
}

function parseApiKey(rawValue: string | undefined): string | null {
  if (typeof rawValue !== 'string' || CONTROL_CHARS_PATTERN.test(rawValue)) {
    return null;
  }

  const trimmed = rawValue.trim();
  if (trimmed.length === 0 || /\s/.test(trimmed)) {
    return null;
  }

  return trimmed;
}

/**
 * Server-only configuration reader for Resend appointment notifications.
 * Never logs or exposes RESEND_API_KEY.
 */
export function getBookingEmailConfig(
  env: Readonly<Record<string, string | undefined>> = process.env,
): BookingEmailConfig | null {
  const apiKey = parseApiKey(env.RESEND_API_KEY);
  const to = parseStrictToEmail(env.APPOINTMENTS_TO_EMAIL);
  const from = parseStrictFromAddress(env.APPOINTMENTS_FROM_EMAIL);

  if (!apiKey || !to || !from) {
    return null;
  }

  return {
    apiKey,
    to,
    from,
  };
}

export function isBookingEmailConfigured(
  env: Readonly<Record<string, string | undefined>> = process.env,
): boolean {
  return getBookingEmailConfig(env) !== null;
}
