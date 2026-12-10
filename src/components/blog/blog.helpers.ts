import {
  sanitizeHttpsUrl,
  type BlogCategory,
  type Branch,
  type CmsImage,
  type CmsImageHotspot,
  type Post,
} from '@/lib/cms';
import {
  buildWhatsAppUrl,
  formatWhatsAppMessage,
  resolveBranchWhatsAppPhone,
  type WhatsAppEnvFallbacks,
} from '@/lib/contact/links';
import { getBlogPostHref, getDoctorHref } from '@/lib/navigation';
import {
  resolveSiteUrl,
  serializeJsonLd,
  toAbsoluteSiteAssetUrl,
} from '@/lib/seo/helpers';

export { resolveSiteUrl, serializeJsonLd, toAbsoluteSiteAssetUrl };

export const BLOG_POSTS_PER_PAGE = 6;
const DEFAULT_COVER_ALT_FALLBACK = '7 Dimensions Medical Centre';
const SAFE_LOCAL_IMAGE_PATH_PATTERN = /^\/images\/[a-zA-Z0-9/_\-.]+$/;

const CANONICAL_BLOG_CATEGORY_SLUG_ALIASES: Readonly<Record<string, string>> = {
  'family-medicine-gp': 'family-medicine',
};

const CANONICAL_BLOG_CATEGORY_NAMES: Readonly<Record<string, string>> = {
  'acupunture-therapy': 'Acupuncture Therapy',
  'family-medicine': 'Family Medicine',
};

const EDITORIAL_BLOG_CATEGORY_ORDER: readonly string[] = [
  'latest-news',
  'faq',
  'clinic-journal',
  'arabic-journal',
];

const ACUPUNTURE_TYPO_PATTERN = /\bacupunture\b/gi;

export interface PostFilterCriteria {
  readonly category?: string;
  readonly branch?: string;
  readonly query?: string;
}

export interface PaginatedResult<T> {
  readonly items: readonly T[];
  readonly currentPage: number;
  readonly totalPages: number;
  readonly totalItems: number;
  readonly hasPreviousPage: boolean;
  readonly hasNextPage: boolean;
}

export interface ResolvedPostCoverImage {
  readonly url: string;
  readonly alt: string;
  readonly hotspot: CmsImageHotspot | null;
}

export interface ArticleJsonLd {
  readonly '@context': 'https://schema.org';
  readonly '@type': 'Article';
  readonly headline: string;
  readonly description: string;
  readonly datePublished?: string;
  readonly url: string;
  readonly mainEntityOfPage: {
    readonly '@type': 'WebPage';
    readonly '@id': string;
  };
  readonly image?: string;
  readonly articleSection?: string;
  readonly author:
    | {
        readonly '@type': 'Person';
        readonly name: string;
        readonly jobTitle?: string;
        readonly url: string;
      }
    | {
        readonly '@type': 'Organization';
        readonly name: string;
        readonly url: string;
      };
  readonly publisher: {
    readonly '@type': 'Organization';
    readonly name: string;
    readonly url: string;
  };
}

export interface BuildBlogArticleWhatsAppUrlParams {
  readonly branch: Branch;
  readonly postTitle: string;
  readonly authorName?: string | null;
  readonly messageWithAuthorTemplate: string;
  readonly messageDefaultTemplate: string;
  readonly fallbacks?: WhatsAppEnvFallbacks;
}

function unwrapSearchParam(
  value: string | readonly string[] | undefined,
): string {
  if (typeof value === 'string') {
    return value.trim();
  }

  if (Array.isArray(value)) {
    return typeof value[0] === 'string' ? value[0].trim() : '';
  }

  return '';
}

function parseTimestamp(isoDate: string | null | undefined): number {
  if (typeof isoDate !== 'string' || !isoDate.trim()) {
    return Number.NEGATIVE_INFINITY;
  }

  const parsed = Date.parse(isoDate.trim());
  return Number.isNaN(parsed) ? Number.NEGATIVE_INFINITY : parsed;
}

export function sortPostsByDateDesc(posts: readonly Post[]): readonly Post[] {
  return [...posts].sort((a, b) => {
    const timeA = parseTimestamp(a.publishedAt);
    const timeB = parseTimestamp(b.publishedAt);

    if (timeA !== timeB) {
      return timeB - timeA;
    }

    return a.title.localeCompare(b.title);
  });
}

export function resolveCanonicalBlogCategorySlug(
  slug: string | null | undefined,
): string {
  if (typeof slug !== 'string') {
    return '';
  }

  const normalized = slug.trim().toLowerCase();
  if (!normalized) {
    return '';
  }

  return CANONICAL_BLOG_CATEGORY_SLUG_ALIASES[normalized] ?? normalized;
}

export function formatBlogCategoryName(
  category: Pick<BlogCategory, 'name' | 'slug'> | null | undefined,
): string {
  if (!category) {
    return '';
  }

  const trimmedName = category.name.trim();
  if (!trimmedName) {
    return '';
  }

  const canonicalSlug = resolveCanonicalBlogCategorySlug(category.slug);
  const canonicalName = CANONICAL_BLOG_CATEGORY_NAMES[canonicalSlug];
  if (canonicalName) {
    return canonicalName;
  }

  if (trimmedName.toLowerCase() === 'family medicine & gp') {
    return 'Family Medicine';
  }

  const corrected = trimmedName.replace(ACUPUNTURE_TYPO_PATTERN, 'Acupuncture');
  if (corrected !== trimmedName) {
    return corrected.toLowerCase() === 'acupuncture therapy'
      ? 'Acupuncture Therapy'
      : corrected;
  }

  return trimmedName;
}

export function prepareBlogFilterCategories(
  categories: readonly BlogCategory[],
): readonly BlogCategory[] {
  const mergedBySlug = new Map<
    string,
    { readonly category: BlogCategory; readonly isExactCanonical: boolean }
  >();

  for (const category of categories) {
    const rawSlug = category.slug.trim().toLowerCase();
    const canonicalSlug = resolveCanonicalBlogCategorySlug(category.slug);
    const formattedName = formatBlogCategoryName(category);

    if (!canonicalSlug || !formattedName) {
      continue;
    }

    const normalizedCategory: BlogCategory = {
      ...category,
      slug: canonicalSlug,
      name: formattedName,
    };

    const isExactCanonical = rawSlug === canonicalSlug;
    const existing = mergedBySlug.get(canonicalSlug);

    if (!existing) {
      mergedBySlug.set(canonicalSlug, {
        category: normalizedCategory,
        isExactCanonical,
      });
      continue;
    }

    if (!existing.isExactCanonical && isExactCanonical) {
      mergedBySlug.set(canonicalSlug, {
        category: {
          ...normalizedCategory,
          description:
            normalizedCategory.description.trim() ||
            existing.category.description,
        },
        isExactCanonical: true,
      });
    } else if (
      !existing.category.description.trim() &&
      normalizedCategory.description.trim()
    ) {
      mergedBySlug.set(canonicalSlug, {
        category: {
          ...existing.category,
          description: normalizedCategory.description,
        },
        isExactCanonical: existing.isExactCanonical,
      });
    }
  }

  const editorialRank = new Map<string, number>(
    EDITORIAL_BLOG_CATEGORY_ORDER.map((slug, index) => [slug, index]),
  );

  return Array.from(mergedBySlug.values(), (entry) => entry.category).sort(
    (a, b) => {
      const rankA = editorialRank.get(a.slug);
      const rankB = editorialRank.get(b.slug);

      if (rankA !== undefined && rankB !== undefined) {
        return rankA - rankB;
      }
      if (rankA !== undefined) {
        return -1;
      }
      if (rankB !== undefined) {
        return 1;
      }

      return a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });
    },
  );
}

export function normalizeBlogCategoryFilter(
  raw: string | readonly string[] | undefined,
  categories: readonly Pick<BlogCategory, 'slug'>[],
): string {
  const unwrapped = unwrapSearchParam(raw).toLowerCase();
  if (!unwrapped || unwrapped === 'all') {
    return 'all';
  }

  const canonicalQuery = resolveCanonicalBlogCategorySlug(unwrapped);
  if (!canonicalQuery) {
    return 'all';
  }

  const matched = categories.find(
    (category) =>
      resolveCanonicalBlogCategorySlug(category.slug) === canonicalQuery,
  );

  return matched ? canonicalQuery : 'all';
}

export function filterPosts(
  posts: readonly Post[],
  criteria: PostFilterCriteria = {},
): readonly Post[] {
  const ordered = sortPostsByDateDesc(posts);
  const rawCategory = (criteria.category ?? 'all').trim().toLowerCase();
  const normalizedCategory =
    rawCategory && rawCategory !== 'all'
      ? resolveCanonicalBlogCategorySlug(rawCategory)
      : 'all';
  const normalizedBranch = (criteria.branch ?? 'all').trim().toLowerCase();
  const normalizedQuery = (criteria.query ?? '').trim().toLowerCase();

  return ordered.filter((post) => {
    if (normalizedCategory && normalizedCategory !== 'all') {
      const postCategorySlug = resolveCanonicalBlogCategorySlug(
        post.category?.slug,
      );
      if (postCategorySlug !== normalizedCategory) {
        return false;
      }
    }

    if (normalizedBranch && normalizedBranch !== 'all') {
      const matchesBranch = post.branches.some(
        (branch) => branch.slug.trim().toLowerCase() === normalizedBranch,
      );
      if (!matchesBranch) {
        return false;
      }
    }

    if (normalizedQuery) {
      const searchableHaystack = [
        post.title,
        post.excerpt,
        post.category?.name ?? '',
        formatBlogCategoryName(post.category),
        post.author?.name ?? '',
      ]
        .join(' ')
        .toLowerCase();

      if (!searchableHaystack.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });
}

export function paginatePosts<T>(
  posts: readonly T[],
  page: number,
  pageSize: number = BLOG_POSTS_PER_PAGE,
): PaginatedResult<T> {
  const safePageSize =
    Number.isFinite(pageSize) && pageSize >= 1
      ? Math.floor(pageSize)
      : BLOG_POSTS_PER_PAGE;
  const totalItems = posts.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));

  const numericPage = Number.isFinite(page) ? Math.floor(page) : 1;
  const currentPage = Math.min(Math.max(1, numericPage), totalPages);
  const startIndex = (currentPage - 1) * safePageSize;
  const items = posts.slice(startIndex, startIndex + safePageSize);

  return {
    items,
    currentPage,
    totalPages,
    totalItems,
    hasPreviousPage: currentPage > 1,
    hasNextPage: currentPage < totalPages,
  };
}

export function selectRelatedPosts(
  currentPost: Pick<Post, 'id' | 'slug' | 'category'>,
  allPosts: readonly Post[],
  limit = 3,
): readonly Post[] {
  if (allPosts.length === 0 || limit <= 0) {
    return [];
  }

  const currentSlug = currentPost.slug.trim().toLowerCase();
  const currentCategorySlug = resolveCanonicalBlogCategorySlug(
    currentPost.category?.slug,
  );

  const candidates = sortPostsByDateDesc(allPosts).filter(
    (candidate) =>
      candidate.id !== currentPost.id &&
      candidate.slug.trim().toLowerCase() !== currentSlug,
  );

  if (!currentCategorySlug) {
    return candidates.slice(0, limit);
  }

  const sameCategory = candidates.filter(
    (candidate) =>
      resolveCanonicalBlogCategorySlug(candidate.category?.slug) ===
      currentCategorySlug,
  );
  const otherCategories = candidates.filter(
    (candidate) =>
      resolveCanonicalBlogCategorySlug(candidate.category?.slug) !==
      currentCategorySlug,
  );

  return [...sameCategory, ...otherCategories].slice(0, limit);
}

export function formatPostPublishedDate(
  isoDate: string | null | undefined,
  locale = 'en-GB',
): string | null {
  if (typeof isoDate !== 'string') {
    return null;
  }

  const trimmed = isoDate.trim();
  if (!trimmed) {
    return null;
  }

  const timestamp = Date.parse(trimmed);
  if (Number.isNaN(timestamp)) {
    return null;
  }

  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(timestamp));
}

function sanitizeCoverImageUrl(rawUrl: string | null | undefined): string | null {
  if (typeof rawUrl !== 'string') {
    return null;
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return null;
  }

  if (trimmed.startsWith('/images/')) {
    if (trimmed.includes('..') || trimmed.includes('//')) {
      return null;
    }

    return SAFE_LOCAL_IMAGE_PATH_PATTERN.test(trimmed) ? trimmed : null;
  }

  return sanitizeHttpsUrl(trimmed);
}

export function resolvePostCoverImage(
  coverImage: CmsImage | null | undefined,
  fallbackAlt: string,
): ResolvedPostCoverImage | null {
  if (!coverImage) {
    return null;
  }

  const safeUrl = sanitizeCoverImageUrl(coverImage.url);
  if (!safeUrl) {
    return null;
  }

  const resolvedAlt =
    coverImage.alt.trim() ||
    fallbackAlt.trim() ||
    DEFAULT_COVER_ALT_FALLBACK;

  return {
    url: safeUrl,
    alt: resolvedAlt,
    hotspot: coverImage.hotspot ?? null,
  };
}

export function buildArticleJsonLd(
  post: Post,
  siteUrl: string,
  publisherName: string,
): ArticleJsonLd {
  const normalizedSiteUrl = resolveSiteUrl(siteUrl);
  const articleUrl = `${normalizedSiteUrl}${getBlogPostHref(post.slug)}`;
  const resolvedCover = resolvePostCoverImage(post.coverImage, post.title);
  const normalizedPublisher = publisherName.trim() || DEFAULT_COVER_ALT_FALLBACK;
  const description =
    post.seo?.metaDescription?.trim() || post.excerpt.trim() || post.title;
  const validPublishedDate =
    formatPostPublishedDate(post.publishedAt) !== null
      ? post.publishedAt.trim()
      : undefined;

  const author: ArticleJsonLd['author'] = post.author?.name.trim()
    ? {
        '@type': 'Person',
        name: post.author.name.trim(),
        ...(post.author.role.trim()
          ? { jobTitle: post.author.role.trim() }
          : {}),
        url: `${normalizedSiteUrl}${getDoctorHref(post.author.slug)}`,
      }
    : {
        '@type': 'Organization',
        name: normalizedPublisher,
        url: normalizedSiteUrl,
      };

  const articleSection = formatBlogCategoryName(post.category);

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title.trim(),
    description,
    ...(validPublishedDate ? { datePublished: validPublishedDate } : {}),
    url: articleUrl,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl,
    },
    ...(resolvedCover
      ? { image: toAbsoluteSiteAssetUrl(resolvedCover.url, normalizedSiteUrl) }
      : {}),
    ...(articleSection ? { articleSection } : {}),
    author,
    publisher: {
      '@type': 'Organization',
      name: normalizedPublisher,
      url: normalizedSiteUrl,
    },
  };
}

export function resolvePostBranches(
  post: Pick<Post, 'branches'>,
  allBranches: readonly Branch[],
): readonly Branch[] {
  const activeBranches = allBranches.filter((branch) => branch.active !== false);
  if (activeBranches.length === 0) {
    return [];
  }

  if (post.branches.length === 0) {
    return activeBranches;
  }

  const allowedSlugs = new Set(
    post.branches
      .map((branch) => branch.slug.trim().toLowerCase())
      .filter((slug) => slug.length > 0),
  );

  const matched = activeBranches.filter((branch) =>
    allowedSlugs.has(branch.slug.trim().toLowerCase()),
  );

  return matched.length > 0 ? matched : activeBranches;
}

export function buildBlogArticleWhatsAppUrl({
  branch,
  postTitle,
  authorName,
  messageWithAuthorTemplate,
  messageDefaultTemplate,
  fallbacks,
}: BuildBlogArticleWhatsAppUrlParams): string | null {
  const phone = resolveBranchWhatsAppPhone(branch, fallbacks);
  if (!phone) {
    return null;
  }

  const trimmedAuthor = authorName?.trim();
  const contextualMessage = trimmedAuthor
    ? formatWhatsAppMessage(messageWithAuthorTemplate, {
        title: postTitle,
        doctor: trimmedAuthor,
        branch: branch.name,
      })
    : formatWhatsAppMessage(messageDefaultTemplate, {
        title: postTitle,
        branch: branch.name,
      });

  return buildWhatsAppUrl({
    phone,
    branchName: branch.name,
    message: contextualMessage,
  });
}
