import {
  ALLOWED_MIGRATED_BLOCK_STYLES,
  buildSeoMetadata,
  computeReadTimeMinutes,
  convertWordPressHtmlToPortableText,
  extractPortableTextPlainString,
  htmlToPlainText,
  normalizeExcerpt,
} from './html-to-portable-text.ts';
import {
  sanitizeExternalHttpsUrl,
  validateAllowedWordPressUrl,
} from './security.ts';
import type {
  DryRunCoverImagePlan,
  MigratedPostDraft,
  SanityBlogCategoryDocument,
  SanityPostDocument,
  ValidationResult,
  WordPressDataset,
  WordPressRawCategory,
  WordPressRawPost,
} from './types.ts';

export const FALLBACK_CATEGORY_ID = 'blogCategory-clinic-journal' as const;
export const FALLBACK_CATEGORY_SLUG = 'clinic-journal' as const;
export const FALLBACK_CATEGORY_NAME = 'Clinic Journal' as const;
export const FALLBACK_CATEGORY_DESCRIPTION =
  'Clinical insights, preventive care guides, and medical updates from 7 Dimensions Medical Centre.' as const;

export const ARABIC_CATEGORY_ID = 'blogCategory-arabic-journal' as const;
export const ARABIC_CATEGORY_SLUG = 'arabic-journal' as const;
export const ARABIC_CATEGORY_NAME = 'Arabic Journal' as const;
export const ARABIC_CATEGORY_DESCRIPTION =
  'Arabic-language medical articles and patient guidance from 7 Dimensions Medical Centre.' as const;

export const ARABIC_LEGACY_POST_ID = 2091 as const;
export const ARABIC_LEGACY_POST_SLUG = 'ar-post-2091' as const;

export const DEFAULT_FALLBACK_COVER_RELATIVE_PATH =
  'public/images/editorial/hero-clinic.jpg' as const;

export const MIGRATED_SLUG_PATTERN = /^[a-z0-9-]+$/;
export const MAX_MIGRATED_SLUG_LENGTH = 96;
export const MAX_REVALIDATE_SLUG_LENGTH = 128;

const DEFAULT_FALLBACK_PUBLISHED_AT = '2024-01-01T00:00:00.000Z';
const ARABIC_SCRIPT_PATTERN = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;

function safeDecodeUriComponent(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function hasNonAsciiCharacters(value: string): boolean {
  return /[^\x00-\x7F]/.test(value);
}

/**
 * Normalizes a slug to strict lowercase ASCII `^[a-z0-9-]+$` with length <= 96.
 */
export function normalizeSlug(rawSlug: string, fallbackSlug: string): string {
  const decoded = safeDecodeUriComponent(rawSlug.trim());
  const normalized = decoded
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MAX_MIGRATED_SLUG_LENGTH)
    .replace(/-+$/g, '');

  if (normalized.length > 0 && MIGRATED_SLUG_PATTERN.test(normalized)) {
    return normalized;
  }

  return fallbackSlug;
}

export function normalizePostSlug(wpId: number, rawSlug: string): string {
  if (wpId === ARABIC_LEGACY_POST_ID) {
    return ARABIC_LEGACY_POST_SLUG;
  }

  const trimmed = rawSlug.trim();
  const decoded = safeDecodeUriComponent(trimmed);
  if (hasNonAsciiCharacters(decoded)) {
    return `ar-post-${wpId}`;
  }

  return normalizeSlug(trimmed, `post-${wpId}`);
}

/**
 * Normalizes WordPress `date_gmt` or `date` strings into strict ISO-8601 UTC (`...Z`).
 */
export function normalizeWordPressPublishedAt(
  dateGmt?: string,
  dateLocal?: string,
): string {
  const candidates = [dateGmt, dateLocal];

  for (const raw of candidates) {
    if (typeof raw !== 'string') {
      continue;
    }

    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith('0000-00-00')) {
      continue;
    }

    const normalizedInput = /(?:Z|[+-]\d{2}:\d{2})$/i.test(trimmed)
      ? trimmed
      : `${trimmed.replace(' ', 'T')}Z`;

    const parsedMs = Date.parse(normalizedInput);
    if (!Number.isNaN(parsedMs)) {
      return new Date(parsedMs).toISOString();
    }
  }

  return DEFAULT_FALLBACK_PUBLISHED_AT;
}

export interface MappedCategoriesResult {
  readonly categories: readonly SanityBlogCategoryDocument[];
  readonly wpCategoryIdToSanityId: ReadonlyMap<number, string>;
}

/**
 * Maps WordPress categories to deterministic Sanity `blogCategory-*` documents,
 * always including the guaranteed `blogCategory-clinic-journal` fallback.
 */
export function mapWordPressCategories(
  rawCategories: readonly WordPressRawCategory[],
): MappedCategoriesResult {
  const categoriesById = new Map<string, SanityBlogCategoryDocument>();
  const wpCategoryIdToSanityId = new Map<number, string>();

  categoriesById.set(FALLBACK_CATEGORY_ID, {
    _id: FALLBACK_CATEGORY_ID,
    _type: 'blogCategory',
    name: FALLBACK_CATEGORY_NAME,
    slug: { _type: 'slug', current: FALLBACK_CATEGORY_SLUG },
    description: FALLBACK_CATEGORY_DESCRIPTION,
  });

  for (const rawCategory of rawCategories) {
    const cleanName = htmlToPlainText(rawCategory.name || '');
    const decodedSlug = safeDecodeUriComponent(rawCategory.slug || '').trim().toLowerCase();

    if (
      decodedSlug === 'uncategorized' ||
      cleanName.toLowerCase() === 'uncategorized'
    ) {
      wpCategoryIdToSanityId.set(rawCategory.id, FALLBACK_CATEGORY_ID);
      continue;
    }

    if (
      ARABIC_SCRIPT_PATTERN.test(decodedSlug) ||
      ARABIC_SCRIPT_PATTERN.test(cleanName) ||
      hasNonAsciiCharacters(decodedSlug)
    ) {
      if (!categoriesById.has(ARABIC_CATEGORY_ID)) {
        categoriesById.set(ARABIC_CATEGORY_ID, {
          _id: ARABIC_CATEGORY_ID,
          _type: 'blogCategory',
          name: ARABIC_CATEGORY_NAME,
          slug: { _type: 'slug', current: ARABIC_CATEGORY_SLUG },
          description: ARABIC_CATEGORY_DESCRIPTION,
        });
      }
      wpCategoryIdToSanityId.set(rawCategory.id, ARABIC_CATEGORY_ID);
      continue;
    }

    const normalizedSlug = normalizeSlug(
      rawCategory.slug || cleanName,
      `category-${rawCategory.id}`,
    );
    const sanityId = `blogCategory-${normalizedSlug}`;
    const safeName =
      cleanName.length >= 2 ? cleanName : `Category ${rawCategory.id}`;
    const cleanDescription = rawCategory.description
      ? htmlToPlainText(rawCategory.description)
      : `${safeName} articles and patient guidance from 7 Dimensions Medical Centre.`;

    if (!categoriesById.has(sanityId)) {
      categoriesById.set(sanityId, {
        _id: sanityId,
        _type: 'blogCategory',
        name: safeName,
        slug: { _type: 'slug', current: normalizedSlug },
        description: cleanDescription,
      });
    }

    wpCategoryIdToSanityId.set(rawCategory.id, sanityId);
  }

  const sortedCategories = Array.from(categoriesById.values()).sort((left, right) =>
    left._id.localeCompare(right._id),
  );

  return {
    categories: sortedCategories,
    wpCategoryIdToSanityId,
  };
}

function resolveCoverImagePlan(
  wpPost: WordPressRawPost,
  cleanTitle: string,
): DryRunCoverImagePlan {
  const media = wpPost._embedded?.['wp:featuredmedia']?.[0];
  let validatedSourceUrl: string | null = null;

  if (typeof media?.source_url === 'string' && media.source_url.trim().length > 0) {
    try {
      validatedSourceUrl = validateAllowedWordPressUrl(media.source_url);
    } catch {
      validatedSourceUrl = null;
    }
  }

  const rawAlt = media?.alt_text ? htmlToPlainText(media.alt_text) : '';
  const safeAlt =
    rawAlt.length >= 3
      ? rawAlt
      : `${cleanTitle} — 7 Dimensions Medical Centre`;

  return {
    mode: 'dry-run',
    sourceUrl: validatedSourceUrl,
    fallbackLocalPath: DEFAULT_FALLBACK_COVER_RELATIVE_PATH,
    alt: safeAlt,
  };
}

function resolveCategoryRefId(
  wpCategoryIds: readonly number[] | undefined,
  wpCategoryIdToSanityId: ReadonlyMap<number, string>,
): string {
  if (!wpCategoryIds || wpCategoryIds.length === 0) {
    return FALLBACK_CATEGORY_ID;
  }

  for (const wpCategoryId of wpCategoryIds) {
    const mapped = wpCategoryIdToSanityId.get(wpCategoryId);
    if (mapped && mapped !== FALLBACK_CATEGORY_ID) {
      return mapped;
    }
  }

  return FALLBACK_CATEGORY_ID;
}

/**
 * Maps a single WordPress post into a deterministic, schema-aligned draft document.
 */
export function mapWordPressPostToDraft(
  wpPost: WordPressRawPost,
  wpCategoryIdToSanityId: ReadonlyMap<number, string>,
): MigratedPostDraft {
  const rawTitle = wpPost.title?.rendered ? htmlToPlainText(wpPost.title.rendered) : '';
  const cleanTitle =
    rawTitle.length >= 5
      ? rawTitle
      : `${rawTitle || `Article ${wpPost.id}`} — 7DMC Guide`;

  const slugCurrent = normalizePostSlug(wpPost.id, wpPost.slug || '');
  const rawContentHtml = wpPost.content?.rendered ?? '';
  const plainBodyPreview = htmlToPlainText(rawContentHtml);
  const excerpt = normalizeExcerpt(
    wpPost.excerpt?.rendered,
    plainBodyPreview,
    cleanTitle,
  );
  const body = convertWordPressHtmlToPortableText(rawContentHtml, excerpt);
  const bodyPlainText = extractPortableTextPlainString(body);
  const readTimeMinutes = computeReadTimeMinutes(bodyPlainText || excerpt);
  const seo = buildSeoMetadata(cleanTitle, excerpt);
  const publishedAt = normalizeWordPressPublishedAt(wpPost.date_gmt, wpPost.date);
  const categoryRefId = resolveCategoryRefId(wpPost.categories, wpCategoryIdToSanityId);

  return {
    _id: `post-wp-${wpPost.id}`,
    _type: 'post',
    wpId: wpPost.id,
    originalSlug: wpPost.slug,
    title: cleanTitle,
    slug: { _type: 'slug', current: slugCurrent },
    coverImagePlan: resolveCoverImagePlan(wpPost, cleanTitle),
    excerpt,
    body,
    category: { _type: 'reference', _ref: categoryRefId },
    publishedAt,
    readTimeMinutes,
    seo,
  };
}

export function buildSanityPostDocument(
  draft: MigratedPostDraft,
  assetRef: string,
): SanityPostDocument {
  return {
    _id: draft._id,
    _type: 'post',
    title: draft.title,
    slug: draft.slug,
    coverImage: {
      _type: 'image',
      asset: {
        _type: 'reference',
        _ref: assetRef,
      },
      alt: draft.coverImagePlan.alt,
    },
    excerpt: draft.excerpt,
    body: draft.body,
    category: draft.category,
    publishedAt: draft.publishedAt,
    readTimeMinutes: draft.readTimeMinutes,
    seo: draft.seo,
  };
}

export interface MappedMigrationPlan {
  readonly categories: readonly SanityBlogCategoryDocument[];
  readonly postDrafts: readonly MigratedPostDraft[];
}

export function buildMigrationPlan(dataset: WordPressDataset): MappedMigrationPlan {
  const { categories, wpCategoryIdToSanityId } = mapWordPressCategories(
    dataset.categories,
  );

  const usedCategoryIds = new Set<string>([FALLBACK_CATEGORY_ID]);
  const postDrafts = dataset.posts
    .map((post) => {
      const draft = mapWordPressPostToDraft(post, wpCategoryIdToSanityId);
      usedCategoryIds.add(draft.category._ref);
      return draft;
    })
    .sort((left, right) => left.wpId - right.wpId);

  const activeCategories = categories.filter((category) =>
    usedCategoryIds.has(category._id),
  );

  return {
    categories: activeCategories,
    postDrafts,
  };
}

/**
 * Validates a migrated `blogCategory` document against `blogCategory.ts`, `validation.ts`,
 * and `revalidation.ts` rules.
 */
export function validateMigratedCategoryDocument(
  doc: SanityBlogCategoryDocument,
): ValidationResult {
  const errors: string[] = [];

  if (doc._type !== 'blogCategory') {
    errors.push('Category _type must be "blogCategory".');
  }

  if (!doc._id.startsWith('blogCategory-')) {
    errors.push(`Category _id "${doc._id}" must start with "blogCategory-".`);
  }

  if (doc.name.trim().length < 2) {
    errors.push(`Category "${doc._id}" name must have at least 2 characters.`);
  }

  const slugCurrent = doc.slug?.current?.trim() ?? '';
  if (!slugCurrent) {
    errors.push(`Category "${doc._id}" slug.current is required.`);
  } else {
    if (!MIGRATED_SLUG_PATTERN.test(slugCurrent)) {
      errors.push(`Category "${doc._id}" slug "${slugCurrent}" must match /^[a-z0-9-]+$/.`);
    }
    if (slugCurrent.length > MAX_REVALIDATE_SLUG_LENGTH) {
      errors.push(
        `Category "${doc._id}" slug exceeds maximum length (${MAX_REVALIDATE_SLUG_LENGTH}).`,
      );
    }
  }

  return { ok: errors.length === 0, errors };
}

/**
 * Validates a migrated `post` document (either draft with cover plan or final Sanity post)
 * against `post.ts`, `validation.ts`, `revalidation.ts`, and `richText.helpers.ts`.
 */
export function validateMigratedPostDocument(
  doc: MigratedPostDraft | SanityPostDocument,
  options: { readonly allowDryRunCover?: boolean } = {},
): ValidationResult {
  const errors: string[] = [];
  const allowDryRunCover = options.allowDryRunCover ?? false;

  if (doc._type !== 'post') {
    errors.push('Post _type must be "post".');
  }

  if (!doc._id.startsWith('post-wp-')) {
    errors.push(`Post _id "${doc._id}" must start with "post-wp-".`);
  }

  if (doc.title.trim().length < 5) {
    errors.push(`Post "${doc._id}" title must have at least 5 characters.`);
  }

  const slugCurrent = doc.slug?.current?.trim() ?? '';
  if (!slugCurrent) {
    errors.push(`Post "${doc._id}" slug.current is required.`);
  } else {
    if (!MIGRATED_SLUG_PATTERN.test(slugCurrent)) {
      errors.push(`Post "${doc._id}" slug "${slugCurrent}" must match /^[a-z0-9-]+$/.`);
    }
    if (slugCurrent.length > MAX_REVALIDATE_SLUG_LENGTH) {
      errors.push(
        `Post "${doc._id}" slug exceeds maximum length (${MAX_REVALIDATE_SLUG_LENGTH}).`,
      );
    }
  }

  if ('coverImage' in doc) {
    if (doc.coverImage._type !== 'image' || !doc.coverImage.asset?._ref) {
      errors.push(`Post "${doc._id}" coverImage requires a valid asset._ref.`);
    }
    if (doc.coverImage.alt.trim().length < 3) {
      errors.push(`Post "${doc._id}" coverImage.alt must have at least 3 characters.`);
    }
  } else if (allowDryRunCover) {
    if (doc.coverImagePlan.alt.trim().length < 3) {
      errors.push(`Post "${doc._id}" coverImagePlan.alt must have at least 3 characters.`);
    }
  } else {
    errors.push(`Post "${doc._id}" is missing a resolved Sanity coverImage.`);
  }

  if (doc.excerpt.length < 10 || doc.excerpt.length > 320) {
    errors.push(`Post "${doc._id}" excerpt length must be between 10 and 320 characters.`);
  }

  if (!Array.isArray(doc.body) || doc.body.length < 1) {
    errors.push(`Post "${doc._id}" body must contain at least one Portable Text block.`);
  } else {
    for (const block of doc.body) {
      if (block._type !== 'block' || !block._key.trim()) {
        errors.push(`Post "${doc._id}" contains a block with missing _type or _key.`);
      }
      if (!ALLOWED_MIGRATED_BLOCK_STYLES.has(block.style)) {
        errors.push(`Post "${doc._id}" contains unsupported block style "${block.style}".`);
      }
      if (!Array.isArray(block.children) || block.children.length === 0) {
        errors.push(`Post "${doc._id}" contains a block with no span children.`);
      }
      for (const markDef of block.markDefs) {
        if (markDef._type === 'link' && !sanitizeExternalHttpsUrl(markDef.href)) {
          errors.push(`Post "${doc._id}" contains a non-https link "${markDef.href}".`);
        }
      }
    }
  }

  if (
    doc.category?._type !== 'reference' ||
    !doc.category._ref.startsWith('blogCategory-')
  ) {
    errors.push(`Post "${doc._id}" requires a strong reference to a blogCategory document.`);
  }

  if (!doc.publishedAt.endsWith('Z') || Number.isNaN(Date.parse(doc.publishedAt))) {
    errors.push(`Post "${doc._id}" publishedAt must be a valid UTC ISO-8601 timestamp ending with Z.`);
  }

  if (!Number.isInteger(doc.readTimeMinutes) || doc.readTimeMinutes < 1) {
    errors.push(`Post "${doc._id}" readTimeMinutes must be a positive integer.`);
  }

  if (doc.seo.metaTitle.length > 70) {
    errors.push(`Post "${doc._id}" seo.metaTitle exceeds 70 characters.`);
  }

  if (doc.seo.metaDescription.length > 165) {
    errors.push(`Post "${doc._id}" seo.metaDescription exceeds 165 characters.`);
  }

  return { ok: errors.length === 0, errors };
}
