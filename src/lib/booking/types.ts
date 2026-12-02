export const APPOINTMENT_TIME_SLOTS = [
  'morning',
  'afternoon',
  'evening',
] as const;

export type AppointmentTimeSlot = (typeof APPOINTMENT_TIME_SLOTS)[number];

export interface AppointmentRequestInput {
  readonly branchSlug: string;
  readonly serviceSlug?: string;
  readonly doctorSlug?: string;
  readonly offerSlug?: string;
  readonly preferredDate: string;
  readonly timeSlot: AppointmentTimeSlot;
  readonly fullName: string;
  readonly phone: string;
  readonly email?: string;
  readonly notes?: string;
  readonly website?: string;
}

export interface ValidatedAppointmentRequest {
  readonly branchSlug: string;
  readonly serviceSlug?: string;
  readonly doctorSlug?: string;
  readonly offerSlug?: string;
  readonly preferredDate: string;
  readonly timeSlot: AppointmentTimeSlot;
  readonly fullName: string;
  readonly phone: string;
  readonly email?: string;
  readonly notes?: string;
}

export interface ResolvedAppointmentContext {
  readonly referenceId: string;
  readonly branchSlug: string;
  readonly branchName: string;
  readonly serviceSlug?: string;
  readonly serviceTitle?: string;
  readonly doctorSlug?: string;
  readonly doctorName?: string;
  readonly offerSlug?: string;
  readonly offerTitle?: string;
  readonly preferredDate: string;
  readonly timeSlot: AppointmentTimeSlot;
  readonly fullName: string;
  readonly phone: string;
  readonly email?: string;
  readonly notes?: string;
}

export type BookingSubmissionResult =
  | {
      readonly ok: true;
      readonly referenceId: string;
      readonly channel: 'email';
    }
  | {
      readonly ok: false;
      readonly code: 'unconfigured' | 'provider_error';
      readonly retryable: boolean;
    };

/**
 * Decoupled provider contract for appointment submission.
 * Initially backed by ResendBookingProvider; ready for direct HIS/EMR integration
 * in future milestones without modifying UI components or API routes.
 */
export interface BookingProvider {
  readonly name: string;
  isConfigured(): boolean;
  submitAppointment(
    request: ResolvedAppointmentContext,
  ): Promise<BookingSubmissionResult>;
}

export type AppointmentApiErrorCode =
  | 'rate_limited'
  | 'unsupported_media_type'
  | 'payload_too_large'
  | 'invalid_json'
  | 'validation_error'
  | 'catalog_unavailable'
  | 'email_provider_unconfigured'
  | 'provider_error';

export type AppointmentFieldName =
  | 'branchSlug'
  | 'serviceSlug'
  | 'doctorSlug'
  | 'offerSlug'
  | 'preferredDate'
  | 'timeSlot'
  | 'fullName'
  | 'phone'
  | 'email'
  | 'notes';

export type AppointmentFieldErrors = Readonly<
  Partial<Record<AppointmentFieldName, readonly string[]>>
>;

export type AppointmentApiResponse =
  | {
      readonly ok: true;
      readonly referenceId: string;
    }
  | {
      readonly ok: false;
      readonly code: AppointmentApiErrorCode;
      readonly error: string;
      readonly fieldErrors?: AppointmentFieldErrors;
    };
