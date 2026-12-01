import { describe, expect, it } from 'vitest';
import { getDictionary } from '@/i18n';
import {
  createCmsFacade,
  type Branch,
  type Doctor,
  type Service,
} from '@/lib/cms';
import { getLocationHref, SITE_ROUTES } from '@/lib/navigation';
import {
  filterDoctorsByBranch,
  filterServicesByBranch,
  findBranchBySlug,
  formatCopyTemplate,
  getOtherBranches,
  normalizeBranchHours,
  resolveSafeMapEmbedUrl,
} from './locations.helpers';

const MOCK_BRANCHES: readonly Branch[] = [
  {
    id: 'branch-arjan',
    name: 'Arjan',
    slug: 'arjan',
    address: 'Al Sayyah Residence, Arjan, near Dubai Miracle Garden, Dubai, UAE',
    map: {
      latitude: 25.0604,
      longitude: 55.2425,
      embedUrl: 'https://maps.google.com/maps?q=25.0604,55.2425&z=15&output=embed',
    },
    phones: ['+971 4 000 0001'],
    whatsappNumber: '+971500000001',
    hours: [{ days: 'Daily', hours: '09:00 AM – 09:00 PM' }],
    active: true,
  },
  {
    id: 'branch-jumeirah',
    name: 'Jumeirah',
    slug: 'jumeirah',
    address: 'Jumeirah Road, Jumeirah 1, Dubai, UAE',
    map: {
      latitude: 25.2285,
      longitude: 55.2636,
      embedUrl: 'https://www.google.com/maps/embed?pb=jumeirah',
    },
    phones: ['+971 4 000 0002'],
    whatsappNumber: '+971500000002',
    hours: [{ days: 'Daily', hours: '09:00 AM – 09:00 PM' }],
    active: true,
  },
  {
    id: 'branch-inactive',
    name: 'Archive Clinic',
    slug: 'archive',
    address: 'Dubai, UAE',
    map: { latitude: null, longitude: null, embedUrl: null },
    phones: [],
    whatsappNumber: '',
    hours: [],
    active: false,
  },
];

const MOCK_SERVICES: readonly Service[] = [
  {
    id: 'srv-1',
    title: 'Dental Care',
    slug: 'dental-care',
    category: 'dental',
    summary: 'Dental care',
    description: [],
    treatments: [],
    faqs: [],
    mainImage: null,
    branches: [{ id: 'branch-arjan', name: 'Arjan', slug: 'arjan' }],
    featured: true,
    order: 1,
  },
  {
    id: 'srv-2',
    title: 'Dermatology & Aesthetics',
    slug: 'dermatology-aesthetics',
    category: 'aesthetics',
    summary: 'Dermatology',
    description: [],
    treatments: [],
    faqs: [],
    mainImage: null,
    branches: [
      { id: 'branch-arjan', name: 'Arjan', slug: 'arjan' },
      { id: 'branch-jumeirah', name: 'Jumeirah', slug: 'jumeirah' },
    ],
    featured: true,
    order: 2,
  },
];

const MOCK_DOCTORS: readonly Doctor[] = [
  {
    id: 'doc-1',
    name: 'Dr. Roaa Talal',
    slug: 'dr-roaa-talal',
    photo: null,
    role: 'Dentist',
    specialties: [],
    branches: [{ id: 'branch-arjan', name: 'Arjan', slug: 'arjan' }],
    languages: ['English', 'Arabic'],
    bio: 'Dentist',
    order: 1,
    active: true,
  },
  {
    id: 'doc-2',
    name: 'Dr. Iman Fares',
    slug: 'dr-iman-fares',
    photo: null,
    role: 'Dermatologist',
    specialties: [],
    branches: [{ id: 'branch-jumeirah', name: 'Jumeirah', slug: 'jumeirah' }],
    languages: ['English', 'Arabic'],
    bio: 'Dermatologist',
    order: 2,
    active: true,
  },
  {
    id: 'doc-3',
    name: 'Dr. Inactive',
    slug: 'dr-inactive',
    photo: null,
    role: 'Consultant',
    specialties: [],
    branches: [{ id: 'branch-arjan', name: 'Arjan', slug: 'arjan' }],
    languages: ['English'],
    bio: 'Inactive doctor',
    order: 3,
    active: false,
  },
];

describe('branch resolution and sister branch helpers', () => {
  it('resolves active branches by slug case-insensitively and ignores inactive ones', () => {
    expect(findBranchBySlug(MOCK_BRANCHES, 'arjan')?.name).toBe('Arjan');
    expect(findBranchBySlug(MOCK_BRANCHES, '  JUMEIRAH  ')?.slug).toBe(
      'jumeirah',
    );
    expect(findBranchBySlug(MOCK_BRANCHES, 'archive')).toBeNull();
    expect(findBranchBySlug(MOCK_BRANCHES, 'unknown')).toBeNull();
    expect(findBranchBySlug(MOCK_BRANCHES, '   ')).toBeNull();
  });

  it('returns active sister branches excluding the current branch', () => {
    expect(getOtherBranches(MOCK_BRANCHES, 'arjan').map((b) => b.slug)).toEqual(
      ['jumeirah'],
    );
    expect(
      getOtherBranches(MOCK_BRANCHES, 'JUMEIRAH').map((b) => b.slug),
    ).toEqual(['arjan']);
  });
});

describe('branch service and doctor filtering', () => {
  it('filters services by branch slug cleanly', () => {
    expect(
      filterServicesByBranch(MOCK_SERVICES, 'arjan').map((s) => s.slug),
    ).toEqual(['dental-care', 'dermatology-aesthetics']);
    expect(
      filterServicesByBranch(MOCK_SERVICES, 'Jumeirah').map((s) => s.slug),
    ).toEqual(['dermatology-aesthetics']);
    expect(filterServicesByBranch(MOCK_SERVICES, '')).toEqual([]);
  });

  it('filters only active doctors available at the requested branch', () => {
    expect(
      filterDoctorsByBranch(MOCK_DOCTORS, 'arjan').map((d) => d.slug),
    ).toEqual(['dr-roaa-talal']);
    expect(
      filterDoctorsByBranch(MOCK_DOCTORS, 'jumeirah').map((d) => d.slug),
    ).toEqual(['dr-iman-fares']);
    expect(filterDoctorsByBranch(MOCK_DOCTORS, '   ')).toEqual([]);
  });
});

describe('DeferredMapEmbed URL security validation', () => {
  it('accepts trusted HTTPS Google Maps embed URLs', () => {
    expect(
      resolveSafeMapEmbedUrl('https://www.google.com/maps/embed?pb=12345'),
    ).toBe('https://www.google.com/maps/embed?pb=12345');
    expect(
      resolveSafeMapEmbedUrl(
        'https://maps.google.com/maps?q=25.0604,55.2425&z=15&output=embed',
      ),
    ).toBe('https://maps.google.com/maps?q=25.0604,55.2425&z=15&output=embed');
  });

  it('rejects insecure protocols, javascript URLs, and untrusted hosts', () => {
    expect(
      resolveSafeMapEmbedUrl('http://www.google.com/maps/embed?pb=12345'),
    ).toBeNull();
    expect(resolveSafeMapEmbedUrl('javascript:alert(1)')).toBeNull();
    expect(
      resolveSafeMapEmbedUrl('data:text/html,<script>alert(1)</script>'),
    ).toBeNull();
    expect(
      resolveSafeMapEmbedUrl('https://evil.example.com/maps/embed?pb=12345'),
    ).toBeNull();
    expect(
      resolveSafeMapEmbedUrl('https://www.google.com/search?q=7dmc'),
    ).toBeNull();
    expect(resolveSafeMapEmbedUrl(null)).toBeNull();
  });
});

describe('location navigation helpers and copy formatting', () => {
  it('routes primary locations and insurance links to dedicated pages and builds safe branch URLs', () => {
    expect(SITE_ROUTES.locations).toBe('/locations');
    expect(SITE_ROUTES.insurance).toBe('/insurance');

    expect(getLocationHref('arjan')).toBe('/locations/arjan');
    expect(getLocationHref('  jumeirah  ')).toBe('/locations/jumeirah');
    expect(getLocationHref('dubai marina')).toBe('/locations/dubai%20marina');
    expect(getLocationHref('   ')).toBe('/locations');
  });

  it('normalizes branch hours and formats copy templates safely', () => {
    expect(
      normalizeBranchHours([
        { days: ' Daily ', hours: ' 09:00 AM – 09:00 PM ' },
        { days: '   ', hours: '' },
      ]),
    ).toEqual([{ days: 'Daily', hours: '09:00 AM – 09:00 PM' }]);

    expect(
      formatCopyTemplate('Specialists at {branch} ({count})', {
        branch: 'Arjan',
        count: 6,
      }),
    ).toBe('Specialists at Arjan (6)');
  });
});

describe('brand and Dubai location spelling integrity', () => {
  it('contains zero legacy typos ("Jumeriah" or "Mircale") in sample branches and locations copy', async () => {
    const cms = createCmsFacade({ isConfigured: () => false });
    const branchesResult = await cms.getBranches();
    const copy = getDictionary('en');

    const serialized = JSON.stringify({
      branches: branchesResult.data,
      locationsCopy: copy.locations,
      insuranceCopy: copy.insurancePage,
    });

    expect(serialized).not.toContain('Jumeriah');
    expect(serialized).not.toContain('Mircale');
    expect(branchesResult.data.map((branch) => branch.name)).toEqual([
      'Arjan',
      'Jumeirah',
    ]);
  });
});
