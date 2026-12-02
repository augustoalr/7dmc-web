import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  computeReadTimeMinutes,
  convertWordPressHtmlToPortableText,
  normalizeExcerpt,
} from './html-to-portable-text.ts';
import {
  runBlogMigration,
  type SanityMigrationClient,
  type SanityMigrationTransaction,
} from './runner.ts';
import {
  ARABIC_CATEGORY_ID,
  ARABIC_LEGACY_POST_ID,
  ARABIC_LEGACY_POST_SLUG,
  FALLBACK_CATEGORY_ID,
  buildMigrationPlan,
  normalizeWordPressPublishedAt,
  validateMigratedCategoryDocument,
  validateMigratedPostDocument,
} from './sanity-mapper.ts';
import {
  formatSafeError,
  parseAllowedImageMimeType,
  redactSecret,
  sanitizeExternalHttpsUrl,
  validateAllowedWordPressUrl,
} from './security.ts';
import type {
  SanityBlogCategoryDocument,
  SanityPostDocument,
  WordPressDataset,
} from './types.ts';
import {
  downloadWordPressImage,
  safeFetchWordPressResource,
  type FetchLike,
} from './wordpress-source.ts';

const ORIGINAL_WRITE_TOKEN = process.env.SANITY_API_WRITE_TOKEN;
const ORIGINAL_PROJECT_ID = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const ORIGINAL_DATASET = process.env.NEXT_PUBLIC_SANITY_DATASET;

function restoreEnv(): void {
  if (ORIGINAL_WRITE_TOKEN === undefined) {
    delete process.env.SANITY_API_WRITE_TOKEN;
  } else {
    process.env.SANITY_API_WRITE_TOKEN = ORIGINAL_WRITE_TOKEN;
  }

  if (ORIGINAL_PROJECT_ID === undefined) {
    delete process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  } else {
    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = ORIGINAL_PROJECT_ID;
  }

  if (ORIGINAL_DATASET === undefined) {
    delete process.env.NEXT_PUBLIC_SANITY_DATASET;
  } else {
    process.env.NEXT_PUBLIC_SANITY_DATASET = ORIGINAL_DATASET;
  }
}

afterEach(() => {
  restoreEnv();
});

function createChunkedResponse(
  chunks: readonly Uint8Array[],
  contentType = 'image/jpeg',
): Response {
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(chunk);
      }
      controller.close();
    },
  });

  return new Response(stream, {
    status: 200,
    headers: { 'content-type': contentType },
  });
}

describe('HTML/Elementor to Portable Text converter', () => {
  it('strips dangerous tags, event attributes, and Elementor shortcodes while preserving safe formatting', () => {
    const dirtyHtml = `
      <!-- elementor wrapper -->
      [vc_row][elementor-template id="42"]
      <script>alert('xss')</script>
      <style>.hero { color: red; }</style>
      <iframe src="https://evil.example/embed"></iframe>
      <svg onload="alert(1)"><script>boom()</script></svg>
      <div class="elementor-widget" style="color:red" onclick="steal()">
        <h1>Main Clinical Heading</h1>
        <p>Visit <strong>7DMC Dubai</strong> for <em>preventive</em> care &amp; check-ups.</p>
        <h5>Subtle Detail</h5>
        <h6>Minor Note</h6>
        <blockquote><p>Patient safety comes first.</p></blockquote>
        <ul>
          <li>First bullet with <a href="https://7dmc.ae/services" onclick="x()">safe link</a></li>
          <li>Second bullet with <a href="javascript:alert(1)">js link</a> and <a href="data:text/html,hi">data link</a> and <a href="http://insecure.example">http link</a></li>
        </ul>
      </div>
      [/vc_row]
    `;

    const firstRun = convertWordPressHtmlToPortableText(
      dirtyHtml,
      'Fallback excerpt text for clinic guide.',
    );
    const secondRun = convertWordPressHtmlToPortableText(
      dirtyHtml,
      'Fallback excerpt text for clinic guide.',
    );

    // 100% deterministic keys and structure
    expect(firstRun).toEqual(secondRun);

    const serialized = JSON.stringify(firstRun);
    expect(serialized).not.toContain('alert(');
    expect(serialized).not.toContain('evil.example');
    expect(serialized).not.toContain('vc_row');
    expect(serialized).not.toContain('elementor-template');
    expect(serialized).not.toContain('javascript:');
    expect(serialized).not.toContain('data:text/html');
    expect(serialized).not.toContain('http://insecure.example');

    // Heading styles mapped strictly to ALLOWED_BLOCK_STYLES
    expect(firstRun[0]?.style).toBe('h2'); // h1 -> h2
    expect(firstRun[2]?.style).toBe('h4'); // h5 -> h4
    expect(firstRun[3]?.style).toBe('h4'); // h6 -> h4
    expect(firstRun[4]?.style).toBe('blockquote');

    // Safe https link preserved; unsafe links keep plain text with zero markDefs
    const bulletWithSafeLink = firstRun.find(
      (block) => block.listItem === 'bullet' && block.markDefs.length > 0,
    );
    expect(bulletWithSafeLink?.markDefs).toHaveLength(1);
    expect(bulletWithSafeLink?.markDefs[0]?.href).toBe('https://7dmc.ae/services');

    const bulletWithUnsafeLinks = firstRun.find(
      (block) =>
        block.listItem === 'bullet' &&
        block.children.some((span) => span.text.includes('js link')),
    );
    expect(bulletWithUnsafeLinks).toBeDefined();
    expect(bulletWithUnsafeLinks?.markDefs).toHaveLength(0);
    const unsafeBulletText = bulletWithUnsafeLinks?.children
      .map((span) => span.text)
      .join('');
    expect(unsafeBulletText).toContain('js link');
    expect(unsafeBulletText).toContain('data link');
    expect(unsafeBulletText).toContain('http link');
  });

  it('computes positive readTimeMinutes and normalizes excerpt within [10..320] chars', () => {
    expect(computeReadTimeMinutes('short text')).toBe(1);
    const sixHundredWords = Array.from({ length: 600 }, () => 'clinical').join(' ');
    expect(computeReadTimeMinutes(sixHundredWords)).toBe(3);

    const longExcerpt = normalizeExcerpt(
      `<p>${'Dental preventive care in Dubai '.repeat(30)}</p>`,
      '',
      'Dental Preventive Care',
    );
    expect(longExcerpt.length).toBeGreaterThanOrEqual(10);
    expect(longExcerpt.length).toBeLessThanOrEqual(320);

    const shortFallbackExcerpt = normalizeExcerpt(
      '<p>Hi</p>',
      '',
      'Root Canal',
    );
    expect(shortFallbackExcerpt.length).toBeGreaterThanOrEqual(10);
    expect(shortFallbackExcerpt.length).toBeLessThanOrEqual(320);
  });

  it('ignores data-href attributes on Elementor anchors and reads only the real href attribute', () => {
    const html =
      '<p>Read <a data-href="https://evil.example/track" href="https://7dmc.ae/services/dental-care">Dental Care</a> and <a data-href="https://evil.example/only-data">Plain Label</a>.</p>';
    const blocks = convertWordPressHtmlToPortableText(html, 'Fallback excerpt text.');

    expect(blocks).toHaveLength(1);
    expect(blocks[0]?.markDefs).toHaveLength(1);
    expect(blocks[0]?.markDefs[0]?.href).toBe('https://7dmc.ae/services/dental-care');
    expect(JSON.stringify(blocks)).not.toContain('evil.example');
  });
});

describe('SSRF guard, streaming byte limit, and raster MIME allowlist', () => {
  it('allows only https://7dmc.ae and https://www.7dmc.ae on standard port 443', () => {
    expect(validateAllowedWordPressUrl('https://7dmc.ae/wp-json/wp/v2/posts')).toBe(
      'https://7dmc.ae/wp-json/wp/v2/posts',
    );
    expect(validateAllowedWordPressUrl('https://www.7dmc.ae/wp-content/uploads/pic.jpg')).toBe(
      'https://www.7dmc.ae/wp-content/uploads/pic.jpg',
    );
    expect(validateAllowedWordPressUrl('https://7dmc.ae:443/blogs/')).toBe(
      'https://7dmc.ae/blogs/',
    );

    const blockedUrls = [
      'http://7dmc.ae/wp-json/wp/v2/posts',
      'https://7dmc.ae:8443/wp-json/wp/v2/posts',
      'https://evil.example/wp-json/wp/v2/posts',
      'https://7dmc.ae.evil.com/wp-json/wp/v2/posts',
      'https://127.0.0.1/admin',
      'https://169.254.169.254/latest/meta-data/',
      'https://[::1]/secret',
      'https://user:pass@7dmc.ae/wp-json/wp/v2/posts',
    ];

    for (const candidate of blockedUrls) {
      expect(() => validateAllowedWordPressUrl(candidate)).toThrow();
    }

    expect(sanitizeExternalHttpsUrl('https://example.org/guide')).toBe(
      'https://example.org/guide',
    );
    expect(sanitizeExternalHttpsUrl('https://user:secret@example.org')).toBeNull();
    expect(sanitizeExternalHttpsUrl('javascript:alert(1)')).toBeNull();
  });

  it('rejects redirects to external hosts and enforces streamed byte limits without trusting Content-Length', async () => {
    const redirectToExternalFetch: FetchLike = async () =>
      new Response(null, {
        status: 302,
        headers: { location: 'https://attacker.example/payload.jpg' },
      });

    await expect(
      safeFetchWordPressResource('https://7dmc.ae/wp-content/uploads/cover.jpg', {
        fetchImpl: redirectToExternalFetch,
      }),
    ).rejects.toThrow(/disallowed host/i);

    // Chunked stream without Content-Length that exceeds limit mid-stream
    const oversizedChunkedFetch: FetchLike = async () =>
      createChunkedResponse(
        [new Uint8Array(600), new Uint8Array(600)],
        'image/jpeg',
      );

    await expect(
      downloadWordPressImage('https://7dmc.ae/wp-content/uploads/big.jpg', {
        fetchImpl: oversizedChunkedFetch,
        maxBytes: 1024,
      }),
    ).rejects.toThrow(/exceeded maximum allowed size/i);
  });

  it('accepts raster image MIME types and rejects image/svg+xml and text/html', async () => {
    expect(parseAllowedImageMimeType('image/jpeg; charset=binary')).toBe('image/jpeg');
    expect(parseAllowedImageMimeType('image/png')).toBe('image/png');
    expect(parseAllowedImageMimeType('image/webp')).toBe('image/webp');
    expect(parseAllowedImageMimeType('image/svg+xml')).toBeNull();
    expect(parseAllowedImageMimeType('text/html; charset=utf-8')).toBeNull();

    let svgPullCount = 0;
    let svgCancelled = false;
    const svgFetch: FetchLike = async () =>
      new Response(
        new ReadableStream<Uint8Array>(
          {
            pull(controller) {
              svgPullCount += 1;
              controller.enqueue(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>'));
              controller.close();
            },
            cancel() {
              svgCancelled = true;
            },
          },
          { highWaterMark: 0 },
        ),
        { status: 200, headers: { 'content-type': 'image/svg+xml' } },
      );

    await expect(
      downloadWordPressImage('https://7dmc.ae/wp-content/uploads/icon.svg', {
        fetchImpl: svgFetch,
      }),
    ).rejects.toThrow(/Rejected image MIME type/i);
    // Content-Type must be rejected and stream cancelled BEFORE consuming body chunks
    expect(svgPullCount).toBe(0);
    expect(svgCancelled).toBe(true);

    const htmlFetch: FetchLike = async () =>
      createChunkedResponse([Buffer.from('<html>not an image</html>')], 'text/html');

    await expect(
      downloadWordPressImage('https://7dmc.ae/wp-content/uploads/page.html', {
        fetchImpl: htmlFetch,
      }),
    ).rejects.toThrow(/Rejected image MIME type/i);
  });
});

describe('Schema mapping, commit/rollback order, fallback deduplication, and idempotency', () => {
  const sampleDataset: WordPressDataset = {
    categories: [
      { id: 1, name: 'Uncategorized', slug: 'uncategorized' },
      { id: 24, name: 'Dental &amp; Care', slug: 'dental' },
      { id: 25, name: 'Women’s Health', slug: 'womens-health' },
      {
        id: 34,
        name: 'المدونات',
        slug: '%d8%a7%d9%84%d9%85%d8%af%d9%88%d9%86%d8%a7%d8%aa-ar',
      },
    ],
    posts: [
      {
        id: 101,
        slug: 'invisalign-in-dubai',
        date_gmt: '2025-02-10T08:30:00',
        title: { rendered: 'Invisalign in Dubai &amp; Clear Aligners' },
        excerpt: { rendered: '<p>Discover discreet clear aligner therapy in Dubai.</p>' },
        content: {
          rendered:
            '<h2>Why Clear Aligners</h2><p>Modern orthodontics with gentle movement.</p>',
        },
        categories: [24],
        _embedded: {
          'wp:featuredmedia': [
            {
              source_url: 'https://7dmc.ae/wp-content/uploads/invisalign.jpg',
              alt_text: 'Invisalign clear aligner tray at 7DMC Dubai',
            },
          ],
        },
      },
      {
        id: 102,
        slug: 'preventive-checkup-guide',
        date_gmt: '2025-03-01T12:00:00',
        title: { rendered: 'Preventive Health Checkup Guide' },
        excerpt: { rendered: '' },
        content: {
          rendered: '<p>Annual preventive screening keeps chronic conditions controlled.</p>',
        },
        categories: [], // triggers clinic-journal fallback
      },
      {
        id: ARABIC_LEGACY_POST_ID,
        slug: '%d9%85%d8%b1%d9%83%d8%b2-7-%d8%af%d8%a7%d9%8a%d9%85%d9%86%d8%b4%d9%86%d8%b2-%d8%a7%d9%84%d8%b7%d8%a8%d9%8a-%d8%a7%d9%84%d8%b9%d9%84%d8%a7%d9%85%d8%a7%d8%aa-%d9%84%d8%aa%d9%82%d8%af%d9%8a%d9%85-%d8%a7',
        date_gmt: '2024-06-15T09:15:00',
        title: { rendered: 'مركز 7 دايمنشنز الطبي للرعاية الصحية' },
        excerpt: { rendered: '<p>خدمات طبية متكاملة في دبي بأعلى المعايير.</p>' },
        content: { rendered: '<p>مقال طبي من مركز 7 دايمنشنز الطبي في دبي.</p>' },
        categories: [34],
      },
    ],
  };

  it('normalizes timestamps to UTC ISO Z, maps Arabic post 2091, assigns fallback category, and validates slug length <= 128', () => {
    expect(normalizeWordPressPublishedAt('2025-02-10T08:30:00')).toBe(
      '2025-02-10T08:30:00.000Z',
    );

    const plan = buildMigrationPlan(sampleDataset);
    for (const category of plan.categories) {
      expect(validateMigratedCategoryDocument(category)).toEqual({
        ok: true,
        errors: [],
      });
    }

    for (const draft of plan.postDrafts) {
      expect(validateMigratedPostDocument(draft, { allowDryRunCover: true })).toEqual({
        ok: true,
        errors: [],
      });
      expect(draft.slug.current.length).toBeLessThanOrEqual(128);
      expect(draft.publishedAt.endsWith('Z')).toBe(true);
    }

    const uncategorizedDraft = plan.postDrafts.find((p) => p.wpId === 102);
    expect(uncategorizedDraft?.category._ref).toBe(FALLBACK_CATEGORY_ID);

    const arabicDraft = plan.postDrafts.find((p) => p.wpId === ARABIC_LEGACY_POST_ID);
    expect(arabicDraft?.slug.current).toBe(ARABIC_LEGACY_POST_SLUG);
    expect(arabicDraft?.category._ref).toBe(ARABIC_CATEGORY_ID);

    // English category with typographic apostrophe must NOT be misclassified as arabic-journal
    const typographicCategoryPlan = buildMigrationPlan({
      categories: sampleDataset.categories,
      posts: [
        {
          id: 103,
          slug: 'womens-preventive-care',
          date_gmt: '2025-03-10T10:00:00',
          title: { rendered: 'Women’s Preventive Care in Dubai' },
          excerpt: { rendered: '<p>Preventive guidance tailored for women.</p>' },
          content: { rendered: '<p>Comprehensive clinical consultations in Dubai.</p>' },
          categories: [25],
        },
      ],
    });
    expect(typographicCategoryPlan.postDrafts[0]?.category._ref).toBe(
      'blogCategory-womens-health',
    );
    expect(
      typographicCategoryPlan.categories.some(
        (cat) => cat._id === 'blogCategory-womens-health' && cat.name === 'Women’s Health',
      ),
    ).toBe(true);

    // Explicitly verify validator rejects slugs > 128 chars
    const invalidSlugPost = {
      ...plan.postDrafts[0]!,
      slug: { _type: 'slug' as const, current: 'a'.repeat(129) },
    };
    const invalidValidation = validateMigratedPostDocument(invalidSlugPost, {
      allowDryRunCover: true,
    });
    expect(invalidValidation.ok).toBe(false);
  });

  it('commits ALL blogCategories before posts, uploads fallback asset only once, and rolls back in strict reverse order', async () => {
    const tempDir = mkdtempSync(path.join(tmpdir(), '7dmc-migration-test-'));
    const fixturePath = path.join(tempDir, 'fixture.json');
    writeFileSync(fixturePath, JSON.stringify(sampleDataset), 'utf8');

    const operationLog: string[] = [];
    const executedQueries: string[] = [];
    const uploadedFilenames: string[] = [];
    const storedDocs = new Map<string, SanityBlogCategoryDocument | SanityPostDocument>();
    const assetsBySha1 = new Map<string, string>();
    let uploadCounter = 0;

    // Seed non-migrated documents that share tokens ("wp", "post", "blogCategory")
    // to verify exact string::startsWith() rollback never touches manual docs.
    storedDocs.set('custom-wp-post-9', {
      _id: 'custom-wp-post-9',
      _type: 'post',
      title: 'Manual Editorial Article',
      slug: { _type: 'slug', current: 'manual-editorial-article' },
      coverImage: {
        _type: 'image',
        asset: { _type: 'reference', _ref: 'image-manual-1' },
        alt: 'Manual editorial cover',
      },
      excerpt: 'Manual editorial article created directly in Sanity Studio.',
      body: [],
      category: { _type: 'reference', _ref: 'manual-blogCategory' },
      publishedAt: '2025-01-01T00:00:00.000Z',
      readTimeMinutes: 2,
      seo: { metaTitle: 'Manual', metaDescription: 'Manual' },
    });
    storedDocs.set('manual-blogCategory', {
      _id: 'manual-blogCategory',
      _type: 'blogCategory',
      name: 'Manual Category',
      slug: { _type: 'slug', current: 'manual-category' },
      description: 'Created manually in Studio.',
    });

    const fakeSanityClient: SanityMigrationClient = {
      async fetch<T>(query: string, params?: Record<string, unknown>): Promise<T> {
        executedQueries.push(query);
        if (query.includes('sanity.imageAsset') && typeof params?.sha1 === 'string') {
          return (assetsBySha1.get(params.sha1) ?? null) as T;
        }
        if (query.includes('coverImage.asset._ref')) {
          return [] as unknown as T;
        }
        if (query === '*[_type == "post" && string::startsWith(_id, "post-wp-")]._id') {
          return Array.from(storedDocs.values())
            .filter((doc) => doc._type === 'post' && doc._id.startsWith('post-wp-'))
            .map((doc) => doc._id) as unknown as T;
        }
        if (
          query ===
          '*[_type == "blogCategory" && string::startsWith(_id, "blogCategory-")]._id'
        ) {
          return Array.from(storedDocs.values())
            .filter(
              (doc) =>
                doc._type === 'blogCategory' && doc._id.startsWith('blogCategory-'),
            )
            .map((doc) => doc._id) as unknown as T;
        }
        if (
          query ===
          '*[_type == "blogCategory" && string::startsWith(_id, "blogCategory-") && count(*[references(^._id)]) == 0]._id'
        ) {
          // Simulate that `blogCategory-dental` is still referenced by a manual non-migrated post
          const referencedByManualPost = new Set(['blogCategory-dental']);
          return Array.from(storedDocs.values())
            .filter(
              (doc) =>
                doc._type === 'blogCategory' &&
                doc._id.startsWith('blogCategory-') &&
                !referencedByManualPost.has(doc._id),
            )
            .map((doc) => doc._id) as unknown as T;
        }
        return [] as unknown as T;
      },
      transaction(): SanityMigrationTransaction {
        const queuedOps: {
          readonly kind: 'upsert' | 'delete';
          readonly doc?: SanityBlogCategoryDocument | SanityPostDocument;
          readonly id: string;
        }[] = [];

        const tx: SanityMigrationTransaction = {
          createOrReplace(doc) {
            queuedOps.push({ kind: 'upsert', doc, id: doc._id });
            return tx;
          },
          delete(documentId) {
            queuedOps.push({ kind: 'delete', id: documentId });
            return tx;
          },
          async commit() {
            for (const op of queuedOps) {
              if (op.kind === 'upsert' && op.doc) {
                operationLog.push(`upsert:${op.doc._type}:${op.id}`);
                storedDocs.set(op.id, op.doc);
              } else if (op.kind === 'delete') {
                const existing = storedDocs.get(op.id);
                operationLog.push(`delete:${existing?._type ?? 'unknown'}:${op.id}`);
                storedDocs.delete(op.id);
              }
            }
          },
        };

        return tx;
      },
      assets: {
        async upload(_assetType, _body, options) {
          uploadCounter += 1;
          const id = `image-asset-${uploadCounter}`;
          uploadedFilenames.push(options?.filename ?? 'unknown');
          operationLog.push(`upload:${options?.filename ?? 'unknown'}`);
          return { _id: id };
        },
      },
    };

    const imageFetch: FetchLike = async (url) => {
      if (url.includes('invisalign.jpg')) {
        return createChunkedResponse([Buffer.from('fake-jpeg-bytes')], 'image/jpeg');
      }
      return new Response('not found', { status: 404 });
    };

    try {
      const applySummary = await runBlogMigration({
        mode: 'apply',
        confirmBackup: true,
        inputFilePath: fixturePath,
        fetchImpl: imageFetch,
        sanityClient: fakeSanityClient,
      });

      expect(applySummary.mode).toBe('apply');
      expect(applySummary.categoriesCount).toBe(3);
      expect(applySummary.postsCount).toBe(3);
      expect(applySummary.fallbackCoversCount).toBe(2); // posts 102 and 2091
      // 1 remote cover + 1 fallback cover (uploaded ONCE and reused for the second fallback post!)
      expect(applySummary.uploadedAssetsCount).toBe(2);
      expect(applySummary.reusedAssetsCount).toBe(1);
      expect(
        uploadedFilenames.filter((name) => name === 'hero-clinic-fallback.jpg'),
      ).toHaveLength(1);

      // Strict order check: ALL blogCategory commits happen BEFORE ANY post commit
      const lastCategoryUpsertIndex = operationLog.reduce(
        (acc, entry, idx) => (entry.startsWith('upsert:blogCategory:') ? idx : acc),
        -1,
      );
      const firstPostUpsertIndex = operationLog.findIndex((entry) =>
        entry.startsWith('upsert:post:'),
      );
      expect(lastCategoryUpsertIndex).toBeGreaterThanOrEqual(0);
      expect(firstPostUpsertIndex).toBeGreaterThan(lastCategoryUpsertIndex);

      // Now verify rollback deletes ALL post-wp-* BEFORE unreferenced blogCategory-*
      operationLog.length = 0;
      executedQueries.length = 0;
      const rollbackSummary = await runBlogMigration({
        mode: 'rollback',
        confirmRollback: true,
        sanityClient: fakeSanityClient,
      });

      expect(executedQueries).toContain(
        '*[_type == "post" && string::startsWith(_id, "post-wp-")]._id',
      );
      expect(executedQueries).toContain(
        '*[_type == "blogCategory" && string::startsWith(_id, "blogCategory-")]._id',
      );
      expect(executedQueries).toContain(
        '*[_type == "blogCategory" && string::startsWith(_id, "blogCategory-") && count(*[references(^._id)]) == 0]._id',
      );
      expect(executedQueries.some((q) => q.includes('_id match'))).toBe(false);

      expect(rollbackSummary.deletedPostsCount).toBe(3);
      expect(rollbackSummary.deletedCategoriesCount).toBe(2);
      expect(rollbackSummary.skippedReferencedCategoriesCount).toBe(1);
      expect(storedDocs.has('blogCategory-dental')).toBe(true);
      // Manual non-migrated documents sharing tokens are NEVER deleted
      expect(storedDocs.has('custom-wp-post-9')).toBe(true);
      expect(storedDocs.has('manual-blogCategory')).toBe(true);

      const lastPostDeleteIndex = operationLog.reduce(
        (acc, entry, idx) => (entry.startsWith('delete:post:') ? idx : acc),
        -1,
      );
      const firstCategoryDeleteIndex = operationLog.findIndex((entry) =>
        entry.startsWith('delete:blogCategory:'),
      );
      expect(lastPostDeleteIndex).toBeGreaterThanOrEqual(0);
      expect(firstCategoryDeleteIndex).toBeGreaterThan(lastPostDeleteIndex);
    } finally {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });
});

describe('Secret anti-leak (R-11, R-16) and confirmation safety guards', () => {
  it('never leaks SANITY_API_WRITE_TOKEN in dry-run output, formatted errors, or thrown runner errors', async () => {
    const testSecret = 'sk-test-write-secret-999';
    process.env.SANITY_API_WRITE_TOKEN = testSecret;

    const leakedError = new Error(
      `Sanity request failed with header Authorization: Bearer ${testSecret}`,
    );
    const safeMessage = formatSafeError(leakedError, [testSecret]);
    expect(safeMessage).not.toContain(testSecret);
    expect(safeMessage).toContain('[REDACTED]');

    const redactedText = redactSecret(
      `Authorization: Bearer ${testSecret} raw=${testSecret}`,
      [testSecret],
    );
    expect(redactedText).not.toContain(testSecret);

    // Simulate dry-run with logs and verify zero leaks
    const tempDir = mkdtempSync(path.join(tmpdir(), '7dmc-secret-test-'));
    const fixturePath = path.join(tempDir, 'fixture.json');
    writeFileSync(
      fixturePath,
      JSON.stringify({ categories: [], posts: [] }),
      'utf8',
    );
    const logs: string[] = [];

    try {
      const summary = await runBlogMigration({
        mode: 'dry-run',
        inputFilePath: fixturePath,
        logger: {
          info: (msg) => logs.push(msg),
          warn: (msg) => logs.push(msg),
        },
      });

      const combinedOutput = `${logs.join('\n')}\n${JSON.stringify(summary)}`;
      expect(combinedOutput).not.toContain(testSecret);

      // Simulate Sanity failure containing Authorization: Bearer <secret>
      const failingClient: SanityMigrationClient = {
        async fetch() {
          throw new Error(
            `401 Unauthorized — Authorization: Bearer ${testSecret}`,
          );
        },
        transaction() {
          throw new Error('should not reach transaction');
        },
        assets: {
          async upload() {
            throw new Error('should not reach upload');
          },
        },
      };

      await expect(
        runBlogMigration({
          mode: 'rollback',
          confirmRollback: true,
          sanityClient: failingClient,
        }),
      ).rejects.toThrow(/\[REDACTED\]/);

      try {
        await runBlogMigration({
          mode: 'rollback',
          confirmRollback: true,
          sanityClient: failingClient,
        });
      } catch (thrown) {
        expect(String(thrown)).not.toContain(testSecret);
      }
    } finally {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it('aborts --apply without --confirm-backup and --rollback without --confirm-rollback with zero writes', async () => {
    let touchedSanity = false;
    const guardClient: SanityMigrationClient = {
      async fetch() {
        touchedSanity = true;
        return [] as never;
      },
      transaction() {
        touchedSanity = true;
        throw new Error('must not write');
      },
      assets: {
        async upload() {
          touchedSanity = true;
          throw new Error('must not upload');
        },
      },
    };

    await expect(
      runBlogMigration({
        mode: 'apply',
        confirmBackup: false,
        sanityClient: guardClient,
      }),
    ).rejects.toThrow(/--confirm-backup/);

    await expect(
      runBlogMigration({
        mode: 'rollback',
        confirmRollback: false,
        sanityClient: guardClient,
      }),
    ).rejects.toThrow(/--confirm-rollback/);

    expect(touchedSanity).toBe(false);
  });
});
