export const SANITY_API_VERSION = '2025-02-19' as const;
export const DEFAULT_SANITY_DATASET = 'production' as const;
export const SANITY_PROJECT_ID_PATTERN = /^[a-z0-9-]+$/;

export const SANITY_PUBLIC_ENV_KEYS = [
  'NEXT_PUBLIC_SANITY_PROJECT_ID',
  'NEXT_PUBLIC_SANITY_DATASET',
] as const;

export interface SanityPublicEnv {
  readonly projectId: string;
  readonly dataset: string;
  readonly apiVersion: string;
}

export function getSanityPublicEnv(): SanityPublicEnv {
  const rawProjectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? '';
  const rawDataset =
    process.env.NEXT_PUBLIC_SANITY_DATASET === undefined
      ? DEFAULT_SANITY_DATASET
      : process.env.NEXT_PUBLIC_SANITY_DATASET;

  return {
    projectId: rawProjectId.trim(),
    dataset: rawDataset.trim(),
    apiVersion: SANITY_API_VERSION,
  };
}

export function isValidSanityProjectId(projectId: string): boolean {
  const trimmed = projectId.trim();
  return trimmed.length > 0 && SANITY_PROJECT_ID_PATTERN.test(trimmed);
}

export function isValidSanityDataset(dataset: string): boolean {
  const trimmed = dataset.trim();
  return trimmed.length > 0 && !/\s/.test(trimmed);
}

export function isSanityConfigured(): boolean {
  const { projectId, dataset } = getSanityPublicEnv();
  return isValidSanityProjectId(projectId) && isValidSanityDataset(dataset);
}
