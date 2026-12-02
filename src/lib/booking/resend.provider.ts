import { Resend } from 'resend';
import { buildAppointmentEmail } from './email-template';
import {
  getBookingEmailConfig,
  type BookingEmailConfig,
} from './env.server';
import type {
  BookingProvider,
  BookingSubmissionResult,
  ResolvedAppointmentContext,
} from './types';

export interface ResendSendPayload {
  readonly from: string;
  readonly to: string[];
  readonly subject: string;
  readonly html: string;
  readonly text: string;
  readonly replyTo?: string;
}

export interface ResendEmailClient {
  readonly emails: {
    send(
      payload: ResendSendPayload,
    ): Promise<{ readonly data: unknown; readonly error: unknown }>;
  };
}

export interface ResendBookingProviderDeps {
  readonly getConfig?: () => BookingEmailConfig | null;
  readonly createClient?: (apiKey: string) => ResendEmailClient;
}

function createDefaultResendClient(apiKey: string): ResendEmailClient {
  const client = new Resend(apiKey);
  return {
    emails: {
      send: (payload) => client.emails.send(payload),
    },
  };
}

/**
 * Resend implementation of BookingProvider.
 * This is the ONLY file in the repository permitted to import the `resend` SDK.
 * Sends plain `html` + `text` only (no React Email components) and never logs
 * patient PII or `RESEND_API_KEY`.
 */
export function createResendBookingProvider(
  deps: ResendBookingProviderDeps = {},
): BookingProvider {
  const resolveConfig = deps.getConfig ?? (() => getBookingEmailConfig());
  const createClient = deps.createClient ?? createDefaultResendClient;

  return {
    name: 'resend',

    isConfigured(): boolean {
      return resolveConfig() !== null;
    },

    async submitAppointment(
      request: ResolvedAppointmentContext,
    ): Promise<BookingSubmissionResult> {
      const config = resolveConfig();
      if (!config) {
        return {
          ok: false,
          code: 'unconfigured',
          retryable: false,
        };
      }

      const email = buildAppointmentEmail(request);
      const payload: ResendSendPayload = {
        from: config.from,
        to: [config.to],
        subject: email.subject,
        html: email.html,
        text: email.text,
        ...(email.replyTo ? { replyTo: email.replyTo } : {}),
      };

      try {
        const client = createClient(config.apiKey);
        const result = await client.emails.send(payload);
        if (result.error) {
          return {
            ok: false,
            code: 'provider_error',
            retryable: true,
          };
        }

        return {
          ok: true,
          referenceId: request.referenceId,
          channel: 'email',
        };
      } catch {
        return {
          ok: false,
          code: 'provider_error',
          retryable: true,
        };
      }
    },
  };
}
