import { getSanityPublicEnv, isSanityConfigured } from '@/sanity/env';
import {
  anonymizeDoctorsList,
  anonymizePostAuthor,
  buildAnonymizedDoctorLookup,
  isDoctorAnonymizationEnabled,
  type AnonymizedDoctorLookup,
} from './privacy';
import { createSampleCmsProvider } from './sample.provider';
import { createSanityCmsProvider } from './sanity.provider';
import type {
  BlogCategory,
  Branch,
  CmsDataSource,
  CmsRepository,
  CmsResult,
  CmsStatus,
  Doctor,
  InsurancePartner,
  Offer,
  Post,
  Service,
  SiteSettings,
} from './types';

export interface CmsFacadeDependencies {
  readonly isConfigured?: () => boolean;
  readonly sanityProvider?: CmsRepository;
  readonly sampleProvider?: CmsRepository;
  readonly anonymizeDoctors?: () => boolean;
}

const defaultSanityProvider = createSanityCmsProvider();
const defaultSampleProvider = createSampleCmsProvider();

export function createCmsFacade(deps: CmsFacadeDependencies = {}) {
  const checkConfigured = deps.isConfigured ?? isSanityConfigured;
  const sanityProvider = deps.sanityProvider ?? defaultSanityProvider;
  const sampleProvider = deps.sampleProvider ?? defaultSampleProvider;
  const checkAnonymizeDoctors =
    deps.anonymizeDoctors ?? isDoctorAnonymizationEnabled;

  async function loadAnonymizedDoctorLookup(
    provider: CmsRepository,
  ): Promise<AnonymizedDoctorLookup> {
    try {
      const rawDoctors = await provider.getDoctors();
      return buildAnonymizedDoctorLookup(rawDoctors);
    } catch {
      return buildAnonymizedDoctorLookup([]);
    }
  }

  function resolveActiveProvider(): {
    readonly provider: CmsRepository;
    readonly source: CmsDataSource;
  } {
    if (checkConfigured()) {
      return { provider: sanityProvider, source: 'sanity' };
    }

    return { provider: sampleProvider, source: 'sample' };
  }

  return {
    getCmsStatus(): CmsStatus {
      const configured = checkConfigured();
      const { dataset } = getSanityPublicEnv();
      return {
        configured,
        source: configured ? 'sanity' : 'sample',
        dataset,
      };
    },

    async getSiteSettings(): Promise<CmsResult<SiteSettings | null>> {
      const { provider, source } = resolveActiveProvider();
      const data = await provider.getSiteSettings();
      return { data, source };
    },

    async getBranches(): Promise<CmsResult<readonly Branch[]>> {
      const { provider, source } = resolveActiveProvider();
      const data = await provider.getBranches();
      return { data, source };
    },

    async getServices(): Promise<CmsResult<readonly Service[]>> {
      const { provider, source } = resolveActiveProvider();
      const data = await provider.getServices();
      return { data, source };
    },

    async getServiceBySlug(slug: string): Promise<CmsResult<Service | null>> {
      const { provider, source } = resolveActiveProvider();
      const data = await provider.getServiceBySlug(slug);
      return { data, source };
    },

    async getDoctors(): Promise<CmsResult<readonly Doctor[]>> {
      const { provider, source } = resolveActiveProvider();
      const data = await provider.getDoctors();
      if (checkAnonymizeDoctors()) {
        return { data: anonymizeDoctorsList(data), source };
      }
      return { data, source };
    },

    async getDoctorBySlug(slug: string): Promise<CmsResult<Doctor | null>> {
      const { provider, source } = resolveActiveProvider();
      if (checkAnonymizeDoctors()) {
        const normalizedSlug = slug.trim().toLowerCase();
        const rawDoctors = await provider.getDoctors();
        const lookup = buildAnonymizedDoctorLookup(rawDoctors);
        return {
          data: lookup.byAnonymizedSlug.get(normalizedSlug) ?? null,
          source,
        };
      }
      const data = await provider.getDoctorBySlug(slug);
      return { data, source };
    },

    async getActiveOffers(now?: Date): Promise<CmsResult<readonly Offer[]>> {
      const { provider, source } = resolveActiveProvider();
      const data = await provider.getActiveOffers(now);
      return { data, source };
    },

    async getInsurancePartners(): Promise<
      CmsResult<readonly InsurancePartner[]>
    > {
      const { provider, source } = resolveActiveProvider();
      const data = await provider.getInsurancePartners();
      return { data, source };
    },

    async getBlogCategories(): Promise<CmsResult<readonly BlogCategory[]>> {
      const { provider, source } = resolveActiveProvider();
      const data = await provider.getBlogCategories();
      return { data, source };
    },

    async getPosts(): Promise<CmsResult<readonly Post[]>> {
      const { provider, source } = resolveActiveProvider();
      const data = await provider.getPosts();
      if (checkAnonymizeDoctors()) {
        const lookup = await loadAnonymizedDoctorLookup(provider);
        return {
          data: data.map((post) => anonymizePostAuthor(post, lookup)),
          source,
        };
      }
      return { data, source };
    },

    async getPostBySlug(slug: string): Promise<CmsResult<Post | null>> {
      const { provider, source } = resolveActiveProvider();
      const data = await provider.getPostBySlug(slug);
      if (data && checkAnonymizeDoctors()) {
        const lookup = await loadAnonymizedDoctorLookup(provider);
        return {
          data: anonymizePostAuthor(data, lookup),
          source,
        };
      }
      return { data, source };
    },
  };
}

const defaultCmsFacade = createCmsFacade();

export const getCmsStatus = () => defaultCmsFacade.getCmsStatus();
export const getSiteSettings = () => defaultCmsFacade.getSiteSettings();
export const getBranches = () => defaultCmsFacade.getBranches();
export const getServices = () => defaultCmsFacade.getServices();
export const getServiceBySlug = (slug: string) =>
  defaultCmsFacade.getServiceBySlug(slug);
export const getDoctors = () => defaultCmsFacade.getDoctors();
export const getDoctorBySlug = (slug: string) =>
  defaultCmsFacade.getDoctorBySlug(slug);
export const getActiveOffers = (now?: Date) =>
  defaultCmsFacade.getActiveOffers(now);
export const getInsurancePartners = () =>
  defaultCmsFacade.getInsurancePartners();
export const getBlogCategories = () => defaultCmsFacade.getBlogCategories();
export const getPosts = () => defaultCmsFacade.getPosts();
export const getPostBySlug = (slug: string) =>
  defaultCmsFacade.getPostBySlug(slug);

export {
  isOfferActiveAt,
  sanitizeGoogleMapsEmbedUrl,
  sanitizeHttpsUrl,
} from './mappers';
export {
  anonymizeTestimonialsCopy,
  isDoctorAnonymizationEnabled,
} from './privacy';

export type {
  BlogCategory,
  Branch,
  BranchHours,
  BranchMap,
  BranchRef,
  CmsDataSource,
  CmsImage,
  CmsImageCrop,
  CmsImageHotspot,
  CmsRepository,
  CmsResult,
  CmsStatus,
  Doctor,
  DoctorRef,
  InsurancePartner,
  Offer,
  PortableTextBlock,
  Post,
  PostSeo,
  Service,
  ServiceCategory,
  ServiceFaq,
  ServiceRef,
  ServiceTreatmentItem,
  SiteSettings,
  SocialLink,
  SocialPlatform,
} from './types';
