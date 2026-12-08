import { describe, expect, it } from 'vitest';
import { getDictionary } from '@/i18n';
import {
  createCmsFacade,
  type Branch,
  type Doctor,
  type Service,
} from '@/lib/cms';
import { CLINIC_DOCTORS } from '@/lib/cms/clinic-catalog.data';
import { SEED_SAMPLE_WORD_PATTERN } from '@/lib/migration/seed-clinic';
import {
  buildBookingIntentHref,
  getDoctorHref,
  getDoctorsByBranchHref,
  getDoctorsByServiceHref,
  SITE_ROUTES,
} from '@/lib/navigation';
import {
  buildDoctorWhatsAppUrl,
  extractAvailableDoctorSpecialties,
  filterDoctors,
  normalizeDoctorServiceFilter,
  resolveDoctorBranches,
  selectRelatedColleagues,
  splitDoctorBiographyParagraphs,
} from './doctors.helpers';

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

const MOCK_SERVICES: readonly Pick<Service, 'slug' | 'order'>[] = [
  { slug: 'dental-care', order: 1 },
  { slug: 'obstetrics-gynecology', order: 5 },
  { slug: 'chiropractic-treatment', order: 8 },
];

const MOCK_DOCTORS: readonly Doctor[] = [
  {
    id: 'doc-jamil',
    name: 'Dr. Jamil Ahmad',
    slug: 'dr-jamil-ahmad',
    photo: null,
    role: 'Specialist Obstetrician & Gynecologist',
    specialties: [
      {
        id: 'srv-obgyn',
        title: 'Obstetrics & Gynecology',
        slug: 'obstetrics-gynecology',
        category: 'medical',
      },
    ],
    branches: [
      { id: 'branch-arjan', name: 'Arjan', slug: 'arjan' },
      { id: 'branch-jumeirah', name: 'Jumeirah', slug: 'jumeirah' },
    ],
    languages: ['English', 'Arabic'],
    bio: 'Specialist in women’s health and antenatal care.',
    order: 7,
    active: true,
  },
  {
    id: 'doc-aspasia',
    name: 'Dr. Aspasia Michalopoulou',
    slug: 'dr-aspasia-michalopoulou',
    photo: null,
    role: 'Consultant Obstetrician & Gynecologist',
    specialties: [
      {
        id: 'srv-obgyn',
        title: 'Obstetrics & Gynecology',
        slug: 'obstetrics-gynecology',
        category: 'medical',
      },
    ],
    branches: [{ id: 'branch-jumeirah', name: 'Jumeirah', slug: 'jumeirah' }],
    languages: ['English', 'Greek'],
    bio: 'Consultant obstetrician and gynecologist in Jumeirah.',
    order: 8,
    active: true,
  },
  {
    id: 'doc-roaa',
    name: 'Dr. Roaa Talal',
    slug: 'dr-roaa-talal',
    photo: null,
    role: 'Dentist / Medical Director',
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
    bio: 'Medical director and restorative dentist.',
    order: 1,
    active: true,
  },
  {
    id: 'doc-janice',
    name: 'Dr. Janice',
    slug: 'dr-janice',
    photo: null,
    role: 'Chiropractor',
    specialties: [
      {
        id: 'srv-chiro',
        title: 'Chiropractic Treatment',
        slug: 'chiropractic-treatment',
        category: 'medical',
      },
    ],
    branches: [{ id: 'branch-arjan', name: 'Arjan', slug: 'arjan' }],
    languages: ['English'],
    bio: 'Spinal alignment specialist.',
    order: 14,
    active: true,
  },
  {
    id: 'doc-inactive',
    name: 'Dr. Former Specialist',
    slug: 'dr-former',
    photo: null,
    role: 'Consultant',
    specialties: [
      {
        id: 'srv-obgyn',
        title: 'Obstetrics & Gynecology',
        slug: 'obstetrics-gynecology',
        category: 'medical',
      },
    ],
    branches: [{ id: 'branch-arjan', name: 'Arjan', slug: 'arjan' }],
    languages: ['English'],
    bio: 'Inactive record.',
    order: 0,
    active: false,
  },
];

describe('doctors directory filtering', () => {
  it('filters by branch, specialty, and query across name, role, and language case-insensitively without mutating input', () => {
    const snapshot = MOCK_DOCTORS.map((doctor) => doctor.id);

    expect(
      filterDoctors(MOCK_DOCTORS, {
        branch: 'JUMEIRAH',
        service: 'obstetrics-gynecology',
        query: '  greek ',
      }).map((doctor) => doctor.slug),
    ).toEqual(['dr-aspasia-michalopoulou']);

    expect(
      filterDoctors(MOCK_DOCTORS, {
        branch: 'arjan',
        query: 'DIRECTOR',
      }).map((doctor) => doctor.slug),
    ).toEqual(['dr-roaa-talal']);

    expect(
      filterDoctors(MOCK_DOCTORS, {
        service: 'OBSTETRICS-GYNECOLOGY',
        query: 'jamil',
      }).map((doctor) => doctor.slug),
    ).toEqual(['dr-jamil-ahmad']);

    expect(
      filterDoctors(MOCK_DOCTORS, { branch: 'all', service: 'all' }).map(
        (doctor) => doctor.slug,
      ),
    ).toEqual([
      'dr-roaa-talal',
      'dr-jamil-ahmad',
      'dr-aspasia-michalopoulou',
      'dr-janice',
    ]);

    expect(MOCK_DOCTORS.map((doctor) => doctor.id)).toEqual(snapshot);
  });

  it('returns an empty list when combined filters match no active doctor', () => {
    expect(
      filterDoctors(MOCK_DOCTORS, {
        branch: 'jumeirah',
        service: 'chiropractic-treatment',
      }),
    ).toEqual([]);

    expect(
      filterDoctors(MOCK_DOCTORS, {
        query: 'nonexistent-language',
      }),
    ).toEqual([]);
  });

  it('finds doctors by procedures listed inside areasOfExpertise', () => {
    expect(
      filterDoctors(CLINIC_DOCTORS, { query: 'Invisalign' }).map(
        (doctor) => doctor.slug,
      ),
    ).toContain('dr-angel-mansoor');

    expect(
      filterDoctors(CLINIC_DOCTORS, { query: 'Rhinoplasty' }).map(
        (doctor) => doctor.slug,
      ),
    ).toEqual(['dr-nycole-echeverry-alvis']);

    expect(
      filterDoctors(CLINIC_DOCTORS, { query: 'Labiaplasty' }).map(
        (doctor) => doctor.slug,
      ),
    ).toEqual(['dr-jamil-ahmad']);

    expect(
      filterDoctors(CLINIC_DOCTORS, { query: 'Sciatica' }).map(
        (doctor) => doctor.slug,
      ),
    ).toEqual(['dr-janice']);

    expect(
      filterDoctors(CLINIC_DOCTORS, { query: 'Five Element Acupuncture' }).map(
        (doctor) => doctor.slug,
      ),
    ).toEqual(['dr-sam-kotkat']);
  });
});

describe('splitDoctorBiographyParagraphs', () => {
  it('splits multi-paragraph clinical biographies cleanly and ignores extra blank lines', () => {
    expect(
      splitDoctorBiographyParagraphs(
        '  First paragraph. \n\n  Second paragraph. \n\n\n   \n\nThird paragraph.  ',
      ),
    ).toEqual(['First paragraph.', 'Second paragraph.', 'Third paragraph.']);

    expect(
      splitDoctorBiographyParagraphs('Paragraph A.\r\n\r\nParagraph B.'),
    ).toEqual(['Paragraph A.', 'Paragraph B.']);

    expect(splitDoctorBiographyParagraphs('')).toEqual([]);
    expect(splitDoctorBiographyParagraphs('   \n\n   ')).toEqual([]);
  });
});

describe('available specialties, related colleagues, and branch resolution', () => {
  it('extracts deduplicated specialties from active doctors ordered by catalog service order', () => {
    const available = extractAvailableDoctorSpecialties(
      MOCK_DOCTORS,
      MOCK_SERVICES,
    );

    expect(available.map((specialty) => specialty.slug)).toEqual([
      'dental-care',
      'obstetrics-gynecology',
      'chiropractic-treatment',
    ]);

    expect(normalizeDoctorServiceFilter('OBSTETRICS-GYNECOLOGY', available)).toBe(
      'obstetrics-gynecology',
    );
    expect(normalizeDoctorServiceFilter('unknown-service', available)).toBe(
      'all',
    );
  });

  it('selects related colleagues sharing specialties while excluding the current and inactive doctors', () => {
    const colleagues = selectRelatedColleagues(
      MOCK_DOCTORS,
      MOCK_DOCTORS[0]!,
      3,
    );

    expect(colleagues.map((doctor) => doctor.slug)).toEqual([
      'dr-aspasia-michalopoulou',
    ]);

    const soloSpecialtyColleagues = selectRelatedColleagues(
      MOCK_DOCTORS,
      MOCK_DOCTORS[3]!,
      3,
    );
    expect(soloSpecialtyColleagues).toEqual([]);
  });

  it('resolves full active branches for a doctor with graceful fallback', () => {
    expect(
      resolveDoctorBranches(MOCK_DOCTORS[1]!, MOCK_BRANCHES).map(
        (branch) => branch.slug,
      ),
    ).toEqual(['jumeirah']);

    expect(
      resolveDoctorBranches({ branches: [] }, MOCK_BRANCHES).map(
        (branch) => branch.slug,
      ),
    ).toEqual(['arjan', 'jumeirah']);
  });
});

describe('doctor navigation routes and contextual WhatsApp links', () => {
  it('points SITE_ROUTES.doctors to /doctors and builds safe profile and filtered directory hrefs', () => {
    expect(SITE_ROUTES.doctors).toBe('/doctors');

    expect(getDoctorHref('dr-jamil-ahmad')).toBe('/doctors/dr-jamil-ahmad');
    expect(getDoctorHref('  dr-roaa-talal  ')).toBe('/doctors/dr-roaa-talal');
    expect(getDoctorHref('   ')).toBe('/doctors');

    expect(getDoctorsByBranchHref('Arjan')).toBe('/doctors?branch=arjan');
    expect(getDoctorsByBranchHref('   ')).toBe('/doctors');

    expect(getDoctorsByServiceHref('Obstetrics-Gynecology')).toBe(
      '/doctors?service=obstetrics-gynecology',
    );
    expect(getDoctorsByServiceHref('   ')).toBe('/doctors');

    expect(
      buildBookingIntentHref({
        doctor: 'dr-jamil-ahmad',
        branch: 'jumeirah',
        service: 'obstetrics-gynecology',
      }),
    ).toBe(
      '/book?service=obstetrics-gynecology&branch=jumeirah&doctor=dr-jamil-ahmad',
    );
  });

  it('builds a contextual WhatsApp URL mentioning both the doctor name and selected branch', () => {
    const copy = getDictionary('en');
    const url = buildDoctorWhatsAppUrl({
      branch: MOCK_BRANCHES[0]!,
      doctorName: 'Dr. Jamil Ahmad',
      messageTemplate: copy.doctorsPage.detail.whatsappMessageTemplate,
    });

    expect(url).not.toBeNull();
    const parsed = new URL(url!);
    expect(parsed.origin).toBe('https://wa.me');
    expect(parsed.pathname).toBe('/971500000001');
    expect(parsed.searchParams.get('text')).toBe(
      'Hello 7DMC, I would like to book an appointment with Dr. Jamil Ahmad at the Arjan branch.',
    );
  });
});

describe('sample CMS 16-doctor catalog integrity', () => {
  it('delivers exactly 16 active doctors ordered 1..16 including Dr. Jamil Ahmad with valid photo and specialty', async () => {
    const cms = createCmsFacade({ isConfigured: () => false });
    const [doctorsResult, servicesResult] = await Promise.all([
      cms.getDoctors(),
      cms.getServices(),
    ]);

    expect(doctorsResult.source).toBe('sample');
    expect(doctorsResult.data).toHaveLength(16);
    expect(doctorsResult.data.every((doctor) => doctor.active)).toBe(true);
    expect(doctorsResult.data.map((doctor) => doctor.order)).toEqual(
      Array.from({ length: 16 }, (_, index) => index + 1),
    );

    const uniqueSlugs = new Set(
      doctorsResult.data.map((doctor) => doctor.slug),
    );
    expect(uniqueSlugs.size).toBe(16);

    const serviceSlugSet = new Set(
      servicesResult.data.map((service) => service.slug),
    );
    for (const doctor of doctorsResult.data) {
      expect(doctor.photo?.url).toBeTruthy();
      expect(doctor.specialties.length).toBeGreaterThan(0);
      expect(doctor.branches.length).toBeGreaterThan(0);
      for (const specialty of doctor.specialties) {
        expect(serviceSlugSet.has(specialty.slug)).toBe(true);
      }
    }

    const drJamil = await cms.getDoctorBySlug('dr-jamil-ahmad');
    expect(drJamil.source).toBe('sample');
    expect(drJamil.data).not.toBeNull();
    expect(drJamil.data?.name).toBe('Dr. Jamil Ahmad');
    expect(drJamil.data?.photo?.url).toBe('/images/doctors/dr-jamil-ahmad.webp');
    expect(
      drJamil.data?.specialties.map((specialty) => specialty.slug),
    ).toContain('obstetrics-gynecology');
  });

  it('provides non-empty, unique, sample-free areasOfExpertise (length >= 3) for all 16 doctors in CLINIC_DOCTORS', () => {
    expect(CLINIC_DOCTORS).toHaveLength(16);

    for (const doctor of CLINIC_DOCTORS) {
      const areas = doctor.areasOfExpertise ?? [];
      expect(areas.length).toBeGreaterThanOrEqual(3);

      const normalizedKeys = new Set<string>();
      for (const area of areas) {
        const trimmed = area.trim();
        expect(trimmed.length).toBeGreaterThanOrEqual(2);
        expect(trimmed.length).toBeLessThanOrEqual(160);
        expect(SEED_SAMPLE_WORD_PATTERN.test(trimmed)).toBe(false);

        const key = trimmed.toLowerCase();
        expect(normalizedKeys.has(key)).toBe(false);
        normalizedKeys.add(key);
      }

      expect(SEED_SAMPLE_WORD_PATTERN.test(doctor.bio)).toBe(false);
      expect(splitDoctorBiographyParagraphs(doctor.bio).length).toBeGreaterThanOrEqual(
        2,
      );
    }
  });
});
