import type {
  Branch,
  BranchHours,
  BranchRef,
  CmsDataSource,
  CmsImageHotspot,
  Service,
} from '@/lib/cms';

const HONORIFIC_PREFIXES: ReadonlySet<string> = new Set([
  'dr',
  'dr.',
  'prof',
  'prof.',
  'mr',
  'mr.',
  'mrs',
  'mrs.',
  'ms',
  'ms.',
]);

const DEFAULT_DOCTOR_INITIALS = 'MD';
const DEFAULT_OBJECT_POSITION = '50% 50%';
const PREFERRED_DEFAULT_BRANCH_SLUG = 'arjan';

export function resolveActiveBranch(
  branches: readonly Branch[],
  selectedSlug?: string | null,
): Branch | null {
  if (branches.length === 0) {
    return null;
  }

  const normalizedSelected = selectedSlug?.trim().toLowerCase();
  if (normalizedSelected) {
    const exact = branches.find(
      (branch) => branch.slug.trim().toLowerCase() === normalizedSelected,
    );
    if (exact) {
      return exact;
    }
  }

  const preferred = branches.find(
    (branch) =>
      branch.slug.trim().toLowerCase() === PREFERRED_DEFAULT_BRANCH_SLUG,
  );

  return preferred ?? branches[0] ?? null;
}

export function getDoctorInitials(name: string): string {
  const tokens = name
    .trim()
    .split(/\s+/)
    .filter((token) => token.length > 0 && !HONORIFIC_PREFIXES.has(token.toLowerCase()));

  if (tokens.length === 0) {
    return DEFAULT_DOCTOR_INITIALS;
  }

  if (tokens.length === 1) {
    const single = tokens[0] ?? '';
    return single.slice(0, 2).toUpperCase() || DEFAULT_DOCTOR_INITIALS;
  }

  const first = tokens[0]?.[0] ?? '';
  const last = tokens[tokens.length - 1]?.[0] ?? '';
  const initials = `${first}${last}`.toUpperCase();

  return initials || DEFAULT_DOCTOR_INITIALS;
}

function clampUnitInterval(value: number): number {
  if (value < 0) {
    return 0;
  }
  if (value > 1) {
    return 1;
  }
  return value;
}

export function computeHotspotObjectPosition(
  hotspot: CmsImageHotspot | null | undefined,
  fallback: string = DEFAULT_OBJECT_POSITION,
): string {
  if (
    !hotspot ||
    typeof hotspot.x !== 'number' ||
    typeof hotspot.y !== 'number' ||
    !Number.isFinite(hotspot.x) ||
    !Number.isFinite(hotspot.y)
  ) {
    return fallback;
  }

  const xPercent = Math.round(clampUnitInterval(hotspot.x) * 100);
  const yPercent = Math.round(clampUnitInterval(hotspot.y) * 100);

  return `${xPercent}% ${yPercent}%`;
}

export function selectFeaturedServices(
  services: readonly Service[],
  limit = 6,
): readonly Service[] {
  if (services.length === 0 || limit <= 0) {
    return [];
  }

  const sorted = [...services].sort((a, b) => {
    if (a.featured !== b.featured) {
      return a.featured ? -1 : 1;
    }
    if (a.order !== b.order) {
      return a.order - b.order;
    }
    return a.title.localeCompare(b.title);
  });

  return sorted.slice(0, limit);
}

export function hasSampleSource(
  sources: ReadonlyArray<CmsDataSource | null | undefined>,
): boolean {
  return sources.some((source) => source === 'sample');
}

export function formatBranchNames(
  branches: readonly BranchRef[],
  fallbackLabel: string,
): string {
  const names = branches
    .map((branch) => branch.name.trim())
    .filter((name) => name.length > 0);

  return names.length > 0 ? names.join(' · ') : fallbackLabel;
}

export function formatPrimaryHours(
  hours: readonly BranchHours[],
  fallbackLabel: string,
): string {
  const first = hours[0];
  if (!first) {
    return fallbackLabel;
  }

  const days = first.days.trim();
  const timeRange = first.hours.trim();
  if (!days && !timeRange) {
    return fallbackLabel;
  }

  return days && timeRange ? `${days}: ${timeRange}` : days || timeRange;
}
