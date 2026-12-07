import { describe, expect, it } from 'vitest';
import {
  groupSpecialtiesByCategory,
  type MobileNavSpecialtyItem,
} from './mobileNav.helpers';

const SAMPLE_SPECIALTIES: readonly MobileNavSpecialtyItem[] = [
  {
    id: 'srv-aesthetics',
    title: 'Aesthetic Clinic',
    slug: 'aesthetic-clinic',
    category: 'aesthetics',
  },
  {
    id: 'srv-dental',
    title: 'Dental Care',
    slug: 'dental-care',
    category: 'dental',
  },
  {
    id: 'srv-family',
    title: 'Family Medicine',
    slug: 'family-medicine',
    category: 'medical',
  },
  {
    id: 'srv-radiology',
    title: 'Radiology Department',
    slug: 'radiology-department',
    category: 'medical',
  },
];

describe('mobileNav helpers', () => {
  it('groups specialties in canonical order (medical -> dental -> aesthetics) without mutating input', () => {
    const snapshot = SAMPLE_SPECIALTIES.map((item) => item.id);
    const groups = groupSpecialtiesByCategory(SAMPLE_SPECIALTIES);

    expect(groups.map((group) => group.category)).toEqual([
      'medical',
      'dental',
      'aesthetics',
    ]);
    expect(groups[0]?.items.map((item) => item.slug)).toEqual([
      'family-medicine',
      'radiology-department',
    ]);
    expect(groups[1]?.items.map((item) => item.slug)).toEqual(['dental-care']);
    expect(groups[2]?.items.map((item) => item.slug)).toEqual([
      'aesthetic-clinic',
    ]);
    expect(SAMPLE_SPECIALTIES.map((item) => item.id)).toEqual(snapshot);
  });

  it('omits empty categories and handles an empty list cleanly', () => {
    const dentalOnly = SAMPLE_SPECIALTIES.filter(
      (item) => item.category === 'dental',
    );
    const groups = groupSpecialtiesByCategory(dentalOnly);

    expect(groups).toHaveLength(1);
    expect(groups[0]?.category).toBe('dental');
    expect(groupSpecialtiesByCategory([])).toEqual([]);
  });
});
