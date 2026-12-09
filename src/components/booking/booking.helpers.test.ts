import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { getDictionary } from '@/i18n';
import type { Branch, Doctor, Offer, Service } from '@/lib/cms';
import {
  filterDoctorsForBranchAndService,
  filterOffersForBranch,
  filterServicesForBranch,
  normalizeBookingSearchParams,
  resolveInitialBookingStep,
} from './booking.helpers';
import { BookingSummaryAside } from './BookingSummaryAside';
import { SelectedOfferBanner } from './SelectedOfferBanner';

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
    summary: 'Dental',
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
  {
    id: 'srv-radiology',
    title: 'Radiology Department',
    slug: 'radiology-department',
    category: 'medical',
    summary: 'Radiology',
    description: [],
    treatments: [],
    faqs: [],
    mainImage: null,
    branches: [{ id: 'branch-arjan', name: 'Arjan', slug: 'arjan' }],
    featured: false,
    order: 1,
  },
];

const MOCK_DOCTORS: readonly Doctor[] = [
  {
    id: 'doc-roaa',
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
    id: 'doc-angel',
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
    bio: 'Inactive',
    order: 0,
    active: false,
  },
];

const MOCK_OFFERS: readonly Offer[] = [
  {
    id: 'offer-jumeirah-dental',
    title: 'Jumeirah Dental Polish',
    slug: 'jumeirah-dental-polish',
    description: 'Dental offer',
    priceBadge: 'AED 299',
    service: {
      id: 'srv-dental',
      title: 'Dental Care',
      slug: 'dental-care',
      category: 'dental',
    },
    branches: [{ id: 'branch-jumeirah', name: 'Jumeirah', slug: 'jumeirah' }],
    startsAt: null,
    endsAt: null,
    active: true,
  },
];

describe('booking wizard query param normalization and initial step resolution', () => {
  it('starts at step 1 when no query params are supplied', () => {
    const result = normalizeBookingSearchParams({
      params: {},
      branches: MOCK_BRANCHES,
      services: MOCK_SERVICES,
      doctors: MOCK_DOCTORS,
      offers: MOCK_OFFERS,
    });

    expect(result).toEqual({
      branchSlug: '',
      serviceSlug: '',
      doctorSlug: '',
      offerSlug: '',
      initialStep: 1,
    });
  });

  it('starts at step 2 when only a valid branch is pre-selected (e.g. from Hero CTA)', () => {
    const result = normalizeBookingSearchParams({
      params: { branch: ['ARJAN', 'jumeirah'] },
      branches: MOCK_BRANCHES,
      services: MOCK_SERVICES,
      doctors: MOCK_DOCTORS,
      offers: MOCK_OFFERS,
    });

    expect(result).toEqual({
      branchSlug: 'arjan',
      serviceSlug: '',
      doctorSlug: '',
      offerSlug: '',
      initialStep: 2,
    });
  });

  it('infers single branch and specialty from a doctor param and starts at step 3', () => {
    const result = normalizeBookingSearchParams({
      params: { doctor: 'DR-ROAA-TALAL' },
      branches: MOCK_BRANCHES,
      services: MOCK_SERVICES,
      doctors: MOCK_DOCTORS,
      offers: MOCK_OFFERS,
    });

    expect(result).toEqual({
      branchSlug: 'arjan',
      serviceSlug: 'dental-care',
      doctorSlug: 'dr-roaa-talal',
      offerSlug: '',
      initialStep: 3,
    });
  });

  it('infers branch and linked specialty from a branch-specific offer param', () => {
    const result = normalizeBookingSearchParams({
      params: { offer: 'jumeirah-dental-polish' },
      branches: MOCK_BRANCHES,
      services: MOCK_SERVICES,
      doctors: MOCK_DOCTORS,
      offers: MOCK_OFFERS,
    });

    expect(result).toEqual({
      branchSlug: 'jumeirah',
      serviceSlug: 'dental-care',
      doctorSlug: '',
      offerSlug: 'jumeirah-dental-polish',
      initialStep: 3,
    });
  });

  it('drops incompatible doctor/service when explicit branch disagrees', () => {
    const result = normalizeBookingSearchParams({
      params: {
        branch: 'jumeirah',
        service: 'radiology-department',
        doctor: 'dr-roaa-talal',
      },
      branches: MOCK_BRANCHES,
      services: MOCK_SERVICES,
      doctors: MOCK_DOCTORS,
      offers: MOCK_OFFERS,
    });

    expect(result).toEqual({
      branchSlug: 'jumeirah',
      serviceSlug: '',
      doctorSlug: '',
      offerSlug: '',
      initialStep: 2,
    });
  });

  it('resolves steps deterministically via resolveInitialBookingStep', () => {
    expect(
      resolveInitialBookingStep({
        branchSlug: '',
        serviceSlug: 'dental-care',
        doctorSlug: '',
        offerSlug: '',
      }),
    ).toBe(1);
    expect(
      resolveInitialBookingStep({
        branchSlug: 'arjan',
        serviceSlug: '',
        doctorSlug: '',
        offerSlug: '',
      }),
    ).toBe(2);
    expect(
      resolveInitialBookingStep({
        branchSlug: 'arjan',
        serviceSlug: '',
        doctorSlug: 'dr-roaa-talal',
        offerSlug: '',
      }),
    ).toBe(3);
  });
});

describe('booking wizard branch & specialty filtering', () => {
  it('filters services and doctors by branch and specialty without mutating inputs', () => {
    const servicesSnapshot = MOCK_SERVICES.map((service) => service.id);
    const doctorsSnapshot = MOCK_DOCTORS.map((doctor) => doctor.id);

    expect(
      filterServicesForBranch(MOCK_SERVICES, 'arjan').map((s) => s.slug),
    ).toEqual(['radiology-department', 'dental-care']);
    expect(
      filterServicesForBranch(MOCK_SERVICES, 'jumeirah').map((s) => s.slug),
    ).toEqual(['dental-care']);

    expect(
      filterDoctorsForBranchAndService(
        MOCK_DOCTORS,
        'arjan',
        'dental-care',
      ).map((d) => d.slug),
    ).toEqual(['dr-roaa-talal']);

    expect(
      filterDoctorsForBranchAndService(MOCK_DOCTORS, 'jumeirah').map(
        (d) => d.slug,
      ),
    ).toEqual(['dr-angel-mansoor']);

    expect(
      filterOffersForBranch(MOCK_OFFERS, 'arjan').map((o) => o.slug),
    ).toEqual([]);
    expect(
      filterOffersForBranch(MOCK_OFFERS, 'jumeirah').map((o) => o.slug),
    ).toEqual(['jumeirah-dental-polish']);

    expect(MOCK_SERVICES.map((service) => service.id)).toEqual(servicesSnapshot);
    expect(MOCK_DOCTORS.map((doctor) => doctor.id)).toEqual(doctorsSnapshot);
  });
});

describe('SelectedOfferBanner & BookingSummaryAside — static Spotlight rendering', () => {
  const dictionary = getDictionary('en');

  it('renders SelectedOfferBanner with Spotlight charcoal surface, offer details, clear button, and zero hex colors', () => {
    const offer = MOCK_OFFERS[0]!;
    const markup = renderToStaticMarkup(
      createElement(SelectedOfferBanner, {
        offer,
        eyebrowLabel: dictionary.bookingPage.step2.offerBannerLabel,
        clearCta: dictionary.bookingPage.step2.clearOfferCta,
        onClear: () => {},
      }),
    );

    expect(markup).toContain('bg-brand-primary');
    expect(markup).toContain('bg-brand-accent');
    expect(markup).toContain('text-ink-inverse');
    expect(markup).toContain(dictionary.bookingPage.step2.offerBannerLabel);
    expect(markup).toContain(offer.title);
    expect(markup).toContain(offer.priceBadge);
    expect(markup).toContain(offer.description);
    expect(markup).toContain(dictionary.bookingPage.step2.clearOfferCta);
    expect(markup).not.toMatch(/#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/);
  });

  it('omits optional price badge and description cleanly when empty', () => {
    const minimalOffer: Offer = {
      ...MOCK_OFFERS[0]!,
      priceBadge: '   ',
      description: '',
    };
    const markup = renderToStaticMarkup(
      createElement(SelectedOfferBanner, {
        offer: minimalOffer,
        eyebrowLabel: dictionary.bookingPage.step2.offerBannerLabel,
        clearCta: dictionary.bookingPage.step2.clearOfferCta,
        onClear: () => {},
      }),
    );

    expect(markup).toContain(minimalOffer.title);
    expect(markup).not.toContain('bg-surface-warm px-3 py-1');
    expect(markup).not.toContain('line-clamp-2');
  });

  it('highlights an active offer with a compact dark editorial badge in BookingSummaryAside', () => {
    const markup = renderToStaticMarkup(
      createElement(BookingSummaryAside, {
        branchName: 'Jumeirah',
        offerTitle: 'Jumeirah Dental Polish',
        serviceTitle: 'Dental Care',
        doctorName: null,
        preferredDate: '2026-12-10',
        timeSlotLabel: 'Morning',
        whatsAppUrl: 'https://wa.me/971500000002',
        copy: dictionary.bookingPage.summary,
      }),
    );

    expect(markup).toContain('Jumeirah Dental Polish');
    expect(markup).toContain('bg-brand-primary');
    expect(markup).toContain('text-ink-inverse');
    expect(markup).toContain('<svg');
  });
});
