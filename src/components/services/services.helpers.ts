import type {
  Branch,
  Doctor,
  Service,
  ServiceCategory,
  ServiceTreatmentItem,
} from '@/lib/cms';
import {
  buildWhatsAppUrl,
  formatWhatsAppMessage,
  resolveBranchWhatsAppPhone,
  type WhatsAppEnvFallbacks,
} from '@/lib/contact/links';

export type ServiceCategoryFilter = 'all' | ServiceCategory;

export const SERVICE_CATEGORY_FILTERS: readonly ServiceCategoryFilter[] = [
  'all',
  'medical',
  'dental',
  'aesthetics',
] as const;

export const CANONICAL_SERVICE_CATEGORIES: readonly ServiceCategory[] = [
  'medical',
  'dental',
  'aesthetics',
] as const;

export interface ServiceCategoryGroup {
  readonly category: ServiceCategory;
  readonly services: readonly Service[];
}

export interface ServiceFilterCriteria {
  readonly category?: ServiceCategoryFilter;
  readonly branch?: string;
  readonly query?: string;
}

export interface PartitionedServices {
  readonly featuredWithPhotos: readonly Service[];
  readonly directoryServices: readonly Service[];
}

export interface BuildServiceWhatsAppUrlParams {
  readonly branch: Branch;
  readonly serviceTitle: string;
  readonly messageTemplate: string;
  readonly fallbacks?: WhatsAppEnvFallbacks;
}

function unwrapSearchParam(value: string | readonly string[] | undefined): string {
  if (typeof value === 'string') {
    return value.trim();
  }

  if (Array.isArray(value)) {
    return typeof value[0] === 'string' ? value[0].trim() : '';
  }

  return '';
}

export function sortServices(services: readonly Service[]): readonly Service[] {
  return [...services].sort((a, b) => {
    if (a.order !== b.order) {
      return a.order - b.order;
    }

    return a.title.localeCompare(b.title);
  });
}

export function normalizeCategoryFilter(
  raw: string | readonly string[] | undefined,
): ServiceCategoryFilter {
  const normalized = unwrapSearchParam(raw).toLowerCase();
  if (
    normalized === 'medical' ||
    normalized === 'dental' ||
    normalized === 'aesthetics'
  ) {
    return normalized;
  }

  return 'all';
}

export function normalizeBranchFilter(
  raw: string | readonly string[] | undefined,
  branches: readonly Pick<Branch, 'slug'>[],
): string {
  const normalized = unwrapSearchParam(raw).toLowerCase();
  if (!normalized || normalized === 'all') {
    return 'all';
  }

  const matched = branches.find(
    (branch) => branch.slug.trim().toLowerCase() === normalized,
  );

  return matched ? matched.slug.trim().toLowerCase() : 'all';
}

export function normalizeSearchQuery(
  raw: string | readonly string[] | undefined,
): string {
  return unwrapSearchParam(raw);
}

export function filterServices(
  services: readonly Service[],
  criteria: ServiceFilterCriteria = {},
): readonly Service[] {
  const ordered = sortServices(services);
  const category = criteria.category ?? 'all';
  const normalizedBranch = (criteria.branch ?? 'all').trim().toLowerCase();
  const normalizedQuery = (criteria.query ?? '').trim().toLowerCase();

  return ordered.filter((service) => {
    if (category !== 'all' && service.category !== category) {
      return false;
    }

    if (normalizedBranch && normalizedBranch !== 'all') {
      const availableInBranch = service.branches.some(
        (branch) => branch.slug.trim().toLowerCase() === normalizedBranch,
      );
      if (!availableInBranch) {
        return false;
      }
    }

    if (normalizedQuery) {
      const searchableHaystack = [
        service.title,
        service.summary,
        ...service.treatments,
      ]
        .join(' ')
        .toLowerCase();

      if (!searchableHaystack.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });
}

export function partitionFeaturedPhotoServices(
  services: readonly Service[],
  maxFeatured = 3,
): PartitionedServices {
  if (services.length === 0) {
    return { featuredWithPhotos: [], directoryServices: [] };
  }

  const ordered = sortServices(services);
  const featuredCandidates = ordered.filter(
    (service) => service.featured && Boolean(service.mainImage?.url),
  );

  const featuredWithPhotos =
    maxFeatured > 0 ? featuredCandidates.slice(0, maxFeatured) : [];
  const featuredIds = new Set(featuredWithPhotos.map((service) => service.id));
  const directoryServices = ordered.filter(
    (service) => !featuredIds.has(service.id),
  );

  return {
    featuredWithPhotos,
    directoryServices,
  };
}

/**
 * Counts specialties across 'all' and each clinical discipline without mutating input.
 */
export function countServicesByCategory(
  services: readonly Service[],
): Readonly<Record<ServiceCategoryFilter, number>> {
  let medical = 0;
  let dental = 0;
  let aesthetics = 0;

  for (const service of services) {
    if (service.category === 'medical') {
      medical += 1;
    } else if (service.category === 'dental') {
      dental += 1;
    } else if (service.category === 'aesthetics') {
      aesthetics += 1;
    }
  }

  return {
    all: services.length,
    medical,
    dental,
    aesthetics,
  };
}

/**
 * Groups specialties in canonical clinical order (medical -> dental -> aesthetics),
 * sorted within each discipline and omitting empty categories.
 */
export function groupServicesByCategory(
  services: readonly Service[],
): readonly ServiceCategoryGroup[] {
  if (services.length === 0) {
    return [];
  }

  const ordered = sortServices(services);
  const groups: ServiceCategoryGroup[] = [];

  for (const category of CANONICAL_SERVICE_CATEGORIES) {
    const matching = ordered.filter((service) => service.category === category);
    if (matching.length > 0) {
      groups.push({
        category,
        services: matching,
      });
    }
  }

  return groups;
}

export function filterDoctorsByService(
  doctors: readonly Doctor[],
  serviceSlug: string,
): readonly Doctor[] {
  const normalizedSlug = serviceSlug.trim().toLowerCase();
  if (!normalizedSlug) {
    return [];
  }

  return [...doctors]
    .filter(
      (doctor) =>
        doctor.active !== false &&
        doctor.specialties.some(
          (specialty) => specialty.slug.trim().toLowerCase() === normalizedSlug,
        ),
    )
    .sort((a, b) => {
      if (a.order !== b.order) {
        return a.order - b.order;
      }

      return a.name.localeCompare(b.name);
    });
}

export function resolveServiceBranches(
  service: Pick<Service, 'branches'>,
  allBranches: readonly Branch[],
): readonly Branch[] {
  const activeBranches = allBranches.filter((branch) => branch.active !== false);
  if (activeBranches.length === 0) {
    return [];
  }

  if (service.branches.length === 0) {
    return activeBranches;
  }

  const allowedSlugs = new Set(
    service.branches
      .map((branch) => branch.slug.trim().toLowerCase())
      .filter((slug) => slug.length > 0),
  );

  const matched = activeBranches.filter((branch) =>
    allowedSlugs.has(branch.slug.trim().toLowerCase()),
  );

  return matched.length > 0 ? matched : activeBranches;
}

export function selectRelatedServices(
  services: readonly Service[],
  currentSlug: string,
  category: ServiceCategory,
  limit = 3,
): readonly Service[] {
  if (services.length === 0 || limit <= 0) {
    return [];
  }

  const normalizedCurrent = currentSlug.trim().toLowerCase();
  const candidates = sortServices(services).filter(
    (service) => service.slug.trim().toLowerCase() !== normalizedCurrent,
  );

  const prioritized = [...candidates].sort((a, b) => {
    const aSameCategory = a.category === category ? 0 : 1;
    const bSameCategory = b.category === category ? 0 : 1;
    if (aSameCategory !== bSameCategory) {
      return aSameCategory - bSameCategory;
    }

    if (a.featured !== b.featured) {
      return a.featured ? -1 : 1;
    }

    return a.order - b.order;
  });

  return prioritized.slice(0, limit);
}

export function resolveServiceTreatmentItems(
  service: Pick<Service, 'treatments' | 'treatmentDetails'>,
): readonly ServiceTreatmentItem[] {
  const seenTitles = new Set<string>();
  const detailedItems: ServiceTreatmentItem[] = [];

  if (Array.isArray(service.treatmentDetails)) {
    for (const item of service.treatmentDetails) {
      const title = item.title.trim();
      if (!title) {
        continue;
      }

      const dedupeKey = title.toLowerCase();
      if (seenTitles.has(dedupeKey)) {
        continue;
      }

      seenTitles.add(dedupeKey);
      detailedItems.push({
        title,
        description: item.description.trim(),
      });
    }
  }

  if (detailedItems.length > 0) {
    return detailedItems;
  }

  const fallbackItems: ServiceTreatmentItem[] = [];
  for (const rawTitle of service.treatments) {
    const title = rawTitle.trim();
    if (!title) {
      continue;
    }

    const dedupeKey = title.toLowerCase();
    if (seenTitles.has(dedupeKey)) {
      continue;
    }

    seenTitles.add(dedupeKey);
    fallbackItems.push({
      title,
      description: '',
    });
  }

  return fallbackItems;
}

export function buildServiceWhatsAppUrl({
  branch,
  serviceTitle,
  messageTemplate,
  fallbacks,
}: BuildServiceWhatsAppUrlParams): string | null {
  const phone = resolveBranchWhatsAppPhone(branch, fallbacks);
  if (!phone) {
    return null;
  }

  const contextualMessage = formatWhatsAppMessage(messageTemplate, {
    service: serviceTitle,
    branch: branch.name,
  });

  return buildWhatsAppUrl({
    phone,
    branchName: branch.name,
    message: contextualMessage,
  });
}
