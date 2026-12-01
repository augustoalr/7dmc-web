import { createClient, type SanityClient } from 'next-sanity';
import { getSanityPublicEnv } from '@/sanity/env';
import { getSanityReadToken } from '@/sanity/env.server';
import {
  isOfferActiveAt,
  mapBlogCategory,
  mapBranch,
  mapDoctor,
  mapInsurancePartner,
  mapOffer,
  mapPost,
  mapService,
  mapSiteSettings,
} from './mappers';
import {
  BLOG_CATEGORIES_QUERY,
  BRANCHES_QUERY,
  DOCTORS_QUERY,
  DOCTOR_BY_SLUG_QUERY,
  INSURANCE_PARTNERS_QUERY,
  OFFERS_QUERY,
  POSTS_QUERY,
  POST_BY_SLUG_QUERY,
  SERVICES_QUERY,
  SERVICE_BY_SLUG_QUERY,
  SITE_SETTINGS_QUERY,
} from './queries';
import { getCacheTagForDocument, getCacheTagForType } from './revalidation';
import type {
  BlogCategory,
  Branch,
  CmsRepository,
  Doctor,
  InsurancePartner,
  Offer,
  Post,
  Service,
  SiteSettings,
} from './types';

export interface SanityFetchClient {
  fetch<T>(
    query: string,
    params?: Record<string, unknown>,
    options?: { readonly next?: { readonly tags?: string[] } },
  ): Promise<T>;
}

export function createSanityReadClient(): SanityClient {
  const { projectId, dataset, apiVersion } = getSanityPublicEnv();
  const token = getSanityReadToken();

  return createClient({
    projectId,
    dataset,
    apiVersion,
    useCdn: false,
    ...(token ? { token } : {}),
  });
}

function filterNonNull<T>(items: readonly (T | null)[]): readonly T[] {
  return items.filter((item): item is T => item !== null);
}

export function createSanityCmsProvider(
  getClient: () => SanityFetchClient = createSanityReadClient,
): CmsRepository {
  return {
    async getSiteSettings(): Promise<SiteSettings | null> {
      const client = getClient();
      const raw = await client.fetch<unknown>(
        SITE_SETTINGS_QUERY,
        {},
        { next: { tags: [getCacheTagForType('siteSettings')] } },
      );
      return mapSiteSettings(raw);
    },

    async getBranches(): Promise<readonly Branch[]> {
      const client = getClient();
      const raw = await client.fetch<unknown[]>(
        BRANCHES_QUERY,
        {},
        { next: { tags: [getCacheTagForType('branch')] } },
      );
      return Array.isArray(raw) ? filterNonNull(raw.map(mapBranch)) : [];
    },

    async getServices(): Promise<readonly Service[]> {
      const client = getClient();
      const raw = await client.fetch<unknown[]>(
        SERVICES_QUERY,
        {},
        { next: { tags: [getCacheTagForType('service')] } },
      );
      return Array.isArray(raw) ? filterNonNull(raw.map(mapService)) : [];
    },

    async getServiceBySlug(slug: string): Promise<Service | null> {
      const normalizedSlug = slug.trim();
      if (!normalizedSlug) {
        return null;
      }

      const client = getClient();
      const raw = await client.fetch<unknown>(
        SERVICE_BY_SLUG_QUERY,
        { slug: normalizedSlug },
        {
          next: {
            tags: [
              getCacheTagForType('service'),
              getCacheTagForDocument('service', normalizedSlug),
            ],
          },
        },
      );
      return mapService(raw);
    },

    async getDoctors(): Promise<readonly Doctor[]> {
      const client = getClient();
      const raw = await client.fetch<unknown[]>(
        DOCTORS_QUERY,
        {},
        { next: { tags: [getCacheTagForType('doctor')] } },
      );
      return Array.isArray(raw) ? filterNonNull(raw.map(mapDoctor)) : [];
    },

    async getDoctorBySlug(slug: string): Promise<Doctor | null> {
      const normalizedSlug = slug.trim();
      if (!normalizedSlug) {
        return null;
      }

      const client = getClient();
      const raw = await client.fetch<unknown>(
        DOCTOR_BY_SLUG_QUERY,
        { slug: normalizedSlug },
        {
          next: {
            tags: [
              getCacheTagForType('doctor'),
              getCacheTagForDocument('doctor', normalizedSlug),
            ],
          },
        },
      );
      return mapDoctor(raw);
    },

    async getActiveOffers(now: Date = new Date()): Promise<readonly Offer[]> {
      const client = getClient();
      const raw = await client.fetch<unknown[]>(
        OFFERS_QUERY,
        {},
        { next: { tags: [getCacheTagForType('offer')] } },
      );
      if (!Array.isArray(raw)) {
        return [];
      }

      return filterNonNull(raw.map(mapOffer)).filter((offer) =>
        isOfferActiveAt(offer, now),
      );
    },

    async getInsurancePartners(): Promise<readonly InsurancePartner[]> {
      const client = getClient();
      const raw = await client.fetch<unknown[]>(
        INSURANCE_PARTNERS_QUERY,
        {},
        { next: { tags: [getCacheTagForType('insurancePartner')] } },
      );
      return Array.isArray(raw)
        ? filterNonNull(raw.map(mapInsurancePartner))
        : [];
    },

    async getBlogCategories(): Promise<readonly BlogCategory[]> {
      const client = getClient();
      const raw = await client.fetch<unknown[]>(
        BLOG_CATEGORIES_QUERY,
        {},
        { next: { tags: [getCacheTagForType('blogCategory')] } },
      );
      return Array.isArray(raw) ? filterNonNull(raw.map(mapBlogCategory)) : [];
    },

    async getPosts(): Promise<readonly Post[]> {
      const client = getClient();
      const raw = await client.fetch<unknown[]>(
        POSTS_QUERY,
        {},
        { next: { tags: [getCacheTagForType('post')] } },
      );
      return Array.isArray(raw) ? filterNonNull(raw.map(mapPost)) : [];
    },

    async getPostBySlug(slug: string): Promise<Post | null> {
      const normalizedSlug = slug.trim();
      if (!normalizedSlug) {
        return null;
      }

      const client = getClient();
      const raw = await client.fetch<unknown>(
        POST_BY_SLUG_QUERY,
        { slug: normalizedSlug },
        {
          next: {
            tags: [
              getCacheTagForType('post'),
              getCacheTagForDocument('post', normalizedSlug),
            ],
          },
        },
      );
      return mapPost(raw);
    },
  };
}
