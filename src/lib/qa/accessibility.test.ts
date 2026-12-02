import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const REPO_ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const SITE_APP_DIR = path.join(REPO_ROOT, 'src', 'app', '(site)');
const COMPONENTS_DIR = path.join(REPO_ROOT, 'src', 'components');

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

function stripComments(source: string): string {
  // Remove block comments (/* ... */) and line comments (// ...) outside URLs (http://, https://)
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:\\])\/\/[^\n]*/g, '$1');
}

function toRepoRelative(filePath: string): string {
  return path.relative(REPO_ROOT, filePath).replaceAll('\\', '/');
}

describe('QA Accessibility, SEO & Design Token Static Audit', () => {
  const siteFiles = collectSourceFiles(SITE_APP_DIR);
  const componentFiles = collectSourceFiles(COMPONENTS_DIR);
  const allUiSourceFiles = [...siteFiles, ...componentFiles];

  it('guarantees 100% of <Image> and <img> tags across src/app/(site)/ and src/components/ define an explicit alt prop', () => {
    let totalImageTags = 0;
    const missingAltViolations: string[] = [];

    for (const filePath of allUiSourceFiles) {
      const source = stripComments(readFileSync(filePath, 'utf8'));
      const imageTags = source.match(/<(?:Image|img)\b[\s\S]*?\/?>/g) ?? [];

      for (const tag of imageTags) {
        totalImageTags += 1;
        if (!/\balt\s*=/.test(tag)) {
          missingAltViolations.push(
            `${toRepoRelative(filePath)} -> ${tag.slice(0, 120)}`,
          );
        }
      }
    }

    expect(totalImageTags).toBeGreaterThanOrEqual(15);
    expect(missingAltViolations).toEqual([]);
  });

  it('forbids hardcoded hex color literals across src/app/(site)/ and src/components/', () => {
    const hexColorPattern = /#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g;
    const hexViolations: string[] = [];

    for (const filePath of allUiSourceFiles) {
      const sourceWithoutComments = stripComments(readFileSync(filePath, 'utf8'));
      const matches = sourceWithoutComments.match(hexColorPattern) ?? [];

      for (const literal of matches) {
        hexViolations.push(`${toRepoRelative(filePath)} -> ${literal}`);
      }
    }

    expect(hexViolations).toEqual([]);
  });

  it('requires every page.tsx under src/app/(site)/ to export metadata or generateMetadata', () => {
    const pageFiles = siteFiles.filter(
      (filePath) => path.basename(filePath) === 'page.tsx',
    );
    const metadataExportPattern =
      /export\s+(?:const\s+metadata\b|(?:async\s+)?function\s+generateMetadata\b)/;

    const missingMetadataPages = pageFiles
      .filter((filePath) => !metadataExportPattern.test(readFileSync(filePath, 'utf8')))
      .map(toRepoRelative);

    expect(pageFiles.length).toBeGreaterThanOrEqual(12);
    expect(missingMetadataPages).toEqual([]);
  });

  it('enforces at most one <h1> per page across src/app/(site)/ and prevents duplicate <h1> tags in shared components', () => {
    const pageFiles = siteFiles.filter((filePath) => {
      const name = path.basename(filePath);
      return name === 'page.tsx' || name === 'not-found.tsx';
    });

    const multipleH1Violations: string[] = [];

    for (const filePath of pageFiles) {
      const source = stripComments(readFileSync(filePath, 'utf8'));
      const h1Count = (source.match(/<h1\b/g) ?? []).length;

      if (h1Count > 1) {
        multipleH1Violations.push(
          `${toRepoRelative(filePath)} declares ${h1Count} <h1> elements`,
        );
      }
    }

    expect(multipleH1Violations).toEqual([]);

    // Only HeroSection (used exclusively by HomePage) and EditorialNotFound (used exclusively by not-found) may declare <h1>
    const allowedComponentH1Files = new Set([
      'src/components/home/HeroSection.tsx',
      'src/components/layout/EditorialNotFound.tsx',
    ]);

    const unexpectedComponentH1s: string[] = [];
    for (const filePath of componentFiles) {
      const source = stripComments(readFileSync(filePath, 'utf8'));
      const h1Count = (source.match(/<h1\b/g) ?? []).length;
      const relativePath = toRepoRelative(filePath);

      if (allowedComponentH1Files.has(relativePath)) {
        expect(h1Count).toBe(1);
      } else if (h1Count > 0) {
        unexpectedComponentH1s.push(`${relativePath} declares ${h1Count} <h1>`);
      }
    }

    expect(unexpectedComponentH1s).toEqual([]);
  });

  it('preserves keyboard skip-to-main navigation and main landmark in src/app/(site)/layout.tsx', () => {
    const layoutSource = readFileSync(
      path.join(SITE_APP_DIR, 'layout.tsx'),
      'utf8',
    );

    expect(layoutSource).toContain('href="#main-content"');
    expect(layoutSource).toContain('<main id="main-content"');
    expect(layoutSource).toContain('application/ld+json');
  });
});
