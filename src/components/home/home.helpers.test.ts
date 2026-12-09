import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { getDictionary } from '@/i18n';
import type { Branch, Service } from '@/lib/cms';
import {
  computeHotspotObjectPosition,
  formatBranchNames,
  formatPrimaryHours,
  getDoctorInitials,
  hasSampleSource,
  resolveActiveBranch,
  selectFeaturedServices,
} from './home.helpers';
import { TestimonialsSection } from './TestimonialsSection';

const MOCK_BRANCHES: readonly Branch[] = [
  {
    id: 'branch-jumeirah',
    name: 'Jumeirah',
    slug: 'jumeirah',
    address: 'Jumeirah Road, Dubai',
    map: { latitude: 25.2285, longitude: 55.2636, embedUrl: null },
    phones: ['+971 4 000 0002'],
    whatsappNumber: '+971500000002',
    hours: [{ days: 'Daily', hours: '09:00 AM – 09:00 PM' }],
    active: true,
  },
  {
    id: 'branch-arjan',
    name: 'Arjan',
    slug: 'arjan',
    address: 'Al Sayyah Residence, Arjan, Dubai',
    map: { latitude: 25.0604, longitude: 55.2425, embedUrl: null },
    phones: ['+971 4 000 0001'],
    whatsappNumber: '+971500000001',
    hours: [{ days: 'Daily', hours: '09:00 AM – 09:00 PM' }],
    active: true,
  },
];

function createService(overrides: Partial<Service> & Pick<Service, 'id' | 'title' | 'slug'>): Service {
  return {
    category: 'medical',
    summary: 'Summary',
    description: [],
    treatments: [],
    faqs: [],
    mainImage: null,
    branches: [],
    featured: false,
    order: 10,
    ...overrides,
  };
}

function collectSourceFiles(directory: string): string[] {
  const entries = readdirSync(directory);
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = join(directory, entry);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      files.push(...collectSourceFiles(fullPath));
    } else if (
      (entry.endsWith('.ts') || entry.endsWith('.tsx')) &&
      !entry.endsWith('.test.ts') &&
      !entry.endsWith('.test.tsx')
    ) {
      files.push(fullPath);
    }
  }

  return files;
}

describe('resolveActiveBranch', () => {
  it('defaults to Arjan when present and no slug is selected', () => {
    expect(resolveActiveBranch(MOCK_BRANCHES)?.slug).toBe('arjan');
  });

  it('selects the requested branch slug case-insensitively', () => {
    expect(resolveActiveBranch(MOCK_BRANCHES, 'JUMEIRAH')?.slug).toBe(
      'jumeirah',
    );
  });

  it('falls back to the first branch if preferred slug is absent', () => {
    const single = [MOCK_BRANCHES[0]!];
    expect(resolveActiveBranch(single, 'unknown')?.slug).toBe('jumeirah');
  });

  it('returns null when the branch list is empty', () => {
    expect(resolveActiveBranch([])).toBeNull();
  });
});

describe('getDoctorInitials', () => {
  it('ignores honorifics and extracts first and last name initials', () => {
    expect(getDoctorInitials('Dr. Layla Al Mansoori')).toBe('LM');
    expect(getDoctorInitials('Dr. Omar Haddad')).toBe('OH');
    expect(getDoctorInitials('Prof. Nadia Karim')).toBe('NK');
  });

  it('handles single names and empty values safely', () => {
    expect(getDoctorInitials('Dr. Amina')).toBe('AM');
    expect(getDoctorInitials('   ')).toBe('MD');
  });
});

describe('computeHotspotObjectPosition', () => {
  it('converts valid Sanity hotspot coordinates into CSS percentages', () => {
    expect(
      computeHotspotObjectPosition({ x: 0.42, y: 0.28, width: 0.5, height: 0.5 }),
    ).toBe('42% 28%');
  });

  it('clamps out-of-range hotspot coordinates to 0%-100%', () => {
    expect(
      computeHotspotObjectPosition({ x: -0.2, y: 1.4, width: 0.5, height: 0.5 }),
    ).toBe('0% 100%');
  });

  it('uses the provided fallback when hotspot is missing or invalid', () => {
    expect(computeHotspotObjectPosition(null)).toBe('50% 50%');
    expect(computeHotspotObjectPosition(undefined, '50% 25%')).toBe('50% 25%');
    expect(
      computeHotspotObjectPosition(
        { x: Number.NaN, y: 0.5, width: 0.5, height: 0.5 },
        '50% 25%',
      ),
    ).toBe('50% 25%');
  });
});

describe('selectFeaturedServices', () => {
  it('prioritizes featured services ordered by order ascending without mutating input', () => {
    const input: readonly Service[] = [
      createService({ id: '1', title: 'General', slug: 'general', featured: false, order: 1 }),
      createService({ id: '2', title: 'Dermatology', slug: 'derm', featured: true, order: 2 }),
      createService({ id: '3', title: 'Dental', slug: 'dental', featured: true, order: 1 }),
    ];

    const snapshot = input.map((item) => item.id);
    const result = selectFeaturedServices(input, 2);

    expect(result.map((item) => item.id)).toEqual(['3', '2']);
    expect(input.map((item) => item.id)).toEqual(snapshot);
  });

  it('fills remaining slots with non-featured services when fewer featured exist', () => {
    const input: readonly Service[] = [
      createService({ id: '1', title: 'A', slug: 'a', featured: false, order: 1 }),
      createService({ id: '2', title: 'B', slug: 'b', featured: true, order: 5 }),
    ];

    expect(selectFeaturedServices(input, 2).map((item) => item.id)).toEqual([
      '2',
      '1',
    ]);
  });
});

describe('hasSampleSource', () => {
  it('detects when any loaded CMS source is sample data', () => {
    expect(hasSampleSource(['sanity', 'sample', null])).toBe(true);
    expect(hasSampleSource(['sanity', 'sanity', undefined])).toBe(false);
    expect(hasSampleSource([])).toBe(false);
  });
});

describe('branch formatting helpers', () => {
  it('formats branch names or falls back gracefully', () => {
    expect(
      formatBranchNames(
        [
          { id: '1', name: 'Arjan', slug: 'arjan' },
          { id: '2', name: 'Jumeirah', slug: 'jumeirah' },
        ],
        'All branches',
      ),
    ).toBe('Arjan · Jumeirah');
    expect(formatBranchNames([], 'All branches')).toBe('All branches');
  });

  it('formats primary clinic hours or falls back cleanly', () => {
    expect(
      formatPrimaryHours(
        [{ days: 'Daily', hours: '09:00 AM – 09:00 PM' }],
        'Fallback',
      ),
    ).toBe('Daily: 09:00 AM – 09:00 PM');
    expect(formatPrimaryHours([], 'Fallback')).toBe('Fallback');
  });
});

describe('CMS layer isolation in public UI', () => {
  it('ensures src/app/(site) and src/components never import Sanity packages or src/sanity directly', () => {
    const roots = [
      resolve(process.cwd(), 'src/app/(site)'),
      resolve(process.cwd(), 'src/components'),
    ];

    const forbiddenPatterns = [
      /from\s+['"]@sanity\//,
      /from\s+['"]next-sanity/,
      /from\s+['"]@\/sanity/,
      /from\s+['"][^'"]*\/sanity\//,
    ];

    const files = roots.flatMap((dir) => collectSourceFiles(dir));
    expect(files.length).toBeGreaterThan(0);

    for (const filePath of files) {
      const source = readFileSync(filePath, 'utf8');
      for (const pattern of forbiddenPatterns) {
        expect(source, `Forbidden Sanity import in ${filePath}`).not.toMatch(
          pattern,
        );
      }
    }
  });
});

describe('TestimonialsSection — real 7DMC patient reviews rendering', () => {
  const dictionary = getDictionary('en');

  it('renders #testimonials with all 4 real 7DMC patient reviews, 5-star accessibility labels, and safe Google Reviews link', () => {
    const copy = dictionary.home.testimonials;
    const markup = renderToStaticMarkup(
      createElement(TestimonialsSection, { copy }),
    );

    expect(markup).toContain('id="testimonials"');
    expect(markup).toContain('aria-labelledby="testimonials-heading"');
    expect(markup).toContain(copy.verifiedSourceLabel);
    expect(markup).toContain(`class="sr-only">${copy.fiveStarsAriaLabel}<`);
    expect(markup).toContain('Francisco Lin');
    expect(markup).toContain('Dr. Roaa Talal');
    expect(markup).toContain('Rachel Braidy');
    expect(markup).toContain('Dr. Angel Mansoor');
    expect(markup).toContain('Siofradh Colleran');
    expect(markup).toContain('Dr. Juliana');
    expect(markup).toContain('Noele Beauty');
    expect(markup).toContain('7DMC Aesthetics');
    expect(markup).toContain('href="https://www.google.com/search?q=7+Dimensions+Medical+Centre+Dubai+Reviews"');
    expect(markup).toContain('target="_blank"');
    expect(markup).toContain('rel="noopener noreferrer"');
    expect(markup).not.toMatch(/#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/);
  });

  it('omits the Google Reviews link when the URL fails https sanitization and returns empty markup when items is empty', () => {
    const baseCopy = dictionary.home.testimonials;
    const unsafeUrlMarkup = renderToStaticMarkup(
      createElement(TestimonialsSection, {
        copy: {
          ...baseCopy,
          googleReviewsUrl: 'javascript:alert(1)',
        },
      }),
    );

    expect(unsafeUrlMarkup).not.toContain('javascript:');
    expect(unsafeUrlMarkup).not.toContain(baseCopy.readMoreGoogleCta);

    const emptyMarkup = renderToStaticMarkup(
      createElement(TestimonialsSection, {
        copy: {
          ...baseCopy,
          items: [],
        },
      }),
    );

    expect(emptyMarkup).toBe('');
  });
});
