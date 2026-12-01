import { describe, expect, it } from 'vitest';
import {
  createCmsFacade,
  isOfferActiveAt,
  type Branch,
  type Offer,
} from '@/lib/cms';
import {
  buildOfferWhatsAppUrl,
  filterOffersByBranch,
  formatOfferValidUntil,
  resolveOfferBookingBranchSlug,
  resolveOfferTargetBranch,
} from './offers.helpers';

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

const MOCK_OFFERS: readonly Offer[] = [
  {
    id: 'offer-both',
    title: 'Dental Check-Up & Polishing Package',
    slug: 'dental-checkup-polishing-package',
    description: 'Comprehensive dental screening and polishing.',
    priceBadge: 'AED 299',
    service: {
      id: 'svc-dental',
      title: 'Dental Care',
      slug: 'dental-care',
      category: 'dental',
    },
    branches: [
      { id: 'branch-arjan', name: 'Arjan', slug: 'arjan' },
      { id: 'branch-jumeirah', name: 'Jumeirah', slug: 'jumeirah' },
    ],
    startsAt: '2025-01-01T00:00:00.000Z',
    endsAt: null,
    active: true,
  },
  {
    id: 'offer-jumeirah',
    title: 'Medical HydraFacial & Skin Renewal',
    slug: 'medical-hydrafacial-skin-renewal',
    description: 'Dermatologist-led HydraFacial and LED therapy.',
    priceBadge: 'Seasonal Package',
    service: {
      id: 'svc-derm',
      title: 'Dermatology & Aesthetics',
      slug: 'dermatology-aesthetics',
      category: 'aesthetics',
    },
    branches: [{ id: 'branch-jumeirah', name: 'Jumeirah', slug: 'jumeirah' }],
    startsAt: '2025-01-01T00:00:00.000Z',
    endsAt: '2028-06-30T23:59:59.000Z',
    active: true,
  },
  {
    id: 'offer-arjan',
    title: 'Comprehensive Family Wellness Screening',
    slug: 'comprehensive-family-wellness-screening',
    description: 'Preventive consultation and core lab panel.',
    priceBadge: 'Preventive Care',
    service: {
      id: 'svc-family',
      title: 'Family Medicine',
      slug: 'family-medicine',
      category: 'medical',
    },
    branches: [{ id: 'branch-arjan', name: 'Arjan', slug: 'arjan' }],
    startsAt: '2025-01-01T00:00:00.000Z',
    endsAt: '2028-12-31T23:59:59.000Z',
    active: true,
  },
];

describe('isOfferActiveAt — offer validity boundaries', () => {
  const referenceNow = new Date('2026-06-15T12:00:00.000Z');

  it('accepts active offers within start/end bounds and offers with null endsAt', () => {
    expect(
      isOfferActiveAt(
        {
          active: true,
          startsAt: '2026-06-01T00:00:00.000Z',
          endsAt: '2026-06-30T23:59:59.000Z',
        },
        referenceNow,
      ),
    ).toBe(true);

    expect(
      isOfferActiveAt(
        {
          active: true,
          startsAt: '2026-06-01T00:00:00.000Z',
          endsAt: null,
        },
        referenceNow,
      ),
    ).toBe(true);
  });

  it('includes exact boundary timestamps (startsAt === now and endsAt === now)', () => {
    const exactTimestamp = referenceNow.toISOString();

    expect(
      isOfferActiveAt(
        {
          active: true,
          startsAt: exactTimestamp,
          endsAt: '2026-07-01T00:00:00.000Z',
        },
        referenceNow,
      ),
    ).toBe(true);

    expect(
      isOfferActiveAt(
        {
          active: true,
          startsAt: '2026-06-01T00:00:00.000Z',
          endsAt: exactTimestamp,
        },
        referenceNow,
      ),
    ).toBe(true);
  });

  it('rejects inactive, future (startsAt > now), expired (endsAt < now), and malformed dates', () => {
    expect(
      isOfferActiveAt(
        {
          active: false,
          startsAt: '2026-01-01T00:00:00.000Z',
          endsAt: null,
        },
        referenceNow,
      ),
    ).toBe(false);

    expect(
      isOfferActiveAt(
        {
          active: true,
          startsAt: '2026-06-15T12:00:01.000Z',
          endsAt: '2026-07-01T00:00:00.000Z',
        },
        referenceNow,
      ),
    ).toBe(false);

    expect(
      isOfferActiveAt(
        {
          active: true,
          startsAt: '2026-01-01T00:00:00.000Z',
          endsAt: '2026-06-15T11:59:59.000Z',
        },
        referenceNow,
      ),
    ).toBe(false);

    expect(
      isOfferActiveAt(
        {
          active: true,
          startsAt: 'not-a-date',
          endsAt: null,
        },
        referenceNow,
      ),
    ).toBe(false);
  });
});

describe('filterOffersByBranch', () => {
  it('returns all offers for "all" and filters cleanly by arjan or jumeirah without mutating input', () => {
    const snapshot = MOCK_OFFERS.map((offer) => offer.id);

    expect(filterOffersByBranch(MOCK_OFFERS, 'all').map((o) => o.id)).toEqual([
      'offer-both',
      'offer-jumeirah',
      'offer-arjan',
    ]);
    expect(filterOffersByBranch(MOCK_OFFERS, 'arjan').map((o) => o.id)).toEqual([
      'offer-both',
      'offer-arjan',
    ]);
    expect(
      filterOffersByBranch(MOCK_OFFERS, 'JUMEIRAH').map((o) => o.id),
    ).toEqual(['offer-both', 'offer-jumeirah']);
    expect(filterOffersByBranch(MOCK_OFFERS, 'unknown')).toEqual([]);
    expect(MOCK_OFFERS.map((offer) => offer.id)).toEqual(snapshot);
  });
});

describe('formatOfferValidUntil', () => {
  it('formats valid ISO dates deterministically in UTC and returns null for missing or invalid dates', () => {
    expect(formatOfferValidUntil('2028-06-30T23:59:59.000Z')).toBe(
      '30 Jun 2028',
    );
    expect(formatOfferValidUntil(null)).toBeNull();
    expect(formatOfferValidUntil(undefined)).toBeNull();
    expect(formatOfferValidUntil('   ')).toBeNull();
    expect(formatOfferValidUntil('invalid-date')).toBeNull();
  });
});

describe('resolveOfferBookingBranchSlug & resolveOfferTargetBranch', () => {
  it('prefers the active branch filter when valid, or single offer branch when unfiltered', () => {
    expect(resolveOfferBookingBranchSlug(MOCK_OFFERS[0]!, 'all')).toBeUndefined();
    expect(resolveOfferBookingBranchSlug(MOCK_OFFERS[0]!, 'jumeirah')).toBe(
      'jumeirah',
    );
    expect(resolveOfferBookingBranchSlug(MOCK_OFFERS[1]!, 'all')).toBe(
      'jumeirah',
    );

    expect(
      resolveOfferTargetBranch(MOCK_OFFERS[1]!, MOCK_BRANCHES, 'all')?.slug,
    ).toBe('jumeirah');
    expect(
      resolveOfferTargetBranch(MOCK_OFFERS[0]!, MOCK_BRANCHES, 'jumeirah')?.slug,
    ).toBe('jumeirah');
    expect(
      resolveOfferTargetBranch(MOCK_OFFERS[0]!, MOCK_BRANCHES, 'all')?.slug,
    ).toBe('arjan');
  });
});

describe('buildOfferWhatsAppUrl', () => {
  it('builds a contextual wa.me URL containing both the offer title and branch name', () => {
    const url = buildOfferWhatsAppUrl({
      branch: MOCK_BRANCHES[1]!,
      offerTitle: 'Medical HydraFacial & Skin Renewal',
      messageTemplate:
        'Hello 7DMC, I would like to enquire about the "{offer}" offer at the {branch} branch.',
    });

    expect(url).not.toBeNull();
    const parsed = new URL(url!);
    expect(parsed.origin).toBe('https://wa.me');
    expect(parsed.pathname).toBe('/971500000002');
    expect(parsed.searchParams.get('text')).toBe(
      'Hello 7DMC, I would like to enquire about the "Medical HydraFacial & Skin Renewal" offer at the Jumeirah branch.',
    );
  });

  it('returns null when the branch has no valid WhatsApp phone or fallback', () => {
    const url = buildOfferWhatsAppUrl({
      branch: { ...MOCK_BRANCHES[0]!, whatsappNumber: '' },
      offerTitle: 'Dental Check-Up & Polishing Package',
      messageTemplate: 'Hello 7DMC, enquire {offer} at {branch}',
      fallbacks: { arjan: '' },
    });

    expect(url).toBeNull();
  });
});

describe('Sample provider active offers filtering', () => {
  it('returns exactly the 3 active sample offers and excludes the expired offer', async () => {
    const facade = createCmsFacade({ isConfigured: () => false });
    const result = await facade.getActiveOffers(
      new Date('2026-12-01T12:00:00.000Z'),
    );

    expect(result.source).toBe('sample');
    expect(result.data).toHaveLength(3);
    expect(result.data[0]?.id).toBe('sample-offer-dental-checkup');
    expect(result.data[0]?.slug).toBe('dental-checkup-polishing-package');
    expect(
      result.data.some(
        (offer) => offer.id === 'sample-offer-expired-winter-checkup',
      ),
    ).toBe(false);
  });
});
