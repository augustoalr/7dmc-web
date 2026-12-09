import { describe, expect, it } from 'vitest';
import {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  getDictionary,
  getDirection,
  isSupportedLocale,
} from './index';

describe('i18n configuration and direction', () => {
  it('uses English as the default locale and declares Arabic support', () => {
    expect(DEFAULT_LOCALE).toBe('en');
    expect(SUPPORTED_LOCALES).toContain('en');
    expect(SUPPORTED_LOCALES).toContain('ar');
  });

  it('resolves text direction for LTR and RTL locales', () => {
    expect(getDirection('en')).toBe('ltr');
    expect(getDirection('ar')).toBe('rtl');
  });

  it('validates supported locales safely', () => {
    expect(isSupportedLocale('en')).toBe(true);
    expect(isSupportedLocale('ar')).toBe(true);
    expect(isSupportedLocale('es')).toBe(false);
    expect(isSupportedLocale('')).toBe(false);
  });
});

describe('getDictionary', () => {
  it('returns the complete English dictionary with accurate 7DMC brand and branch names', () => {
    const dictionary = getDictionary('en');

    expect(dictionary.brand.officialName).toBe('7 Dimensions Medical Centre');
    expect(dictionary.brand.shortName).toBe('7DMC');

    const branchNames = dictionary.homePreview.branches.map((branch) => branch.name);
    expect(branchNames).toEqual(['Arjan', 'Jumeirah']);

    const serialized = JSON.stringify(dictionary);
    expect(serialized).not.toContain('Jumeriah');
    expect(serialized).not.toContain('Mircale');
    expect(dictionary.navigation.floatingBookShortCta).toBe('Book');
    expect(dictionary.bookingPage.loadingSrLabel.length).toBeGreaterThan(0);
  });

  it('provides at least 4 verified real patient reviews without sample or illustrative placeholders', () => {
    const dictionary = getDictionary('en');
    const { testimonials } = dictionary.home;

    expect(testimonials.items.length).toBeGreaterThanOrEqual(4);
    expect(testimonials.googleReviewsUrl.startsWith('https://')).toBe(true);

    const serializedTestimonials = JSON.stringify(testimonials).toLowerCase();
    expect(serializedTestimonials).not.toContain('sample');
    expect(serializedTestimonials).not.toContain('illustrative');
  });

  it('falls back safely to English when Arabic is requested before translation exists', () => {
    const english = getDictionary('en');
    const arabicFallback = getDictionary('ar');

    expect(arabicFallback).toEqual(english);
    expect(arabicFallback.brand.officialName).toBe('7 Dimensions Medical Centre');
  });

  it('falls back safely to English for unsupported locales', () => {
    const english = getDictionary('en');

    expect(getDictionary('fr')).toEqual(english);
    expect(getDictionary('')).toEqual(english);
  });
});
