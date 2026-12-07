export const SITE_ROUTES = {
  home: '/',
  about: '/about',
  locations: '/locations',
  services: '/services',
  doctors: '/doctors',
  offers: '/offers',
  blog: '/blog',
  insurance: '/insurance',
  careers: '/careers',
  testimonials: '/#testimonials',
  book: '/book',
} as const;

export type SiteRouteKey = keyof typeof SITE_ROUTES;

export interface BookingIntentParams {
  readonly service?: string;
  readonly branch?: string;
  readonly doctor?: string;
  readonly offer?: string;
}

export function getLocationHref(slug: string): string {
  const normalized = slug.trim();
  if (!normalized) {
    return SITE_ROUTES.locations;
  }

  return `${SITE_ROUTES.locations}/${encodeURIComponent(normalized)}`;
}

export function getServiceHref(slug: string): string {
  const normalized = slug.trim();
  if (!normalized) {
    return SITE_ROUTES.services;
  }

  return `${SITE_ROUTES.services}/${encodeURIComponent(normalized)}`;
}

export function getServicesByBranchHref(branchSlug: string): string {
  const normalized = branchSlug.trim().toLowerCase();
  if (!normalized) {
    return SITE_ROUTES.services;
  }

  return `${SITE_ROUTES.services}?branch=${encodeURIComponent(normalized)}`;
}

export function getDoctorHref(slug: string): string {
  const normalized = slug.trim();
  if (!normalized) {
    return SITE_ROUTES.doctors;
  }

  return `${SITE_ROUTES.doctors}/${encodeURIComponent(normalized)}`;
}

export function getDoctorsByBranchHref(branchSlug: string): string {
  const normalized = branchSlug.trim().toLowerCase();
  if (!normalized) {
    return SITE_ROUTES.doctors;
  }

  return `${SITE_ROUTES.doctors}?branch=${encodeURIComponent(normalized)}`;
}

export function getDoctorsByServiceHref(serviceSlug: string): string {
  const normalized = serviceSlug.trim().toLowerCase();
  if (!normalized) {
    return SITE_ROUTES.doctors;
  }

  return `${SITE_ROUTES.doctors}?service=${encodeURIComponent(normalized)}`;
}

export function getBlogPostHref(slug: string): string {
  const normalized = slug.trim();
  if (!normalized) {
    return SITE_ROUTES.blog;
  }

  return `${SITE_ROUTES.blog}/${encodeURIComponent(normalized)}`;
}

/**
 * Builds the contextual `/book` URL pre-populating branch, specialty, doctor, and/or offer.
 */
export function buildBookingIntentHref(
  params: BookingIntentParams = {},
): string {
  const searchParams = new URLSearchParams();
  const entries: ReadonlyArray<readonly [keyof BookingIntentParams, string | undefined]> = [
    ['service', params.service],
    ['branch', params.branch],
    ['doctor', params.doctor],
    ['offer', params.offer],
  ];

  for (const [key, rawValue] of entries) {
    const trimmed = rawValue?.trim();
    if (trimmed) {
      searchParams.set(key, trimmed);
    }
  }

  const query = searchParams.toString();
  if (!query) {
    return SITE_ROUTES.book;
  }

  return `${SITE_ROUTES.book}?${query}`;
}

export type PrimaryNavKey =
  | 'about'
  | 'locations'
  | 'services'
  | 'doctors'
  | 'insurance'
  | 'blog';

export type FooterNavKey = PrimaryNavKey | 'offers' | 'careers';

export interface PrimaryNavItem {
  readonly id: PrimaryNavKey;
  readonly href: string;
}

export interface FooterNavItem {
  readonly id: FooterNavKey;
  readonly href: string;
}

export const PRIMARY_NAV_ITEMS: readonly PrimaryNavItem[] = [
  { id: 'about', href: SITE_ROUTES.about },
  { id: 'locations', href: SITE_ROUTES.locations },
  { id: 'services', href: SITE_ROUTES.services },
  { id: 'doctors', href: SITE_ROUTES.doctors },
  { id: 'insurance', href: SITE_ROUTES.insurance },
  { id: 'blog', href: SITE_ROUTES.blog },
] as const;

export const FOOTER_NAV_ITEMS: readonly FooterNavItem[] = [
  ...PRIMARY_NAV_ITEMS,
  { id: 'offers', href: SITE_ROUTES.offers },
  { id: 'careers', href: SITE_ROUTES.careers },
] as const;
