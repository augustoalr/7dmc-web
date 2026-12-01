import { resolveActiveBranch } from '@/components/home/home.helpers';
import type { Branch, Offer } from '@/lib/cms';
import {
  buildWhatsAppUrl,
  formatWhatsAppMessage,
  resolveBranchWhatsAppPhone,
  type WhatsAppEnvFallbacks,
} from '@/lib/contact/links';

export interface BuildOfferWhatsAppUrlParams {
  readonly branch: Branch;
  readonly offerTitle: string;
  readonly messageTemplate: string;
  readonly fallbacks?: WhatsAppEnvFallbacks;
}

export function filterOffersByBranch(
  offers: readonly Offer[],
  branchSlug: string = 'all',
): readonly Offer[] {
  const normalizedBranch = branchSlug.trim().toLowerCase();
  if (!normalizedBranch || normalizedBranch === 'all') {
    return [...offers];
  }

  return offers.filter((offer) =>
    offer.branches.some(
      (branch) => branch.slug.trim().toLowerCase() === normalizedBranch,
    ),
  );
}

export function formatOfferValidUntil(
  endsAt: string | null | undefined,
  locale = 'en-GB',
): string | null {
  if (typeof endsAt !== 'string') {
    return null;
  }

  const trimmed = endsAt.trim();
  if (!trimmed) {
    return null;
  }

  const timestamp = Date.parse(trimmed);
  if (Number.isNaN(timestamp)) {
    return null;
  }

  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(timestamp));
}

export function resolveOfferBookingBranchSlug(
  offer: Pick<Offer, 'branches'>,
  activeBranchSlug?: string,
): string | undefined {
  const normalizedActive = activeBranchSlug?.trim().toLowerCase();
  if (normalizedActive && normalizedActive !== 'all') {
    const matchesActive = offer.branches.some(
      (branch) => branch.slug.trim().toLowerCase() === normalizedActive,
    );
    if (matchesActive || offer.branches.length === 0) {
      return normalizedActive;
    }
  }

  if (offer.branches.length === 1) {
    const singleSlug = offer.branches[0]?.slug.trim().toLowerCase();
    return singleSlug || undefined;
  }

  return undefined;
}

export function resolveOfferTargetBranch(
  offer: Pick<Offer, 'branches'>,
  allBranches: readonly Branch[],
  activeBranchSlug?: string,
): Branch | null {
  const activeBranches = allBranches.filter((branch) => branch.active !== false);
  if (activeBranches.length === 0) {
    return null;
  }

  const allowedSlugs = new Set(
    offer.branches
      .map((branch) => branch.slug.trim().toLowerCase())
      .filter((slug) => slug.length > 0),
  );

  const eligibleBranches =
    allowedSlugs.size > 0
      ? activeBranches.filter((branch) =>
          allowedSlugs.has(branch.slug.trim().toLowerCase()),
        )
      : activeBranches;

  const pool = eligibleBranches.length > 0 ? eligibleBranches : activeBranches;
  const normalizedActive = activeBranchSlug?.trim().toLowerCase();

  if (normalizedActive && normalizedActive !== 'all') {
    const matched = pool.find(
      (branch) => branch.slug.trim().toLowerCase() === normalizedActive,
    );
    if (matched) {
      return matched;
    }
  }

  return resolveActiveBranch(pool);
}

export function buildOfferWhatsAppUrl({
  branch,
  offerTitle,
  messageTemplate,
  fallbacks,
}: BuildOfferWhatsAppUrlParams): string | null {
  const phone = resolveBranchWhatsAppPhone(branch, fallbacks);
  if (!phone) {
    return null;
  }

  const contextualMessage = formatWhatsAppMessage(messageTemplate, {
    offer: offerTitle,
    branch: branch.name,
  });

  return buildWhatsAppUrl({
    phone,
    branchName: branch.name,
    message: contextualMessage,
  });
}
