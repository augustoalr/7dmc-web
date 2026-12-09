export type CmsDataSource = 'sanity' | 'sample';

export interface CmsResult<T> {
  readonly data: T;
  readonly source: CmsDataSource;
}

export interface CmsStatus {
  readonly configured: boolean;
  readonly source: CmsDataSource;
  readonly dataset: string;
}

export interface CmsImageHotspot {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface CmsImageCrop {
  readonly top: number;
  readonly bottom: number;
  readonly left: number;
  readonly right: number;
}

export interface CmsImage {
  readonly url: string | null;
  readonly alt: string;
  readonly width: number | null;
  readonly height: number | null;
  readonly hotspot: CmsImageHotspot | null;
  readonly crop: CmsImageCrop | null;
  readonly assetRef: string | null;
}

export interface PortableTextBlock {
  readonly _type: string;
  readonly _key?: string;
  readonly [key: string]: unknown;
}

export type SocialPlatform =
  | 'instagram'
  | 'facebook'
  | 'linkedin'
  | 'youtube'
  | 'tiktok'
  | 'x';

export interface SocialLink {
  readonly platform: SocialPlatform;
  readonly url: string;
}

export interface SiteSettings {
  readonly officialName: string;
  readonly shortName: string;
  readonly globalPhones: readonly string[];
  readonly dhaLicense: string | null;
  readonly mohLicense: string | null;
  readonly tabbyUrl: string | null;
  readonly socialLinks: readonly SocialLink[];
}

export interface BranchHours {
  readonly days: string;
  readonly hours: string;
}

export interface BranchMap {
  readonly latitude: number | null;
  readonly longitude: number | null;
  readonly embedUrl: string | null;
}

export interface BranchRef {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
}

export interface Branch {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly address: string;
  readonly map: BranchMap;
  readonly phones: readonly string[];
  readonly whatsappNumber: string;
  readonly hours: readonly BranchHours[];
  readonly active: boolean;
}

export type ServiceCategory = 'medical' | 'dental' | 'aesthetics';

export interface ServiceTreatmentItem {
  readonly title: string;
  readonly description: string;
}

export interface ServiceFaq {
  readonly question: string;
  readonly answer: string;
}

export interface ServiceRef {
  readonly id: string;
  readonly title: string;
  readonly slug: string;
  readonly category: ServiceCategory;
}

export interface Service {
  readonly id: string;
  readonly title: string;
  readonly slug: string;
  readonly category: ServiceCategory;
  readonly summary: string;
  readonly description: readonly PortableTextBlock[];
  readonly treatmentDetails?: readonly ServiceTreatmentItem[];
  readonly treatments: readonly string[];
  readonly faqs: readonly ServiceFaq[];
  readonly mainImage: CmsImage | null;
  readonly branches: readonly BranchRef[];
  readonly featured: boolean;
  readonly order: number;
}

export interface DoctorRef {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly role: string;
  readonly photo: CmsImage | null;
}

export interface Doctor {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly photo: CmsImage | null;
  readonly role: string;
  readonly specialties: readonly ServiceRef[];
  readonly areasOfExpertise?: readonly string[];
  readonly branches: readonly BranchRef[];
  readonly languages: readonly string[];
  readonly bio: string;
  readonly order: number;
  readonly active: boolean;
}

export interface Offer {
  readonly id: string;
  readonly title: string;
  readonly slug: string;
  readonly description: string;
  readonly priceBadge: string;
  readonly service: ServiceRef | null;
  readonly branches: readonly BranchRef[];
  readonly startsAt: string | null;
  readonly endsAt: string | null;
  readonly active: boolean;
}

export interface InsurancePartner {
  readonly id: string;
  readonly name: string;
  readonly logo: CmsImage | null;
  readonly coverageTier: string;
  readonly order: number;
  readonly active: boolean;
}

export interface BlogCategory {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly description: string;
}

export interface PostSeo {
  readonly metaTitle: string | null;
  readonly metaDescription: string | null;
}

export interface Post {
  readonly id: string;
  readonly title: string;
  readonly slug: string;
  readonly coverImage: CmsImage | null;
  readonly excerpt: string;
  readonly body: readonly PortableTextBlock[];
  readonly category: BlogCategory | null;
  readonly author: DoctorRef | null;
  readonly branches: readonly BranchRef[];
  readonly publishedAt: string;
  readonly readTimeMinutes: number;
  readonly seo: PostSeo | null;
}

export interface CmsRepository {
  getSiteSettings(): Promise<SiteSettings | null>;
  getBranches(): Promise<readonly Branch[]>;
  getServices(): Promise<readonly Service[]>;
  getServiceBySlug(slug: string): Promise<Service | null>;
  getDoctors(): Promise<readonly Doctor[]>;
  getDoctorBySlug(slug: string): Promise<Doctor | null>;
  getActiveOffers(now?: Date): Promise<readonly Offer[]>;
  getInsurancePartners(): Promise<readonly InsurancePartner[]>;
  getBlogCategories(): Promise<readonly BlogCategory[]>;
  getPosts(): Promise<readonly Post[]>;
  getPostBySlug(slug: string): Promise<Post | null>;
}
