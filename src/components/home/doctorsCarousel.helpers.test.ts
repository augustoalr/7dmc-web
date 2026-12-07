import { describe, expect, it } from 'vitest';
import { getDictionary } from '@/i18n';
import { FOOTER_NAV_ITEMS, PRIMARY_NAV_ITEMS, SITE_ROUTES } from '@/lib/navigation';
import {
  DOCTORS_CAROUSEL_AUTOPLAY_MS,
  SCROLL_REVEAL_MAX_DELAY_MS,
  SCROLL_REVEAL_MIN_DELAY_MS,
  clampCarouselIndex,
  clampScrollRevealDelay,
  formatCarouselCounter,
  getNextCarouselIndex,
  getPreviousCarouselIndex,
  resolveNearestSlideIndex,
} from './doctorsCarousel.helpers';

describe('doctorsCarousel.helpers', () => {
  it('advances rightward and wraps cleanly back to index 0 at the end', () => {
    expect(DOCTORS_CAROUSEL_AUTOPLAY_MS).toBe(4500);
    expect(getNextCarouselIndex(0, 16)).toBe(1);
    expect(getNextCarouselIndex(7, 16)).toBe(8);
    expect(getNextCarouselIndex(15, 16)).toBe(0);
    expect(getNextCarouselIndex(99, 16)).toBe(0);
    expect(getNextCarouselIndex(-4, 16)).toBe(1);
  });

  it('steps backward and wraps cleanly to the last item from index 0', () => {
    expect(getPreviousCarouselIndex(0, 16)).toBe(15);
    expect(getPreviousCarouselIndex(1, 16)).toBe(0);
    expect(getPreviousCarouselIndex(10, 16)).toBe(9);
    expect(getPreviousCarouselIndex(99, 16)).toBe(14);
  });

  it('clamps safely for empty lists, single-item lists, and non-finite inputs', () => {
    expect(clampCarouselIndex(0, 0)).toBe(0);
    expect(clampCarouselIndex(5, -2)).toBe(0);
    expect(clampCarouselIndex(3, 1)).toBe(0);
    expect(clampCarouselIndex(-1, 5)).toBe(0);
    expect(clampCarouselIndex(8, 5)).toBe(4);
    expect(clampCarouselIndex(Number.NaN, 5)).toBe(0);
    expect(clampCarouselIndex(Number.POSITIVE_INFINITY, 5)).toBe(0);

    expect(getNextCarouselIndex(0, 0)).toBe(0);
    expect(getNextCarouselIndex(0, 1)).toBe(0);
    expect(getPreviousCarouselIndex(0, 0)).toBe(0);
    expect(getPreviousCarouselIndex(0, 1)).toBe(0);
  });

  it('formats editorial counter strings with zero-padded two-digit width', () => {
    expect(formatCarouselCounter(0, 16)).toBe('01 / 16');
    expect(formatCarouselCounter(8, 16)).toBe('09 / 16');
    expect(formatCarouselCounter(15, 16)).toBe('16 / 16');
    expect(formatCarouselCounter(99, 16)).toBe('16 / 16');
    expect(formatCarouselCounter(0, 1)).toBe('01 / 01');
    expect(formatCarouselCounter(0, 0)).toBe('00 / 00');
  });

  it('resolves the nearest slide index from horizontal scroll positions', () => {
    const offsets = [0, 320, 640, 960];

    expect(resolveNearestSlideIndex(0, offsets)).toBe(0);
    expect(resolveNearestSlideIndex(150, offsets)).toBe(0);
    expect(resolveNearestSlideIndex(170, offsets)).toBe(1);
    expect(resolveNearestSlideIndex(630, offsets)).toBe(2);
    expect(resolveNearestSlideIndex(980, offsets)).toBe(3);
    expect(resolveNearestSlideIndex(-640, offsets)).toBe(2);
    expect(resolveNearestSlideIndex(120, [])).toBe(0);
  });

  it('clamps ScrollReveal stagger delays into the safe 0..600ms range', () => {
    expect(SCROLL_REVEAL_MIN_DELAY_MS).toBe(0);
    expect(SCROLL_REVEAL_MAX_DELAY_MS).toBe(600);
    expect(clampScrollRevealDelay()).toBe(0);
    expect(clampScrollRevealDelay(-120)).toBe(0);
    expect(clampScrollRevealDelay(0)).toBe(0);
    expect(clampScrollRevealDelay(95.6)).toBe(96);
    expect(clampScrollRevealDelay(240)).toBe(240);
    expect(clampScrollRevealDelay(1200)).toBe(600);
    expect(clampScrollRevealDelay(Number.NaN)).toBe(0);
  });

  it('wires /about in navigation and preserves official 7DMC values copy in i18n', () => {
    const en = getDictionary('en');

    expect(SITE_ROUTES.about).toBe('/about');
    expect(PRIMARY_NAV_ITEMS[0]).toEqual({ id: 'about', href: '/about' });
    expect(
      FOOTER_NAV_ITEMS.filter((item) => item.id === 'about'),
    ).toHaveLength(1);
    expect(en.aboutPage.hero.heading).toBe(
      'A Healthier You. In Every Dimension.',
    );
    expect(en.aboutPage.values.items.map((item) => item.title)).toEqual([
      'Safety',
      'Quality',
      'On-Time Performance',
    ]);
  });
});
