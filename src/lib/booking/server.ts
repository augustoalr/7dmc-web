// Server-only barrel for appointment API route handlers and server tests.
// Never import this file from Client Components or `src/lib/booking/index.ts`.

export {
  buildAppointmentEmail,
  escapeHtml,
  sanitizeEmailHeader,
  type BuiltAppointmentEmail,
} from './email-template';

export {
  getBookingEmailConfig,
  isBookingEmailConfigured,
  type BookingEmailConfig,
} from './env.server';

export {
  MAX_APPOINTMENT_BODY_BYTES,
  generateAppointmentReferenceId,
  handleAppointmentPost,
  type AppointmentPostDependencies,
  type BookingCatalogSnapshot,
} from './handler.server';

export {
  DEFAULT_RATE_LIMIT_MAX_REQUESTS,
  DEFAULT_RATE_LIMIT_MAX_TRACKED_KEYS,
  DEFAULT_RATE_LIMIT_WINDOW_MS,
  createInMemoryRateLimiter,
  extractClientIpKey,
  type RateLimitCheckResult,
  type RateLimiter,
  type RateLimiterOptions,
} from './rate-limit';

export {
  createResendBookingProvider,
  type ResendBookingProviderDeps,
  type ResendEmailClient,
  type ResendSendPayload,
} from './resend.provider';
