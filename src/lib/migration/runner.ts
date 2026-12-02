import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createClient } from '@sanity/client';
import {
  getSanityPublicEnv,
  isValidSanityDataset,
  isValidSanityProjectId,
} from '../../sanity/env.ts';
import { getSanityWriteToken } from '../../sanity/env.server.ts';
import {
  DEFAULT_FALLBACK_COVER_RELATIVE_PATH,
  buildMigrationPlan,
  buildSanityPostDocument,
  validateMigratedCategoryDocument,
  validateMigratedPostDocument,
} from './sanity-mapper.ts';
import { formatSafeError, redactSecret } from './security.ts';
import type {
  MigrationMode,
  MigrationRunSummary,
  SanityBlogCategoryDocument,
  SanityPostDocument,
  WordPressDataset,
} from './types.ts';
import {
  downloadWordPressImage,
  fetchAllWordPressData,
  loadWordPressFixtureFromFile,
  type DownloadedImageAsset,
  type FetchLike,
} from './wordpress-source.ts';

const COMMIT_BATCH_SIZE = 20;

export interface SanityMigrationTransaction {
  createOrReplace(doc: SanityBlogCategoryDocument | SanityPostDocument): SanityMigrationTransaction;
  delete(documentId: string): SanityMigrationTransaction;
  commit(): Promise<unknown>;
}

export interface SanityMigrationClient {
  fetch<T>(query: string, params?: Record<string, unknown>): Promise<T>;
  transaction(): SanityMigrationTransaction;
  assets: {
    upload(
      assetType: 'image',
      body: Buffer,
      options?: { filename?: string; contentType?: string },
    ): Promise<{ readonly _id: string }>;
  };
}

export interface MigrationRunnerOptions {
  readonly mode: MigrationMode;
  readonly confirmBackup?: boolean;
  readonly confirmRollback?: boolean;
  readonly forceImages?: boolean;
  readonly inputFilePath?: string;
  readonly wpBaseUrl?: string;
  readonly repoRootDir?: string;
  readonly fetchImpl?: FetchLike;
  readonly sanityClient?: SanityMigrationClient;
  readonly logger?: {
    readonly info: (message: string) => void;
    readonly warn: (message: string) => void;
  };
}

export interface ParsedCliArgs {
  readonly mode: MigrationMode;
  readonly confirmBackup: boolean;
  readonly confirmRollback: boolean;
  readonly forceImages: boolean;
  readonly inputFilePath?: string;
}

export function parseMigrationCliArgs(argv: readonly string[]): ParsedCliArgs {
  let mode: MigrationMode = 'dry-run';
  let confirmBackup = false;
  let confirmRollback = false;
  let forceImages = false;
  let inputFilePath: string | undefined;

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (!arg) {
      continue;
    }

    if (arg === '--dry-run') {
      mode = 'dry-run';
    } else if (arg === '--apply') {
      mode = 'apply';
    } else if (arg === '--rollback') {
      mode = 'rollback';
    } else if (arg === '--confirm-backup') {
      confirmBackup = true;
    } else if (arg === '--confirm-rollback') {
      confirmRollback = true;
    } else if (arg === '--force-images') {
      forceImages = true;
    } else if (arg === '--input') {
      const nextValue = argv[index + 1];
      if (!nextValue || nextValue.startsWith('--')) {
        throw new Error('Flag --input requires a file path argument.');
      }
      inputFilePath = nextValue;
      index += 1;
    } else if (arg.startsWith('--input=')) {
      const value = arg.slice('--input='.length).trim();
      if (!value) {
        throw new Error('Flag --input= requires a non-empty file path.');
      }
      inputFilePath = value;
    } else if (arg !== '--') {
      throw new Error(`Unknown migration CLI argument: "${arg}".`);
    }
  }

  return {
    mode,
    confirmBackup,
    confirmRollback,
    forceImages,
    inputFilePath,
  };
}

function createRealSanityWriteClient(): {
  readonly client: SanityMigrationClient;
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
      'Missing SANITY_API_WRITE_TOKEN. Add a temporary write token to local .env.local (never Vercel) and revoke it after migration.',
    );
  }

  const rawClient = createClient({
    projectId: publicEnv.projectId,
    dataset: publicEnv.dataset,
    apiVersion: publicEnv.apiVersion,
    token: writeToken,
    useCdn: false,
  });

  const client: SanityMigrationClient = {
    fetch: <T>(query: string, params?: Record<string, unknown>) =>
      rawClient.fetch<T>(query, params ?? {}),
    transaction: () => {
      const tx = rawClient.transaction();
      const wrapper: SanityMigrationTransaction = {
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

function chunkArray<T>(items: readonly T[], chunkSize: number): readonly (readonly T[])[] {
  const chunks: T[][] = [];
  for (let index = 0; index < items.length; index += chunkSize) {
    chunks.push(items.slice(index, index + chunkSize));
  }
  return chunks;
}

function computeSha1Hex(buffer: Buffer): string {
  return createHash('sha1').update(buffer).digest('hex');
}

async function resolveOrUploadAssetBySha1(
  client: SanityMigrationClient,
  asset: {
    readonly buffer: Buffer;
    readonly filename: string;
    readonly contentType: string;
  },
  sha1Cache: Map<string, string>,
  counters: { uploaded: number; reused: number },
): Promise<string> {
  const sha1 = computeSha1Hex(asset.buffer);
  const cachedId = sha1Cache.get(sha1);
  if (cachedId) {
    counters.reused += 1;
    return cachedId;
  }

  const existingAssetId = await client.fetch<string | null>(
    '*[_type == "sanity.imageAsset" && sha1hash == $sha1][0]._id',
    { sha1 },
  );

  if (typeof existingAssetId === 'string' && existingAssetId.trim().length > 0) {
    sha1Cache.set(sha1, existingAssetId);
    counters.reused += 1;
    return existingAssetId;
  }

  const uploaded = await client.assets.upload('image', asset.buffer, {
    filename: asset.filename,
    contentType: asset.contentType,
  });

  sha1Cache.set(sha1, uploaded._id);
  counters.uploaded += 1;
  return uploaded._id;
}

async function loadDataset(options: MigrationRunnerOptions): Promise<{
  readonly dataset: WordPressDataset;
  readonly source: 'wordpress-api' | 'fixture-file';
}> {
  if (options.inputFilePath) {
    const dataset = await loadWordPressFixtureFromFile(options.inputFilePath);
    return { dataset, source: 'fixture-file' };
  }

  const dataset = await fetchAllWordPressData({
    baseUrl: options.wpBaseUrl,
    fetchImpl: options.fetchImpl,
  });
  return { dataset, source: 'wordpress-api' };
}

/**
 * Executes the WordPress -> Sanity blog migration in one of 3 explicit modes:
 * - `dry-run` (default, zero Sanity writes, works without .env.local)
 * - `apply` (requires `--confirm-backup` + Sanity credentials; commits categories -> assets -> posts)
 * - `rollback` (requires `--confirm-rollback` + Sanity credentials; deletes posts -> unreferenced categories)
 */
export async function runBlogMigration(
  options: MigrationRunnerOptions,
): Promise<MigrationRunSummary> {
  const secretsToRedact: (string | undefined)[] = [getSanityWriteToken()];
  const logInfo = (msg: string): void => {
    options.logger?.info(redactSecret(msg, secretsToRedact));
  };
  const logWarn = (msg: string): void => {
    options.logger?.warn(redactSecret(msg, secretsToRedact));
  };

  try {
    if (options.mode === 'rollback') {
      if (!options.confirmRollback) {
        throw new Error(
          'Rollback aborted: pass --confirm-rollback explicitly to delete migrated documents (post-wp-* and unreferenced blogCategory-*).',
        );
      }

      const client =
        options.sanityClient ??
        (() => {
          const created = createRealSanityWriteClient();
          secretsToRedact.push(created.writeToken);
          return created.client;
        })();

      // Step 1 (reverse referential order): delete migrated posts first using exact prefix match.
      const postIds = await client.fetch<readonly string[]>(
        '*[_type == "post" && string::startsWith(_id, "post-wp-")]._id',
      );
      for (const batch of chunkArray(postIds, COMMIT_BATCH_SIZE)) {
        const tx = client.transaction();
        for (const postId of batch) {
          tx.delete(postId);
        }
        await tx.commit();
      }

      // Step 2: query migrated categories by exact prefix and delete ONLY those with zero remaining references.
      const allMigratedCategoryIds = await client.fetch<readonly string[]>(
        '*[_type == "blogCategory" && string::startsWith(_id, "blogCategory-")]._id',
      );
      const unreferencedCategoryIds = await client.fetch<readonly string[]>(
        '*[_type == "blogCategory" && string::startsWith(_id, "blogCategory-") && count(*[references(^._id)]) == 0]._id',
      );

      for (const batch of chunkArray(unreferencedCategoryIds, COMMIT_BATCH_SIZE)) {
        const tx = client.transaction();
        for (const categoryId of batch) {
          tx.delete(categoryId);
        }
        await tx.commit();
      }

      const skippedReferencedCategoriesCount = Math.max(
        0,
        allMigratedCategoryIds.length - unreferencedCategoryIds.length,
      );

      logInfo(
        `Rollback complete: deleted ${postIds.length} posts and ${unreferencedCategoryIds.length} unreferenced categories (skipped ${skippedReferencedCategoriesCount} referenced categories).`,
      );

      return {
        mode: 'rollback',
        source: 'sanity-dataset',
        categoriesCount: 0,
        postsCount: 0,
        uploadedAssetsCount: 0,
        reusedAssetsCount: 0,
        fallbackCoversCount: 0,
        deletedPostsCount: postIds.length,
        deletedCategoriesCount: unreferencedCategoryIds.length,
        skippedReferencedCategoriesCount,
        warnings: [],
      };
    }

    if (options.mode === 'apply' && !options.confirmBackup) {
      throw new Error(
        'Apply aborted: take a Sanity dataset backup first and pass --confirm-backup explicitly.',
      );
    }

    const { dataset, source } = await loadDataset(options);
    const plan = buildMigrationPlan(dataset);
    const warnings: string[] = [];

    // Fail-fast schema validation before any writes.
    const validationErrors: string[] = [];
    for (const category of plan.categories) {
      const result = validateMigratedCategoryDocument(category);
      if (!result.ok) {
        validationErrors.push(...result.errors);
      }
    }
    for (const draft of plan.postDrafts) {
      const result = validateMigratedPostDocument(draft, { allowDryRunCover: true });
      if (!result.ok) {
        validationErrors.push(...result.errors);
      }
    }

    if (validationErrors.length > 0) {
      throw new Error(
        `Migration validation failed (${validationErrors.length} issues): ${validationErrors.slice(0, 5).join(' | ')}`,
      );
    }

    const fallbackCoversPlanned = plan.postDrafts.filter(
      (draft) => draft.coverImagePlan.sourceUrl === null,
    ).length;

    if (options.mode === 'dry-run') {
      logInfo(
        `[dry-run] Validated ${plan.categories.length} categories and ${plan.postDrafts.length} posts from ${source} (${fallbackCoversPlanned} using local fallback cover). Zero writes performed.`,
      );

      return {
        mode: 'dry-run',
        source,
        categoriesCount: plan.categories.length,
        postsCount: plan.postDrafts.length,
        uploadedAssetsCount: 0,
        reusedAssetsCount: 0,
        fallbackCoversCount: fallbackCoversPlanned,
        deletedPostsCount: 0,
        deletedCategoriesCount: 0,
        skippedReferencedCategoriesCount: 0,
        warnings,
      };
    }

    // Apply mode
    const client =
      options.sanityClient ??
      (() => {
        const created = createRealSanityWriteClient();
        secretsToRedact.push(created.writeToken);
        return created.client;
      })();

    // Step 1 (strict referential order): commit ALL blogCategory documents first.
    for (const batch of chunkArray(plan.categories, COMMIT_BATCH_SIZE)) {
      const tx = client.transaction();
      for (const category of batch) {
        tx.createOrReplace(category);
      }
      await tx.commit();
    }
    logInfo(`Committed ${plan.categories.length} blogCategory documents.`);

    // Step 2: check existing migrated posts to reuse coverImage unless --force-images.
    const existingCoverRefs = new Map<string, string>();
    if (!options.forceImages && plan.postDrafts.length > 0) {
      const existingPosts = await client.fetch<
        readonly { readonly _id: string; readonly coverRef?: string | null }[]
      >('*[_type == "post" && _id in $ids]{ _id, "coverRef": coverImage.asset._ref }', {
        ids: plan.postDrafts.map((draft) => draft._id),
      });

      for (const row of existingPosts) {
        if (typeof row.coverRef === 'string' && row.coverRef.trim().length > 0) {
          existingCoverRefs.set(row._id, row.coverRef);
        }
      }
    }

    // Step 3: resolve or upload cover assets (memoizing fallback local image once per run).
    const repoRoot = options.repoRootDir ?? process.cwd();
    const sha1Cache = new Map<string, string>();
    const assetCounters = { uploaded: 0, reused: 0 };
    let cachedFallbackBuffer: Buffer | null = null;
    let fallbackCoversCount = 0;

    const getFallbackAssetRef = async (): Promise<string> => {
      if (!cachedFallbackBuffer) {
        const absoluteFallbackPath = path.resolve(
          repoRoot,
          DEFAULT_FALLBACK_COVER_RELATIVE_PATH,
        );
        cachedFallbackBuffer = await readFile(absoluteFallbackPath);
      }

      return resolveOrUploadAssetBySha1(
        client,
        {
          buffer: cachedFallbackBuffer,
          filename: 'hero-clinic-fallback.jpg',
          contentType: 'image/jpeg',
        },
        sha1Cache,
        assetCounters,
      );
    };

    const finalPosts: SanityPostDocument[] = [];
    for (const draft of plan.postDrafts) {
      let resolvedAssetRef = existingCoverRefs.get(draft._id);

      if (resolvedAssetRef) {
        assetCounters.reused += 1;
      } else if (draft.coverImagePlan.sourceUrl) {
        let downloaded: DownloadedImageAsset | null = null;
        try {
          downloaded = await downloadWordPressImage(draft.coverImagePlan.sourceUrl, {
            fetchImpl: options.fetchImpl,
          });
        } catch (error) {
          const safeWarning = `Post ${draft._id}: cover download failed (${formatSafeError(error, secretsToRedact)}); using local fallback cover.`;
          warnings.push(safeWarning);
          logWarn(safeWarning);
        }

        if (downloaded) {
          resolvedAssetRef = await resolveOrUploadAssetBySha1(
            client,
            downloaded,
            sha1Cache,
            assetCounters,
          );
        } else {
          fallbackCoversCount += 1;
          resolvedAssetRef = await getFallbackAssetRef();
        }
      } else {
        fallbackCoversCount += 1;
        resolvedAssetRef = await getFallbackAssetRef();
      }

      const finalPost = buildSanityPostDocument(draft, resolvedAssetRef);
      const finalValidation = validateMigratedPostDocument(finalPost, {
        allowDryRunCover: false,
      });
      if (!finalValidation.ok) {
        throw new Error(
          `Post ${finalPost._id} failed final schema validation: ${finalValidation.errors.join(' | ')}`,
        );
      }

      finalPosts.push(finalPost);
    }

    // Step 4: commit ALL post documents in batches of 20.
    for (const batch of chunkArray(finalPosts, COMMIT_BATCH_SIZE)) {
      const tx = client.transaction();
      for (const post of batch) {
        tx.createOrReplace(post);
      }
      await tx.commit();
    }

    logInfo(
      `Applied ${plan.categories.length} categories and ${finalPosts.length} posts (assets uploaded: ${assetCounters.uploaded}, reused: ${assetCounters.reused}, fallback covers: ${fallbackCoversCount}).`,
    );

    return {
      mode: 'apply',
      source,
      categoriesCount: plan.categories.length,
      postsCount: finalPosts.length,
      uploadedAssetsCount: assetCounters.uploaded,
      reusedAssetsCount: assetCounters.reused,
      fallbackCoversCount,
      deletedPostsCount: 0,
      deletedCategoriesCount: 0,
      skippedReferencedCategoriesCount: 0,
      warnings,
    };
  } catch (error) {
    throw new Error(formatSafeError(error, secretsToRedact));
  }
}
