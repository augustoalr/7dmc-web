import type { Branch } from '@/lib/cms';
import {
  formatWhatsAppMessage,
  resolveBranchWhatsAppPhone,
  sanitizePhoneDigits,
  type WhatsAppEnvFallbacks,
} from '@/lib/contact/links';

export interface BuildBookingWhatsAppUrlParams {
  readonly branch: Pick<Branch, 'slug' | 'name' | 'whatsappNumber'> | null;
  readonly serviceTitle?: string | null;
  readonly doctorName?: string | null;
  readonly offerTitle?: string | null;
  readonly preferredDate?: string | null;
  readonly timeSlotLabel?: string | null;
  readonly fullName?: string | null;
  readonly notes?: string | null;
  readonly messageTemplate?: string;
  readonly fallbacks?: WhatsAppEnvFallbacks;
}

const DEFAULT_GREETING_TEMPLATE =
  'Hello 7DMC, I would like to request an appointment at the {branch} branch.';

function cleanSingleLine(value: string | null | undefined): string {
  if (typeof value !== 'string') {
    return '';
  }

  return value
    .replace(/[\r\n]+/g, ' ')
    .replace(/[\u0000-\u001F\u007F]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanNotes(value: string | null | undefined): string {
  if (typeof value !== 'string') {
    return '';
  }

  return value
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]+/g, '')
    .trim();
}

/**
 * Generates a contextual https://wa.me/ URL for the selected branch containing
 * a clean, non-repetitive summary of every detail already chosen by the patient.
 */
export function buildBookingWhatsAppUrl({
  branch,
  serviceTitle,
  doctorName,
  offerTitle,
  preferredDate,
  timeSlotLabel,
  fullName,
  notes,
  messageTemplate,
  fallbacks,
}: BuildBookingWhatsAppUrlParams): string | null {
  if (!branch) {
    return null;
  }

  const rawPhone = resolveBranchWhatsAppPhone(branch, fallbacks);
  const digits = sanitizePhoneDigits(rawPhone);
  if (!digits) {
    return null;
  }

  const branchName = cleanSingleLine(branch.name);
  const greeting = formatWhatsAppMessage(
    messageTemplate ?? DEFAULT_GREETING_TEMPLATE,
    { branch: branchName || 'Dubai' },
  );

  const detailLines: string[] = [];
  const cleanService = cleanSingleLine(serviceTitle);
  const cleanDoctor = cleanSingleLine(doctorName);
  const cleanOffer = cleanSingleLine(offerTitle);
  const cleanDate = cleanSingleLine(preferredDate);
  const cleanSlot = cleanSingleLine(timeSlotLabel);
  const cleanName = cleanSingleLine(fullName);
  const cleanNoteText = cleanNotes(notes);

  if (cleanOffer) {
    detailLines.push(`Offer: ${cleanOffer}`);
  }

  if (cleanService) {
    detailLines.push(`Specialty: ${cleanService}`);
  }

  if (cleanDoctor) {
    detailLines.push(`Doctor: ${cleanDoctor}`);
  }

  if (cleanDate) {
    detailLines.push(`Preferred date: ${cleanDate}`);
  }

  if (cleanSlot) {
    detailLines.push(`Preferred time: ${cleanSlot}`);
  }

  if (cleanName) {
    detailLines.push(`Name: ${cleanName}`);
  }

  if (cleanNoteText) {
    detailLines.push(`Notes: ${cleanNoteText}`);
  }

  const fullMessage =
    detailLines.length > 0
      ? `${greeting}\n\n${detailLines.join('\n')}`
      : greeting;

  const url = new URL(`https://wa.me/${digits}`);
  if (fullMessage) {
    url.searchParams.set('text', fullMessage);
  }

  return url.toString();
}
