import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { getDictionary } from '@/i18n';
import type { Offer } from '@/lib/cms';
import { OfferCountdown } from './OfferCountdown';
import {
  URGENT_OFFER_THRESHOLD_MS,
  computeOfferCountdown,
  padCountdownUnit,
  selectSpotlightOfferIndex,
} from './offerCountdown.helpers';

function makeOffer(overrides: Partial<Offer> & Pick<Offer, 'id' | 'slug'>): Offer {
  return {
    title: 'Sample Clinical Package',
    description: 'Comprehensive seasonal offer across our Dubai clinics.',
    priceBadge: 'AED 299',
    service: null,
    branches: [{ id: 'branch-arjan', name: 'Arjan', slug: 'arjan' }],
    startsAt: '2026-01-01T00:00:00.000Z',
    endsAt: null,
    active: true,
    ...overrides,
  };
}

describe('computeOfferCountdown', () => {
  const baseNow = Date.parse('2026-06-15T12:00:00.000Z');

  it('returns null for missing, empty, or malformed dates and non-finite nowMs', () => {
    expect(computeOfferCountdown(null, baseNow)).toBeNull();
    expect(computeOfferCountdown(undefined, baseNow)).toBeNull();
    expect(computeOfferCountdown('   ', baseNow)).toBeNull();
    expect(computeOfferCountdown('not-a-date', baseNow)).toBeNull();
    expect(computeOfferCountdown('2026-06-20T12:00:00.000Z', Number.NaN)).toBeNull();
    expect(
      computeOfferCountdown('2026-06-20T12:00:00.000Z', Number.POSITIVE_INFINITY),
    ).toBeNull();
  });

  it('returns expired status when endsAt is in the past or exactly equal to nowMs', () => {
    expect(
      computeOfferCountdown('2026-06-15T11:59:59.000Z', baseNow),
    ).toEqual({
      status: 'expired',
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isUrgent: false,
    });

    expect(
      computeOfferCountdown('2026-06-15T12:00:00.000Z', baseNow),
    ).toEqual({
      status: 'expired',
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isUrgent: false,
    });
  });

  it('computes exact days, hours, minutes, and seconds for future timestamps', () => {
    const remainingMs =
      ((5 * 24 + 14) * 3_600 + 27 * 60 + 43) * 1_000;
    const targetIso = new Date(baseNow + remainingMs).toISOString();

    expect(computeOfferCountdown(targetIso, baseNow)).toEqual({
      status: 'active',
      days: 5,
      hours: 14,
      minutes: 27,
      seconds: 43,
      isUrgent: false,
    });
  });

  it('marks isUrgent as true at or below the 72-hour threshold and false above it', () => {
    const exactThresholdIso = new Date(
      baseNow + URGENT_OFFER_THRESHOLD_MS,
    ).toISOString();
    const belowThresholdIso = new Date(
      baseNow + 12 * 60 * 60 * 1_000,
    ).toISOString();
    const aboveThresholdIso = new Date(
      baseNow + URGENT_OFFER_THRESHOLD_MS + 1_000,
    ).toISOString();

    expect(computeOfferCountdown(exactThresholdIso, baseNow)).toEqual({
      status: 'active',
      days: 3,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isUrgent: true,
    });

    expect(computeOfferCountdown(belowThresholdIso, baseNow)?.isUrgent).toBe(true);
    expect(computeOfferCountdown(aboveThresholdIso, baseNow)?.isUrgent).toBe(false);
  });
});

describe('padCountdownUnit', () => {
  it('pads 0..99 to two digits, preserves >= 100 integers, and clamps negatives to 00', () => {
    expect(padCountdownUnit(0)).toBe('00');
    expect(padCountdownUnit(7)).toBe('07');
    expect(padCountdownUnit(12)).toBe('12');
    expect(padCountdownUnit(99)).toBe('99');
    expect(padCountdownUnit(100)).toBe('100');
    expect(padCountdownUnit(125)).toBe('125');
    expect(padCountdownUnit(-5)).toBe('00');
    expect(padCountdownUnit(Number.NaN)).toBe('00');
  });
});

describe('selectSpotlightOfferIndex', () => {
  it('returns -1 for empty arrays', () => {
    expect(selectSpotlightOfferIndex([])).toBe(-1);
  });

  it('prioritizes the first offer with a valid endsAt without mutating input', () => {
    const offers: readonly Offer[] = [
      makeOffer({ id: 'permanent-1', slug: 'permanent-1', endsAt: null }),
      makeOffer({ id: 'malformed', slug: 'malformed', endsAt: 'invalid-date' }),
      makeOffer({
        id: 'timed-1',
        slug: 'timed-1',
        endsAt: '2028-06-30T23:59:59.000Z',
      }),
      makeOffer({
        id: 'timed-2',
        slug: 'timed-2',
        endsAt: '2028-12-31T23:59:59.000Z',
      }),
    ];
    const idsBefore = offers.map((offer) => offer.id);

    expect(selectSpotlightOfferIndex(offers)).toBe(2);
    expect(offers.map((offer) => offer.id)).toEqual(idsBefore);
  });

  it('falls back to index 0 when no offer has a valid endsAt', () => {
    const offers: readonly Offer[] = [
      makeOffer({ id: 'permanent-1', slug: 'permanent-1', endsAt: null }),
      makeOffer({ id: 'permanent-2', slug: 'permanent-2', endsAt: null }),
    ];

    expect(selectSpotlightOfferIndex(offers)).toBe(0);
  });
});

describe('OfferCountdown — deterministic SSR rendering', () => {
  const dictionary = getDictionary('en');

  it('renders a deterministic Valid until pill on SSR for valid endsAt without live tick mismatch', () => {
    const darkMarkup = renderToStaticMarkup(
      createElement(OfferCountdown, {
        endsAt: '2028-06-30T23:59:59.000Z',
        variant: 'dark',
        copy: dictionary.offersPage.countdown,
        validUntilTemplate: dictionary.offersPage.directory.validUntilTemplate,
      }),
    );

    const lightMarkup = renderToStaticMarkup(
      createElement(OfferCountdown, {
        endsAt: '2028-06-30T23:59:59.000Z',
        variant: 'light',
        copy: dictionary.offersPage.countdown,
        validUntilTemplate: dictionary.offersPage.directory.validUntilTemplate,
      }),
    );

    expect(darkMarkup).toContain('Valid until 30 Jun 2028');
    expect(darkMarkup).not.toContain(dictionary.offersPage.countdown.secondsUnit);
    expect(lightMarkup).toContain('Valid until 30 Jun 2028');
    expect(lightMarkup).not.toContain(dictionary.offersPage.countdown.secondsUnit);
  });

  it('renders empty markup when endsAt is null or invalid (no fake countdown for permanent offers)', () => {
    const nullMarkup = renderToStaticMarkup(
      createElement(OfferCountdown, {
        endsAt: null,
        variant: 'light',
        copy: dictionary.offersPage.countdown,
        validUntilTemplate: dictionary.offersPage.directory.validUntilTemplate,
      }),
    );

    const invalidMarkup = renderToStaticMarkup(
      createElement(OfferCountdown, {
        endsAt: 'not-a-date',
        variant: 'dark',
        copy: dictionary.offersPage.countdown,
        validUntilTemplate: dictionary.offersPage.directory.validUntilTemplate,
      }),
    );

    expect(nullMarkup).toBe('');
    expect(invalidMarkup).toBe('');
  });
});
