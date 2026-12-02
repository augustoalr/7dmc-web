// Strictly client-safe barrel for booking domain types, validation, and WhatsApp links.
// Never export or import server-only modules (env.server, resend.provider, handler.server, server, resend) here.

export {
  APPOINTMENT_TIME_SLOTS,
  type AppointmentApiErrorCode,
  type AppointmentApiResponse,
  type AppointmentFieldErrors,
  type AppointmentFieldName,
  type AppointmentRequestInput,
  type AppointmentTimeSlot,
  type BookingProvider,
  type BookingSubmissionResult,
  type ResolvedAppointmentContext,
  type ValidatedAppointmentRequest,
} from './types';

export {
  BOOKING_MAX_ADVANCE_DAYS,
  BOOKING_MAX_NAME_LENGTH,
  BOOKING_MAX_NOTES_LENGTH,
  BOOKING_MAX_PHONE_LENGTH,
  BOOKING_MIN_NAME_LENGTH,
  addDaysToIsoDate,
  createAppointmentRequestSchema,
  getDubaiTodayIsoDate,
  isValidCalendarIsoDate,
  parseAppointmentRequest,
  type AppointmentValidationResult,
} from './schema';

export {
  buildBookingWhatsAppUrl,
  type BuildBookingWhatsAppUrlParams,
} from './whatsapp';
