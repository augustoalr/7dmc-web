import type { ServiceCategory } from '@/lib/cms';

export const CANONICAL_MOBILE_SPECIALTY_CATEGORIES: readonly ServiceCategory[] =
  ['medical', 'dental', 'aesthetics'] as const;

export interface MobileNavSpecialtyItem {
  readonly id: string;
  readonly title: string;
  readonly slug: string;
  readonly category: ServiceCategory;
}

export interface MobileNavSpecialtyGroup {
  readonly category: ServiceCategory;
  readonly items: readonly MobileNavSpecialtyItem[];
}

/**
 * Groups specialties in the canonical clinical order (medical -> dental -> aesthetics),
 * omitting empty groups and keeping the input array untouched.
 */
export function groupSpecialtiesByCategory(
  specialties: readonly MobileNavSpecialtyItem[],
): readonly MobileNavSpecialtyGroup[] {
  if (specialties.length === 0) {
    return [];
  }

  const groups: MobileNavSpecialtyGroup[] = [];

  for (const category of CANONICAL_MOBILE_SPECIALTY_CATEGORIES) {
    const matching = specialties.filter(
      (specialty) => specialty.category === category,
    );
    if (matching.length > 0) {
      groups.push({
        category,
        items: matching,
      });
    }
  }

  return groups;
}
