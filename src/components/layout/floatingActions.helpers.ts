import type { Branch } from '@/lib/cms';
import {
  buildWhatsAppUrl,
  formatWhatsAppMessage,
  resolveBranchWhatsAppPhone,
  type WhatsAppEnvFallbacks,
} from '@/lib/contact/links';

export const DEFAULT_FLOATING_SCROLL_THRESHOLD_PX = 220;

export interface FloatingWhatsAppBranch {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly href: string;
}

/**
 * Returns false on booking and studio routes where floating CTAs would duplicate
 * primary booking controls or intrude on Sanity Studio.
 */
export function shouldShowFloatingActions(pathname: string): boolean {
  const normalized = pathname.trim().toLowerCase().replace(/\/+$/, '') || '/';

  if (
    normalized === '/book' ||
    normalized.startsWith('/book/') ||
    normalized === '/studio' ||
    normalized.startsWith('/studio/')
  ) {
    return false;
  }

  return true;
}

/**
 * Reveals floating actions only once the user scrolls past the initial hero fold.
 */
export function shouldRevealFloatingActions(
  scrollY: number,
  thresholdPx: number = DEFAULT_FLOATING_SCROLL_THRESHOLD_PX,
): boolean {
  if (!Number.isFinite(scrollY)) {
    return false;
  }

  const safeThreshold =
    Number.isFinite(thresholdPx) && thresholdPx >= 0
      ? thresholdPx
      : DEFAULT_FLOATING_SCROLL_THRESHOLD_PX;

  return scrollY >= safeThreshold;
}

/**
 * Resolves valid, active branch WhatsApp links using CMS numbers or environment fallbacks.
 */
export function resolveFloatingWhatsAppBranches(
  branches: readonly Branch[],
  messageTemplate: string,
  fallbacks?: WhatsAppEnvFallbacks,
): readonly FloatingWhatsAppBranch[] {
  const resolved: FloatingWhatsAppBranch[] = [];

  for (const branch of branches) {
    if (branch.active === false) {
      continue;
    }

    const phone = resolveBranchWhatsAppPhone(branch, fallbacks);
    if (!phone) {
      continue;
    }

    const message = formatWhatsAppMessage(messageTemplate, {
      branch: branch.name,
    });
    const href = buildWhatsAppUrl({
      phone,
      branchName: branch.name,
      message,
    });

    if (!href) {
      continue;
    }

    resolved.push({
      id: branch.id,
      name: branch.name,
      slug: branch.slug,
      href,
    });
  }

  return resolved;
}
