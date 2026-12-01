import { describe, expect, it } from 'vitest';
import { createCmsFacade, type InsurancePartner } from '@/lib/cms';
import {
  filterInsurancePartners,
  HOME_INSURANCE_PREVIEW_LIMIT,
  selectHomeInsurancePreview,
  sortActiveInsurancePartners,
} from './insurance.helpers';

const MOCK_PARTNERS: readonly InsurancePartner[] = [
  {
    id: 'ins-3',
    name: 'Cigna',
    logo: null,
    coverageTier: 'Direct Billing — International & Local',
    order: 3,
    active: true,
  },
  {
    id: 'ins-1',
    name: 'Daman',
    logo: null,
    coverageTier: 'Direct Billing — Selected Networks',
    order: 1,
    active: true,
  },
  {
    id: 'ins-inactive',
    name: 'Legacy Network',
    logo: null,
    coverageTier: 'Inactive',
    order: 0,
    active: false,
  },
  {
    id: 'ins-2',
    name: 'NextCare',
    logo: null,
    coverageTier: 'Direct Billing — Selected Networks',
    order: 2,
    active: true,
  },
];

describe('filterInsurancePartners', () => {
  it('filters case-insensitively and ignores surrounding whitespace without mutating input', () => {
    const snapshot = MOCK_PARTNERS.map((item) => item.id);

    expect(
      filterInsurancePartners(MOCK_PARTNERS, '  DAMAN  ').map((p) => p.name),
    ).toEqual(['Daman']);
    expect(
      filterInsurancePartners(MOCK_PARTNERS, 'international').map(
        (p) => p.name,
      ),
    ).toEqual(['Cigna']);
    expect(
      filterInsurancePartners(MOCK_PARTNERS, 'next').map((p) => p.name),
    ).toEqual(['NextCare']);

    expect(MOCK_PARTNERS.map((item) => item.id)).toEqual(snapshot);
  });

  it('returns an empty array when no partner matches the search query', () => {
    expect(filterInsurancePartners(MOCK_PARTNERS, 'nonexistent-insurer')).toEqual(
      [],
    );
  });

  it('returns all active partners sorted by order when query is blank', () => {
    expect(
      filterInsurancePartners(MOCK_PARTNERS, '   ').map((p) => p.name),
    ).toEqual(['Daman', 'NextCare', 'Cigna']);
  });
});

describe('selectHomeInsurancePreview', () => {
  it('limits Home insurance preview to at most 6 active ordered partners', async () => {
    const cms = createCmsFacade({ isConfigured: () => false });
    const result = await cms.getInsurancePartners();

    expect(HOME_INSURANCE_PREVIEW_LIMIT).toBe(6);

    const preview = selectHomeInsurancePreview(result.data);
    expect(preview.length).toBeLessThanOrEqual(6);
    expect(preview.length).toBe(6);
    expect(preview.map((partner) => partner.order)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('excludes inactive partners and handles zero or empty input safely', () => {
    expect(
      selectHomeInsurancePreview(MOCK_PARTNERS, 2).map((p) => p.name),
    ).toEqual(['Daman', 'NextCare']);
    expect(selectHomeInsurancePreview(MOCK_PARTNERS, 0)).toEqual([]);
    expect(selectHomeInsurancePreview([])).toEqual([]);
  });
});

describe('sample CMS insurance partners dataset', () => {
  it('provides exactly 15 active insurance partners ordered from 1 to 15', async () => {
    const cms = createCmsFacade({ isConfigured: () => false });
    const result = await cms.getInsurancePartners();

    expect(result.source).toBe('sample');
    expect(result.data).toHaveLength(15);
    expect(result.data.every((partner) => partner.active)).toBe(true);
    expect(result.data.map((partner) => partner.order)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
    ]);

    const sorted = sortActiveInsurancePartners(result.data);
    expect(sorted.map((partner) => partner.id)).toEqual(
      result.data.map((partner) => partner.id),
    );
  });
});
