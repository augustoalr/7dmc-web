import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { createClient } from '@sanity/client';
import {
  getSanityPublicEnv,
  isValidSanityDataset,
  isValidSanityProjectId,
} from '../../sanity/env.ts';
import { getSanityWriteToken } from '../../sanity/env.server.ts';
import { SITE_SETTINGS_DOCUMENT_ID } from '../../sanity/schemaTypes/constants.ts';
import {
  CLINIC_BRANCHES,
  CLINIC_DOCTORS,
  CLINIC_INSURANCE_PARTNERS,
  CLINIC_OFFERS,
  CLINIC_SERVICES,
  CLINIC_SITE_SETTINGS,
} from '../cms/clinic-catalog.data.ts';
import type {
  Branch,
  Doctor,
  InsurancePartner,
  Offer,
  PortableTextBlock,
  Service,
  ServiceCategory,
  SiteSettings,
  SocialPlatform,
} from '../cms/types.ts';
import { EDITORIAL_ASSETS } from '../media/assets.ts';
import {
  formatSafeError,
  redactSecret,
  sanitizeExternalHttpsUrl,
} from './security.ts';

const COMMIT_BATCH_SIZE = 20;

export const SEED_SLUG_VALUE_PATTERN = /^[a-z0-9-]+$/;
export const SEED_MAX_SLUG_LENGTH = 128;
export const SEED_SCHEMA_SLUG_MAX_LENGTH = 96;
export const SEED_SAMPLE_WORD_PATTERN = /\bsample\b/i;

export const EXCLUDED_SAMPLE_OFFER_ID =
  'sample-offer-expired-winter-checkup' as const;

export const DEFAULT_DOCTOR_HOTSPOT = {
  _type: 'sanity.imageHotspot',
  x: 0.5,
  y: 0.25,
  width: 0.6,
  height: 0.6,
} as const;

const ALLOWED_LOCAL_IMAGE_MIME_BY_EXT: Readonly<Record<string, string>> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

const ALLOWED_SERVICE_CATEGORIES: ReadonlySet<string> = new Set([
  'medical',
  'dental',
  'aesthetics',
]);

const ALLOWED_SOCIAL_PLATFORMS: ReadonlySet<string> = new Set([
  'instagram',
  'facebook',
  'linkedin',
  'youtube',
  'tiktok',
  'x',
]);

const EDITORIAL_OFFER_OVERRIDES: Readonly<
  Record<
    string,
    { readonly priceBadge?: string; readonly description?: string }
  >
> = {
  'dental-checkup-polishing-package': {
    priceBadge: 'Dental Check-Up Package',
    description:
      'Seasonal dental package including consultation, scaling, and polishing at Arjan and Jumeirah.',
  },
  'medical-hydrafacial-skin-renewal': {
    description:
      'Dermatology package combining a clinical skin assessment, signature HydraFacial, and barrier-calming LED therapy.',
  },
  'comprehensive-family-wellness-screening': {
    description:
      'Preventive care package with a Family Medicine consultation, core metabolic and vitamin laboratory panel, and personalised follow-up review.',
  },
};

export type ClinicSeedMode = 'dry-run' | 'apply' | 'rollback';

export interface SeedSlugField {
  readonly _type: 'slug';
  readonly current: string;
}

export interface SeedReferenceField {
  readonly _type: 'reference';
  readonly _ref: string;
}

export interface SeedKeyedReferenceField {
  readonly _type: 'reference';
  readonly _key: string;
  readonly _ref: string;
}

export interface SeedImageHotspotField {
  readonly _type: 'sanity.imageHotspot';
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface SeedLocalImagePlan {
  readonly localAssetPath: string;
  readonly alt: string;
  readonly hotspot?: SeedImageHotspotField;
}

export interface SeedSanityImageField {
  readonly _type: 'image';
  readonly asset: SeedReferenceField;
  readonly alt: string;
  readonly hotspot?: SeedImageHotspotField;
}

export interface SeedSocialLinkItem {
  readonly _type: 'socialLink';
  readonly _key: string;
  readonly platform: SocialPlatform;
  readonly url: string;
}

export interface SeedSiteSettingsDocument {
  readonly _id: typeof SITE_SETTINGS_DOCUMENT_ID;
  readonly _type: 'siteSettings';
  readonly officialName: string;
  readonly shortName: string;
  readonly globalPhones: readonly string[];
  readonly tabbyUrl?: string;
  readonly socialLinks: readonly SeedSocialLinkItem[];
}

export interface SeedBranchHoursItem {
  readonly _type: 'branchHours';
  readonly _key: string;
  readonly days: string;
  readonly hours: string;
}

export interface SeedBranchMapField {
  readonly latitude?: number;
  readonly longitude?: number;
  readonly embedUrl?: string;
}

export interface SeedBranchDocument {
  readonly _id: string;
  readonly _type: 'branch';
  readonly name: string;
  readonly slug: SeedSlugField;
  readonly address: string;
  readonly map?: SeedBranchMapField;
  readonly phones: readonly string[];
  readonly whatsappNumber: string;
  readonly hours: readonly SeedBranchHoursItem[];
  readonly active: boolean;
}

export interface SeedPortableTextSpan {
  readonly _type: 'span';
  readonly _key: string;
  readonly text: string;
  readonly marks: readonly string[];
}

export interface SeedPortableTextBlock {
  readonly _type: 'block';
  readonly _key: string;
  readonly style: string;
  readonly listItem?: string;
  readonly level?: number;
  readonly markDefs: readonly Record<string, unknown>[];
  readonly children: readonly SeedPortableTextSpan[];
}

export interface SeedServiceTreatmentItem {
  readonly _type: 'treatmentItem';
  readonly _key: string;
  readonly title: string;
  readonly description: string;
}

export interface SeedServiceFaqItem {
  readonly _type: 'faqItem';
  readonly _key: string;
  readonly question: string;
  readonly answer: string;
}

export interface SeedServiceDraftDocument {
  readonly _id: string;
  readonly _type: 'service';
  readonly title: string;
  readonly slug: SeedSlugField;
  readonly category: ServiceCategory;
  readonly summary: string;
  readonly description: readonly SeedPortableTextBlock[];
  readonly treatmentDetails: readonly SeedServiceTreatmentItem[];
  readonly treatments: readonly string[];
  readonly faqs: readonly SeedServiceFaqItem[];
  readonly mainImagePlan: SeedLocalImagePlan;
  readonly branches: readonly SeedKeyedReferenceField[];
  readonly featured: boolean;
  readonly order: number;
}

export interface SeedServiceDocument {
  readonly _id: string;
  readonly _type: 'service';
  readonly title: string;
  readonly slug: SeedSlugField;
  readonly category: ServiceCategory;
  readonly summary: string;
  readonly description: readonly SeedPortableTextBlock[];
  readonly treatmentDetails: readonly SeedServiceTreatmentItem[];
  readonly treatments: readonly string[];
  readonly faqs: readonly SeedServiceFaqItem[];
  readonly mainImage: SeedSanityImageField;
  readonly branches: readonly SeedKeyedReferenceField[];
  readonly featured: boolean;
  readonly order: number;
}

export interface SeedDoctorDraftDocument {
  readonly _id: string;
  readonly _type: 'doctor';
  readonly name: string;
  readonly slug: SeedSlugField;
  readonly photoPlan: SeedLocalImagePlan & {
    readonly hotspot: SeedImageHotspotField;
  };
  readonly role: string;
  readonly specialties: readonly SeedKeyedReferenceField[];
  readonly areasOfExpertise: readonly string[];
  readonly branches: readonly SeedKeyedReferenceField[];
  readonly languages: readonly string[];
  readonly bio: string;
  readonly order: number;
  readonly active: boolean;
}

export interface SeedDoctorDocument {
  readonly _id: string;
  readonly _type: 'doctor';
  readonly name: string;
  readonly slug: SeedSlugField;
  readonly photo: SeedSanityImageField & {
    readonly hotspot: SeedImageHotspotField;
  };
  readonly role: string;
  readonly specialties: readonly SeedKeyedReferenceField[];
  readonly areasOfExpertise: readonly string[];
  readonly branches: readonly SeedKeyedReferenceField[];
  readonly languages: readonly string[];
  readonly bio: string;
  readonly order: number;
  readonly active: boolean;
}

export interface SeedOfferDocument {
  readonly _id: string;
  readonly _type: 'offer';
  readonly title: string;
  readonly slug: SeedSlugField;
  readonly description: string;
  readonly priceBadge: string;
  readonly service?: SeedReferenceField;
  readonly branches: readonly SeedKeyedReferenceField[];
  readonly startsAt?: string;
  readonly endsAt?: string;
  readonly active: boolean;
}

export interface SeedInsurancePartnerDocument {
  readonly _id: string;
  readonly _type: 'insurancePartner';
  readonly name: string;
  readonly coverageTier: string;
  readonly order: number;
  readonly active: boolean;
}

export type SeedFinalDocument =
  | SeedSiteSettingsDocument
  | SeedBranchDocument
  | SeedServiceDocument
  | SeedDoctorDocument
  | SeedOfferDocument
  | SeedInsurancePartnerDocument;

export interface ClinicSeedPlan {
  readonly siteSettings: SeedSiteSettingsDocument;
  readonly branches: readonly SeedBranchDocument[];
  readonly services: readonly SeedServiceDraftDocument[];
  readonly doctors: readonly SeedDoctorDraftDocument[];
  readonly offers: readonly SeedOfferDocument[];
  readonly insurancePartners: readonly SeedInsurancePartnerDocument[];
}

export interface ClinicSeedResolvedDocuments {
  readonly siteSettings: SeedSiteSettingsDocument;
  readonly branches: readonly SeedBranchDocument[];
  readonly services: readonly SeedServiceDocument[];
  readonly doctors: readonly SeedDoctorDocument[];
  readonly offers: readonly SeedOfferDocument[];
  readonly insurancePartners: readonly SeedInsurancePartnerDocument[];
}

export interface ClinicSeedValidationInput {
  readonly siteSettings: SeedSiteSettingsDocument;
  readonly branches: readonly SeedBranchDocument[];
  readonly services: readonly (
    | SeedServiceDraftDocument
    | SeedServiceDocument
  )[];
  readonly doctors: readonly (
    | SeedDoctorDraftDocument
    | SeedDoctorDocument
  )[];
  readonly offers: readonly SeedOfferDocument[];
  readonly insurancePartners: readonly SeedInsurancePartnerDocument[];
}

export interface SeedValidationResult {
  readonly ok: boolean;
  readonly errors: readonly string[];
}

export interface SeedDocumentCounts {
  readonly siteSettings: number;
  readonly branches: number;
  readonly services: number;
  readonly doctors: number;
  readonly offers: number;
  readonly insurancePartners: number;
  readonly total: number;
}

export interface SeedRollbackTypeCounts {
  readonly offers: number;
  readonly insurancePartners: number;
  readonly doctors: number;
  readonly services: number;
  readonly branches: number;
}

export interface ClinicSeedRunSummary {
  readonly mode: ClinicSeedMode;
  readonly counts: SeedDocumentCounts;
  readonly uniqueLocalImagesCount: number;
  readonly uploadedAssetsCount: number;
  readonly reusedAssetsCount: number;
  readonly deletedCounts: SeedRollbackTypeCounts;
  readonly skippedReferencedCounts: SeedRollbackTypeCounts;
  readonly warnings: readonly string[];
}

export interface SanitySeedTransaction {
  createOrReplace(doc: SeedFinalDocument): SanitySeedTransaction;
  delete(documentId: string): SanitySeedTransaction;
  commit(): Promise<unknown>;
}

export interface SanitySeedClient {
  fetch<T>(query: string, params?: Record<string, unknown>): Promise<T>;
  transaction(): SanitySeedTransaction;
  assets: {
    upload(
      assetType: 'image',
      body: Buffer,
      options?: { filename?: string; contentType?: string },
    ): Promise<{ readonly _id: string }>;
  };
}

export interface ClinicSeedRunnerOptions {
  readonly mode: ClinicSeedMode;
  readonly confirmBackup?: boolean;
  readonly confirmRollback?: boolean;
  readonly onlyDoctors?: boolean;
  readonly onlyServices?: boolean;
  readonly repoRootDir?: string;
  readonly sanityClient?: SanitySeedClient;
  readonly logger?: {
    readonly info: (message: string) => void;
    readonly warn: (message: string) => void;
  };
}

export interface ParsedSeedCliArgs {
  readonly mode: ClinicSeedMode;
  readonly confirmBackup: boolean;
  readonly confirmRollback: boolean;
  readonly onlyDoctors: boolean;
  readonly onlyServices: boolean;
}

export function parseSeedCliArgs(argv: readonly string[]): ParsedSeedCliArgs {
  let mode: ClinicSeedMode = 'dry-run';
  let explicitModeCount = 0;
  let confirmBackup = false;
  let confirmRollback = false;
  let onlyDoctors = false;
  let onlyServices = false;

  for (const arg of argv) {
    if (!arg || arg === '--') {
      continue;
    }

    if (arg === '--dry-run') {
      mode = 'dry-run';
      explicitModeCount += 1;
    } else if (arg === '--apply') {
      mode = 'apply';
      explicitModeCount += 1;
    } else if (arg === '--rollback') {
      mode = 'rollback';
      explicitModeCount += 1;
    } else if (arg === '--confirm-backup') {
      confirmBackup = true;
    } else if (arg === '--confirm-rollback') {
      confirmRollback = true;
    } else if (arg === '--only-doctors') {
      onlyDoctors = true;
    } else if (arg === '--only-services') {
      onlyServices = true;
    } else {
      throw new Error(`Unknown seed CLI argument: "${arg}".`);
    }
  }

  if (explicitModeCount > 1) {
    throw new Error(
      'Pass only one execution mode flag (--dry-run, --apply, or --rollback).',
    );
  }

  if (onlyDoctors && onlyServices) {
    throw new Error(
      'Cannot combine --only-doctors with --only-services. Pass at most one scoped filter flag.',
    );
  }

  if (mode === 'rollback' && onlyDoctors) {
    throw new Error(
      'Cannot combine --rollback with --only-doctors. Use --rollback --confirm-rollback for full reverse rollback.',
    );
  }

  if (mode === 'rollback' && onlyServices) {
    throw new Error(
      'Cannot combine --rollback with --only-services. Use --rollback --confirm-rollback for full reverse rollback.',
    );
  }

  return {
    mode,
    confirmBackup,
    confirmRollback,
    onlyDoctors,
    onlyServices,
  };
}

export function normalizeSeedIdentifier(rawValue: string): string {
  return rawValue
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '');
}

function isTrustedGoogleMapsEmbedUrl(rawUrl: string): boolean {
  const safeHttps = sanitizeExternalHttpsUrl(rawUrl);
  if (!safeHttps) {
    return false;
  }

  const parsed = new URL(safeHttps);
  if (parsed.origin === 'https://www.google.com') {
    return (
      parsed.pathname === '/maps/embed' ||
      parsed.pathname.startsWith('/maps/embed/')
    );
  }

  return parsed.origin === 'https://maps.google.com';
}

function toPublicImagesRelativePath(assetUrl: string): string {
  const trimmed = assetUrl.trim();
  if (trimmed.startsWith('/images/')) {
    return `public${trimmed}`;
  }
  if (trimmed.startsWith('public/images/')) {
    return trimmed;
  }
  return trimmed;
}

export interface ValidatedLocalImageFile {
  readonly relativePath: string;
  readonly absolutePath: string;
  readonly filename: string;
  readonly contentType: string;
}

/**
 * Validates that a local image path stays strictly inside `<repoRoot>/public/images/`,
 * uses an allowlisted raster MIME type (jpeg/png/webp), and points to an existing file.
 */
export async function resolveAndValidateLocalImageFile(
  localAssetPath: string,
  repoRootDir: string,
): Promise<ValidatedLocalImageFile> {
  const normalizedInput = localAssetPath.trim();
  if (!normalizedInput) {
    throw new Error('Local image path must not be empty.');
  }

  if (
    normalizedInput.includes('..') ||
    normalizedInput.includes('\\') ||
    normalizedInput.includes('\0')
  ) {
    throw new Error(
      `Invalid local image path "${normalizedInput}": path traversal or disallowed characters detected.`,
    );
  }

  const relativePath = toPublicImagesRelativePath(normalizedInput);
  if (!relativePath.startsWith('public/images/')) {
    throw new Error(
      `Invalid local image path "${localAssetPath}": must be located under public/images/.`,
    );
  }

  const ext = path.extname(relativePath).toLowerCase();
  const contentType = ALLOWED_LOCAL_IMAGE_MIME_BY_EXT[ext];
  if (!contentType) {
    throw new Error(
      `Unsupported local image extension "${ext}" for "${relativePath}". Allowed: .jpg, .jpeg, .png, .webp.`,
    );
  }

  const imagesRoot = path.resolve(repoRootDir, 'public', 'images');
  const absolutePath = path.resolve(repoRootDir, relativePath);
  const relativeFromRoot = path.relative(imagesRoot, absolutePath);

  if (
    !relativeFromRoot ||
    relativeFromRoot.startsWith('..') ||
    path.isAbsolute(relativeFromRoot)
  ) {
    throw new Error(
      `Local image path "${relativePath}" escapes public/images/.`,
    );
  }

  let fileStats;
  try {
    fileStats = await stat(absolutePath);
  } catch {
    throw new Error(`Local image file not found on disk: "${relativePath}".`);
  }

  if (!fileStats.isFile() || fileStats.size <= 0) {
    throw new Error(`Local image path is not a readable non-empty file: "${relativePath}".`);
  }

  return {
    relativePath,
    absolutePath,
    filename: path.basename(absolutePath),
    contentType,
  };
}

function getCategoryEditorialImagePath(category: ServiceCategory): string {
  if (category === 'dental') {
    return EDITORIAL_ASSETS.specialtyDental;
  }
  if (category === 'aesthetics') {
    return EDITORIAL_ASSETS.specialtyDermatology;
  }
  if (category === 'medical') {
    return EDITORIAL_ASSETS.specialtyFamily;
  }
  return EDITORIAL_ASSETS.heroClinic;
}

function buildSeedSiteSettings(
  source: SiteSettings,
): SeedSiteSettingsDocument {
  const socialLinks: SeedSocialLinkItem[] = source.socialLinks.map(
    (link, index) => ({
      _type: 'socialLink',
      _key: `seed-social-${link.platform}-${index + 1}`,
      platform: link.platform,
      url: link.url,
    }),
  );

  const safeTabbyUrl = source.tabbyUrl
    ? sanitizeExternalHttpsUrl(source.tabbyUrl)
    : null;

  // Deliberately omit `dhaLicense` and `mohLicense` so placeholder values
  // like `DHA-SAMPLE-7DMC` are never published into Sanity.
  return {
    _id: SITE_SETTINGS_DOCUMENT_ID,
    _type: 'siteSettings',
    officialName: source.officialName.trim(),
    shortName: source.shortName.trim(),
    globalPhones: source.globalPhones.map((phone) => phone.trim()),
    ...(safeTabbyUrl ? { tabbyUrl: safeTabbyUrl } : {}),
    socialLinks,
  };
}

function buildSeedBranch(source: Branch): SeedBranchDocument {
  const slugCurrent = source.slug.trim();
  const mapField: SeedBranchMapField = {
    ...(typeof source.map.latitude === 'number'
      ? { latitude: source.map.latitude }
      : {}),
    ...(typeof source.map.longitude === 'number'
      ? { longitude: source.map.longitude }
      : {}),
    ...(typeof source.map.embedUrl === 'string' &&
    source.map.embedUrl.trim().length > 0
      ? { embedUrl: source.map.embedUrl.trim() }
      : {}),
  };

  const hasMapFields = Object.keys(mapField).length > 0;

  return {
    _id: `seed-branch-${slugCurrent}`,
    _type: 'branch',
    name: source.name.trim(),
    slug: {
      _type: 'slug',
      current: slugCurrent,
    },
    address: source.address.trim(),
    ...(hasMapFields ? { map: mapField } : {}),
    phones: source.phones.map((phone) => phone.trim()),
    whatsappNumber: source.whatsappNumber.trim(),
    hours: source.hours.map((entry, index) => ({
      _type: 'branchHours',
      _key: `seed-branch-${slugCurrent}-hours-${index + 1}`,
      days: entry.days.trim(),
      hours: entry.hours.trim(),
    })),
    active: source.active,
  };
}

function normalizeServiceDescriptionBlocks(
  slugCurrent: string,
  blocks: readonly PortableTextBlock[],
): readonly SeedPortableTextBlock[] {
  let spanCounter = 0;

  return blocks.map((block, blockIndex) => {
    const rawChildren = Array.isArray(block.children) ? block.children : [];
    const normalizedChildren: SeedPortableTextSpan[] = rawChildren
      .filter(
        (child): child is Record<string, unknown> =>
          typeof child === 'object' && child !== null,
      )
      .map((child) => {
        spanCounter += 1;
        const marks = Array.isArray(child.marks)
          ? child.marks.filter((item): item is string => typeof item === 'string')
          : [];
        return {
          _type: 'span',
          _key: `seed-service-${slugCurrent}-span-${spanCounter}`,
          text: typeof child.text === 'string' ? child.text : '',
          marks,
        };
      });

    const markDefs = Array.isArray(block.markDefs)
      ? block.markDefs.filter(
          (item): item is Record<string, unknown> =>
            typeof item === 'object' && item !== null,
        )
      : [];

    const listItem =
      typeof block.listItem === 'string' && block.listItem.trim().length > 0
        ? block.listItem
        : undefined;
    const level =
      typeof block.level === 'number' &&
      Number.isInteger(block.level) &&
      block.level >= 1
        ? block.level
        : 1;

    return {
      _type: 'block',
      _key: `seed-service-${slugCurrent}-block-${blockIndex + 1}`,
      style: typeof block.style === 'string' ? block.style : 'normal',
      ...(listItem ? { listItem, level } : {}),
      markDefs,
      children: normalizedChildren,
    };
  });
}

function buildSeedServiceDraft(source: Service): SeedServiceDraftDocument {
  const slugCurrent = source.slug.trim();
  const imageUrl =
    source.mainImage?.url?.trim() ||
    getCategoryEditorialImagePath(source.category);
  const rawAlt = source.mainImage?.alt?.trim() ?? '';
  const safeAlt =
    rawAlt.length >= 3
      ? rawAlt
      : `${source.title.trim()} department at 7 Dimensions Medical Centre in Dubai`;

  const treatmentDetails: SeedServiceTreatmentItem[] = Array.isArray(
    source.treatmentDetails,
  )
    ? source.treatmentDetails.map((item, index) => ({
        _type: 'treatmentItem',
        _key: `seed-service-${slugCurrent}-treatment-${index + 1}`,
        title: item.title.trim(),
        description: item.description.trim(),
      }))
    : [];

  const treatments =
    treatmentDetails.length > 0
      ? treatmentDetails.map((item) => item.title)
      : source.treatments.map((item) => item.trim());

  return {
    _id: `seed-service-${slugCurrent}`,
    _type: 'service',
    title: source.title.trim(),
    slug: {
      _type: 'slug',
      current: slugCurrent,
    },
    category: source.category,
    summary: source.summary.trim(),
    description: normalizeServiceDescriptionBlocks(
      slugCurrent,
      source.description,
    ),
    treatmentDetails,
    treatments,
    faqs: source.faqs.map((faq, index) => ({
      _type: 'faqItem',
      _key: `seed-service-${slugCurrent}-faq-${index + 1}`,
      question: faq.question.trim(),
      answer: faq.answer.trim(),
    })),
    mainImagePlan: {
      localAssetPath: toPublicImagesRelativePath(imageUrl),
      alt: safeAlt,
    },
    branches: source.branches.map((branchRef) => ({
      _type: 'reference',
      _key: `seed-service-${slugCurrent}-branch-${branchRef.slug}`,
      _ref: `seed-branch-${branchRef.slug}`,
    })),
    featured: source.featured,
    order: source.order,
  };
}

export function normalizeDoctorAreasOfExpertise(
  values: readonly string[] | undefined,
): readonly string[] {
  if (!Array.isArray(values)) {
    return [];
  }

  const seen = new Set<string>();
  const normalized: string[] = [];

  for (const item of values) {
    if (typeof item !== 'string') {
      continue;
    }

    const trimmed = item.trim();
    if (!trimmed) {
      continue;
    }

    const dedupeKey = trimmed.toLowerCase();
    if (seen.has(dedupeKey)) {
      continue;
    }

    seen.add(dedupeKey);
    normalized.push(trimmed);
  }

  return normalized;
}

export function buildSeedDoctorDraft(source: Doctor): SeedDoctorDraftDocument {
  const slugCurrent = source.slug.trim();
  const rawPhotoUrl = source.photo?.url?.trim() ?? '';
  const rawAlt = source.photo?.alt?.trim() ?? '';
  const safeAlt =
    rawAlt.length >= 3
      ? rawAlt
      : `Portrait of ${source.name.trim()}, ${source.role.trim()} at 7 Dimensions Medical Centre`;

  const existingHotspot = source.photo?.hotspot;
  const hotspot: SeedImageHotspotField = existingHotspot
    ? {
        _type: 'sanity.imageHotspot',
        x: existingHotspot.x,
        y: existingHotspot.y,
        width: existingHotspot.width,
        height: existingHotspot.height,
      }
    : { ...DEFAULT_DOCTOR_HOTSPOT };

  return {
    _id: `seed-doctor-${slugCurrent}`,
    _type: 'doctor',
    name: source.name.trim(),
    slug: {
      _type: 'slug',
      current: slugCurrent,
    },
    photoPlan: {
      localAssetPath: toPublicImagesRelativePath(rawPhotoUrl),
      alt: safeAlt,
      hotspot,
    },
    role: source.role.trim(),
    specialties: source.specialties.map((serviceRef) => ({
      _type: 'reference',
      _key: `seed-doctor-${slugCurrent}-service-${serviceRef.slug}`,
      _ref: `seed-service-${serviceRef.slug}`,
    })),
    areasOfExpertise: normalizeDoctorAreasOfExpertise(source.areasOfExpertise),
    branches: source.branches.map((branchRef) => ({
      _type: 'reference',
      _key: `seed-doctor-${slugCurrent}-branch-${branchRef.slug}`,
      _ref: `seed-branch-${branchRef.slug}`,
    })),
    languages: source.languages.map((lang) => lang.trim()),
    bio: source.bio.trim(),
    order: source.order,
    active: source.active,
  };
}

function stripLeadingSampleWord(text: string): string {
  const cleaned = text.replace(/^sample\s+/i, '').trim();
  if (!cleaned) {
    return '';
  }
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function buildSeedOffer(source: Offer): SeedOfferDocument {
  const slugCurrent = source.slug.trim();
  const override = EDITORIAL_OFFER_OVERRIDES[slugCurrent];

  const description = (
    override?.description ?? stripLeadingSampleWord(source.description)
  ).trim();
  const priceBadge = (
    override?.priceBadge ??
    (SEED_SAMPLE_WORD_PATTERN.test(source.priceBadge)
      ? 'Clinic Package'
      : source.priceBadge)
  ).trim();

  const startsAt =
    typeof source.startsAt === 'string' && source.startsAt.trim().length > 0
      ? source.startsAt.trim()
      : undefined;
  const endsAt =
    typeof source.endsAt === 'string' && source.endsAt.trim().length > 0
      ? source.endsAt.trim()
      : undefined;

  // Omit `endsAt` (and `startsAt` / `service`) whenever absent — never write `null` to Sanity.
  return {
    _id: `seed-offer-${slugCurrent}`,
    _type: 'offer',
    title: source.title.trim(),
    slug: {
      _type: 'slug',
      current: slugCurrent,
    },
    description,
    priceBadge,
    ...(source.service
      ? {
          service: {
            _type: 'reference',
            _ref: `seed-service-${source.service.slug}`,
          },
        }
      : {}),
    branches: source.branches.map((branchRef) => ({
      _type: 'reference',
      _key: `seed-offer-${slugCurrent}-branch-${branchRef.slug}`,
      _ref: `seed-branch-${branchRef.slug}`,
    })),
    ...(startsAt ? { startsAt } : {}),
    ...(endsAt ? { endsAt } : {}),
    active: source.active,
  };
}

function buildSeedInsurancePartner(
  source: InsurancePartner,
): SeedInsurancePartnerDocument {
  const normalizedKey = normalizeSeedIdentifier(source.name);

  // Deliberately omit `logo` so the frontend renders the composite strip cleanly
  // until 7DMC uploads individual insurer logos in /studio.
  return {
    _id: `seed-insurance-${normalizedKey}`,
    _type: 'insurancePartner',
    name: source.name.trim(),
    coverageTier: source.coverageTier.trim(),
    order: source.order,
    active: source.active,
  };
}

/**
 * Builds the deterministic 54-document clinic seed plan from `clinic-catalog.data.ts`,
 * omitting sample-only placeholders and expired sample offers.
 */
export function buildClinicSeedPlan(): ClinicSeedPlan {
  const siteSettings = buildSeedSiteSettings(CLINIC_SITE_SETTINGS);
  const branches = CLINIC_BRANCHES.map(buildSeedBranch);
  const services = CLINIC_SERVICES.map(buildSeedServiceDraft);
  const doctors = CLINIC_DOCTORS.map(buildSeedDoctorDraft);
  const offers = CLINIC_OFFERS.filter(
    (offer) => offer.id !== EXCLUDED_SAMPLE_OFFER_ID && offer.active,
  ).map(buildSeedOffer);
  const insurancePartners = CLINIC_INSURANCE_PARTNERS.map(
    buildSeedInsurancePartner,
  );

  return {
    siteSettings,
    branches,
    services,
    doctors,
    offers,
    insurancePartners,
  };
}

export function buildFinalServiceDocument(
  draft: SeedServiceDraftDocument,
  assetRef: string,
): SeedServiceDocument {
  return {
    _id: draft._id,
    _type: 'service',
    title: draft.title,
    slug: draft.slug,
    category: draft.category,
    summary: draft.summary,
    description: draft.description,
    treatmentDetails: draft.treatmentDetails,
    treatments: draft.treatments,
    faqs: draft.faqs,
    mainImage: {
      _type: 'image',
      asset: {
        _type: 'reference',
        _ref: assetRef,
      },
      alt: draft.mainImagePlan.alt,
    },
    branches: draft.branches,
    featured: draft.featured,
    order: draft.order,
  };
}

export function buildFinalDoctorDocument(
  draft: SeedDoctorDraftDocument,
  assetRef: string,
): SeedDoctorDocument {
  return {
    _id: draft._id,
    _type: 'doctor',
    name: draft.name,
    slug: draft.slug,
    photo: {
      _type: 'image',
      asset: {
        _type: 'reference',
        _ref: assetRef,
      },
      alt: draft.photoPlan.alt,
      hotspot: {
        _type: 'sanity.imageHotspot',
        x: draft.photoPlan.hotspot.x,
        y: draft.photoPlan.hotspot.y,
        width: draft.photoPlan.hotspot.width,
        height: draft.photoPlan.hotspot.height,
      },
    },
    role: draft.role,
    specialties: draft.specialties,
    areasOfExpertise: draft.areasOfExpertise,
    branches: draft.branches,
    languages: draft.languages,
    bio: draft.bio,
    order: draft.order,
    active: draft.active,
  };
}

function assertNoSampleStringsRecursive(
  value: unknown,
  pathLabel: string,
  errors: string[],
): void {
  if (typeof value === 'string') {
    if (SEED_SAMPLE_WORD_PATTERN.test(value)) {
      errors.push(
        `Forbidden "sample" wording detected at ${pathLabel}: "${value.slice(0, 80)}".`,
      );
    }
    return;
  }

  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      assertNoSampleStringsRecursive(item, `${pathLabel}[${index}]`, errors);
    });
    return;
  }

  if (typeof value === 'object' && value !== null) {
    for (const [key, nestedValue] of Object.entries(value)) {
      assertNoSampleStringsRecursive(
        nestedValue,
        `${pathLabel}.${key}`,
        errors,
      );
    }
  }
}

function validateSlug(
  slug: SeedSlugField | undefined,
  docLabel: string,
  errors: string[],
): void {
  const current = slug?.current?.trim() ?? '';
  if (slug?._type !== 'slug' || !current) {
    errors.push(`${docLabel}: slug.current is required.`);
    return;
  }

  if (!SEED_SLUG_VALUE_PATTERN.test(current)) {
    errors.push(
      `${docLabel}: slug "${current}" must match /^[a-z0-9-]+$/.`,
    );
  }

  if (
    current.length > SEED_SCHEMA_SLUG_MAX_LENGTH ||
    current.length > SEED_MAX_SLUG_LENGTH
  ) {
    errors.push(
      `${docLabel}: slug "${current}" exceeds max length (${SEED_SCHEMA_SLUG_MAX_LENGTH} / ${SEED_MAX_SLUG_LENGTH}).`,
    );
  }
}

function validateHotspot(
  hotspot: SeedImageHotspotField | null | undefined,
  docLabel: string,
  errors: string[],
): void {
  if (hotspot === null || hotspot === undefined) {
    errors.push(`${docLabel}: hotspot must be a valid sanity.imageHotspot object (never null).`);
    return;
  }

  if (hotspot._type !== 'sanity.imageHotspot') {
    errors.push(`${docLabel}: hotspot._type must be "sanity.imageHotspot".`);
  }

  const coords = [hotspot.x, hotspot.y, hotspot.width, hotspot.height];
  if (
    coords.some(
      (value) => typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1,
    )
  ) {
    errors.push(`${docLabel}: hotspot coordinates must be finite numbers between 0 and 1.`);
  }
}

/**
 * Validates all 6 clinic document collections against Sanity schema rules,
 * `MAX_SLUG_LENGTH = 128`, reference integrity, and strict anti-sample rules.
 */
export function validateSeedDocuments(
  plan: ClinicSeedValidationInput,
): SeedValidationResult {
  const errors: string[] = [];
  const seenIds = new Set<string>();

  const registerId = (id: string, label: string): void => {
    if (!id.trim()) {
      errors.push(`${label}: _id must not be empty.`);
      return;
    }
    if (seenIds.has(id)) {
      errors.push(`Duplicate deterministic _id detected: "${id}".`);
      return;
    }
    seenIds.add(id);
  };

  // 1. siteSettings
  const settings = plan.siteSettings;
  registerId(settings._id, 'siteSettings');
  if (settings._type !== 'siteSettings') {
    errors.push('siteSettings: _type must be "siteSettings".');
  }
  if (settings._id !== SITE_SETTINGS_DOCUMENT_ID) {
    errors.push(
      `siteSettings: _id must equal "${SITE_SETTINGS_DOCUMENT_ID}".`,
    );
  }
  if (settings.officialName.trim().length < 3) {
    errors.push('siteSettings: officialName must have at least 3 characters.');
  }
  if (settings.shortName.trim().length < 2) {
    errors.push('siteSettings: shortName must have at least 2 characters.');
  }
  if (
    !Array.isArray(settings.globalPhones) ||
    settings.globalPhones.length < 1
  ) {
    errors.push('siteSettings: at least 1 globalPhone is required.');
  } else {
    for (const phone of settings.globalPhones) {
      if (phone.trim().length < 6) {
        errors.push(`siteSettings: globalPhone "${phone}" must have >= 6 chars.`);
      }
    }
  }
  const settingsRecord = settings as unknown as Record<string, unknown>;
  if ('dhaLicense' in settingsRecord && settingsRecord.dhaLicense !== undefined) {
    errors.push('siteSettings: dhaLicense must be omitted from seed data.');
  }
  if ('mohLicense' in settingsRecord && settingsRecord.mohLicense !== undefined) {
    errors.push('siteSettings: mohLicense must be omitted from seed data.');
  }
  if (
    settings.tabbyUrl !== undefined &&
    !sanitizeExternalHttpsUrl(settings.tabbyUrl)
  ) {
    errors.push('siteSettings: tabbyUrl must be a valid https:// URL.');
  }
  for (const link of settings.socialLinks) {
    if (!link._key.trim()) {
      errors.push('siteSettings: socialLink._key is required.');
    }
    if (!ALLOWED_SOCIAL_PLATFORMS.has(link.platform)) {
      errors.push(`siteSettings: invalid social platform "${link.platform}".`);
    }
    if (!sanitizeExternalHttpsUrl(link.url)) {
      errors.push(`siteSettings: social link "${link.url}" must use https://.`);
    }
  }
  assertNoSampleStringsRecursive(settings, 'siteSettings', errors);

  // 2. branches
  const branchIds = new Set<string>();
  for (const branch of plan.branches) {
    const label = `branch(${branch._id})`;
    registerId(branch._id, label);
    branchIds.add(branch._id);

    if (branch._type !== 'branch') {
      errors.push(`${label}: _type must be "branch".`);
    }
    if (!branch._id.startsWith('seed-branch-')) {
      errors.push(`${label}: _id must start with "seed-branch-".`);
    }
    if (branch.name.trim().length < 2) {
      errors.push(`${label}: name must have at least 2 characters.`);
    }
    validateSlug(branch.slug, label, errors);
    if (branch.address.trim().length < 10) {
      errors.push(`${label}: address must have at least 10 characters.`);
    }
    if (branch.map) {
      if (
        branch.map.latitude !== undefined &&
        (branch.map.latitude < -90 || branch.map.latitude > 90)
      ) {
        errors.push(`${label}: latitude must be between -90 and 90.`);
      }
      if (
        branch.map.longitude !== undefined &&
        (branch.map.longitude < -180 || branch.map.longitude > 180)
      ) {
        errors.push(`${label}: longitude must be between -180 and 180.`);
      }
      if (
        branch.map.embedUrl !== undefined &&
        !isTrustedGoogleMapsEmbedUrl(branch.map.embedUrl)
      ) {
        errors.push(`${label}: embedUrl must be a trusted Google Maps embed URL.`);
      }
    }
    if (!Array.isArray(branch.phones) || branch.phones.length < 1) {
      errors.push(`${label}: at least 1 phone number is required.`);
    } else {
      for (const phone of branch.phones) {
        if (phone.trim().length < 6) {
          errors.push(`${label}: phone "${phone}" must have >= 6 chars.`);
        }
      }
    }
    if (branch.whatsappNumber.trim().length < 8) {
      errors.push(`${label}: whatsappNumber must have >= 8 chars.`);
    }
    if (!Array.isArray(branch.hours) || branch.hours.length < 1) {
      errors.push(`${label}: at least 1 opening hours entry is required.`);
    } else {
      for (const item of branch.hours) {
        if (!item._key.trim() || !item.days.trim() || !item.hours.trim()) {
          errors.push(`${label}: hours items require _key, days, and hours.`);
        }
      }
    }
    if (typeof branch.active !== 'boolean') {
      errors.push(`${label}: active must be boolean.`);
    }
    assertNoSampleStringsRecursive(branch, label, errors);
  }

  // 3. services
  const serviceIds = new Set<string>();
  for (const service of plan.services) {
    const label = `service(${service._id})`;
    registerId(service._id, label);
    serviceIds.add(service._id);

    if (service._type !== 'service') {
      errors.push(`${label}: _type must be "service".`);
    }
    if (!service._id.startsWith('seed-service-')) {
      errors.push(`${label}: _id must start with "seed-service-".`);
    }
    if (service.title.trim().length < 2) {
      errors.push(`${label}: title must have at least 2 characters.`);
    }
    validateSlug(service.slug, label, errors);
    if (!ALLOWED_SERVICE_CATEGORIES.has(service.category)) {
      errors.push(`${label}: invalid category "${service.category}".`);
    }
    const summaryLen = service.summary.trim().length;
    if (summaryLen < 10 || summaryLen > 320) {
      errors.push(`${label}: summary length must be between 10 and 320 chars.`);
    }
    if (!Array.isArray(service.description) || service.description.length < 1) {
      errors.push(`${label}: at least 1 description block is required.`);
    } else {
      for (const block of service.description) {
        if (block._type !== 'block' || !block._key.trim()) {
          errors.push(`${label}: description block requires _type="block" and _key.`);
        }
        if (
          block.listItem !== undefined &&
          (typeof block.level !== 'number' ||
            !Number.isInteger(block.level) ||
            block.level < 1)
        ) {
          errors.push(
            `${label}: description list block requires integer level >= 1 when listItem is set.`,
          );
        }
        for (const span of block.children) {
          if (span._type !== 'span' || !span._key.trim()) {
            errors.push(`${label}: description span requires _type="span" and _key.`);
          }
        }
      }
    }
    if (
      !Array.isArray(service.treatmentDetails) ||
      service.treatmentDetails.length < 1
    ) {
      errors.push(`${label}: at least 1 treatmentDetails item is required.`);
    } else {
      const seenTreatmentDetails = new Set<string>();
      for (const item of service.treatmentDetails) {
        if (item._type !== 'treatmentItem') {
          errors.push(
            `${label}: treatmentDetails item must have _type="treatmentItem".`,
          );
        }
        if (!item._key.trim()) {
          errors.push(`${label}: treatmentDetails item requires a non-empty _key.`);
        }
        const trimmedTitle = item.title.trim();
        if (trimmedTitle.length < 2 || trimmedTitle.length > 160) {
          errors.push(
            `${label}: treatmentDetails title "${item.title}" must be between 2 and 160 characters.`,
          );
        }
        const dedupeKey = trimmedTitle.toLowerCase();
        if (dedupeKey && seenTreatmentDetails.has(dedupeKey)) {
          errors.push(
            `${label}: duplicate treatmentDetails title "${item.title}" (case-insensitive).`,
          );
        } else if (dedupeKey) {
          seenTreatmentDetails.add(dedupeKey);
        }
        if (item.description.trim().length < 10) {
          errors.push(
            `${label}: treatmentDetails description for "${item.title}" must have >= 10 characters.`,
          );
        }
      }
    }
    if (!Array.isArray(service.treatments) || service.treatments.length < 1) {
      errors.push(`${label}: at least 1 treatment is required.`);
    } else {
      const seenTreatments = new Set<string>();
      for (const treatment of service.treatments) {
        const trimmed = treatment.trim();
        if (trimmed.length < 2) {
          errors.push(`${label}: treatment "${treatment}" must have >= 2 chars.`);
        }
        const dedupeKey = trimmed.toLowerCase();
        if (dedupeKey && seenTreatments.has(dedupeKey)) {
          errors.push(
            `${label}: duplicate treatment "${treatment}" (case-insensitive).`,
          );
        } else if (dedupeKey) {
          seenTreatments.add(dedupeKey);
        }
      }
    }
    if (
      Array.isArray(service.treatmentDetails) &&
      Array.isArray(service.treatments) &&
      service.treatmentDetails.length > 0 &&
      service.treatments.length > 0
    ) {
      const expectedTitles = service.treatmentDetails.map((item) =>
        item.title.trim(),
      );
      const actualTitles = service.treatments.map((item) => item.trim());
      const hasMismatch =
        expectedTitles.length !== actualTitles.length ||
        expectedTitles.some((title, index) => actualTitles[index] !== title);
      if (hasMismatch) {
        errors.push(
          `${label}: treatments must stay synchronized 1:1 with treatmentDetails titles.`,
        );
      }
    }
    if (!Array.isArray(service.faqs) || service.faqs.length < 1) {
      errors.push(`${label}: at least 1 FAQ item is required.`);
    } else {
      for (const faq of service.faqs) {
        if (
          !faq._key.trim() ||
          faq.question.trim().length < 5 ||
          faq.answer.trim().length < 5
        ) {
          errors.push(`${label}: faq items require _key, question >= 5, and answer >= 5.`);
        }
      }
    }

    if ('mainImage' in service) {
      if (
        service.mainImage._type !== 'image' ||
        !service.mainImage.asset?._ref?.trim()
      ) {
        errors.push(`${label}: mainImage requires a valid asset._ref.`);
      }
      if (service.mainImage.alt.trim().length < 3) {
        errors.push(`${label}: mainImage.alt must have >= 3 characters.`);
      }
    } else {
      if (!service.mainImagePlan.localAssetPath.startsWith('public/images/')) {
        errors.push(
          `${label}: mainImagePlan.localAssetPath must be under public/images/.`,
        );
      }
      if (service.mainImagePlan.alt.trim().length < 3) {
        errors.push(`${label}: mainImagePlan.alt must have >= 3 characters.`);
      }
    }

    if (!Array.isArray(service.branches) || service.branches.length < 1) {
      errors.push(`${label}: at least 1 branch reference is required.`);
    } else {
      for (const branchRef of service.branches) {
        if (!branchRef._key.trim() || !branchIds.has(branchRef._ref)) {
          errors.push(`${label}: invalid branch reference "${branchRef._ref}".`);
        }
      }
    }
    if (!Number.isInteger(service.order) || service.order < 0) {
      errors.push(`${label}: order must be a non-negative integer.`);
    }
    assertNoSampleStringsRecursive(service, label, errors);
  }

  // 4. doctors
  for (const doctor of plan.doctors) {
    const label = `doctor(${doctor._id})`;
    registerId(doctor._id, label);

    if (doctor._type !== 'doctor') {
      errors.push(`${label}: _type must be "doctor".`);
    }
    if (!doctor._id.startsWith('seed-doctor-')) {
      errors.push(`${label}: _id must start with "seed-doctor-".`);
    }
    if (doctor.name.trim().length < 3) {
      errors.push(`${label}: name must have at least 3 characters.`);
    }
    validateSlug(doctor.slug, label, errors);

    if ('photo' in doctor) {
      if (
        doctor.photo._type !== 'image' ||
        !doctor.photo.asset?._ref?.trim()
      ) {
        errors.push(`${label}: photo requires a valid asset._ref.`);
      }
      if (doctor.photo.alt.trim().length < 3) {
        errors.push(`${label}: photo.alt must have >= 3 characters.`);
      }
      validateHotspot(doctor.photo.hotspot, label, errors);
    } else {
      if (!doctor.photoPlan.localAssetPath.startsWith('public/images/')) {
        errors.push(
          `${label}: photoPlan.localAssetPath must be under public/images/.`,
        );
      }
      if (doctor.photoPlan.alt.trim().length < 3) {
        errors.push(`${label}: photoPlan.alt must have >= 3 characters.`);
      }
      validateHotspot(doctor.photoPlan.hotspot, label, errors);
    }

    if (doctor.role.trim().length < 2) {
      errors.push(`${label}: role must have at least 2 characters.`);
    }
    if (!Array.isArray(doctor.specialties) || doctor.specialties.length < 1) {
      errors.push(`${label}: at least 1 specialty reference is required.`);
    } else {
      for (const specRef of doctor.specialties) {
        if (!specRef._key.trim() || !serviceIds.has(specRef._ref)) {
          errors.push(`${label}: invalid specialty reference "${specRef._ref}".`);
        }
      }
    }
    if (
      !Array.isArray(doctor.areasOfExpertise) ||
      doctor.areasOfExpertise.length < 1
    ) {
      errors.push(`${label}: at least 1 area of expertise is required.`);
    } else {
      const seenExpertise = new Set<string>();
      for (const area of doctor.areasOfExpertise) {
        const trimmed = area.trim();
        if (trimmed.length < 2 || trimmed.length > 160) {
          errors.push(
            `${label}: areasOfExpertise entry "${area}" must be between 2 and 160 characters.`,
          );
        }
        const dedupeKey = trimmed.toLowerCase();
        if (dedupeKey && seenExpertise.has(dedupeKey)) {
          errors.push(
            `${label}: duplicate areasOfExpertise entry "${area}" (case-insensitive).`,
          );
        } else if (dedupeKey) {
          seenExpertise.add(dedupeKey);
        }
      }
    }
    if (!Array.isArray(doctor.branches) || doctor.branches.length < 1) {
      errors.push(`${label}: at least 1 branch reference is required.`);
    } else {
      for (const branchRef of doctor.branches) {
        if (!branchRef._key.trim() || !branchIds.has(branchRef._ref)) {
          errors.push(`${label}: invalid branch reference "${branchRef._ref}".`);
        }
      }
    }
    if (!Array.isArray(doctor.languages) || doctor.languages.length < 1) {
      errors.push(`${label}: at least 1 language is required.`);
    } else {
      for (const lang of doctor.languages) {
        if (lang.trim().length < 2) {
          errors.push(`${label}: language "${lang}" must have >= 2 chars.`);
        }
      }
    }
    if (doctor.bio.trim().length < 10) {
      errors.push(`${label}: bio must have at least 10 characters.`);
    }
    if (!Number.isInteger(doctor.order) || doctor.order < 0) {
      errors.push(`${label}: order must be a non-negative integer.`);
    }
    if (typeof doctor.active !== 'boolean') {
      errors.push(`${label}: active must be boolean.`);
    }
    assertNoSampleStringsRecursive(doctor, label, errors);
  }

  // 5. offers
  for (const offer of plan.offers) {
    const label = `offer(${offer._id})`;
    registerId(offer._id, label);

    if (offer._type !== 'offer') {
      errors.push(`${label}: _type must be "offer".`);
    }
    if (!offer._id.startsWith('seed-offer-')) {
      errors.push(`${label}: _id must start with "seed-offer-".`);
    }
    if (offer.title.trim().length < 3) {
      errors.push(`${label}: title must have at least 3 characters.`);
    }
    validateSlug(offer.slug, label, errors);
    if (offer.description.trim().length < 10) {
      errors.push(`${label}: description must have at least 10 characters.`);
    }
    if (offer.priceBadge.trim().length < 2) {
      errors.push(`${label}: priceBadge must have at least 2 characters.`);
    }
    if (offer.service && !serviceIds.has(offer.service._ref)) {
      errors.push(`${label}: invalid service reference "${offer.service._ref}".`);
    }
    if (!Array.isArray(offer.branches) || offer.branches.length < 1) {
      errors.push(`${label}: at least 1 branch reference is required.`);
    } else {
      for (const branchRef of offer.branches) {
        if (!branchRef._key.trim() || !branchIds.has(branchRef._ref)) {
          errors.push(`${label}: invalid branch reference "${branchRef._ref}".`);
        }
      }
    }
    const offerRecord = offer as unknown as Record<string, unknown>;
    if (offerRecord.endsAt === null) {
      errors.push(`${label}: endsAt must be omitted instead of null.`);
    }
    if (offerRecord.startsAt === null) {
      errors.push(`${label}: startsAt must be omitted instead of null.`);
    }
    if (offer.startsAt !== undefined && Number.isNaN(Date.parse(offer.startsAt))) {
      errors.push(`${label}: startsAt must be a valid timestamp.`);
    }
    if (offer.endsAt !== undefined) {
      const endMs = Date.parse(offer.endsAt);
      if (Number.isNaN(endMs)) {
        errors.push(`${label}: endsAt must be a valid timestamp.`);
      } else if (offer.startsAt !== undefined) {
        const startMs = Date.parse(offer.startsAt);
        if (!Number.isNaN(startMs) && endMs < startMs) {
          errors.push(`${label}: endsAt must be on or after startsAt.`);
        }
      }
    }
    if (typeof offer.active !== 'boolean') {
      errors.push(`${label}: active must be boolean.`);
    }
    assertNoSampleStringsRecursive(offer, label, errors);
  }

  // 6. insurancePartners
  for (const partner of plan.insurancePartners) {
    const label = `insurancePartner(${partner._id})`;
    registerId(partner._id, label);

    if (partner._type !== 'insurancePartner') {
      errors.push(`${label}: _type must be "insurancePartner".`);
    }
    if (!partner._id.startsWith('seed-insurance-')) {
      errors.push(`${label}: _id must start with "seed-insurance-".`);
    }
    const idSuffix = partner._id.slice('seed-insurance-'.length);
    if (!idSuffix || !SEED_SLUG_VALUE_PATTERN.test(idSuffix)) {
      errors.push(
        `${label}: insurance _id suffix "${idSuffix}" must match /^[a-z0-9-]+$/.`,
      );
    }
    if (partner.name.trim().length < 2) {
      errors.push(`${label}: name must have at least 2 characters.`);
    }
    if (partner.coverageTier.trim().length < 2) {
      errors.push(`${label}: coverageTier must have at least 2 characters.`);
    }
    const partnerRecord = partner as unknown as Record<string, unknown>;
    if ('logo' in partnerRecord && partnerRecord.logo !== undefined) {
      errors.push(`${label}: logo must be omitted in clinic seed.`);
    }
    if (!Number.isInteger(partner.order) || partner.order < 0) {
      errors.push(`${label}: order must be a non-negative integer.`);
    }
    if (typeof partner.active !== 'boolean') {
      errors.push(`${label}: active must be boolean.`);
    }
    assertNoSampleStringsRecursive(partner, label, errors);
  }

  return {
    ok: errors.length === 0,
    errors,
  };
}

function createRealSanitySeedClient(): {
  readonly client: SanitySeedClient;
  readonly writeToken: string;
} {
  const publicEnv = getSanityPublicEnv();
  const writeToken = getSanityWriteToken();

  if (!isValidSanityProjectId(publicEnv.projectId)) {
    throw new Error(
      'Missing or invalid NEXT_PUBLIC_SANITY_PROJECT_ID. Set it in local .env.local before running --apply or --rollback.',
    );
  }

  if (!isValidSanityDataset(publicEnv.dataset)) {
    throw new Error(
      'Missing or invalid NEXT_PUBLIC_SANITY_DATASET. Set it in local .env.local before running --apply or --rollback.',
    );
  }

  if (!writeToken) {
    throw new Error(
      'Missing SANITY_API_WRITE_TOKEN. Add a temporary write token to local .env.local (never Vercel) and revoke it after seeding.',
    );
  }

  const rawClient = createClient({
    projectId: publicEnv.projectId,
    dataset: publicEnv.dataset,
    apiVersion: publicEnv.apiVersion,
    token: writeToken,
    useCdn: false,
  });

  const client: SanitySeedClient = {
    fetch: <T>(query: string, params?: Record<string, unknown>) =>
      rawClient.fetch<T>(query, params ?? {}),
    transaction: () => {
      const tx = rawClient.transaction();
      const wrapper: SanitySeedTransaction = {
        createOrReplace(doc) {
          tx.createOrReplace({ ...doc } as Record<string, unknown> & {
            _id: string;
            _type: string;
          });
          return wrapper;
        },
        delete(documentId) {
          tx.delete(documentId);
          return wrapper;
        },
        commit() {
          return tx.commit();
        },
      };
      return wrapper;
    },
    assets: {
      upload: (assetType, body, options) =>
        rawClient.assets.upload(assetType, body, options),
    },
  };

  return { client, writeToken };
}

function chunkArray<T>(
  items: readonly T[],
  chunkSize: number,
): readonly (readonly T[])[] {
  const chunks: T[][] = [];
  for (let index = 0; index < items.length; index += chunkSize) {
    chunks.push(items.slice(index, index + chunkSize));
  }
  return chunks;
}

function computeSha1Hex(buffer: Buffer): string {
  return createHash('sha1').update(buffer).digest('hex');
}

async function resolveOrUploadLocalImageBySha1(
  client: SanitySeedClient,
  imageFile: ValidatedLocalImageFile,
  sha1Cache: Map<string, string>,
  counters: { uploaded: number; reused: number },
): Promise<string> {
  const buffer = await readFile(imageFile.absolutePath);
  const sha1 = computeSha1Hex(buffer);

  const cachedId = sha1Cache.get(sha1);
  if (cachedId) {
    counters.reused += 1;
    return cachedId;
  }

  const existingAssetId = await client.fetch<string | null>(
    '*[_type == "sanity.imageAsset" && sha1hash == $sha1][0]._id',
    { sha1 },
  );

  if (
    typeof existingAssetId === 'string' &&
    existingAssetId.trim().length > 0
  ) {
    sha1Cache.set(sha1, existingAssetId);
    counters.reused += 1;
    return existingAssetId;
  }

  const uploaded = await client.assets.upload('image', buffer, {
    filename: imageFile.filename,
    contentType: imageFile.contentType,
  });

  sha1Cache.set(sha1, uploaded._id);
  counters.uploaded += 1;
  return uploaded._id;
}

async function commitDocumentsInBatches(
  client: SanitySeedClient,
  documents: readonly SeedFinalDocument[],
): Promise<void> {
  for (const batch of chunkArray(documents, COMMIT_BATCH_SIZE)) {
    const tx = client.transaction();
    for (const doc of batch) {
      tx.createOrReplace(doc);
    }
    await tx.commit();
  }
}

async function deleteSeededTypeSafely(
  client: SanitySeedClient,
  docType: 'offer' | 'insurancePartner' | 'doctor' | 'service' | 'branch',
  idPrefix: string,
): Promise<{ readonly deleted: number; readonly skippedReferenced: number }> {
  const allSeedIds = await client.fetch<readonly string[]>(
    `*[_type == "${docType}" && string::startsWith(_id, "${idPrefix}")]._id`,
  );
  const unreferencedSeedIds = await client.fetch<readonly string[]>(
    `*[_type == "${docType}" && string::startsWith(_id, "${idPrefix}") && count(*[references(^._id)]) == 0]._id`,
  );

  for (const batch of chunkArray(unreferencedSeedIds, COMMIT_BATCH_SIZE)) {
    const tx = client.transaction();
    for (const id of batch) {
      tx.delete(id);
    }
    await tx.commit();
  }

  return {
    deleted: unreferencedSeedIds.length,
    skippedReferenced: Math.max(
      0,
      allSeedIds.length - unreferencedSeedIds.length,
    ),
  };
}

function emptyRollbackCounts(): SeedRollbackTypeCounts {
  return {
    offers: 0,
    insurancePartners: 0,
    doctors: 0,
    services: 0,
    branches: 0,
  };
}

function emptyDocumentCounts(): SeedDocumentCounts {
  return {
    siteSettings: 0,
    branches: 0,
    services: 0,
    doctors: 0,
    offers: 0,
    insurancePartners: 0,
    total: 0,
  };
}

function computePlanCounts(
  plan: ClinicSeedPlan,
  scope: { readonly onlyDoctors?: boolean; readonly onlyServices?: boolean } = {},
): SeedDocumentCounts {
  if (scope.onlyDoctors) {
    const doctors = plan.doctors.length;
    return {
      siteSettings: 0,
      branches: 0,
      services: 0,
      doctors,
      offers: 0,
      insurancePartners: 0,
      total: doctors,
    };
  }

  if (scope.onlyServices) {
    const services = plan.services.length;
    return {
      siteSettings: 0,
      branches: 0,
      services,
      doctors: 0,
      offers: 0,
      insurancePartners: 0,
      total: services,
    };
  }

  const siteSettings = 1;
  const branches = plan.branches.length;
  const services = plan.services.length;
  const doctors = plan.doctors.length;
  const offers = plan.offers.length;
  const insurancePartners = plan.insurancePartners.length;

  return {
    siteSettings,
    branches,
    services,
    doctors,
    offers,
    insurancePartners,
    total:
      siteSettings +
      branches +
      services +
      doctors +
      offers +
      insurancePartners,
  };
}

/**
 * Executes the idempotent 7DMC clinic seed in one of 3 explicit modes:
 * - `dry-run` (default, zero Sanity writes, works without .env.local; supports `--only-doctors` or `--only-services`)
 * - `apply` (requires `--confirm-backup` + Sanity credentials; strict reference order; supports `--only-doctors` or `--only-services`)
 * - `rollback` (requires `--confirm-rollback` + Sanity credentials; strict reverse order, unreferenced only; incompatible with `--only-doctors` and `--only-services`)
 */
export async function runClinicSeed(
  options: ClinicSeedRunnerOptions,
): Promise<ClinicSeedRunSummary> {
  const secretsToRedact: (string | undefined)[] = [getSanityWriteToken()];
  const logInfo = (msg: string): void => {
    options.logger?.info(redactSecret(msg, secretsToRedact));
  };
  const onlyDoctors = options.onlyDoctors === true;
  const onlyServices = options.onlyServices === true;

  try {
    if (onlyDoctors && onlyServices) {
      throw new Error(
        'Cannot combine --only-doctors with --only-services. Pass at most one scoped filter flag.',
      );
    }

    if (options.mode === 'rollback' && onlyDoctors) {
      throw new Error(
        'Cannot combine --rollback with --only-doctors. Use --rollback --confirm-rollback for full reverse rollback.',
      );
    }

    if (options.mode === 'rollback' && onlyServices) {
      throw new Error(
        'Cannot combine --rollback with --only-services. Use --rollback --confirm-rollback for full reverse rollback.',
      );
    }

    if (options.mode === 'rollback') {
      if (!options.confirmRollback) {
        throw new Error(
          'Rollback aborted: pass --confirm-rollback explicitly to delete unreferenced seed documents (seed-offer-*, seed-insurance-*, seed-doctor-*, seed-service-*, seed-branch-*).',
        );
      }

      const client =
        options.sanityClient ??
        (() => {
          const created = createRealSanitySeedClient();
          secretsToRedact.push(created.writeToken);
          return created.client;
        })();

      // Strict reverse referential order using uniform prefix + zero-references GROQ guard.
      // `siteSettings` is deliberately preserved; restore it via `sanity datasets import --replace`.
      const offersRes = await deleteSeededTypeSafely(
        client,
        'offer',
        'seed-offer-',
      );
      const insuranceRes = await deleteSeededTypeSafely(
        client,
        'insurancePartner',
        'seed-insurance-',
      );
      const doctorsRes = await deleteSeededTypeSafely(
        client,
        'doctor',
        'seed-doctor-',
      );
      const servicesRes = await deleteSeededTypeSafely(
        client,
        'service',
        'seed-service-',
      );
      const branchesRes = await deleteSeededTypeSafely(
        client,
        'branch',
        'seed-branch-',
      );

      const deletedCounts: SeedRollbackTypeCounts = {
        offers: offersRes.deleted,
        insurancePartners: insuranceRes.deleted,
        doctors: doctorsRes.deleted,
        services: servicesRes.deleted,
        branches: branchesRes.deleted,
      };
      const skippedReferencedCounts: SeedRollbackTypeCounts = {
        offers: offersRes.skippedReferenced,
        insurancePartners: insuranceRes.skippedReferenced,
        doctors: doctorsRes.skippedReferenced,
        services: servicesRes.skippedReferenced,
        branches: branchesRes.skippedReferenced,
      };

      const totalDeleted =
        deletedCounts.offers +
        deletedCounts.insurancePartners +
        deletedCounts.doctors +
        deletedCounts.services +
        deletedCounts.branches;

      logInfo(
        `Clinic seed rollback complete: deleted ${totalDeleted} unreferenced seed documents (siteSettings preserved; restore from backup if needed).`,
      );

      return {
        mode: 'rollback',
        counts: emptyDocumentCounts(),
        uniqueLocalImagesCount: 0,
        uploadedAssetsCount: 0,
        reusedAssetsCount: 0,
        deletedCounts,
        skippedReferencedCounts,
        warnings: [],
      };
    }

    if (options.mode === 'apply' && !options.confirmBackup) {
      throw new Error(
        'Apply aborted: export a Sanity dataset backup first and pass --confirm-backup explicitly.',
      );
    }

    const repoRoot = options.repoRootDir ?? process.cwd();
    const plan = buildClinicSeedPlan();
    const validation = validateSeedDocuments(plan);

    if (!validation.ok) {
      throw new Error(
        `Clinic seed validation failed (${validation.errors.length} issues): ${validation.errors.slice(0, 5).join(' | ')}`,
      );
    }

    // Validate every referenced local image file exists on disk under public/images/ with allowed raster MIME.
    const uniqueImageFiles = new Map<string, ValidatedLocalImageFile>();
    const requiredImagePaths = onlyDoctors
      ? plan.doctors.map((doctor) => doctor.photoPlan.localAssetPath)
      : onlyServices
        ? plan.services.map((service) => service.mainImagePlan.localAssetPath)
        : [
            ...plan.services.map((service) => service.mainImagePlan.localAssetPath),
            ...plan.doctors.map((doctor) => doctor.photoPlan.localAssetPath),
          ];

    for (const imagePath of requiredImagePaths) {
      if (!uniqueImageFiles.has(imagePath)) {
        const validated = await resolveAndValidateLocalImageFile(
          imagePath,
          repoRoot,
        );
        uniqueImageFiles.set(imagePath, validated);
      }
    }

    const counts = computePlanCounts(plan, { onlyDoctors, onlyServices });

    if (options.mode === 'dry-run') {
      logInfo(
        onlyDoctors
          ? `[dry-run --only-doctors] Validated ${counts.doctors} doctor documents and ${uniqueImageFiles.size} unique local doctor portraits. Zero writes performed.`
          : onlyServices
            ? `[dry-run --only-services] Validated ${counts.services} service documents and ${uniqueImageFiles.size} unique local service images. Zero writes performed.`
            : `[dry-run] Validated ${counts.total} clinic documents (${counts.siteSettings} siteSettings, ${counts.branches} branches, ${counts.services} services, ${counts.doctors} doctors, ${counts.offers} offers, ${counts.insurancePartners} insurancePartners) and ${uniqueImageFiles.size} unique local images. Zero writes performed.`,
      );

      return {
        mode: 'dry-run',
        counts,
        uniqueLocalImagesCount: uniqueImageFiles.size,
        uploadedAssetsCount: 0,
        reusedAssetsCount: 0,
        deletedCounts: emptyRollbackCounts(),
        skippedReferencedCounts: emptyRollbackCounts(),
        warnings: [],
      };
    }

    // Apply mode
    const client =
      options.sanityClient ??
      (() => {
        const created = createRealSanitySeedClient();
        secretsToRedact.push(created.writeToken);
        return created.client;
      })();

    const sha1Cache = new Map<string, string>();
    const assetCounters = { uploaded: 0, reused: 0 };

    if (onlyDoctors) {
      // Anti-orphan check: verify all referenced branch & service documents already exist
      // in Sanity BEFORE resolving or uploading any doctor portrait image.
      const requiredReferenceIds = Array.from(
        new Set<string>([
          ...plan.doctors.flatMap((doctor) =>
            doctor.branches.map((branchRef) => branchRef._ref),
          ),
          ...plan.doctors.flatMap((doctor) =>
            doctor.specialties.map((serviceRef) => serviceRef._ref),
          ),
        ]),
      ).sort();

      const existingReferenceIds = await client.fetch<readonly string[]>(
        '*[_id in $ids && _type in ["branch", "service"]]._id',
        { ids: requiredReferenceIds },
      );
      const existingReferenceSet = new Set(
        Array.isArray(existingReferenceIds) ? existingReferenceIds : [],
      );
      const missingReferenceIds = requiredReferenceIds.filter(
        (refId) => !existingReferenceSet.has(refId),
      );

      if (missingReferenceIds.length > 0) {
        throw new Error(
          `Apply --only-doctors aborted: missing referenced branch/service documents in Sanity (${missingReferenceIds.join(', ')}). Run full clinic seed first.`,
        );
      }

      const finalDoctors: SeedDoctorDocument[] = [];
      for (const draft of plan.doctors) {
        const imageFile = uniqueImageFiles.get(draft.photoPlan.localAssetPath);
        if (!imageFile) {
          throw new Error(
            `Missing validated local image file for doctor "${draft._id}".`,
          );
        }
        const assetRef = await resolveOrUploadLocalImageBySha1(
          client,
          imageFile,
          sha1Cache,
          assetCounters,
        );
        finalDoctors.push(buildFinalDoctorDocument(draft, assetRef));
      }

      const finalValidation = validateSeedDocuments({
        ...plan,
        doctors: finalDoctors,
      });
      if (!finalValidation.ok) {
        throw new Error(
          `Final clinic seed validation failed (${finalValidation.errors.length} issues): ${finalValidation.errors.slice(0, 5).join(' | ')}`,
        );
      }

      await commitDocumentsInBatches(client, finalDoctors);

      logInfo(
        `Applied ${counts.doctors} doctor documents via --only-doctors (assets uploaded: ${assetCounters.uploaded}, reused: ${assetCounters.reused}).`,
      );

      return {
        mode: 'apply',
        counts,
        uniqueLocalImagesCount: uniqueImageFiles.size,
        uploadedAssetsCount: assetCounters.uploaded,
        reusedAssetsCount: assetCounters.reused,
        deletedCounts: emptyRollbackCounts(),
        skippedReferencedCounts: emptyRollbackCounts(),
        warnings: [],
      };
    }

    if (onlyServices) {
      // Anti-orphan check: verify all referenced branch documents already exist
      // in Sanity BEFORE resolving or uploading any service image.
      const requiredBranchIds = Array.from(
        new Set<string>(
          plan.services.flatMap((service) =>
            service.branches.map((branchRef) => branchRef._ref),
          ),
        ),
      ).sort();

      const existingBranchIds = await client.fetch<readonly string[]>(
        '*[_id in $ids && _type == "branch"]._id',
        { ids: requiredBranchIds },
      );
      const existingBranchSet = new Set(
        Array.isArray(existingBranchIds) ? existingBranchIds : [],
      );
      const missingBranchIds = requiredBranchIds.filter(
        (refId) => !existingBranchSet.has(refId),
      );

      if (missingBranchIds.length > 0) {
        throw new Error(
          `Apply --only-services aborted: missing referenced branch documents in Sanity (${missingBranchIds.join(', ')}). Run full clinic seed first.`,
        );
      }

      const finalServices: SeedServiceDocument[] = [];
      for (const draft of plan.services) {
        const imageFile = uniqueImageFiles.get(draft.mainImagePlan.localAssetPath);
        if (!imageFile) {
          throw new Error(
            `Missing validated local image file for service "${draft._id}".`,
          );
        }
        const assetRef = await resolveOrUploadLocalImageBySha1(
          client,
          imageFile,
          sha1Cache,
          assetCounters,
        );
        finalServices.push(buildFinalServiceDocument(draft, assetRef));
      }

      const finalValidation = validateSeedDocuments({
        ...plan,
        services: finalServices,
      });
      if (!finalValidation.ok) {
        throw new Error(
          `Final clinic seed validation failed (${finalValidation.errors.length} issues): ${finalValidation.errors.slice(0, 5).join(' | ')}`,
        );
      }

      await commitDocumentsInBatches(client, finalServices);

      logInfo(
        `Applied ${counts.services} service documents via --only-services (assets uploaded: ${assetCounters.uploaded}, reused: ${assetCounters.reused}).`,
      );

      return {
        mode: 'apply',
        counts,
        uniqueLocalImagesCount: uniqueImageFiles.size,
        uploadedAssetsCount: assetCounters.uploaded,
        reusedAssetsCount: assetCounters.reused,
        deletedCounts: emptyRollbackCounts(),
        skippedReferencedCounts: emptyRollbackCounts(),
        warnings: [],
      };
    }

    const finalServices: SeedServiceDocument[] = [];
    for (const draft of plan.services) {
      const imageFile = uniqueImageFiles.get(draft.mainImagePlan.localAssetPath);
      if (!imageFile) {
        throw new Error(
          `Missing validated local image file for service "${draft._id}".`,
        );
      }
      const assetRef = await resolveOrUploadLocalImageBySha1(
        client,
        imageFile,
        sha1Cache,
        assetCounters,
      );
      finalServices.push(buildFinalServiceDocument(draft, assetRef));
    }

    const finalDoctors: SeedDoctorDocument[] = [];
    for (const draft of plan.doctors) {
      const imageFile = uniqueImageFiles.get(draft.photoPlan.localAssetPath);
      if (!imageFile) {
        throw new Error(
          `Missing validated local image file for doctor "${draft._id}".`,
        );
      }
      const assetRef = await resolveOrUploadLocalImageBySha1(
        client,
        imageFile,
        sha1Cache,
        assetCounters,
      );
      finalDoctors.push(buildFinalDoctorDocument(draft, assetRef));
    }

    const resolvedDocs: ClinicSeedResolvedDocuments = {
      siteSettings: plan.siteSettings,
      branches: plan.branches,
      services: finalServices,
      doctors: finalDoctors,
      offers: plan.offers,
      insurancePartners: plan.insurancePartners,
    };

    const finalValidation = validateSeedDocuments(resolvedDocs);
    if (!finalValidation.ok) {
      throw new Error(
        `Final clinic seed validation failed (${finalValidation.errors.length} issues): ${finalValidation.errors.slice(0, 5).join(' | ')}`,
      );
    }

    // Strict strong-reference commit order:
    // siteSettings -> branch -> service -> doctor -> offer -> insurancePartner
    await commitDocumentsInBatches(client, [resolvedDocs.siteSettings]);
    await commitDocumentsInBatches(client, resolvedDocs.branches);
    await commitDocumentsInBatches(client, resolvedDocs.services);
    await commitDocumentsInBatches(client, resolvedDocs.doctors);
    await commitDocumentsInBatches(client, resolvedDocs.offers);
    await commitDocumentsInBatches(client, resolvedDocs.insurancePartners);

    logInfo(
      `Applied ${counts.total} clinic documents (assets uploaded: ${assetCounters.uploaded}, reused: ${assetCounters.reused}).`,
    );

    return {
      mode: 'apply',
      counts,
      uniqueLocalImagesCount: uniqueImageFiles.size,
      uploadedAssetsCount: assetCounters.uploaded,
      reusedAssetsCount: assetCounters.reused,
      deletedCounts: emptyRollbackCounts(),
      skippedReferencedCounts: emptyRollbackCounts(),
      warnings: [],
    };
  } catch (error) {
    throw new Error(formatSafeError(error, secretsToRedact));
  }
}
