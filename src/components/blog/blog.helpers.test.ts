import { describe, expect, it } from 'vitest';
import type { BlogCategory, Branch, Post } from '@/lib/cms';
import { createSampleCmsProvider } from '@/lib/cms/sample.provider';
import {
  FOOTER_NAV_ITEMS,
  getBlogPostHref,
  PRIMARY_NAV_ITEMS,
  SITE_ROUTES,
} from '@/lib/navigation';
import {
  BLOG_POSTS_PER_PAGE,
  buildArticleJsonLd,
  buildBlogArticleWhatsAppUrl,
  filterPosts,
  formatBlogCategoryName,
  formatPostPublishedDate,
  normalizeBlogCategoryFilter,
  paginatePosts,
  prepareBlogFilterCategories,
  resolveCanonicalBlogCategorySlug,
  resolvePostBranches,
  resolvePostCoverImage,
  selectRelatedPosts,
  serializeJsonLd,
} from './blog.helpers';

const CATEGORY_DENTAL: BlogCategory = {
  id: 'cat-dental',
  name: 'Dental Health',
  slug: 'dental-health',
  description: 'Dental guidance',
};

const CATEGORY_DERM: BlogCategory = {
  id: 'cat-derm',
  name: 'Dermatology & Aesthetics',
  slug: 'dermatology-aesthetics',
  description: 'Skin care guidance',
};

const CATEGORY_PREVENTIVE: BlogCategory = {
  id: 'cat-prev',
  name: 'Preventive Care',
  slug: 'preventive-care',
  description: 'Preventive guidance',
};

const BRANCH_ARJAN: Branch = {
  id: 'branch-arjan',
  name: 'Arjan',
  slug: 'arjan',
  address: 'Al Sayyah Residence, Arjan, Dubai',
  map: { latitude: 25.0604, longitude: 55.2425, embedUrl: null },
  phones: ['+971 4 000 0001'],
  whatsappNumber: '+971500000001',
  hours: [{ days: 'Daily', hours: '09:00 AM – 09:00 PM' }],
  active: true,
};

const BRANCH_JUMEIRAH: Branch = {
  id: 'branch-jumeirah',
  name: 'Jumeirah',
  slug: 'jumeirah',
  address: 'Jumeirah Road, Dubai',
  map: { latitude: 25.2285, longitude: 55.2636, embedUrl: null },
  phones: ['+971 4 000 0002'],
  whatsappNumber: '+971500000002',
  hours: [{ days: 'Daily', hours: '09:00 AM – 09:00 PM' }],
  active: true,
};

function createPost(
  overrides: Partial<Post> & Pick<Post, 'id' | 'title' | 'slug'>,
): Post {
  return {
    coverImage: null,
    excerpt: 'Clinical excerpt for patients in Dubai.',
    body: [],
    category: CATEGORY_PREVENTIVE,
    author: {
      id: 'doc-1',
      name: 'Dr. Roaa Talal',
      slug: 'dr-roaa-talal',
      role: 'Dentist / Medical Director',
      photo: null,
    },
    branches: [
      { id: BRANCH_ARJAN.id, name: BRANCH_ARJAN.name, slug: BRANCH_ARJAN.slug },
    ],
    publishedAt: '2026-01-15T09:00:00.000Z',
    readTimeMinutes: 4,
    seo: null,
    ...overrides,
  };
}

describe('filterPosts', () => {
  const posts: readonly Post[] = [
    createPost({
      id: 'p1',
      title: 'Invisalign Smile Guide',
      slug: 'invisalign-smile-guide',
      excerpt: 'Clear aligners for natural tooth alignment.',
      category: CATEGORY_DENTAL,
      author: {
        id: 'doc-angel',
        name: 'Dr. Angel Mansoor',
        slug: 'dr-angel-mansoor',
        role: 'Aesthetic Dentist',
        photo: null,
      },
      branches: [
        { id: BRANCH_ARJAN.id, name: 'Arjan', slug: 'arjan' },
        { id: BRANCH_JUMEIRAH.id, name: 'Jumeirah', slug: 'jumeirah' },
      ],
      publishedAt: '2026-02-01T09:00:00.000Z',
    }),
    createPost({
      id: 'p2',
      title: 'Skin Barrier Resilience in Summer',
      slug: 'skin-barrier-summer',
      excerpt: 'Protecting skin against UV exposure and dry air conditioning.',
      category: CATEGORY_DERM,
      author: {
        id: 'doc-iman',
        name: 'Dr. Iman Fares',
        slug: 'dr-iman-fares',
        role: 'Dermatologist',
        photo: null,
      },
      branches: [{ id: BRANCH_JUMEIRAH.id, name: 'Jumeirah', slug: 'jumeirah' }],
      publishedAt: '2026-02-10T09:00:00.000Z',
    }),
    createPost({
      id: 'p3',
      title: 'Annual Health Check-Up Checklist',
      slug: 'annual-health-checkup',
      excerpt: 'Blood panels and preventive screenings.',
      category: CATEGORY_PREVENTIVE,
      branches: [{ id: BRANCH_ARJAN.id, name: 'Arjan', slug: 'arjan' }],
      publishedAt: '2026-01-10T09:00:00.000Z',
    }),
  ];

  it('filters by category, branch, and text query across title, excerpt, category, and author without mutating input', () => {
    const snapshot = posts.map((post) => post.id);

    expect(
      filterPosts(posts, { category: 'dental-health' }).map((p) => p.id),
    ).toEqual(['p1']);
    expect(filterPosts(posts, { branch: 'arjan' }).map((p) => p.id)).toEqual([
      'p1',
      'p3',
    ]);
    expect(filterPosts(posts, { query: 'iman fares' }).map((p) => p.id)).toEqual(
      ['p2'],
    );
    expect(
      filterPosts(posts, { query: 'uv exposure' }).map((p) => p.id),
    ).toEqual(['p2']);
    expect(
      filterPosts(posts, { query: 'preventive care' }).map((p) => p.id),
    ).toEqual(['p3']);
    expect(
      filterPosts(posts, {
        category: 'dermatology-aesthetics',
        branch: 'jumeirah',
        query: 'barrier',
      }).map((p) => p.id),
    ).toEqual(['p2']);
    expect(
      filterPosts(posts, {
        category: 'dermatology-aesthetics',
        branch: 'arjan',
      }),
    ).toEqual([]);

    expect(posts.map((post) => post.id)).toEqual(snapshot);
  });

  it('sorts newest published articles first', () => {
    expect(filterPosts(posts).map((p) => p.id)).toEqual(['p2', 'p1', 'p3']);
  });
});

describe('paginatePosts', () => {
  const sevenItems = ['a', 'b', 'c', 'd', 'e', 'f', 'g'] as const;

  it('paginates 7 items with default pageSize = 6 across page 1 and page 2', () => {
    expect(BLOG_POSTS_PER_PAGE).toBe(6);

    const page1 = paginatePosts(sevenItems, 1, BLOG_POSTS_PER_PAGE);
    expect(page1).toEqual({
      items: ['a', 'b', 'c', 'd', 'e', 'f'],
      currentPage: 1,
      totalPages: 2,
      totalItems: 7,
      hasPreviousPage: false,
      hasNextPage: true,
    });

    const page2 = paginatePosts(sevenItems, 2, BLOG_POSTS_PER_PAGE);
    expect(page2).toEqual({
      items: ['g'],
      currentPage: 2,
      totalPages: 2,
      totalItems: 7,
      hasPreviousPage: true,
      hasNextPage: false,
    });
  });

  it('clamps out-of-range page numbers and handles empty arrays cleanly', () => {
    expect(paginatePosts(sevenItems, -5, 6).currentPage).toBe(1);
    expect(paginatePosts(sevenItems, 99, 6).currentPage).toBe(2);
    expect(paginatePosts(sevenItems, Number.NaN, 6).currentPage).toBe(1);

    expect(paginatePosts([], 3, 6)).toEqual({
      items: [],
      currentPage: 1,
      totalPages: 1,
      totalItems: 0,
      hasPreviousPage: false,
      hasNextPage: false,
    });
  });
});

describe('selectRelatedPosts', () => {
  it('excludes current post, prioritizes same category newest-first, and fills remaining slots with recent articles', () => {
    const current = createPost({
      id: 'current',
      title: 'Current Dental Post',
      slug: 'current-dental',
      category: CATEGORY_DENTAL,
      publishedAt: '2026-02-20T09:00:00.000Z',
    });

    const allPosts: readonly Post[] = [
      current,
      createPost({
        id: 'dental-older',
        title: 'Older Dental Post',
        slug: 'older-dental',
        category: CATEGORY_DENTAL,
        publishedAt: '2026-01-05T09:00:00.000Z',
      }),
      createPost({
        id: 'dental-newer',
        title: 'Newer Dental Post',
        slug: 'newer-dental',
        category: CATEGORY_DENTAL,
        publishedAt: '2026-02-15T09:00:00.000Z',
      }),
      createPost({
        id: 'derm-newest',
        title: 'Newest Derm Post',
        slug: 'newest-derm',
        category: CATEGORY_DERM,
        publishedAt: '2026-02-19T09:00:00.000Z',
      }),
      createPost({
        id: 'prev-old',
        title: 'Older Preventive Post',
        slug: 'older-prev',
        category: CATEGORY_PREVENTIVE,
        publishedAt: '2025-12-01T09:00:00.000Z',
      }),
    ];

    const related = selectRelatedPosts(current, allPosts, 3);
    expect(related.map((post) => post.id)).toEqual([
      'dental-newer',
      'dental-older',
      'derm-newest',
    ]);
  });
});

describe('formatPostPublishedDate and resolvePostCoverImage', () => {
  it('formats valid ISO dates deterministically in UTC and returns null for invalid dates', () => {
    expect(formatPostPublishedDate('2026-01-15T09:00:00.000Z')).toBe(
      '15 Jan 2026',
    );
    expect(formatPostPublishedDate('2025-12-19T23:59:59.000Z')).toBe(
      '19 Dec 2025',
    );
    expect(formatPostPublishedDate('')).toBeNull();
    expect(formatPostPublishedDate('not-a-date')).toBeNull();
    expect(formatPostPublishedDate(null)).toBeNull();
  });

  it('accepts safe local /images/ and https:// URLs, applies alt fallback, and rejects unsafe URLs', () => {
    expect(
      resolvePostCoverImage(
        {
          url: '/images/editorial/specialty-dental.jpg',
          alt: '',
          width: 1600,
          height: 1200,
          hotspot: { x: 0.5, y: 0.4, width: 0.5, height: 0.5 },
          crop: null,
          assetRef: null,
        },
        'Invisalign Guide',
      ),
    ).toEqual({
      url: '/images/editorial/specialty-dental.jpg',
      alt: 'Invisalign Guide',
      hotspot: { x: 0.5, y: 0.4, width: 0.5, height: 0.5 },
    });

    expect(
      resolvePostCoverImage(
        {
          url: 'https://cdn.sanity.io/images/demo/prod/cover.jpg',
          alt: 'Clinical suite in Dubai',
          width: 1600,
          height: 900,
          hotspot: null,
          crop: null,
          assetRef: null,
        },
        'Fallback Title',
      ),
    ).toEqual({
      url: 'https://cdn.sanity.io/images/demo/prod/cover.jpg',
      alt: 'Clinical suite in Dubai',
      hotspot: null,
    });

    expect(
      resolvePostCoverImage(
        {
          url: 'javascript:alert(1)',
          alt: 'Bad URL',
          width: null,
          height: null,
          hotspot: null,
          crop: null,
          assetRef: null,
        },
        'Fallback',
      ),
    ).toBeNull();

    expect(
      resolvePostCoverImage(
        {
          url: '/images/../secret.jpg',
          alt: 'Traversal',
          width: null,
          height: null,
          hotspot: null,
          crop: null,
          assetRef: null,
        },
        'Fallback',
      ),
    ).toBeNull();

    expect(resolvePostCoverImage(null, 'Fallback')).toBeNull();
  });
});

describe('buildArticleJsonLd and serializeJsonLd', () => {
  it('builds valid Schema.org Article structured data for authored and clinic-attributed posts', () => {
    const authoredPost = createPost({
      id: 'post-jsonld',
      title: 'Preventive Dental Guide </script><script>alert(1)</script> & More',
      slug: 'preventive-dental-guide',
      excerpt: 'Clinical overview.',
      coverImage: {
        url: '/images/editorial/specialty-dental.jpg',
        alt: 'Dental suite',
        width: 1600,
        height: 1200,
        hotspot: null,
        crop: null,
        assetRef: null,
      },
      publishedAt: '2026-02-18T09:00:00.000Z',
    });

    const jsonLd = buildArticleJsonLd(
      authoredPost,
      'https://7dmc.ae/',
      '7 Dimensions Medical Centre',
    );

    expect(jsonLd['@context']).toBe('https://schema.org');
    expect(jsonLd['@type']).toBe('Article');
    expect(jsonLd.url).toBe('https://7dmc.ae/blog/preventive-dental-guide');
    expect(jsonLd.image).toBe(
      'https://7dmc.ae/images/editorial/specialty-dental.jpg',
    );
    expect(jsonLd.author).toEqual({
      '@type': 'Person',
      name: 'Dr. Roaa Talal',
      jobTitle: 'Dentist / Medical Director',
      url: 'https://7dmc.ae/doctors/dr-roaa-talal',
    });
    expect(jsonLd.publisher).toEqual({
      '@type': 'Organization',
      name: '7 Dimensions Medical Centre',
      url: 'https://7dmc.ae',
    });

    const serialized = serializeJsonLd(jsonLd);
    expect(serialized).not.toContain('</script>');
    expect(serialized).toContain('\\u003c/script\\u003e');
    expect(serialized).toContain('\\u0026');

    const clinicPost = createPost({
      id: 'post-no-author',
      title: 'Clinic Update',
      slug: 'clinic-update',
      author: null,
    });
    const clinicJsonLd = buildArticleJsonLd(
      clinicPost,
      'https://7dmc.ae',
      '7 Dimensions Medical Centre',
    );
    expect(clinicJsonLd.author).toEqual({
      '@type': 'Organization',
      name: '7 Dimensions Medical Centre',
      url: 'https://7dmc.ae',
    });
    expect(clinicJsonLd.image).toBeUndefined();
  });
});

describe('blog navigation, branch resolution, and sample CMS provider', () => {
  it('exposes /blog in primary header and footer navigation without duplicates', () => {
    expect(SITE_ROUTES.blog).toBe('/blog');
    expect(getBlogPostHref('preparing-annual-health-checkup-dubai')).toBe(
      '/blog/preparing-annual-health-checkup-dubai',
    );
    expect(getBlogPostHref('   ')).toBe('/blog');
    expect(PRIMARY_NAV_ITEMS).toHaveLength(6);
    expect(PRIMARY_NAV_ITEMS.some((item) => item.id === 'about')).toBe(true);
    expect(PRIMARY_NAV_ITEMS.some((item) => item.id === 'blog')).toBe(true);
    expect(
      FOOTER_NAV_ITEMS.filter((item) => item.id === 'about'),
    ).toHaveLength(1);
    expect(
      FOOTER_NAV_ITEMS.filter((item) => item.id === 'blog'),
    ).toHaveLength(1);
  });

  it('normalizes category query params, resolves post branches, and builds contextual WhatsApp links', () => {
    expect(
      normalizeBlogCategoryFilter('DENTAL-HEALTH', [
        CATEGORY_DENTAL,
        CATEGORY_DERM,
      ]),
    ).toBe('dental-health');
    expect(normalizeBlogCategoryFilter('unknown', [CATEGORY_DENTAL])).toBe(
      'all',
    );

    const post = createPost({
      id: 'p-jumeirah',
      title: 'Pigmentation Care',
      slug: 'pigmentation-care',
      branches: [{ id: BRANCH_JUMEIRAH.id, name: 'Jumeirah', slug: 'jumeirah' }],
    });

    const resolvedBranches = resolvePostBranches(post, [
      BRANCH_ARJAN,
      BRANCH_JUMEIRAH,
    ]);
    expect(resolvedBranches.map((b) => b.slug)).toEqual(['jumeirah']);

    const waUrl = buildBlogArticleWhatsAppUrl({
      branch: BRANCH_JUMEIRAH,
      postTitle: post.title,
      authorName: 'Dr. Maya Marouf',
      messageWithAuthorTemplate:
        'Hello 7DMC, I read "{title}" and want to book with {doctor} at {branch}.',
      messageDefaultTemplate: 'Hello 7DMC, I read "{title}" at {branch}.',
    });
    expect(waUrl).not.toBeNull();
    const parsed = new URL(waUrl!);
    expect(parsed.searchParams.get('text')).toContain('Dr. Maya Marouf');
    expect(parsed.searchParams.get('text')).toContain('Jumeirah');
  });

  it('returns at least 4 blog categories and 7 articles from sample provider including preserved check-up post', async () => {
    const provider = createSampleCmsProvider();
    const categories = await provider.getBlogCategories();
    const posts = await provider.getPosts();
    const checkupPost = await provider.getPostBySlug(
      'preparing-annual-health-checkup-dubai',
    );

    expect(categories.length).toBeGreaterThanOrEqual(4);
    expect(
      categories.some((category) => category.slug === 'preventive-care'),
    ).toBe(true);
    expect(posts.length).toBeGreaterThanOrEqual(7);
    expect(checkupPost).not.toBeNull();
    expect(checkupPost?.id).toBe('sample-post-annual-checkup');
    expect(checkupPost?.coverImage).toBeNull();
    expect(posts.some((post) => post.coverImage !== null)).toBe(true);
  });
});

describe('blog category canonicalization, formatting, merging, and strategic ordering (T-12K)', () => {
  const CATEGORY_ACUPUNTURE_TYPO: BlogCategory = {
    id: 'cat-acupunture',
    name: 'Acupunture Therapy',
    slug: 'acupunture-therapy',
    description: 'Acupuncture clinical guidance',
  };

  const CATEGORY_FAMILY_MEDICINE: BlogCategory = {
    id: 'cat-fm',
    name: 'Family Medicine',
    slug: 'family-medicine',
    description: '',
  };

  const CATEGORY_FAMILY_MEDICINE_GP: BlogCategory = {
    id: 'cat-fm-gp',
    name: 'Family Medicine & GP',
    slug: 'family-medicine-gp',
    description: 'General practice & primary care',
  };

  const CATEGORY_LATEST_NEWS: BlogCategory = {
    id: 'cat-news',
    name: 'Latest News',
    slug: 'latest-news',
    description: 'Clinic news',
  };

  const CATEGORY_FAQ: BlogCategory = {
    id: 'cat-faq',
    name: 'FAQ',
    slug: 'faq',
    description: 'Frequently asked questions',
  };

  const CATEGORY_CLINIC_JOURNAL: BlogCategory = {
    id: 'cat-journal',
    name: 'Clinic Journal',
    slug: 'clinic-journal',
    description: 'Editorial insights',
  };

  const CATEGORY_ARABIC_JOURNAL: BlogCategory = {
    id: 'cat-arabic',
    name: 'Arabic Journal',
    slug: 'arabic-journal',
    description: 'Arabic articles',
  };

  it('resolves canonical slugs while preserving acupunture-therapy compatibility', () => {
    expect(resolveCanonicalBlogCategorySlug('family-medicine-gp')).toBe(
      'family-medicine',
    );
    expect(resolveCanonicalBlogCategorySlug('  FAMILY-MEDICINE-GP  ')).toBe(
      'family-medicine',
    );
    expect(resolveCanonicalBlogCategorySlug('family-medicine')).toBe(
      'family-medicine',
    );
    expect(resolveCanonicalBlogCategorySlug('acupunture-therapy')).toBe(
      'acupunture-therapy',
    );
    expect(resolveCanonicalBlogCategorySlug(null)).toBe('');
    expect(resolveCanonicalBlogCategorySlug(undefined)).toBe('');
    expect(resolveCanonicalBlogCategorySlug('   ')).toBe('');
  });

  it('formats category names by fixing Acupunture typo, unifying Family Medicine & GP, and preserving others', () => {
    expect(formatBlogCategoryName(CATEGORY_ACUPUNTURE_TYPO)).toBe(
      'Acupuncture Therapy',
    );
    expect(
      formatBlogCategoryName({
        slug: 'holistic-care',
        name: 'acupunture therapy',
      }),
    ).toBe('Acupuncture Therapy');
    expect(
      formatBlogCategoryName({
        slug: 'holistic-acupunture',
        name: 'Medical Acupunture Insights',
      }),
    ).toBe('Medical Acupuncture Insights');
    expect(formatBlogCategoryName(CATEGORY_FAMILY_MEDICINE_GP)).toBe(
      'Family Medicine',
    );
    expect(formatBlogCategoryName(CATEGORY_FAMILY_MEDICINE)).toBe(
      'Family Medicine',
    );
    expect(
      formatBlogCategoryName({
        slug: 'legacy-gp',
        name: '  Family Medicine & GP  ',
      }),
    ).toBe('Family Medicine');
    expect(
      formatBlogCategoryName({
        slug: 'dental-health',
        name: '  Dental Health  ',
      }),
    ).toBe('Dental Health');
    expect(formatBlogCategoryName({ slug: 'empty', name: '   ' })).toBe('');
    expect(formatBlogCategoryName(null)).toBe('');
    expect(formatBlogCategoryName(undefined)).toBe('');
  });

  it('merges duplicates, fixes typos, puts editorial categories first in fixed order, then sorts specialties alphabetically without mutating input', () => {
    const rawInput: readonly BlogCategory[] = [
      CATEGORY_PREVENTIVE,
      CATEGORY_ARABIC_JOURNAL,
      CATEGORY_FAMILY_MEDICINE_GP,
      CATEGORY_DERM,
      CATEGORY_CLINIC_JOURNAL,
      CATEGORY_ACUPUNTURE_TYPO,
      CATEGORY_FAQ,
      CATEGORY_DENTAL,
      CATEGORY_FAMILY_MEDICINE,
      CATEGORY_LATEST_NEWS,
    ];
    const snapshot = rawInput.map((item) => ({ ...item }));

    const prepared = prepareBlogFilterCategories(rawInput);

    expect(prepared.map((cat) => ({ slug: cat.slug, name: cat.name }))).toEqual(
      [
        { slug: 'latest-news', name: 'Latest News' },
        { slug: 'faq', name: 'FAQ' },
        { slug: 'clinic-journal', name: 'Clinic Journal' },
        { slug: 'arabic-journal', name: 'Arabic Journal' },
        { slug: 'acupunture-therapy', name: 'Acupuncture Therapy' },
        { slug: 'dental-health', name: 'Dental Health' },
        { slug: 'dermatology-aesthetics', name: 'Dermatology & Aesthetics' },
        { slug: 'family-medicine', name: 'Family Medicine' },
        { slug: 'preventive-care', name: 'Preventive Care' },
      ],
    );

    const familyEntry = prepared.find((cat) => cat.slug === 'family-medicine');
    expect(familyEntry?.id).toBe('cat-fm');
    expect(familyEntry?.description).toBe('General practice & primary care');

    // Verify input immutability
    expect(rawInput).toEqual(snapshot);
  });

  it('only includes editorial categories that are present in input', () => {
    const prepared = prepareBlogFilterCategories([
      CATEGORY_DENTAL,
      CATEGORY_FAQ,
      CATEGORY_ACUPUNTURE_TYPO,
    ]);

    expect(prepared.map((cat) => cat.slug)).toEqual([
      'faq',
      'acupunture-therapy',
      'dental-health',
    ]);
  });

  it('normalizes ?category=family-medicine-gp and filters posts across merged slugs and typo-corrected search', () => {
    const preparedCategories = prepareBlogFilterCategories([
      CATEGORY_FAMILY_MEDICINE,
      CATEGORY_FAMILY_MEDICINE_GP,
      CATEGORY_ACUPUNTURE_TYPO,
      CATEGORY_DENTAL,
    ]);

    expect(
      normalizeBlogCategoryFilter('family-medicine-gp', preparedCategories),
    ).toBe('family-medicine');
    expect(
      normalizeBlogCategoryFilter('FAMILY-MEDICINE', preparedCategories),
    ).toBe('family-medicine');
    expect(
      normalizeBlogCategoryFilter('family-medicine', [
        CATEGORY_FAMILY_MEDICINE_GP,
      ]),
    ).toBe('family-medicine');

    const postFm = createPost({
      id: 'post-fm',
      title: 'Primary Care Prevention',
      slug: 'primary-care-prevention',
      category: CATEGORY_FAMILY_MEDICINE,
      publishedAt: '2026-02-05T09:00:00.000Z',
    });
    const postFmGp = createPost({
      id: 'post-fm-gp',
      title: 'GP Consultation Guide',
      slug: 'gp-consultation-guide',
      category: CATEGORY_FAMILY_MEDICINE_GP,
      publishedAt: '2026-02-12T09:00:00.000Z',
    });
    const postAcupuncture = createPost({
      id: 'post-acu',
      title: 'Pain Relief Sessions in Dubai',
      slug: 'pain-relief-sessions-dubai',
      excerpt: 'Traditional needle therapy for recovery.',
      category: CATEGORY_ACUPUNTURE_TYPO,
      publishedAt: '2026-02-10T09:00:00.000Z',
    });
    const postDental = createPost({
      id: 'post-dental',
      title: 'Dental Hygiene Basics',
      slug: 'dental-hygiene-basics',
      category: CATEGORY_DENTAL,
      publishedAt: '2026-02-14T09:00:00.000Z',
    });

    const allPosts = [postFm, postFmGp, postAcupuncture, postDental];

    // Filtering by family-medicine returns both family-medicine and family-medicine-gp
    expect(
      filterPosts(allPosts, { category: 'family-medicine' }).map((p) => p.id),
    ).toEqual(['post-fm-gp', 'post-fm']);

    // Filtering by alias slug family-medicine-gp also returns both
    expect(
      filterPosts(allPosts, { category: 'family-medicine-gp' }).map(
        (p) => p.id,
      ),
    ).toEqual(['post-fm-gp', 'post-fm']);

    // Searching "acupuncture" matches post whose raw Sanity category has typo "Acupunture Therapy"
    expect(
      filterPosts(allPosts, { query: 'acupuncture' }).map((p) => p.id),
    ).toEqual(['post-acu']);

    // selectRelatedPosts matches merged family-medicine + family-medicine-gp as same category
    const related = selectRelatedPosts(postFm, allPosts, 3);
    expect(related[0]?.id).toBe('post-fm-gp');

    // buildArticleJsonLd uses corrected category labels in articleSection
    const acuJsonLd = buildArticleJsonLd(
      postAcupuncture,
      'https://7dmc.ae',
      '7 Dimensions Medical Centre',
    );
    expect(acuJsonLd.articleSection).toBe('Acupuncture Therapy');

    const gpJsonLd = buildArticleJsonLd(
      postFmGp,
      'https://7dmc.ae',
      '7 Dimensions Medical Centre',
    );
    expect(gpJsonLd.articleSection).toBe('Family Medicine');
  });
});
