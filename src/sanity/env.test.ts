import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { createSanityConfig } from './config';
import {
  DEFAULT_SANITY_DATASET,
  SANITY_API_VERSION,
  getSanityPublicEnv,
  isSanityConfigured,
} from './env';
import { getSanityWriteToken } from './env.server';

const REPO_ROOT = fileURLToPath(new URL('../../', import.meta.url));

const ORIGINAL_ENV = {
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  writeToken: process.env.SANITY_API_WRITE_TOKEN,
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

  if (ORIGINAL_ENV.writeToken === undefined) {
    delete process.env.SANITY_API_WRITE_TOKEN;
  } else {
    process.env.SANITY_API_WRITE_TOKEN = ORIGINAL_ENV.writeToken;
  }
}

function collectSourceFiles(directory: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(directory)) {
    const fullPath = path.join(directory, entry);
    const stats = statSync(fullPath);
    if (stats.isDirectory()) {
      results.push(...collectSourceFiles(fullPath));
    } else if (
      (fullPath.endsWith('.ts') || fullPath.endsWith('.tsx')) &&
      !fullPath.endsWith('.test.ts') &&
      !fullPath.endsWith('.test.tsx')
    ) {
      results.push(fullPath);
    }
  }
  return results;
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

describe('Sanity server-only write token isolation (R-11, R-16)', () => {
  it('reads and trims SANITY_API_WRITE_TOKEN via getSanityWriteToken()', () => {
    delete process.env.SANITY_API_WRITE_TOKEN;
    expect(getSanityWriteToken()).toBeUndefined();

    process.env.SANITY_API_WRITE_TOKEN = '   ';
    expect(getSanityWriteToken()).toBeUndefined();

    process.env.SANITY_API_WRITE_TOKEN = '  sk-local-migration-token  ';
    expect(getSanityWriteToken()).toBe('sk-local-migration-token');
  });

  it('guarantees no file in src/app/studio or any Client Component imports env.server or references SANITY_API_WRITE_TOKEN', () => {
    const studioDir = path.join(REPO_ROOT, 'src', 'app', 'studio');
    const studioFiles = collectSourceFiles(studioDir);
    expect(studioFiles.length).toBeGreaterThan(0);

    for (const filePath of studioFiles) {
      const content = readFileSync(filePath, 'utf8');
      expect(content, `${filePath} must not import env.server`).not.toMatch(
        /env\.server/,
      );
      expect(
        content,
        `${filePath} must not reference SANITY_API_WRITE_TOKEN`,
      ).not.toContain('SANITY_API_WRITE_TOKEN');
    }

    const allSrcFiles = collectSourceFiles(path.join(REPO_ROOT, 'src'));
    const clientComponentFiles = allSrcFiles.filter((filePath) => {
      const firstNonEmptyLine = readFileSync(filePath, 'utf8')
        .split(/\r?\n/)
        .map((line) => line.trim())
        .find((line) => line.length > 0);
      return (
        firstNonEmptyLine === "'use client';" ||
        firstNonEmptyLine === '"use client";' ||
        firstNonEmptyLine === "'use client'" ||
        firstNonEmptyLine === '"use client"'
      );
    });

    expect(clientComponentFiles.length).toBeGreaterThan(0);

    for (const filePath of clientComponentFiles) {
      const content = readFileSync(filePath, 'utf8');
      expect(content, `Client component ${filePath} must not import env.server`).not.toMatch(
        /env\.server/,
      );
      expect(
        content,
        `Client component ${filePath} must not reference SANITY_API_WRITE_TOKEN`,
      ).not.toContain('SANITY_API_WRITE_TOKEN');
    }
  });
});
