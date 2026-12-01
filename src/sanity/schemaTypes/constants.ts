export const SITE_SETTINGS_DOCUMENT_ID = 'siteSettings' as const;

export const SCHEMA_DOCUMENT_TYPES = [
  'siteSettings',
  'branch',
  'service',
  'doctor',
  'offer',
  'insurancePartner',
  'blogCategory',
  'post',
] as const;

export type SanityDocumentType = (typeof SCHEMA_DOCUMENT_TYPES)[number];

export const SINGLETON_DOCUMENT_TYPES: ReadonlySet<string> = new Set([
  SITE_SETTINGS_DOCUMENT_ID,
]);
