import { DEFAULT_LOCALE, isSupportedLocale } from './config';
import { enDictionary } from './dictionaries/en';
import type { Dictionary, Locale } from './types';

const DICTIONARIES: Readonly<Partial<Record<Locale, Dictionary>>> = {
  en: enDictionary,
};

export function getDictionary(locale: Locale | string = DEFAULT_LOCALE): Dictionary {
  if (!isSupportedLocale(locale)) {
    return enDictionary;
  }

  return DICTIONARIES[locale] ?? enDictionary;
}

export { DEFAULT_LOCALE, SUPPORTED_LOCALES, getDirection, isSupportedLocale } from './config';
export type {
  BranchSummaryCopy,
  CareerAreaItemCopy,
  Dictionary,
  Direction,
  Locale,
  PaletteSwatchId,
  ResilienceStateCopy,
  TestimonialItemCopy,
  TokenSwatchCopy,
} from './types';
