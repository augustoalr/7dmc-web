import type { InsurancePartner } from '@/lib/cms';

export const HOME_INSURANCE_PREVIEW_LIMIT = 6;

export function sortActiveInsurancePartners(
  partners: readonly InsurancePartner[],
): readonly InsurancePartner[] {
  return partners
    .filter((partner) => partner.active !== false)
    .slice()
    .sort((a, b) => {
      if (a.order !== b.order) {
        return a.order - b.order;
      }
      return a.name.localeCompare(b.name);
    });
}

export function selectHomeInsurancePreview(
  partners: readonly InsurancePartner[],
  limit: number = HOME_INSURANCE_PREVIEW_LIMIT,
): readonly InsurancePartner[] {
  if (partners.length === 0 || limit <= 0) {
    return [];
  }

  return sortActiveInsurancePartners(partners).slice(0, limit);
}

export function filterInsurancePartners(
  partners: readonly InsurancePartner[],
  rawQuery: string,
): readonly InsurancePartner[] {
  const activePartners = sortActiveInsurancePartners(partners);
  const normalizedQuery = rawQuery.trim().toLowerCase();

  if (!normalizedQuery) {
    return activePartners;
  }

  return activePartners.filter((partner) => {
    const nameMatch = partner.name.toLowerCase().includes(normalizedQuery);
    const tierMatch = partner.coverageTier
      .toLowerCase()
      .includes(normalizedQuery);
    return nameMatch || tierMatch;
  });
}
