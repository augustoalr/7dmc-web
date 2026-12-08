import type { Branch, Doctor, Service, ServiceRef } from '@/lib/cms';
import {
  buildWhatsAppUrl,
  formatWhatsAppMessage,
  resolveBranchWhatsAppPhone,
  type WhatsAppEnvFallbacks,
} from '@/lib/contact/links';

export interface DoctorFilterCriteria {
  readonly branch?: string;
  readonly service?: string;
  readonly query?: string;
}

export interface BuildDoctorWhatsAppUrlParams {
  readonly branch: Branch;
  readonly doctorName: string;
  readonly messageTemplate: string;
  readonly fallbacks?: WhatsAppEnvFallbacks;
}

function unwrapSearchParam(
  value: string | readonly string[] | undefined,
): string {
  if (typeof value === 'string') {
    return value.trim();
  }

  if (Array.isArray(value)) {
    return typeof value[0] === 'string' ? value[0].trim() : '';
  }

  return '';
}

export function sortDoctors(doctors: readonly Doctor[]): readonly Doctor[] {
  return [...doctors]
    .filter((doctor) => doctor.active !== false)
    .sort((a, b) => {
      if (a.order !== b.order) {
        return a.order - b.order;
      }

      return a.name.localeCompare(b.name);
    });
}

export function extractAvailableDoctorSpecialties(
  doctors: readonly Doctor[],
  services: readonly Pick<Service, 'slug' | 'order'>[] = [],
): readonly ServiceRef[] {
  const activeDoctors = sortDoctors(doctors);
  const bySlug = new Map<string, ServiceRef>();

  for (const doctor of activeDoctors) {
    for (const specialty of doctor.specialties) {
      const normalizedSlug = specialty.slug.trim().toLowerCase();
      if (!normalizedSlug || bySlug.has(normalizedSlug)) {
        continue;
      }

      bySlug.set(normalizedSlug, specialty);
    }
  }

  const orderBySlug = new Map<string, number>();
  for (const service of services) {
    const normalizedSlug = service.slug.trim().toLowerCase();
    if (normalizedSlug && !orderBySlug.has(normalizedSlug)) {
      orderBySlug.set(normalizedSlug, service.order);
    }
  }

  return [...bySlug.values()].sort((a, b) => {
    const orderA =
      orderBySlug.get(a.slug.trim().toLowerCase()) ?? Number.MAX_SAFE_INTEGER;
    const orderB =
      orderBySlug.get(b.slug.trim().toLowerCase()) ?? Number.MAX_SAFE_INTEGER;

    if (orderA !== orderB) {
      return orderA - orderB;
    }

    return a.title.localeCompare(b.title);
  });
}

export function normalizeDoctorServiceFilter(
  raw: string | readonly string[] | undefined,
  availableSpecialties: readonly Pick<ServiceRef, 'slug'>[],
): string {
  const normalized = unwrapSearchParam(raw).toLowerCase();
  if (!normalized || normalized === 'all') {
    return 'all';
  }

  const matched = availableSpecialties.find(
    (specialty) => specialty.slug.trim().toLowerCase() === normalized,
  );

  return matched ? matched.slug.trim().toLowerCase() : 'all';
}

export function splitDoctorBiographyParagraphs(bio: string): readonly string[] {
  if (typeof bio !== 'string') {
    return [];
  }

  const trimmed = bio.trim();
  if (!trimmed) {
    return [];
  }

  return trimmed
    .split(/\r?\n(?:\s*\r?\n)+/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph.length > 0);
}

export function filterDoctors(
  doctors: readonly Doctor[],
  criteria: DoctorFilterCriteria = {},
): readonly Doctor[] {
  const ordered = sortDoctors(doctors);
  const normalizedBranch = (criteria.branch ?? 'all').trim().toLowerCase();
  const normalizedService = (criteria.service ?? 'all').trim().toLowerCase();
  const normalizedQuery = (criteria.query ?? '').trim().toLowerCase();

  return ordered.filter((doctor) => {
    if (normalizedBranch && normalizedBranch !== 'all') {
      const matchesBranch = doctor.branches.some(
        (branch) => branch.slug.trim().toLowerCase() === normalizedBranch,
      );
      if (!matchesBranch) {
        return false;
      }
    }

    if (normalizedService && normalizedService !== 'all') {
      const matchesService = doctor.specialties.some(
        (specialty) => specialty.slug.trim().toLowerCase() === normalizedService,
      );
      if (!matchesService) {
        return false;
      }
    }

    if (normalizedQuery) {
      const searchableHaystack = [
        doctor.name,
        doctor.role,
        doctor.bio,
        ...doctor.specialties.map((specialty) => specialty.title),
        ...(doctor.areasOfExpertise ?? []),
        ...doctor.languages,
        ...doctor.branches.map((branch) => branch.name),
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

export function resolveDoctorBranches(
  doctor: Pick<Doctor, 'branches'>,
  allBranches: readonly Branch[],
): readonly Branch[] {
  const activeBranches = allBranches.filter((branch) => branch.active !== false);
  if (activeBranches.length === 0) {
    return [];
  }

  if (doctor.branches.length === 0) {
    return activeBranches;
  }

  const allowedSlugs = new Set(
    doctor.branches
      .map((branch) => branch.slug.trim().toLowerCase())
      .filter((slug) => slug.length > 0),
  );

  const matched = activeBranches.filter((branch) =>
    allowedSlugs.has(branch.slug.trim().toLowerCase()),
  );

  return matched.length > 0 ? matched : activeBranches;
}

export function selectRelatedColleagues(
  doctors: readonly Doctor[],
  currentDoctor: Pick<Doctor, 'slug' | 'specialties' | 'branches'>,
  limit = 3,
): readonly Doctor[] {
  if (doctors.length === 0 || limit <= 0) {
    return [];
  }

  const normalizedCurrentSlug = currentDoctor.slug.trim().toLowerCase();
  const targetSpecialtySlugs = new Set(
    currentDoctor.specialties
      .map((specialty) => specialty.slug.trim().toLowerCase())
      .filter((slug) => slug.length > 0),
  );

  if (targetSpecialtySlugs.size === 0) {
    return [];
  }

  const targetBranchSlugs = new Set(
    currentDoctor.branches
      .map((branch) => branch.slug.trim().toLowerCase())
      .filter((slug) => slug.length > 0),
  );

  const scoredCandidates = sortDoctors(doctors)
    .filter(
      (candidate) =>
        candidate.slug.trim().toLowerCase() !== normalizedCurrentSlug,
    )
    .map((candidate) => {
      const sharedSpecialties = candidate.specialties.reduce(
        (count, specialty) =>
          targetSpecialtySlugs.has(specialty.slug.trim().toLowerCase())
            ? count + 1
            : count,
        0,
      );
      const sharedBranches = candidate.branches.reduce(
        (count, branch) =>
          targetBranchSlugs.has(branch.slug.trim().toLowerCase())
            ? count + 1
            : count,
        0,
      );

      return { candidate, sharedSpecialties, sharedBranches };
    })
    .filter((entry) => entry.sharedSpecialties > 0)
    .sort((a, b) => {
      if (a.sharedSpecialties !== b.sharedSpecialties) {
        return b.sharedSpecialties - a.sharedSpecialties;
      }

      if (a.sharedBranches !== b.sharedBranches) {
        return b.sharedBranches - a.sharedBranches;
      }

      if (a.candidate.order !== b.candidate.order) {
        return a.candidate.order - b.candidate.order;
      }

      return a.candidate.name.localeCompare(b.candidate.name);
    });

  return scoredCandidates.slice(0, limit).map((entry) => entry.candidate);
}

export function buildDoctorWhatsAppUrl({
  branch,
  doctorName,
  messageTemplate,
  fallbacks,
}: BuildDoctorWhatsAppUrlParams): string | null {
  const phone = resolveBranchWhatsAppPhone(branch, fallbacks);
  if (!phone) {
    return null;
  }

  const contextualMessage = formatWhatsAppMessage(messageTemplate, {
    doctor: doctorName,
    branch: branch.name,
  });

  return buildWhatsAppUrl({
    phone,
    branchName: branch.name,
    message: contextualMessage,
  });
}
