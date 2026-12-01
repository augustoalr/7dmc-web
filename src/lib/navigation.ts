export const SITE_ROUTES = {
  home: '/',
  locations: '/locations',
  services: '/#services',
  doctors: '/#doctors',
  offers: '/#offers',
  insurance: '/insurance',
  testimonials: '/#testimonials',
  book: '/#book-cta',
} as const;

export type SiteRouteKey = keyof typeof SITE_ROUTES;

export function getLocationHref(slug: string): string {
  const normalized = slug.trim();
  if (!normalized) {
    return SITE_ROUTES.locations;
  }

  return `${SITE_ROUTES.locations}/${encodeURIComponent(normalized)}`;
}

export type PrimaryNavKey = 'locations' | 'services' | 'doctors' | 'insurance';

export interface PrimaryNavItem {
  readonly id: PrimaryNavKey;
  readonly href: string;
}

export const PRIMARY_NAV_ITEMS: readonly PrimaryNavItem[] = [
  { id: 'locations', href: SITE_ROUTES.locations },
  { id: 'services', href: SITE_ROUTES.services },
  { id: 'doctors', href: SITE_ROUTES.doctors },
  { id: 'insurance', href: SITE_ROUTES.insurance },
] as const;

export const FOOTER_NAV_ITEMS: readonly PrimaryNavItem[] = PRIMARY_NAV_ITEMS;
