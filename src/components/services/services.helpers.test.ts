import { describe, expect, it } from 'vitest';
import {
  extractPlainParagraphs,
  parsePortableTextNodes,
} from '@/components/ui/richText.helpers';
import { getDictionary } from '@/i18n';
import {
  createCmsFacade,
  type Branch,
  type Doctor,
  type PortableTextBlock,
  type Service,
} from '@/lib/cms';
import {
  buildBookingIntentHref,
  getServiceHref,
  getServicesByBranchHref,
  SITE_ROUTES,
} from '@/lib/navigation';
import {
  buildServiceWhatsAppUrl,
  countServicesByCategory,
  filterDoctorsByService,
  filterServices,
  groupServicesByCategory,
  normalizeBranchFilter,
  normalizeCategoryFilter,
  normalizeSearchQuery,
  partitionFeaturedPhotoServices,
  resolveServiceBranches,
  resolveServiceTreatmentItems,
  selectRelatedServices,
} from './services.helpers';

const MOCK_BRANCHES: readonly Branch[] = [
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
  {
    id: 'branch-jumeirah',
    name: 'Jumeirah',
    slug: 'jumeirah',
    address: 'Jumeirah Road, Jumeirah 1, Dubai',
    map: { latitude: 25.2285, longitude: 55.2636, embedUrl: null },
    phones: ['+971 4 000 0002'],
    whatsappNumber: '+971500000002',
    hours: [{ days: 'Daily', hours: '09:00 AM – 09:00 PM' }],
    active: true,
  },
];

const MOCK_SERVICES: readonly Service[] = [
  {
    id: 'srv-dental',
    title: 'Dental Care',
    slug: 'dental-care',
    category: 'dental',
    summary: 'Preventive and restorative dentistry.',
    description: [],
    treatments: ['Scaling & Polishing', 'Invisalign Clear Aligners'],
    faqs: [],
    mainImage: {
      url: '/images/editorial/specialty-dental.jpg',
      alt: 'Dental suite at 7DMC',
      width: 1600,
      height: 1200,
      hotspot: null,
      crop: null,
      assetRef: null,
    },
    branches: [
      { id: 'branch-arjan', name: 'Arjan', slug: 'arjan' },
      { id: 'branch-jumeirah', name: 'Jumeirah', slug: 'jumeirah' },
    ],
    featured: true,
    order: 1,
  },
  {
    id: 'srv-radiology',
    title: 'Radiology Department',
    slug: 'radiology-department',
    category: 'medical',
    summary: 'Low-dose diagnostic imaging and digital ultrasound.',
    description: [],
    treatments: ['Digital X-Ray', 'CBCT Imaging'],
    faqs: [],
    mainImage: null,
    branches: [{ id: 'branch-arjan', name: 'Arjan', slug: 'arjan' }],
    featured: false,
    order: 7,
  },
  {
    id: 'srv-aesthetic',
    title: 'Aesthetic Clinic',
    slug: 'aesthetic-clinic',
    category: 'aesthetics',
    summary: 'Non-surgical facial harmonisation.',
    description: [],
    treatments: ['Bioremodelling', 'Skin Tightening'],
    faqs: [],
    mainImage: null,
    branches: [{ id: 'branch-jumeirah', name: 'Jumeirah', slug: 'jumeirah' }],
    featured: false,
    order: 14,
  },
];

const MOCK_DOCTORS: readonly Doctor[] = [
  {
    id: 'doc-1',
    name: 'Dr. Roaa Talal',
    slug: 'dr-roaa-talal',
    photo: null,
    role: 'Dentist',
    specialties: [
      {
        id: 'srv-dental',
        title: 'Dental Care',
        slug: 'dental-care',
        category: 'dental',
      },
    ],
    branches: [{ id: 'branch-arjan', name: 'Arjan', slug: 'arjan' }],
    languages: ['English', 'Arabic'],
    bio: 'Dentist',
    order: 2,
    active: true,
  },
  {
    id: 'doc-2',
    name: 'Dr. Angel Mansoor',
    slug: 'dr-angel-mansoor',
    photo: null,
    role: 'Aesthetic Dentist',
    specialties: [
      {
        id: 'srv-dental',
        title: 'Dental Care',
        slug: 'dental-care',
        category: 'dental',
      },
    ],
    branches: [{ id: 'branch-jumeirah', name: 'Jumeirah', slug: 'jumeirah' }],
    languages: ['English', 'Arabic'],
    bio: 'Aesthetic Dentist',
    order: 1,
    active: true,
  },
  {
    id: 'doc-inactive',
    name: 'Dr. Inactive',
    slug: 'dr-inactive',
    photo: null,
    role: 'Dentist',
    specialties: [
      {
        id: 'srv-dental',
        title: 'Dental Care',
        slug: 'dental-care',
        category: 'dental',
      },
    ],
    branches: [{ id: 'branch-arjan', name: 'Arjan', slug: 'arjan' }],
    languages: ['English'],
    bio: 'Inactive doctor',
    order: 0,
    active: false,
  },
];

describe('services directory filtering', () => {
  it('filters by category, branch, and text query combined without mutating input', () => {
    const snapshot = MOCK_SERVICES.map((service) => service.id);

    expect(
      filterServices(MOCK_SERVICES, {
        category: 'medical',
        branch: 'arjan',
        query: 'ultrasound',
      }).map((service) => service.slug),
    ).toEqual(['radiology-department']);

    expect(
      filterServices(MOCK_SERVICES, {
        category: 'all',
        branch: 'JUMEIRAH',
        query: '  INVISALIGN ',
      }).map((service) => service.slug),
    ).toEqual(['dental-care']);

    expect(
      filterServices(MOCK_SERVICES, {
        category: 'aesthetics',
        branch: 'jumeirah',
      }).map((service) => service.slug),
    ).toEqual(['aesthetic-clinic']);

    expect(MOCK_SERVICES.map((service) => service.id)).toEqual(snapshot);
  });

  it('returns an empty array when combined filters match no specialty', () => {
    expect(
      filterServices(MOCK_SERVICES, {
        category: 'medical',
        branch: 'jumeirah',
      }),
    ).toEqual([]);

    expect(
      filterServices(MOCK_SERVICES, {
        query: 'nonexistent-treatment',
      }),
    ).toEqual([]);
  });

  it('normalizes URL searchParams safely into filter values', () => {
    expect(normalizeCategoryFilter('AESTHETICS')).toBe('aesthetics');
    expect(normalizeCategoryFilter(['dental', 'medical'])).toBe('dental');
    expect(normalizeCategoryFilter('invalid')).toBe('all');
    expect(normalizeCategoryFilter(undefined)).toBe('all');

    expect(normalizeBranchFilter('  Arjan ', MOCK_BRANCHES)).toBe('arjan');
    expect(normalizeBranchFilter('unknown-branch', MOCK_BRANCHES)).toBe('all');
    expect(normalizeSearchQuery('  Hijama  ')).toBe('Hijama');
  });

  it('partitions featured services with images separately from remaining directory entries without duplication', () => {
    const { featuredWithPhotos, directoryServices } =
      partitionFeaturedPhotoServices(MOCK_SERVICES, 3);

    expect(featuredWithPhotos.map((service) => service.slug)).toEqual([
      'dental-care',
    ]);
    expect(directoryServices.map((service) => service.slug)).toEqual([
      'radiology-department',
      'aesthetic-clinic',
    ]);
    expect(featuredWithPhotos.length + directoryServices.length).toBe(
      MOCK_SERVICES.length,
    );
  });

  it('counts specialties by discipline dynamically without mutating input', () => {
    const snapshot = MOCK_SERVICES.map((service) => service.id);

    expect(countServicesByCategory(MOCK_SERVICES)).toEqual({
      all: 3,
      medical: 1,
      dental: 1,
      aesthetics: 1,
    });

    const arjanOnly = filterServices(MOCK_SERVICES, { branch: 'arjan' });
    expect(countServicesByCategory(arjanOnly)).toEqual({
      all: 2,
      medical: 1,
      dental: 1,
      aesthetics: 0,
    });

    expect(countServicesByCategory([])).toEqual({
      all: 0,
      medical: 0,
      dental: 0,
      aesthetics: 0,
    });
    expect(MOCK_SERVICES.map((service) => service.id)).toEqual(snapshot);
  });

  it('groups specialties in canonical clinical order (medical -> dental -> aesthetics) omitting empty categories', () => {
    const groups = groupServicesByCategory(MOCK_SERVICES);
    expect(groups.map((group) => group.category)).toEqual([
      'medical',
      'dental',
      'aesthetics',
    ]);
    expect(groups[0]?.services.map((service) => service.slug)).toEqual([
      'radiology-department',
    ]);
    expect(groups[1]?.services.map((service) => service.slug)).toEqual([
      'dental-care',
    ]);
    expect(groups[2]?.services.map((service) => service.slug)).toEqual([
      'aesthetic-clinic',
    ]);

    const arjanGroups = groupServicesByCategory(
      filterServices(MOCK_SERVICES, { branch: 'arjan' }),
    );
    expect(arjanGroups.map((group) => group.category)).toEqual([
      'medical',
      'dental',
    ]);
    expect(groupServicesByCategory([])).toEqual([]);
  });
});

describe('related doctors, branches, and specialties helpers', () => {
  it('returns only active doctors matching the service slug sorted by order', () => {
    expect(
      filterDoctorsByService(MOCK_DOCTORS, 'DENTAL-CARE').map(
        (doctor) => doctor.slug,
      ),
    ).toEqual(['dr-angel-mansoor', 'dr-roaa-talal']);

    expect(filterDoctorsByService(MOCK_DOCTORS, 'radiology-department')).toEqual(
      [],
    );
    expect(filterDoctorsByService(MOCK_DOCTORS, '   ')).toEqual([]);
  });

  it('resolves full active branches for a service and selects related specialties', () => {
    expect(
      resolveServiceBranches(MOCK_SERVICES[1]!, MOCK_BRANCHES).map(
        (branch) => branch.slug,
      ),
    ).toEqual(['arjan']);

    expect(
      selectRelatedServices(MOCK_SERVICES, 'dental-care', 'dental', 2).map(
        (service) => service.slug,
      ),
    ).toEqual(['radiology-department', 'aesthetic-clinic']);
  });

  it('resolves expandable treatmentDetails with case-insensitive deduplication and falls back safely to legacy treatments', () => {
    expect(
      resolveServiceTreatmentItems({
        treatmentDetails: [
          {
            title: '  Teeth Cleaning  ',
            description: '  Scaling and polishing above and below the gum line.  ',
          },
          {
            title: '   ',
            description: 'Ignored empty title.',
          },
          {
            title: 'teeth cleaning',
            description: 'Duplicate entry removed.',
          },
          {
            title: 'Invisalign',
            description: 'Clear custom-made orthodontic aligners.',
          },
        ],
        treatments: ['Legacy Only Treatment'],
      }),
    ).toEqual([
      {
        title: 'Teeth Cleaning',
        description: 'Scaling and polishing above and below the gum line.',
      },
      {
        title: 'Invisalign',
        description: 'Clear custom-made orthodontic aligners.',
      },
    ]);

    expect(
      resolveServiceTreatmentItems({
        treatments: ['  Digital X-Ray  ', '', 'digital x-ray', 'CBCT Imaging'],
      }),
    ).toEqual([
      { title: 'Digital X-Ray', description: '' },
      { title: 'CBCT Imaging', description: '' },
    ]);

    expect(
      resolveServiceTreatmentItems({
        treatmentDetails: [],
        treatments: [],
      }),
    ).toEqual([]);
  });
});

describe('Portable Text safe extraction', () => {
  it('extracts plain paragraphs and structured nodes safely while discarding untrusted links', () => {
    const blocks: readonly PortableTextBlock[] = [
      {
        _type: 'block',
        _key: 'b1',
        style: 'normal',
        markDefs: [
          { _key: 'good-link', _type: 'link', href: 'https://7dmc.ae/services' },
          { _key: 'bad-link', _type: 'link', href: 'javascript:alert(1)' },
        ],
        children: [
          { _type: 'span', _key: 's1', text: 'Evidence-based ', marks: ['strong'] },
          { _type: 'span', _key: 's2', text: 'care', marks: ['good-link'] },
          { _type: 'span', _key: 's3', text: ' in Dubai.', marks: ['bad-link'] },
        ],
      },
      {
        _type: 'block',
        _key: 'b2',
        style: 'normal',
        listItem: 'bullet',
        children: [
          { _type: 'span', _key: 's4', text: 'Digital diagnostics', marks: [] },
        ],
      },
      {
        _type: 'block',
        _key: 'b3',
        style: 'normal',
        listItem: 'bullet',
        children: [
          { _type: 'span', _key: 's5', text: 'Transparent care plans', marks: [] },
        ],
      },
      {
        _type: 'unknownCustomBlock',
        _key: 'b4',
      },
    ];

    expect(extractPlainParagraphs(blocks)).toEqual([
      'Evidence-based care in Dubai.',
      'Digital diagnostics',
      'Transparent care plans',
    ]);

    const nodes = parsePortableTextNodes(blocks);
    expect(nodes).toHaveLength(2);
    expect(nodes[0]?.kind).toBe('block');
    if (nodes[0]?.kind === 'block') {
      expect(nodes[0].spans[0]?.strong).toBe(true);
      expect(nodes[0].spans[1]?.href).toBe('https://7dmc.ae/services');
      expect(nodes[0].spans[2]?.href).toBeNull();
    }
    expect(nodes[1]?.kind).toBe('list');
    if (nodes[1]?.kind === 'list') {
      expect(nodes[1].listType).toBe('bullet');
      expect(nodes[1].items).toHaveLength(2);
    }
  });
});

describe('service navigation, booking intent, and contextual WhatsApp links', () => {
  it('routes SITE_ROUTES.services to /services and builds safe service & branch filter hrefs', () => {
    expect(SITE_ROUTES.services).toBe('/services');
    expect(getServiceHref('dental-care')).toBe('/services/dental-care');
    expect(getServiceHref('  radiology-department ')).toBe(
      '/services/radiology-department',
    );
    expect(getServiceHref('   ')).toBe('/services');

    expect(getServicesByBranchHref('Arjan')).toBe('/services?branch=arjan');
    expect(getServicesByBranchHref('   ')).toBe('/services');
  });

  it('builds /book booking intent hrefs with query parameters', () => {
    expect(buildBookingIntentHref()).toBe('/book');
    expect(
      buildBookingIntentHref({ service: 'dental-care', branch: 'jumeirah' }),
    ).toBe('/book?service=dental-care&branch=jumeirah');
    expect(
      buildBookingIntentHref({
        service: '  orthopedic-clinic ',
        doctor: 'dr-mohamed-koutah',
        offer: '',
      }),
    ).toBe('/book?service=orthopedic-clinic&doctor=dr-mohamed-koutah');
  });

  it('builds a contextual WhatsApp URL mentioning both specialty and branch', () => {
    const copy = getDictionary('en');
    const url = buildServiceWhatsAppUrl({
      branch: MOCK_BRANCHES[1]!,
      serviceTitle: 'Dental Care',
      messageTemplate: copy.servicesPage.detail.whatsappMessageTemplate,
    });

    expect(url).not.toBeNull();
    const parsed = new URL(url!);
    expect(parsed.origin).toBe('https://wa.me');
    expect(parsed.pathname).toBe('/971500000002');
    expect(parsed.searchParams.get('text')).toBe(
      'Hello 7DMC, I would like to book a Dental Care consultation at the Jumeirah branch.',
    );
  });
});

describe('sample CMS 17-service catalog integrity', () => {
  it('exposes exactly 17 ordered services with complete official descriptions, treatments, FAQs, 3 featured specialties, Radiology Department, and coherent doctor links', async () => {
    const cms = createCmsFacade({ isConfigured: () => false });
    const [servicesResult, doctorsResult] = await Promise.all([
      cms.getServices(),
      cms.getDoctors(),
    ]);

    expect(servicesResult.source).toBe('sample');
    expect(servicesResult.data).toHaveLength(17);
    expect(servicesResult.data.map((service) => service.order)).toEqual(
      Array.from({ length: 17 }, (_, index) => index + 1),
    );

    const uniqueSlugs = new Set(
      servicesResult.data.map((service) => service.slug),
    );
    expect(uniqueSlugs.size).toBe(17);
    expect(uniqueSlugs.has('radiology-department')).toBe(true);

    const featured = servicesResult.data.filter((service) => service.featured);
    expect(featured.map((service) => service.slug)).toEqual([
      'dental-care',
      'dermatology-aesthetics',
      'family-medicine',
    ]);

    for (const service of featured) {
      expect(service.mainImage?.url).toBeTruthy();
    }

    const forbiddenSampleWord = /\bsample\b/i;
    for (const service of servicesResult.data) {
      const paragraphs = extractPlainParagraphs(service.description);
      expect(paragraphs.length).toBeGreaterThanOrEqual(6);
      expect(service.treatmentDetails).toBeDefined();
      expect(service.treatmentDetails!.length).toBeGreaterThanOrEqual(5);
      expect(service.treatments.length).toBeGreaterThanOrEqual(5);
      expect(service.treatments).toEqual(
        service.treatmentDetails!.map((item) => item.title),
      );
      expect(service.faqs.length).toBeGreaterThanOrEqual(6);

      for (const paragraph of paragraphs) {
        expect(forbiddenSampleWord.test(paragraph)).toBe(false);
      }
      for (const item of service.treatmentDetails!) {
        const titleLen = item.title.trim().length;
        expect(titleLen).toBeGreaterThanOrEqual(2);
        expect(titleLen).toBeLessThanOrEqual(160);
        expect(item.description.trim().length).toBeGreaterThanOrEqual(30);
        expect(forbiddenSampleWord.test(item.title)).toBe(false);
        expect(forbiddenSampleWord.test(item.description)).toBe(false);
      }
      for (const treatment of service.treatments) {
        expect(forbiddenSampleWord.test(treatment)).toBe(false);
      }
      for (const faq of service.faqs) {
        expect(faq.question.trim().length).toBeGreaterThanOrEqual(5);
        expect(faq.answer.trim().length).toBeGreaterThanOrEqual(5);
        expect(forbiddenSampleWord.test(faq.question)).toBe(false);
        expect(forbiddenSampleWord.test(faq.answer)).toBe(false);
      }
    }

    const orthopedicDoctors = filterDoctorsByService(
      doctorsResult.data,
      'orthopedic-clinic',
    );
    expect(orthopedicDoctors.map((doctor) => doctor.slug)).toContain(
      'dr-mohamed-koutah',
    );

    const hijamaDoctors = filterDoctorsByService(
      doctorsResult.data,
      'hijama-therapy',
    );
    expect(hijamaDoctors.map((doctor) => doctor.slug)).toContain(
      'dr-sam-kotkat',
    );

    const dermatologyDoctors = filterDoctorsByService(
      doctorsResult.data,
      'dermatology-aesthetics',
    );
    expect(dermatologyDoctors.map((doctor) => doctor.slug)).toContain(
      'dr-iman-fares',
    );
  });
});
