import { readFile } from 'node:fs/promises';
import path from 'node:path';
import {
  DEFAULT_REQUEST_TIMEOUT_MS,
  MAX_DOWNLOAD_BYTES,
  MAX_REDIRECT_HOPS,
  parseAllowedImageMimeType,
  validateAllowedWordPressUrl,
} from './security.ts';
import type {
  WordPressDataset,
  WordPressRawCategory,
  WordPressRawPost,
} from './types.ts';

export type FetchLike = (
  input: string,
  init?: RequestInit,
) => Promise<Response>;

export interface SafeFetchOptions {
  readonly fetchImpl?: FetchLike;
  readonly maxBytes?: number;
  readonly maxRedirectHops?: number;
  readonly timeoutMs?: number;
  readonly accept?: string;
  readonly validateContentType?: (
    contentType: string | null,
    url: string,
  ) => void;
}

export interface StreamedFetchResult {
  readonly url: string;
  readonly status: number;
  readonly contentType: string | null;
  readonly headers: Headers;
  readonly buffer: Buffer;
}

export interface DownloadedImageAsset {
  readonly sourceUrl: string;
  readonly contentType: string;
  readonly filename: string;
  readonly buffer: Buffer;
}

export interface FetchWordPressOptions extends SafeFetchOptions {
  readonly baseUrl?: string;
  readonly perPage?: number;
  readonly maxPages?: number;
}

const DEFAULT_WP_BASE_URL = 'https://7dmc.ae';
const REDIRECT_STATUS_CODES: ReadonlySet<number> = new Set([301, 302, 303, 307, 308]);

const MIME_TO_EXTENSION: Readonly<Record<string, string>> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
};

async function readResponseWithByteLimit(
  response: Response,
  maxBytes: number,
): Promise<Buffer> {
  if (response.body) {
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let totalBytes = 0;

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }

        if (value) {
          totalBytes += value.byteLength;
          if (totalBytes > maxBytes) {
            await reader.cancel();
            throw new Error(
              `Downloaded payload exceeded maximum allowed size of ${maxBytes} bytes.`,
            );
          }

          chunks.push(value);
        }
      }
    } finally {
      reader.releaseLock();
    }

    return Buffer.concat(chunks.map((chunk) => Buffer.from(chunk)));
  }

  const arrayBuffer = await response.arrayBuffer();
  if (arrayBuffer.byteLength > maxBytes) {
    throw new Error(
      `Downloaded payload exceeded maximum allowed size of ${maxBytes} bytes.`,
    );
  }

  return Buffer.from(arrayBuffer);
}

/**
 * Fetches an allowlisted WordPress URL with manual redirect validation (SSRF guard),
 * request timeout, and strict streamed byte-limit enforcement.
 */
export async function safeFetchWordPressResource(
  rawUrl: string,
  options: SafeFetchOptions = {},
): Promise<StreamedFetchResult> {
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const maxBytes = options.maxBytes ?? MAX_DOWNLOAD_BYTES;
  const maxRedirectHops = options.maxRedirectHops ?? MAX_REDIRECT_HOPS;
  const timeoutMs = options.timeoutMs ?? DEFAULT_REQUEST_TIMEOUT_MS;

  let currentUrl = validateAllowedWordPressUrl(rawUrl);

  for (let hop = 0; hop <= maxRedirectHops; hop += 1) {
    const response = await fetchImpl(currentUrl, {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(timeoutMs),
      headers: {
        Accept: options.accept ?? 'application/json',
        'User-Agent': '7dmc-migration-cli/1.0',
      },
    });

    if (REDIRECT_STATUS_CODES.has(response.status)) {
      if (hop >= maxRedirectHops) {
        throw new Error(
          `Exceeded maximum redirect hops (${maxRedirectHops}) while fetching WordPress resource.`,
        );
      }

      const location = response.headers.get('location');
      if (!location) {
        throw new Error(
          `WordPress redirect (${response.status}) missing Location header.`,
        );
      }

      const resolvedLocation = new URL(location, currentUrl).toString();
      currentUrl = validateAllowedWordPressUrl(resolvedLocation);
      continue;
    }

    if (!response.ok) {
      throw new Error(
        `WordPress request failed with HTTP ${response.status} for ${currentUrl}.`,
      );
    }

    const contentType = response.headers.get('content-type');
    if (options.validateContentType) {
      try {
        options.validateContentType(contentType, currentUrl);
      } catch (validationError) {
        if (response.body) {
          await response.body.cancel().catch(() => undefined);
        }
        throw validationError;
      }
    }

    const buffer = await readResponseWithByteLimit(response, maxBytes);

    return {
      url: currentUrl,
      status: response.status,
      contentType,
      headers: response.headers,
      buffer,
    };
  }

  throw new Error('Failed to fetch WordPress resource after redirect hops.');
}

function buildSafeImageFilename(imageUrl: string, contentType: string): string {
  const extension = MIME_TO_EXTENSION[contentType] ?? '.jpg';

  try {
    const parsed = new URL(imageUrl);
    const rawBase = path.basename(parsed.pathname, path.extname(parsed.pathname));
    const safeStem = rawBase
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64);

    return `${safeStem || 'wp-cover'}${extension}`;
  } catch {
    return `wp-cover${extension}`;
  }
}

/**
 * Downloads a cover image from an allowlisted 7dmc.ae URL, enforcing HTTP 2xx,
 * strict raster MIME allowlist (rejecting SVG/HTML), and streamed byte limits.
 */
export async function downloadWordPressImage(
  rawImageUrl: string,
  options: SafeFetchOptions = {},
): Promise<DownloadedImageAsset> {
  const result = await safeFetchWordPressResource(rawImageUrl, {
    ...options,
    accept: 'image/avif,image/webp,image/png,image/jpeg,image/gif,*/*;q=0.1',
    validateContentType: (contentType, url) => {
      if (!parseAllowedImageMimeType(contentType)) {
        throw new Error(
          `Rejected image MIME type "${contentType ?? 'unknown'}" from ${url}.`,
        );
      }
    },
  });

  const mimeType = parseAllowedImageMimeType(result.contentType);
  if (!mimeType) {
    throw new Error(
      `Rejected image MIME type "${result.contentType ?? 'unknown'}" from ${result.url}.`,
    );
  }

  if (result.buffer.byteLength === 0) {
    throw new Error(`Downloaded image from ${result.url} is empty.`);
  }

  return {
    sourceUrl: result.url,
    contentType: mimeType,
    filename: buildSafeImageFilename(result.url, mimeType),
    buffer: result.buffer,
  };
}

function normalizeRawCategories(raw: unknown): readonly WordPressRawCategory[] {
  if (!Array.isArray(raw)) {
    throw new Error('Expected WordPress categories response to be a JSON array.');
  }

  const categories: WordPressRawCategory[] = [];
  for (const item of raw) {
    if (typeof item !== 'object' || item === null) {
      continue;
    }

    const record = item as Record<string, unknown>;
    if (typeof record.id !== 'number' || !Number.isInteger(record.id)) {
      continue;
    }

    categories.push({
      id: record.id,
      name: typeof record.name === 'string' ? record.name : '',
      slug: typeof record.slug === 'string' ? record.slug : '',
      description:
        typeof record.description === 'string' ? record.description : undefined,
      count: typeof record.count === 'number' ? record.count : undefined,
    });
  }

  return categories;
}

function normalizeRawPosts(raw: unknown): readonly WordPressRawPost[] {
  if (!Array.isArray(raw)) {
    throw new Error('Expected WordPress posts response to be a JSON array.');
  }

  const posts: WordPressRawPost[] = [];
  for (const item of raw) {
    if (typeof item !== 'object' || item === null) {
      continue;
    }

    const record = item as Record<string, unknown>;
    if (typeof record.id !== 'number' || !Number.isInteger(record.id)) {
      continue;
    }

    const rawCategories = Array.isArray(record.categories)
      ? record.categories.filter(
          (catId): catId is number => typeof catId === 'number' && Number.isInteger(catId),
        )
      : [];

    posts.push({
      id: record.id,
      slug: typeof record.slug === 'string' ? record.slug : '',
      date: typeof record.date === 'string' ? record.date : undefined,
      date_gmt: typeof record.date_gmt === 'string' ? record.date_gmt : undefined,
      title:
        typeof record.title === 'object' && record.title !== null
          ? {
              rendered:
                typeof (record.title as Record<string, unknown>).rendered === 'string'
                  ? ((record.title as Record<string, unknown>).rendered as string)
                  : undefined,
            }
          : undefined,
      excerpt:
        typeof record.excerpt === 'object' && record.excerpt !== null
          ? {
              rendered:
                typeof (record.excerpt as Record<string, unknown>).rendered === 'string'
                  ? ((record.excerpt as Record<string, unknown>).rendered as string)
                  : undefined,
            }
          : undefined,
      content:
        typeof record.content === 'object' && record.content !== null
          ? {
              rendered:
                typeof (record.content as Record<string, unknown>).rendered === 'string'
                  ? ((record.content as Record<string, unknown>).rendered as string)
                  : undefined,
            }
          : undefined,
      categories: rawCategories,
      link: typeof record.link === 'string' ? record.link : undefined,
      _embedded:
        typeof record._embedded === 'object' && record._embedded !== null
          ? (record._embedded as WordPressRawPost['_embedded'])
          : undefined,
    });
  }

  return posts;
}

async function fetchPaginatedEndpoint(
  endpointBaseUrl: string,
  options: FetchWordPressOptions,
): Promise<readonly unknown[]> {
  const perPage = options.perPage ?? 100;
  const maxPages = options.maxPages ?? 50;
  const results: unknown[] = [];

  let page = 1;
  let totalPages = 1;

  while (page <= totalPages && page <= maxPages) {
    const separator = endpointBaseUrl.includes('?') ? '&' : '?';
    const pageUrl = `${endpointBaseUrl}${separator}per_page=${perPage}&page=${page}`;
    const response = await safeFetchWordPressResource(pageUrl, {
      ...options,
      accept: 'application/json',
    });

    const parsedHeaderPages = Number.parseInt(
      response.headers.get('x-wp-totalpages') ?? '1',
      10,
    );
    if (Number.isInteger(parsedHeaderPages) && parsedHeaderPages >= 1) {
      totalPages = parsedHeaderPages;
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(response.buffer.toString('utf8'));
    } catch {
      throw new Error(`Invalid JSON returned by WordPress endpoint ${pageUrl}.`);
    }

    if (!Array.isArray(parsedJson)) {
      throw new Error(`Expected array JSON payload from WordPress endpoint ${pageUrl}.`);
    }

    results.push(...parsedJson);
    page += 1;
  }

  return results;
}

/**
 * Fetches all published WordPress posts (with embedded featured media) and categories
 * via pagination, treating all remote content strictly as untrusted data (R-17).
 */
export async function fetchAllWordPressData(
  options: FetchWordPressOptions = {},
): Promise<WordPressDataset> {
  const validatedBase = validateAllowedWordPressUrl(
    options.baseUrl ?? DEFAULT_WP_BASE_URL,
  );
  const origin = new URL(validatedBase).origin;

  const [rawCategories, rawPosts] = await Promise.all([
    fetchPaginatedEndpoint(`${origin}/wp-json/wp/v2/categories`, options),
    fetchPaginatedEndpoint(
      `${origin}/wp-json/wp/v2/posts?_embed=wp:featuredmedia`,
      options,
    ),
  ]);

  return {
    categories: normalizeRawCategories(rawCategories),
    posts: normalizeRawPosts(rawPosts),
  };
}

/**
 * Loads an offline JSON fixture containing `{ categories, posts }` for dry-run verification.
 */
export async function loadWordPressFixtureFromFile(
  filePath: string,
): Promise<WordPressDataset> {
  const rawContent = await readFile(filePath, 'utf8');
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawContent);
  } catch {
    throw new Error(`Failed to parse WordPress fixture JSON at "${filePath}".`);
  }

  if (typeof parsed !== 'object' || parsed === null) {
    throw new Error('WordPress fixture must be a JSON object with categories and posts arrays.');
  }

  const record = parsed as Record<string, unknown>;
  return {
    categories: normalizeRawCategories(record.categories ?? []),
    posts: normalizeRawPosts(record.posts ?? []),
  };
}
