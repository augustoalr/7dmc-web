import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import nextConfig from '../../../next.config';

const REPO_ROOT = new URL('../../../', import.meta.url);

function readRepoFile(relativePath: string): string {
  return readFileSync(fileURLToPath(new URL(relativePath, REPO_ROOT)), 'utf8');
}

interface ParsedEnvEntry {
  readonly key: string;
  readonly value: string;
}

function parseEnvExample(content: string): readonly ParsedEnvEntry[] {
  const entries: ParsedEnvEntry[] = [];

  for (const rawLine of content.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    const separatorIndex = trimmed.indexOf('=');
    if (separatorIndex <= 0) {
      continue;
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    const value = trimmed.slice(separatorIndex + 1).trim();
    entries.push({ key, value });
  }

  return entries;
}

describe('next.config.ts deployment security configuration', () => {
  it('preserves strict mode, disables X-Powered-By, and keeps Sanity CDN image pattern', () => {
    expect(nextConfig.reactStrictMode).toBe(true);
    expect(nextConfig.poweredByHeader).toBe(false);
    expect(nextConfig.images?.remotePatterns).toContainEqual({
      protocol: 'https',
      hostname: 'cdn.sanity.io',
    });
  });

  it('applies the four conservative HTTP security headers to all routes', async () => {
    expect(typeof nextConfig.headers).toBe('function');
    const headerRules = await nextConfig.headers?.();

    expect(Array.isArray(headerRules)).toBe(true);
    const catchAllRule = headerRules?.find((rule) => rule.source === '/(.*)');
    expect(catchAllRule).toBeDefined();

    const appliedHeaders = catchAllRule?.headers ?? [];

    expect(appliedHeaders).toContainEqual({
      key: 'X-Content-Type-Options',
      value: 'nosniff',
    });
    expect(appliedHeaders).toContainEqual({
      key: 'Referrer-Policy',
      value: 'strict-origin-when-cross-origin',
    });
    expect(appliedHeaders).toContainEqual({
      key: 'Permissions-Policy',
      value: 'camera=(), microphone=(), geolocation=()',
    });
    expect(appliedHeaders).toContainEqual({
      key: 'X-Frame-Options',
      value: 'SAMEORIGIN',
    });
  });
});

describe('environment variable documentation and R-11 secret guards', () => {
  const envExampleContent = readRepoFile('.env.example');
  const securityDocContent = readRepoFile('SECURITY.md');
  const deployDocContent = readRepoFile('docs/DEPLOY.md');
  const envEntries = parseEnvExample(envExampleContent);

  it('documents every variable from .env.example in both SECURITY.md and docs/DEPLOY.md', () => {
    expect(envEntries.length).toBeGreaterThan(0);

    for (const { key } of envEntries) {
      expect(
        securityDocContent,
        `Missing ${key} in SECURITY.md`,
      ).toContain(key);
      expect(
        deployDocContent,
        `Missing ${key} in docs/DEPLOY.md`,
      ).toContain(key);
    }
  });

  it('keeps .env.example free of real secret values (only NEXT_PUBLIC_SANITY_DATASET=production is prefilled)', () => {
    for (const { key, value } of envEntries) {
      if (key === 'NEXT_PUBLIC_SANITY_DATASET') {
        expect(value).toBe('production');
      } else {
        expect(
          value,
          `Expected ${key} in .env.example to have an empty value`,
        ).toBe('');
      }
    }
  });

  it('enforces R-11: no NEXT_PUBLIC_* variable name may contain SECRET, TOKEN, KEY, or PASSWORD', () => {
    const forbiddenSecretTerms = /(SECRET|TOKEN|KEY|PASSWORD)/i;
    const publicEntries = envEntries.filter(({ key }) =>
      key.startsWith('NEXT_PUBLIC_'),
    );

    expect(publicEntries.length).toBeGreaterThan(0);

    for (const { key } of publicEntries) {
      expect(
        forbiddenSecretTerms.test(key),
        `Public variable ${key} must never carry a secret-like name (R-11)`,
      ).toBe(false);
    }
  });
});
