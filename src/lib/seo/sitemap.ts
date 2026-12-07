import type { MetadataRoute } from 'next';
import {
  getBranches,
  getDoctors,
  getPosts,
  getServices,
  type Branch,
  type CmsResult,
  type Doctor,
  type Post,
  type Service,
} from '@/lib/cms';
import {
  SITE_ROUTES,
  getBlogPostHref,
  getDoctorHref,
  getLocationHref,
  getServiceHref,
} from '@/lib/navigation';
import { resolveSiteUrl } from './helpers';

export const STATIC_PUBLIC_SITEMAP_ROUTES: ReadonlyArray<{
  readonly path: string;
  readonly changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
  readonly priority: number;
}> = [
  { path: SITE_ROUTES.home, changeFrequency: 'weekly', priority: 1.0 },
  { path: SITE_ROUTES.about, changeFrequency: 'monthly', priority: 0.85 },
  { path: SITE_ROUTES.locations, changeFrequency: 'monthly', priority: 0.9 },
  { path: SITE_ROUTES.services, changeFrequency: 'weekly', priority: 0.9 },
  { path: SITE_ROUTES.doctors, changeFrequency: 'weekly', priority: 0.9 },
  { path: SITE_ROUTES.book, changeFrequency: 'monthly', priority: 0.9 },
  { path: SITE_ROUTES.offers, changeFrequency: 'weekly', priority: 0.8 },
  { path: SITE_ROUTES.blog, changeFrequency: 'weekly', priority: 0.8 },
  { path: SITE_ROUTES.insurance, changeFrequency: 'monthly', priority: 0.7 },
  { path: SITE_ROUTES.careers, changeFrequency: 'monthly', priority: 0.6 },
];

const BLOCKED_PATH_PREFIXES = ['/studio', '/api/'] as const;

export interface BuildSitemapDependencies {
  readonly siteUrl?: string | null;
  readonly now?: Date;
  readonly getBranches?: () => Promise<CmsResult<readonly Branch[]>>;
  readonly getServices?: () => Promise<CmsResult<readonly Service[]>>;
  readonly getDoctors?: () => Promise<CmsResult<readonly Doctor[]>>;
  readonly getPosts?: () => Promise<CmsResult<readonly Post[]>>;
}

function isBlockedSitemapPath(pathname: string): boolean {
  const normalized = pathname.trim().toLowerCase();
  return BLOCKED_PATH_PREFIXES.some(
    (prefix) =>
      normalized === prefix ||
      normalized === '/api' ||
      normalized.startsWith(`${prefix}/`) ||
      normalized.startsWith(prefix),
  );
}

function parseValidDate(
  rawDate: string | null | undefined,
  fallback: Date,
): Date {
  if (typeof rawDate !== 'string' || !rawDate.trim()) {
    return fallback;
  }

  const timestamp = Date.parse(rawDate.trim());
  if (Number.isNaN(timestamp)) {
    return fallback;
  }

  return new Date(timestamp);
}

export async function buildSitemapEntries(
  deps: BuildSitemapDependencies = {},
): Promise<MetadataRoute.Sitemap> {
  const siteUrl = resolveSiteUrl(
    deps.siteUrl ?? process.env.NEXT_PUBLIC_SITE_URL,
  );
  const generatedAt = deps.now ?? new Date();

  const loadBranches = deps.getBranches ?? getBranches;
  const loadServices = deps.getServices ?? getServices;
  const loadDoctors = deps.getDoctors ?? getDoctors;
  const loadPosts = deps.getPosts ?? getPosts;

  const [branchesSettled, servicesSettled, doctorsSettled, postsSettled] =
    await Promise.allSettled([
      loadBranches(),
      loadServices(),
      loadDoctors(),
      loadPosts(),
    ]);

  const branches =
    branchesSettled.status === 'fulfilled'
      ? branchesSettled.value.data.filter((branch) => branch.active !== false)
      : [];
  const services =
    servicesSettled.status === 'fulfilled' ? servicesSettled.value.data : [];
  const doctors =
    doctorsSettled.status === 'fulfilled'
      ? doctorsSettled.value.data.filter((doctor) => doctor.active !== false)
      : [];
  const posts =
    postsSettled.status === 'fulfilled' ? postsSettled.value.data : [];

  const seenUrls = new Set<string>();
  const entries: MetadataRoute.Sitemap = [];

  function appendEntry(
    pathname: string,
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'],
    priority: number,
    lastModified: Date = generatedAt,
  ) {
    if (!pathname.startsWith('/') || isBlockedSitemapPath(pathname)) {
      return;
    }

    const url = pathname === '/' ? `${siteUrl}/` : `${siteUrl}${pathname}`;
    if (seenUrls.has(url)) {
      return;
    }

    seenUrls.add(url);
    entries.push({
      url,
      lastModified,
      changeFrequency,
      priority,
    });
  }

  for (const route of STATIC_PUBLIC_SITEMAP_ROUTES) {
    appendEntry(route.path, route.changeFrequency, route.priority);
  }

  for (const branch of branches) {
    if (!branch.slug.trim()) {
      continue;
    }

    appendEntry(getLocationHref(branch.slug), 'monthly', 0.85);
  }

  for (const service of services) {
    if (!service.slug.trim()) {
      continue;
    }

    appendEntry(getServiceHref(service.slug), 'monthly', 0.8);
  }

  for (const doctor of doctors) {
    if (!doctor.slug.trim()) {
      continue;
    }

    appendEntry(getDoctorHref(doctor.slug), 'monthly', 0.75);
  }

  for (const post of posts) {
    if (!post.slug.trim()) {
      continue;
    }

    appendEntry(
      getBlogPostHref(post.slug),
      'monthly',
      0.7,
      parseValidDate(post.publishedAt, generatedAt),
    );
  }

  return entries;
}
