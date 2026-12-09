import { buildSanityImageUrl, type RawSanityImageSource } from './image';
import type {
  BlogCategory,
  Branch,
  BranchHours,
  BranchRef,
  CmsImage,
  CmsImageCrop,
  CmsImageHotspot,
  Doctor,
  DoctorRef,
  InsurancePartner,
  Offer,
  PortableTextBlock,
  Post,
  PostSeo,
  Service,
  ServiceCategory,
  ServiceFaq,
  ServiceRef,
  ServiceTreatmentItem,
  SiteSettings,
  SocialLink,
  SocialPlatform,
} from './types';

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

function normalizeText(value: unknown, fallback = ''): string {
  if (typeof value !== 'string') {
    return fallback;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

function normalizeNullableText(value: unknown): string | null {
  const normalized = normalizeText(value);
  return normalized.length > 0 ? normalized : null;
}

function normalizeStringArray(values: unknown): readonly string[] {
  if (!Array.isArray(values)) {
    return [];
  }

  return values
    .map((item) => normalizeText(item))
    .filter((item) => item.length > 0);
}

function normalizeNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function normalizeNullableNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

export function sanitizeHttpsUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') {
    return null;
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') {
      return null;
    }

    return parsed.toString();
  } catch {
    return null;
  }
}

export function sanitizeGoogleMapsEmbedUrl(raw: unknown): string | null {
  const safeHttps = sanitizeHttpsUrl(raw);
  if (!safeHttps) {
    return null;
  }

  const parsed = new URL(safeHttps);

  if (parsed.origin === 'https://www.google.com') {
    if (
      parsed.pathname === '/maps/embed' ||
      parsed.pathname.startsWith('/maps/embed/')
    ) {
      return safeHttps;
    }
    return null;
  }

  if (parsed.origin === 'https://maps.google.com') {
    return safeHttps;
  }

  return null;
}

export function isOfferActiveAt(
  offer: Pick<Offer, 'active' | 'startsAt' | 'endsAt'>,
  now: Date = new Date(),
): boolean {
  if (!offer.active) {
    return false;
  }

  const nowMs = now.getTime();
  if (Number.isNaN(nowMs)) {
    return false;
  }

  if (offer.startsAt) {
    const startMs = Date.parse(offer.startsAt);
    if (Number.isNaN(startMs) || nowMs < startMs) {
      return false;
    }
  }

  if (offer.endsAt) {
    const endMs = Date.parse(offer.endsAt);
    if (Number.isNaN(endMs) || nowMs > endMs) {
      return false;
    }
  }

  return true;
}

function mapHotspot(
  raw: Partial<CmsImageHotspot> | null | undefined,
): CmsImageHotspot | null {
  if (
    !raw ||
    typeof raw.x !== 'number' ||
    typeof raw.y !== 'number' ||
    typeof raw.width !== 'number' ||
    typeof raw.height !== 'number'
  ) {
    return null;
  }

  return {
    x: raw.x,
    y: raw.y,
    width: raw.width,
    height: raw.height,
  };
}

function mapCrop(
  raw: Partial<CmsImageCrop> | null | undefined,
): CmsImageCrop | null {
  if (
    !raw ||
    typeof raw.top !== 'number' ||
    typeof raw.bottom !== 'number' ||
    typeof raw.left !== 'number' ||
    typeof raw.right !== 'number'
  ) {
    return null;
  }

  return {
    top: raw.top,
    bottom: raw.bottom,
    left: raw.left,
    right: raw.right,
  };
}

export function mapCmsImage(
  raw: RawSanityImageSource | null | undefined,
): CmsImage | null {
  if (!raw || !raw.asset) {
    return null;
  }

  const assetRef =
    normalizeNullableText(raw.asset._ref) ?? normalizeNullableText(raw.asset._id);
  const directUrl = sanitizeHttpsUrl(raw.asset.url);
  const url = buildSanityImageUrl(raw) ?? directUrl;

  if (!assetRef && !url) {
    return null;
  }

  return {
    url,
    alt: normalizeText(raw.alt),
    width: normalizeNullableNumber(raw.dimensions?.width),
    height: normalizeNullableNumber(raw.dimensions?.height),
    hotspot: mapHotspot(raw.hotspot),
    crop: mapCrop(raw.crop),
    assetRef,
  };
}

function mapPortableText(raw: unknown): readonly PortableTextBlock[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  return raw
    .filter(
      (item): item is Record<string, unknown> =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as { _type?: unknown })._type === 'string',
    )
    .map((block) => {
      if (!Array.isArray(block.markDefs)) {
        return { ...block, _type: String(block._type) };
      }

      const sanitizedMarkDefs = block.markDefs.map((mark) => {
        if (
          typeof mark === 'object' &&
          mark !== null &&
          (mark as { _type?: unknown })._type === 'link'
        ) {
          const safeHref = sanitizeHttpsUrl((mark as { href?: unknown }).href);
          return { ...mark, href: safeHref };
        }
        return mark;
      });

      return {
        ...block,
        _type: String(block._type),
        markDefs: sanitizedMarkDefs,
      };
    });
}

function mapBranchRefs(raw: unknown): readonly BranchRef[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  return raw
    .filter(
      (item): item is Record<string, unknown> =>
        typeof item === 'object' && item !== null,
    )
    .map((item) => ({
      id: normalizeText(item._id),
      name: normalizeText(item.name),
      slug: normalizeText(item.slug),
    }))
    .filter((item) => item.id.length > 0 && item.slug.length > 0);
}

function mapServiceCategory(raw: unknown): ServiceCategory {
  if (typeof raw === 'string' && ALLOWED_SERVICE_CATEGORIES.has(raw)) {
    return raw as ServiceCategory;
  }

  return 'medical';
}

function mapServiceRef(raw: unknown): ServiceRef | null {
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }

  const record = raw as Record<string, unknown>;
  const id = normalizeText(record._id);
  const slug = normalizeText(record.slug);
  if (!id || !slug) {
    return null;
  }

  return {
    id,
    title: normalizeText(record.title),
    slug,
    category: mapServiceCategory(record.category),
  };
}

function mapServiceRefs(raw: unknown): readonly ServiceRef[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  return raw
    .map((item) => mapServiceRef(item))
    .filter((item): item is ServiceRef => item !== null);
}

export function mapSiteSettings(raw: unknown): SiteSettings | null {
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }

  const record = raw as Record<string, unknown>;
  const socialLinks: SocialLink[] = Array.isArray(record.socialLinks)
    ? record.socialLinks
        .filter(
          (item): item is Record<string, unknown> =>
            typeof item === 'object' && item !== null,
        )
        .map((item) => {
          const platform = normalizeText(item.platform);
          const url = sanitizeHttpsUrl(item.url);
          if (!ALLOWED_SOCIAL_PLATFORMS.has(platform) || !url) {
            return null;
          }
          return {
            platform: platform as SocialPlatform,
            url,
          };
        })
        .filter((item): item is SocialLink => item !== null)
    : [];

  return {
    officialName: normalizeText(
      record.officialName,
      '7 Dimensions Medical Centre',
    ),
    shortName: normalizeText(record.shortName, '7DMC'),
    globalPhones: normalizeStringArray(record.globalPhones),
    dhaLicense: normalizeNullableText(record.dhaLicense),
    mohLicense: normalizeNullableText(record.mohLicense),
    tabbyUrl: sanitizeHttpsUrl(record.tabbyUrl),
    socialLinks,
  };
}

export function mapBranch(raw: unknown): Branch | null {
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }

  const record = raw as Record<string, unknown>;
  const id = normalizeText(record._id);
  const name = normalizeText(record.name);
  const slug = normalizeText(record.slug);

  if (!id || !name || !slug) {
    return null;
  }

  const rawMap =
    typeof record.map === 'object' && record.map !== null
      ? (record.map as Record<string, unknown>)
      : {};

  const hours: BranchHours[] = Array.isArray(record.hours)
    ? record.hours
        .filter(
          (item): item is Record<string, unknown> =>
            typeof item === 'object' && item !== null,
        )
        .map((item) => ({
          days: normalizeText(item.days),
          hours: normalizeText(item.hours),
        }))
        .filter((item) => item.days.length > 0 && item.hours.length > 0)
    : [];

  return {
    id,
    name,
    slug,
    address: normalizeText(record.address),
    map: {
      latitude: normalizeNullableNumber(rawMap.latitude),
      longitude: normalizeNullableNumber(rawMap.longitude),
      embedUrl: sanitizeGoogleMapsEmbedUrl(rawMap.embedUrl),
    },
    phones: normalizeStringArray(record.phones),
    whatsappNumber: normalizeText(record.whatsappNumber),
    hours,
    active: record.active !== false,
  };
}

function mapServiceTreatmentDetails(raw: unknown): readonly ServiceTreatmentItem[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const seenTitles = new Set<string>();
  const items: ServiceTreatmentItem[] = [];

  for (const entry of raw) {
    if (typeof entry !== 'object' || entry === null) {
      continue;
    }

    const record = entry as Record<string, unknown>;
    const title = normalizeText(record.title);
    if (title.length === 0) {
      continue;
    }

    const dedupeKey = title.toLowerCase();
    if (seenTitles.has(dedupeKey)) {
      continue;
    }

    seenTitles.add(dedupeKey);
    items.push({
      title,
      description: normalizeText(record.description),
    });
  }

  return items;
}

export function mapService(raw: unknown): Service | null {
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }

  const record = raw as Record<string, unknown>;
  const id = normalizeText(record._id);
  const title = normalizeText(record.title);
  const slug = normalizeText(record.slug);

  if (!id || !title || !slug) {
    return null;
  }

  const treatmentDetails = mapServiceTreatmentDetails(record.treatmentDetails);
  const treatments =
    treatmentDetails.length > 0
      ? treatmentDetails.map((item) => item.title)
      : normalizeStringArray(record.treatments);

  const faqs: ServiceFaq[] = Array.isArray(record.faqs)
    ? record.faqs
        .filter(
          (item): item is Record<string, unknown> =>
            typeof item === 'object' && item !== null,
        )
        .map((item) => ({
          question: normalizeText(item.question),
          answer: normalizeText(item.answer),
        }))
        .filter((item) => item.question.length > 0 && item.answer.length > 0)
    : [];

  return {
    id,
    title,
    slug,
    category: mapServiceCategory(record.category),
    summary: normalizeText(record.summary),
    description: mapPortableText(record.description),
    treatmentDetails,
    treatments,
    faqs,
    mainImage: mapCmsImage(record.mainImage as RawSanityImageSource | undefined),
    branches: mapBranchRefs(record.branches),
    featured: Boolean(record.featured),
    order: normalizeNumber(record.order, 0),
  };
}

export function mapDoctor(raw: unknown): Doctor | null {
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }

  const record = raw as Record<string, unknown>;
  const id = normalizeText(record._id);
  const name = normalizeText(record.name);
  const slug = normalizeText(record.slug);

  if (!id || !name || !slug) {
    return null;
  }

  return {
    id,
    name,
    slug,
    photo: mapCmsImage(record.photo as RawSanityImageSource | undefined),
    role: normalizeText(record.role),
    specialties: mapServiceRefs(record.specialties),
    areasOfExpertise: normalizeStringArray(record.areasOfExpertise),
    branches: mapBranchRefs(record.branches),
    languages: normalizeStringArray(record.languages),
    bio: normalizeText(record.bio),
    order: normalizeNumber(record.order, 0),
    active: record.active !== false,
  };
}

function mapDoctorRef(raw: unknown): DoctorRef | null {
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }

  const record = raw as Record<string, unknown>;
  const id = normalizeText(record._id);
  const name = normalizeText(record.name);
  const slug = normalizeText(record.slug);

  if (!id || !name || !slug) {
    return null;
  }

  return {
    id,
    name,
    slug,
    role: normalizeText(record.role),
    photo: mapCmsImage(record.photo as RawSanityImageSource | undefined),
  };
}

export function mapOffer(raw: unknown): Offer | null {
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }

  const record = raw as Record<string, unknown>;
  const id = normalizeText(record._id);
  const title = normalizeText(record.title);
  const slug = normalizeText(record.slug);

  if (!id || !title || !slug) {
    return null;
  }

  return {
    id,
    title,
    slug,
    description: normalizeText(record.description),
    priceBadge: normalizeText(record.priceBadge),
    service: mapServiceRef(record.service),
    branches: mapBranchRefs(record.branches),
    startsAt: normalizeNullableText(record.startsAt),
    endsAt: normalizeNullableText(record.endsAt),
    active: record.active === true,
  };
}

export function mapInsurancePartner(raw: unknown): InsurancePartner | null {
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }

  const record = raw as Record<string, unknown>;
  const id = normalizeText(record._id);
  const name = normalizeText(record.name);

  if (!id || !name) {
    return null;
  }

  return {
    id,
    name,
    logo: mapCmsImage(record.logo as RawSanityImageSource | undefined),
    coverageTier: normalizeText(record.coverageTier),
    order: normalizeNumber(record.order, 0),
    active: record.active !== false,
  };
}

export function mapBlogCategory(raw: unknown): BlogCategory | null {
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }

  const record = raw as Record<string, unknown>;
  const id = normalizeText(record._id);
  const name = normalizeText(record.name);
  const slug = normalizeText(record.slug);

  if (!id || !name || !slug) {
    return null;
  }

  return {
    id,
    name,
    slug,
    description: normalizeText(record.description),
  };
}

export function mapPost(raw: unknown): Post | null {
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }

  const record = raw as Record<string, unknown>;
  const id = normalizeText(record._id);
  const title = normalizeText(record.title);
  const slug = normalizeText(record.slug);

  if (!id || !title || !slug) {
    return null;
  }

  const rawSeo =
    typeof record.seo === 'object' && record.seo !== null
      ? (record.seo as Record<string, unknown>)
      : null;

  const seo: PostSeo | null = rawSeo
    ? {
        metaTitle: normalizeNullableText(rawSeo.metaTitle),
        metaDescription: normalizeNullableText(rawSeo.metaDescription),
      }
    : null;

  const rawReadTime = normalizeNumber(record.readTimeMinutes, 1);

  return {
    id,
    title,
    slug,
    coverImage: mapCmsImage(
      record.coverImage as RawSanityImageSource | undefined,
    ),
    excerpt: normalizeText(record.excerpt),
    body: mapPortableText(record.body),
    category: mapBlogCategory(record.category),
    author: mapDoctorRef(record.author),
    branches: mapBranchRefs(record.branches),
    publishedAt: normalizeText(record.publishedAt),
    readTimeMinutes: rawReadTime > 0 ? Math.round(rawReadTime) : 1,
    seo,
  };
}
