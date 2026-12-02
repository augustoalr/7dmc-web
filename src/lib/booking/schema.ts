import { z } from 'zod';
import { isValidStrictEmail, sanitizePhoneDigits } from '@/lib/contact/links';
import {
  APPOINTMENT_TIME_SLOTS,
  type AppointmentFieldErrors,
  type AppointmentFieldName,
  type ValidatedAppointmentRequest,
} from './types';

export const BOOKING_MAX_ADVANCE_DAYS = 180;
export const BOOKING_MAX_NAME_LENGTH = 100;
export const BOOKING_MIN_NAME_LENGTH = 2;
export const BOOKING_MAX_PHONE_LENGTH = 32;
export const BOOKING_MAX_NOTES_LENGTH = 500;

const DUBAI_TIME_ZONE = 'Asia/Dubai';
const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const SLUG_PATTERN = /^[a-z0-9-]+$/;
const SINGLE_LINE_CONTROL_CHARS_PATTERN = /[\r\n\u0000-\u001F\u007F]/;
const DANGEROUS_MULTILINE_CONTROL_CHARS_PATTERN =
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;

const KNOWN_FIELD_NAMES = new Set<string>([
  'branchSlug',
  'serviceSlug',
  'doctorSlug',
  'offerSlug',
  'preferredDate',
  'timeSlot',
  'fullName',
  'phone',
  'email',
  'notes',
]);

export function isValidCalendarIsoDate(value: string): boolean {
  const match = ISO_DATE_PATTERN.exec(value);
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const probe = new Date(Date.UTC(year, month - 1, day));
  return (
    probe.getUTCFullYear() === year &&
    probe.getUTCMonth() === month - 1 &&
    probe.getUTCDate() === day
  );
}

/**
 * Returns today's calendar date (YYYY-MM-DD) in Dubai time (Asia/Dubai, UTC+4).
 */
export function getDubaiTodayIsoDate(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: DUBAI_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);

  const year = parts.find((part) => part.type === 'year')?.value ?? '1970';
  const month = parts.find((part) => part.type === 'month')?.value ?? '01';
  const day = parts.find((part) => part.type === 'day')?.value ?? '01';

  return `${year}-${month}-${day}`;
}

/**
 * Adds a signed integer number of calendar days to an ISO YYYY-MM-DD date string.
 */
export function addDaysToIsoDate(isoDate: string, days: number): string {
  if (!isValidCalendarIsoDate(isoDate)) {
    throw new Error(`Invalid ISO date: ${isoDate}`);
  }

  const match = ISO_DATE_PATTERN.exec(isoDate)!;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const shifted = new Date(Date.UTC(year, month - 1, day + Math.trunc(days)));
  const outYear = String(shifted.getUTCFullYear()).padStart(4, '0');
  const outMonth = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const outDay = String(shifted.getUTCDate()).padStart(2, '0');

  return `${outYear}-${outMonth}-${outDay}`;
}

function createOptionalSlugSchema(errorMessage: string) {
  return z
    .string({ error: errorMessage })
    .refine((value) => !SINGLE_LINE_CONTROL_CHARS_PATTERN.test(value), {
      error: errorMessage,
    })
    .transform((value) => value.trim())
    .refine((value) => value.length === 0 || SLUG_PATTERN.test(value), {
      error: errorMessage,
    })
    .transform((value) => (value.length === 0 ? undefined : value))
    .optional();
}

export function createAppointmentRequestSchema(todayDubaiIso?: string) {
  const resolvedToday =
    todayDubaiIso && isValidCalendarIsoDate(todayDubaiIso)
      ? todayDubaiIso
      : getDubaiTodayIsoDate();
  const maxAllowedDate = addDaysToIsoDate(
    resolvedToday,
    BOOKING_MAX_ADVANCE_DAYS,
  );

  return z
    .strictObject({
      branchSlug: z
        .string({ error: 'Please select a clinic branch.' })
        .refine((value) => !SINGLE_LINE_CONTROL_CHARS_PATTERN.test(value), {
          error: 'Invalid clinic branch.',
        })
        .transform((value) => value.trim())
        .refine((value) => value.length > 0 && SLUG_PATTERN.test(value), {
          error: 'Please select a valid clinic branch.',
        }),
      serviceSlug: createOptionalSlugSchema('Invalid specialty selection.'),
      doctorSlug: createOptionalSlugSchema('Invalid doctor selection.'),
      offerSlug: createOptionalSlugSchema('Invalid offer selection.'),
      preferredDate: z
        .string({ error: 'Please choose a preferred date.' })
        .refine((value) => !SINGLE_LINE_CONTROL_CHARS_PATTERN.test(value), {
          error: 'Please enter a valid date.',
        })
        .transform((value) => value.trim())
        .refine(isValidCalendarIsoDate, {
          error: 'Please choose a valid calendar date (YYYY-MM-DD).',
        })
        .refine((value) => value >= resolvedToday, {
          error: 'Preferred date cannot be in the past.',
        })
        .refine((value) => value <= maxAllowedDate, {
          error: `Preferred date must be within the next ${BOOKING_MAX_ADVANCE_DAYS} days.`,
        }),
      timeSlot: z.enum(APPOINTMENT_TIME_SLOTS, {
        error: 'Please choose a preferred time of day.',
      }),
      fullName: z
        .string({ error: 'Please enter your full name.' })
        .refine((value) => !SINGLE_LINE_CONTROL_CHARS_PATTERN.test(value), {
          error: 'Full name contains invalid characters.',
        })
        .transform((value) => value.trim())
        .refine(
          (value) =>
            value.length >= BOOKING_MIN_NAME_LENGTH &&
            value.length <= BOOKING_MAX_NAME_LENGTH,
          {
            error: `Full name must be between ${BOOKING_MIN_NAME_LENGTH} and ${BOOKING_MAX_NAME_LENGTH} characters.`,
          },
        ),
      phone: z
        .string({ error: 'Please enter your phone or WhatsApp number.' })
        .refine((value) => !SINGLE_LINE_CONTROL_CHARS_PATTERN.test(value), {
          error: 'Phone number contains invalid characters.',
        })
        .refine((value) => value.length <= BOOKING_MAX_PHONE_LENGTH, {
          error: `Phone number must be ${BOOKING_MAX_PHONE_LENGTH} characters or fewer.`,
        })
        .transform((value) => value.trim())
        .refine((value) => sanitizePhoneDigits(value) !== null, {
          error: 'Please enter a valid phone or WhatsApp number (7 to 15 digits).',
        }),
      email: z
        .string({ error: 'Please enter a valid email address.' })
        .refine((value) => !SINGLE_LINE_CONTROL_CHARS_PATTERN.test(value), {
          error: 'Email address contains invalid characters.',
        })
        .transform((value) => value.trim())
        .refine((value) => value.length === 0 || isValidStrictEmail(value), {
          error: 'Please enter a valid email address.',
        })
        .transform((value) => (value.length === 0 ? undefined : value))
        .optional(),
      notes: z
        .string({ error: 'Notes must be plain text.' })
        .refine(
          (value) => !DANGEROUS_MULTILINE_CONTROL_CHARS_PATTERN.test(value),
          {
            error: 'Notes contain unsupported control characters.',
          },
        )
        .transform((value) =>
          value.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim(),
        )
        .refine((value) => value.length <= BOOKING_MAX_NOTES_LENGTH, {
          error: `Notes must be ${BOOKING_MAX_NOTES_LENGTH} characters or fewer.`,
        })
        .transform((value) => (value.length === 0 ? undefined : value))
        .optional(),
      website: z.string({ error: 'Invalid input.' }).optional(),
    })
    .refine(
      (data) => Boolean(data.serviceSlug || data.doctorSlug || data.offerSlug),
      {
        error: 'Please select a specialty, a doctor, or an active offer.',
        path: ['serviceSlug'],
      },
    );
}

export type AppointmentValidationResult =
  | {
      readonly ok: true;
      readonly data: ValidatedAppointmentRequest;
    }
  | {
      readonly ok: false;
      readonly fieldErrors: AppointmentFieldErrors;
      readonly formErrors: readonly string[];
    };

export function parseAppointmentRequest(
  input: unknown,
  todayDubaiIso?: string,
): AppointmentValidationResult {
  const schema = createAppointmentRequestSchema(todayDubaiIso);
  const result = schema.safeParse(input);

  if (!result.success) {
    const flattened = z.flattenError(result.error);
    const fieldErrors: Partial<Record<AppointmentFieldName, readonly string[]>> =
      {};

    for (const [key, messages] of Object.entries(flattened.fieldErrors)) {
      if (KNOWN_FIELD_NAMES.has(key) && Array.isArray(messages) && messages.length > 0) {
        fieldErrors[key as AppointmentFieldName] = messages;
      }
    }

    return {
      ok: false,
      fieldErrors,
      formErrors: flattened.formErrors,
    };
  }

  const { website: _ignoredHoneypot, ...cleanData } = result.data;
  void _ignoredHoneypot;

  return {
    ok: true,
    data: cleanData,
  };
}
