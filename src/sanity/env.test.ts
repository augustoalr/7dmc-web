import { afterEach, describe, expect, it } from 'vitest';
import { createSanityConfig } from './config';
import {
  DEFAULT_SANITY_DATASET,
  SANITY_API_VERSION,
  getSanityPublicEnv,
  isSanityConfigured,
} from './env';

const ORIGINAL_ENV = {
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
};

function restoreEnv() {
  if (ORIGINAL_ENV.projectId === undefined) {
    delete process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  } else {
    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = ORIGINAL_ENV.projectId;
  }

  if (ORIGINAL_ENV.dataset === undefined) {
    delete process.env.NEXT_PUBLIC_SANITY_DATASET;
  } else {
    process.env.NEXT_PUBLIC_SANITY_DATASET = ORIGINAL_ENV.dataset;
  }
}

afterEach(() => {
  restoreEnv();
});

describe('Sanity public environment configuration', () => {
  it('returns false when NEXT_PUBLIC_SANITY_PROJECT_ID is missing or blank', () => {
    delete process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
    delete process.env.NEXT_PUBLIC_SANITY_DATASET;

    expect(isSanityConfigured()).toBe(false);
    expect(getSanityPublicEnv()).toEqual({
      projectId: '',
      dataset: DEFAULT_SANITY_DATASET,
      apiVersion: SANITY_API_VERSION,
    });

    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = '   ';
    expect(isSanityConfigured()).toBe(false);
  });

  it('rejects invalid projectId placeholders containing uppercase, underscores, spaces, or symbols', () => {
    process.env.NEXT_PUBLIC_SANITY_DATASET = 'production';

    const invalidIds = [
      'YOUR_PROJECT_ID',
      'your_project_id',
      'project id',
      '<project-id>',
      'Project123',
      'abc.def',
    ];

    for (const candidate of invalidIds) {
      process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = candidate;
      expect(isSanityConfigured()).toBe(false);
    }
  });

  it('rejects empty or whitespace-only datasets even when projectId is valid', () => {
    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = 'abc12345';

    process.env.NEXT_PUBLIC_SANITY_DATASET = '';
    expect(isSanityConfigured()).toBe(false);

    process.env.NEXT_PUBLIC_SANITY_DATASET = '   ';
    expect(isSanityConfigured()).toBe(false);

    process.env.NEXT_PUBLIC_SANITY_DATASET = 'prod staging';
    expect(isSanityConfigured()).toBe(false);
  });

  it('accepts trimmed valid projectId and default or explicit dataset', () => {
    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = '  7dmc-prod01  ';
    delete process.env.NEXT_PUBLIC_SANITY_DATASET;

    expect(isSanityConfigured()).toBe(true);
    expect(getSanityPublicEnv()).toEqual({
      projectId: '7dmc-prod01',
      dataset: 'production',
      apiVersion: SANITY_API_VERSION,
    });

    process.env.NEXT_PUBLIC_SANITY_DATASET = '  staging  ';
    expect(isSanityConfigured()).toBe(true);
    expect(getSanityPublicEnv().dataset).toBe('staging');
  });

  it('creates Sanity Studio config lazily and returns null when unconfigured', () => {
    delete process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
    expect(createSanityConfig()).toBeNull();

    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = 'abc12345';
    process.env.NEXT_PUBLIC_SANITY_DATASET = 'production';
    const config = createSanityConfig();

    expect(config).not.toBeNull();
    expect(config).toMatchObject({
      projectId: 'abc12345',
      dataset: 'production',
      basePath: '/studio',
    });
  });
});
