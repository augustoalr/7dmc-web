import { isValidStrictEmail } from '@/lib/contact/links';
import { SEMANTIC_COLOR_TOKENS } from '@/styles/tokens';
import type { AppointmentTimeSlot, ResolvedAppointmentContext } from './types';

const EMAIL_COLORS = {
  surfacePrimary: SEMANTIC_COLOR_TOKENS.surfacePrimary.value,
  surfaceSecondary: SEMANTIC_COLOR_TOKENS.surfaceSecondary.value,
  inkPrimary: SEMANTIC_COLOR_TOKENS.inkPrimary.value,
  inkMuted: SEMANTIC_COLOR_TOKENS.inkMuted.value,
  brandAccent: SEMANTIC_COLOR_TOKENS.brandAccent.value,
  borderSubtle: SEMANTIC_COLOR_TOKENS.borderSubtle.value,
} as const;

export interface BuiltAppointmentEmail {
  readonly subject: string;
  readonly html: string;
  readonly text: string;
  readonly replyTo?: string;
}

const TIME_SLOT_LABELS: Readonly<Record<AppointmentTimeSlot, string>> = {
  morning: 'Morning (09:00 AM – 01:00 PM)',
  afternoon: 'Afternoon (01:00 PM – 05:00 PM)',
  evening: 'Evening (05:00 PM – 09:00 PM)',
};

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function sanitizeEmailHeader(value: string): string {
  return value
    .replace(/[\r\n]+/g, ' ')
    .replace(/[\u0000-\u001F\u007F]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildRow(label: string, value: string, preserveNewlines = false): string {
  const escapedLabel = escapeHtml(label);
  const escapedValue = preserveNewlines
    ? escapeHtml(value).replace(/\n/g, '<br />')
    : escapeHtml(value);

  return `<tr><td style="padding:10px 12px;border-bottom:1px solid ${EMAIL_COLORS.borderSubtle};color:${EMAIL_COLORS.inkMuted};font-size:12px;text-transform:uppercase;letter-spacing:0.08em;vertical-align:top;width:160px;">${escapedLabel}</td><td style="padding:10px 12px;border-bottom:1px solid ${EMAIL_COLORS.borderSubtle};color:${EMAIL_COLORS.inkPrimary};font-size:14px;line-height:1.5;">${escapedValue}</td></tr>`;
}

/**
 * Pure builder for reception notification emails (HTML + plain text).
 * Strips CRLF characters from headers/replyTo and HTML-escapes every dynamic field.
 */
export function buildAppointmentEmail(
  context: ResolvedAppointmentContext,
): BuiltAppointmentEmail {
  const safeReferenceId = sanitizeEmailHeader(context.referenceId);
  const safeBranchName = sanitizeEmailHeader(context.branchName);
  const focusTitle =
    context.doctorName ??
    context.serviceTitle ??
    context.offerTitle ??
    'General Consultation';
  const safeFocusTitle = sanitizeEmailHeader(focusTitle);
  const timeSlotLabel = TIME_SLOT_LABELS[context.timeSlot];

  const subject = sanitizeEmailHeader(
    `[7DMC Booking] ${safeBranchName} · ${safeFocusTitle} (${safeReferenceId})`,
  );

  const candidateReplyTo = context.email
    ? sanitizeEmailHeader(context.email)
    : '';
  const replyTo =
    candidateReplyTo && isValidStrictEmail(candidateReplyTo)
      ? candidateReplyTo
      : undefined;

  const htmlRows: string[] = [
    buildRow('Reference', safeReferenceId),
    buildRow('Branch', context.branchName),
  ];
  const textLines: string[] = [
    '7 Dimensions Medical Centre — New Appointment Request',
    '',
    `Reference: ${safeReferenceId}`,
    `Branch: ${context.branchName}`,
  ];

  if (context.offerTitle) {
    htmlRows.push(buildRow('Offer', context.offerTitle));
    textLines.push(`Offer: ${context.offerTitle}`);
  }

  if (context.serviceTitle) {
    htmlRows.push(buildRow('Specialty', context.serviceTitle));
    textLines.push(`Specialty: ${context.serviceTitle}`);
  }

  if (context.doctorName) {
    htmlRows.push(buildRow('Doctor', context.doctorName));
    textLines.push(`Doctor: ${context.doctorName}`);
  }

  htmlRows.push(
    buildRow('Preferred Date', context.preferredDate),
    buildRow('Preferred Time', timeSlotLabel),
    buildRow('Patient Name', context.fullName),
    buildRow('Phone / WhatsApp', context.phone),
  );
  textLines.push(
    `Preferred Date: ${context.preferredDate}`,
    `Preferred Time: ${timeSlotLabel}`,
    `Patient Name: ${context.fullName}`,
    `Phone / WhatsApp: ${context.phone}`,
  );

  if (replyTo) {
    htmlRows.push(buildRow('Email', replyTo));
    textLines.push(`Email: ${replyTo}`);
  }

  if (context.notes) {
    htmlRows.push(buildRow('Notes', context.notes, true));
    textLines.push(`Notes: ${context.notes}`);
  }

  const html = [
    '<!doctype html>',
    '<html lang="en">',
    `<body style="margin:0;padding:24px;background-color:${EMAIL_COLORS.surfaceSecondary};font-family:Helvetica,Arial,sans-serif;color:${EMAIL_COLORS.inkPrimary};">`,
    `<div style="max-width:600px;margin:0 auto;background-color:${EMAIL_COLORS.surfacePrimary};border:1px solid ${EMAIL_COLORS.borderSubtle};padding:28px;">`,
    `<p style="margin:0 0 8px 0;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:${EMAIL_COLORS.brandAccent};">7 Dimensions Medical Centre · Dubai</p>`,
    `<h1 style="margin:0 0 20px 0;font-size:24px;font-weight:400;color:${EMAIL_COLORS.inkPrimary};">New Appointment Request</h1>`,
    `<table role="presentation" cellspacing="0" cellpadding="0" style="width:100%;border-collapse:collapse;border-top:1px solid ${EMAIL_COLORS.borderSubtle};">`,
    ...htmlRows,
    '</table>',
    `<p style="margin:20px 0 0 0;font-size:12px;color:${EMAIL_COLORS.inkMuted};line-height:1.5;">Please contact the patient directly via phone or WhatsApp to confirm their exact consultation slot.</p>`,
    '</div>',
    '</body>',
    '</html>',
  ].join('');

  const text = [
    ...textLines,
    '',
    'Please contact the patient directly via phone or WhatsApp to confirm their exact consultation slot.',
  ].join('\n');

  return {
    subject,
    html,
    text,
    ...(replyTo ? { replyTo } : {}),
  };
}
