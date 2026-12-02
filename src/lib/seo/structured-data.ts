import { sanitizeHttpsUrl, type Branch, type SiteSettings } from '@/lib/cms';
import { BRAND_ASSETS, EDITORIAL_ASSETS } from '@/lib/media/assets';
import { getLocationHref } from '@/lib/navigation';
import { resolveSiteUrl, toAbsoluteSiteAssetUrl } from './helpers';

const DEFAULT_CLINIC_NAME = '7 Dimensions Medical Centre';
const DEFAULT_CLINIC_SHORT_NAME = '7DMC';
const OFFICIAL_CLINIC_EMAIL = 'info@7dmc.ae';
const DHA_REGULATOR_NAME = 'Dubai Health Authority (DHA)';
const MOH_REGULATOR_NAME = 'Ministry of Health and Prevention (MOH)';

export interface MedicalClinicIdentifierJsonLd {
  readonly '@type': 'PropertyValue';
  readonly propertyID: 'DHA' | 'MOH';
  readonly name: string;
  readonly value: string;
}

export interface MedicalClinicPostalAddressJsonLd {
  readonly '@type': 'PostalAddress';
  readonly streetAddress: string;
  readonly addressLocality: 'Dubai';
  readonly addressCountry: 'AE';
}

export interface MedicalClinicGeoCoordinatesJsonLd {
  readonly '@type': 'GeoCoordinates';
  readonly latitude: number;
  readonly longitude: number;
}

export interface MedicalClinicDepartmentJsonLd {
  readonly '@type': 'MedicalClinic';
  readonly name: string;
  readonly url: string;
  readonly telephone?: string;
  readonly address: MedicalClinicPostalAddressJsonLd;
  readonly geo?: MedicalClinicGeoCoordinatesJsonLd;
  readonly openingHours?: readonly string[];
}

export interface MedicalClinicJsonLd {
  readonly '@context': 'https://schema.org';
  readonly '@type': 'MedicalClinic';
  readonly name: string;
  readonly alternateName: string;
  readonly url: string;
  readonly logo: string;
  readonly image: string;
  readonly email: string;
  readonly telephone?: string;
  readonly sameAs?: readonly string[];
  readonly identifier?: readonly MedicalClinicIdentifierJsonLd[];
  readonly department?: readonly MedicalClinicDepartmentJsonLd[];
}

export interface BuildMedicalClinicJsonLdParams {
  readonly settings: SiteSettings | null;
  readonly branches: readonly Branch[];
  readonly siteUrl?: string | null;
}

function isValidCoordinate(
  value: number | null | undefined,
  min: number,
  max: number,
): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= min &&
    value <= max
  );
}

function firstNonEmptyString(
  values: readonly string[] | undefined,
): string | undefined {
  if (!values) {
    return undefined;
  }

  for (const value of values) {
    const trimmed = value.trim();
    if (trimmed) {
      return trimmed;
    }
  }

  return undefined;
}

function formatBranchOpeningHours(branch: Branch): readonly string[] {
  const formatted: string[] = [];

  for (const entry of branch.hours) {
    const days = entry.days.trim();
    const hours = entry.hours.trim();
    if (days && hours) {
      formatted.push(`${days} ${hours}`);
    } else if (hours) {
      formatted.push(hours);
    } else if (days) {
      formatted.push(days);
    }
  }

  return formatted;
}

function buildSameAsList(settings: SiteSettings | null): readonly string[] {
  if (!settings?.socialLinks.length) {
    return [];
  }

  const seen = new Set<string>();
  const validUrls: string[] = [];

  for (const link of settings.socialLinks) {
    const safeUrl = sanitizeHttpsUrl(link.url);
    if (safeUrl && !seen.has(safeUrl)) {
      seen.add(safeUrl);
      validUrls.push(safeUrl);
    }
  }

  return validUrls;
}

function buildLicenseIdentifiers(
  settings: SiteSettings | null,
): readonly MedicalClinicIdentifierJsonLd[] {
  const identifiers: MedicalClinicIdentifierJsonLd[] = [];

  const dhaLicense = settings?.dhaLicense?.trim();
  if (dhaLicense) {
    identifiers.push({
      '@type': 'PropertyValue',
      propertyID: 'DHA',
      name: DHA_REGULATOR_NAME,
      value: dhaLicense,
    });
  }

  const mohLicense = settings?.mohLicense?.trim();
  if (mohLicense) {
    identifiers.push({
      '@type': 'PropertyValue',
      propertyID: 'MOH',
      name: MOH_REGULATOR_NAME,
      value: mohLicense,
    });
  }

  return identifiers;
}

function buildBranchDepartment(
  branch: Branch,
  officialName: string,
  normalizedSiteUrl: string,
): MedicalClinicDepartmentJsonLd {
  const branchName = branch.name.trim();
  const telephone =
    firstNonEmptyString(branch.phones) ??
    (branch.whatsappNumber.trim() || undefined);
  const openingHours = formatBranchOpeningHours(branch);
  const hasValidGeo =
    isValidCoordinate(branch.map.latitude, -90, 90) &&
    isValidCoordinate(branch.map.longitude, -180, 180);

  return {
    '@type': 'MedicalClinic',
    name: branchName ? `${officialName} — ${branchName}` : officialName,
    url: `${normalizedSiteUrl}${getLocationHref(branch.slug)}`,
    ...(telephone ? { telephone } : {}),
    address: {
      '@type': 'PostalAddress',
      streetAddress: branch.address.trim(),
      addressLocality: 'Dubai',
      addressCountry: 'AE',
    },
    ...(hasValidGeo
      ? {
          geo: {
            '@type': 'GeoCoordinates',
            latitude: branch.map.latitude as number,
            longitude: branch.map.longitude as number,
          },
        }
      : {}),
    ...(openingHours.length > 0 ? { openingHours } : {}),
  };
}

export function buildMedicalClinicJsonLd({
  settings,
  branches,
  siteUrl,
}: BuildMedicalClinicJsonLdParams): MedicalClinicJsonLd {
  const normalizedSiteUrl = resolveSiteUrl(siteUrl);
  const officialName =
    settings?.officialName.trim() || DEFAULT_CLINIC_NAME;
  const alternateName =
    settings?.shortName.trim() || DEFAULT_CLINIC_SHORT_NAME;

  const activeBranches = branches.filter((branch) => branch.active !== false);
  const telephone =
    firstNonEmptyString(settings?.globalPhones) ??
    activeBranches
      .map((branch) => firstNonEmptyString(branch.phones))
      .find((phone): phone is string => Boolean(phone));

  const sameAs = buildSameAsList(settings);
  const identifier = buildLicenseIdentifiers(settings);
  const department = activeBranches.map((branch) =>
    buildBranchDepartment(branch, officialName, normalizedSiteUrl),
  );

  return {
    '@context': 'https://schema.org',
    '@type': 'MedicalClinic',
    name: officialName,
    alternateName,
    url: normalizedSiteUrl,
    logo: toAbsoluteSiteAssetUrl(BRAND_ASSETS.logoHorizontal, normalizedSiteUrl),
    image: toAbsoluteSiteAssetUrl(EDITORIAL_ASSETS.heroClinic, normalizedSiteUrl),
    email: OFFICIAL_CLINIC_EMAIL,
    ...(telephone ? { telephone } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
    ...(identifier.length > 0 ? { identifier } : {}),
    ...(department.length > 0 ? { department } : {}),
  };
}
