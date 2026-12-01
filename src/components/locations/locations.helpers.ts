import {
  sanitizeGoogleMapsEmbedUrl,
  type Branch,
  type BranchHours,
  type Doctor,
  type Service,
} from '@/lib/cms';

export function formatCopyTemplate(
  template: string,
  variables: Readonly<Record<string, string | number>>,
): string {
  return Object.entries(variables).reduce(
    (result, [key, value]) => result.replaceAll(`{${key}}`, String(value)),
    template,
  );
}

export function findBranchBySlug(
  branches: readonly Branch[],
  rawSlug: string,
): Branch | null {
  const normalizedSlug = rawSlug.trim().toLowerCase();
  if (!normalizedSlug) {
    return null;
  }

  return (
    branches.find(
      (branch) =>
        branch.active !== false &&
        branch.slug.trim().toLowerCase() === normalizedSlug,
    ) ?? null
  );
}

export function getOtherBranches(
  branches: readonly Branch[],
  currentSlug: string,
): readonly Branch[] {
  const normalizedSlug = currentSlug.trim().toLowerCase();
  return branches.filter(
    (branch) =>
      branch.active !== false &&
      branch.slug.trim().toLowerCase() !== normalizedSlug,
  );
}

export function filterServicesByBranch(
  services: readonly Service[],
  branchSlug: string,
): readonly Service[] {
  const normalizedSlug = branchSlug.trim().toLowerCase();
  if (!normalizedSlug) {
    return [];
  }

  return services.filter((service) =>
    service.branches.some(
      (branch) => branch.slug.trim().toLowerCase() === normalizedSlug,
    ),
  );
}

export function filterDoctorsByBranch(
  doctors: readonly Doctor[],
  branchSlug: string,
): readonly Doctor[] {
  const normalizedSlug = branchSlug.trim().toLowerCase();
  if (!normalizedSlug) {
    return [];
  }

  return doctors.filter(
    (doctor) =>
      doctor.active !== false &&
      doctor.branches.some(
        (branch) => branch.slug.trim().toLowerCase() === normalizedSlug,
      ),
  );
}

export function resolveSafeMapEmbedUrl(
  embedUrl: string | null | undefined,
): string | null {
  return sanitizeGoogleMapsEmbedUrl(embedUrl);
}

export function normalizeBranchHours(
  hours: readonly BranchHours[],
): readonly BranchHours[] {
  return hours
    .map((entry) => ({
      days: entry.days.trim(),
      hours: entry.hours.trim(),
    }))
    .filter((entry) => entry.days.length > 0 || entry.hours.length > 0);
}
