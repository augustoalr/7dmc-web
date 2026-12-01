import { isOfferActiveAt } from './mappers';
import type {
  BlogCategory,
  Branch,
  BranchRef,
  CmsRepository,
  Doctor,
  InsurancePartner,
  Offer,
  Post,
  Service,
  ServiceRef,
  SiteSettings,
} from './types';

const SAMPLE_SITE_SETTINGS: SiteSettings = {
  officialName: '7 Dimensions Medical Centre',
  shortName: '7DMC',
  globalPhones: ['+971 4 000 0001'],
  dhaLicense: 'DHA-SAMPLE-7DMC',
  mohLicense: 'MOH-SAMPLE-7DMC',
  tabbyUrl: 'https://tabby.ai/en-AE',
  socialLinks: [
    {
      platform: 'instagram',
      url: 'https://www.instagram.com/7dimensionsmedicalcentre',
    },
  ],
};

const SAMPLE_BRANCHES: readonly Branch[] = [
  {
    id: 'sample-branch-arjan',
    name: 'Arjan',
    slug: 'arjan',
    address: 'Al Sayyah Residence, Arjan, near Dubai Miracle Garden, Dubai, UAE',
    map: {
      latitude: 25.0604,
      longitude: 55.2425,
      embedUrl: 'https://www.google.com/maps/embed?pb=7dmc-arjan-sample',
    },
    phones: ['+971 4 000 0001'],
    whatsappNumber: '+971500000001',
    hours: [{ days: 'Daily', hours: '09:00 AM – 09:00 PM' }],
    active: true,
  },
  {
    id: 'sample-branch-jumeirah',
    name: 'Jumeirah',
    slug: 'jumeirah',
    address: 'Jumeirah Road, Jumeirah 1, Dubai, UAE',
    map: {
      latitude: 25.2285,
      longitude: 55.2636,
      embedUrl: 'https://www.google.com/maps/embed?pb=7dmc-jumeirah-sample',
    },
    phones: ['+971 4 000 0002'],
    whatsappNumber: '+971500000002',
    hours: [{ days: 'Daily', hours: '09:00 AM – 09:00 PM' }],
    active: true,
  },
];

const SAMPLE_BRANCH_REFS: readonly BranchRef[] = SAMPLE_BRANCHES.map(
  ({ id, name, slug }) => ({ id, name, slug }),
);

const SAMPLE_SERVICES: readonly Service[] = [
  {
    id: 'sample-service-dental',
    title: 'Dental Care',
    slug: 'dental-care',
    category: 'dental',
    summary:
      'Preventive, restorative, and cosmetic dentistry delivered with gentle modern technology.',
    description: [
      {
        _type: 'block',
        _key: 'sample-dental-block-1',
        style: 'normal',
        children: [
          {
            _type: 'span',
            _key: 'sample-dental-span-1',
            text: 'Comprehensive dental examinations, scaling, whitening, and restorative treatments across Arjan and Jumeirah.',
          },
        ],
      },
    ],
    treatments: [
      'Routine Dental Check-Up',
      'Scaling & Polishing',
      'Teeth Whitening',
    ],
    faqs: [
      {
        question: 'Do you offer dental consultations at both branches?',
        answer:
          'Yes, our dental specialists see patients at both Arjan and Jumeirah clinics.',
      },
    ],
    mainImage: null,
    branches: SAMPLE_BRANCH_REFS,
    featured: true,
    order: 1,
  },
  {
    id: 'sample-service-dermatology',
    title: 'Dermatology & Aesthetics',
    slug: 'dermatology-aesthetics',
    category: 'aesthetics',
    summary:
      'Evidence-based clinical dermatology and personalised non-surgical skin rejuvenation.',
    description: [],
    treatments: ['Skin Consultation', 'HydraFacial', 'Laser Hair Removal'],
    faqs: [
      {
        question: 'Is a consultation included before aesthetic treatments?',
        answer:
          'Every treatment begins with a tailored clinical skin assessment.',
      },
    ],
    mainImage: null,
    branches: SAMPLE_BRANCH_REFS,
    featured: true,
    order: 2,
  },
  {
    id: 'sample-service-family-medicine',
    title: 'Family Medicine',
    slug: 'family-medicine',
    category: 'medical',
    summary:
      'Continuity of primary medical care, preventive check-ups, and chronic care management for all ages.',
    description: [],
    treatments: [
      'General Health Screening',
      'Preventive Check-Ups',
      'Chronic Condition Follow-Up',
    ],
    faqs: [],
    mainImage: null,
    branches: SAMPLE_BRANCH_REFS,
    featured: true,
    order: 3,
  },
];

const SAMPLE_SERVICE_REFS: readonly ServiceRef[] = SAMPLE_SERVICES.map(
  ({ id, title, slug, category }) => ({ id, title, slug, category }),
);

const SAMPLE_DOCTORS: readonly Doctor[] = [
  {
    id: 'sample-doctor-family',
    name: 'Dr. Layla Al Mansoori',
    slug: 'dr-layla-al-mansoori',
    photo: null,
    role: 'Specialist Family Medicine',
    specialties: SAMPLE_SERVICE_REFS.filter(
      (service) => service.slug === 'family-medicine',
    ),
    branches: SAMPLE_BRANCH_REFS,
    languages: ['English', 'Arabic'],
    bio: 'Sample specialist profile focused on preventive care and holistic family health in Dubai.',
    order: 1,
    active: true,
  },
  {
    id: 'sample-doctor-dental',
    name: 'Dr. Omar Haddad',
    slug: 'dr-omar-haddad',
    photo: null,
    role: 'General & Cosmetic Dentist',
    specialties: SAMPLE_SERVICE_REFS.filter(
      (service) => service.slug === 'dental-care',
    ),
    branches: SAMPLE_BRANCH_REFS,
    languages: ['English', 'Arabic'],
    bio: 'Sample dental practitioner profile focusing on conservative restorative and aesthetic care.',
    order: 2,
    active: true,
  },
];

const SAMPLE_OFFERS: readonly Offer[] = [
  {
    id: 'sample-offer-dental-checkup',
    title: 'Dental Check-Up & Polishing Package',
    slug: 'dental-checkup-polishing-package',
    description:
      'Sample seasonal package including consultation, scaling, and polishing at Arjan and Jumeirah.',
    priceBadge: 'Sample Offer',
    service: SAMPLE_SERVICE_REFS[0] ?? null,
    branches: SAMPLE_BRANCH_REFS,
    startsAt: '2025-01-01T00:00:00.000Z',
    endsAt: null,
    active: true,
  },
];

const SAMPLE_INSURANCE_PARTNERS: readonly InsurancePartner[] = [
  {
    id: 'sample-insurance-daman',
    name: 'Daman (Sample)',
    logo: null,
    coverageTier: 'Direct Billing — Selected Networks',
    order: 1,
    active: true,
  },
  {
    id: 'sample-insurance-nextcare',
    name: 'NextCare (Sample)',
    logo: null,
    coverageTier: 'Direct Billing — Selected Networks',
    order: 2,
    active: true,
  },
];

const SAMPLE_BLOG_CATEGORIES: readonly BlogCategory[] = [
  {
    id: 'sample-category-preventive',
    name: 'Preventive Care',
    slug: 'preventive-care',
    description: 'Practical clinical guidance for long-term everyday health.',
  },
];

const SAMPLE_POSTS: readonly Post[] = [
  {
    id: 'sample-post-annual-checkup',
    title: 'Preparing for Your Annual Health Check-Up in Dubai',
    slug: 'preparing-annual-health-checkup-dubai',
    coverImage: null,
    excerpt:
      'A concise sample checklist covering routine screenings and questions to bring to your consultation.',
    body: [
      {
        _type: 'block',
        _key: 'sample-post-block-1',
        style: 'normal',
        children: [
          {
            _type: 'span',
            _key: 'sample-post-span-1',
            text: 'Regular preventive consultations help identify health trends early and keep your care plan tailored to your lifestyle.',
          },
        ],
      },
    ],
    category: SAMPLE_BLOG_CATEGORIES[0] ?? null,
    author: SAMPLE_DOCTORS[0]
      ? {
          id: SAMPLE_DOCTORS[0].id,
          name: SAMPLE_DOCTORS[0].name,
          slug: SAMPLE_DOCTORS[0].slug,
          role: SAMPLE_DOCTORS[0].role,
          photo: SAMPLE_DOCTORS[0].photo,
        }
      : null,
    branches: SAMPLE_BRANCH_REFS,
    publishedAt: '2026-01-15T09:00:00.000Z',
    readTimeMinutes: 3,
    seo: {
      metaTitle: 'Preparing for Your Annual Health Check-Up | 7DMC',
      metaDescription:
        'Sample preventive care guide from 7 Dimensions Medical Centre in Arjan and Jumeirah.',
    },
  },
];

export function createSampleCmsProvider(): CmsRepository {
  return {
    async getSiteSettings(): Promise<SiteSettings | null> {
      return SAMPLE_SITE_SETTINGS;
    },

    async getBranches(): Promise<readonly Branch[]> {
      return SAMPLE_BRANCHES;
    },

    async getServices(): Promise<readonly Service[]> {
      return SAMPLE_SERVICES;
    },

    async getServiceBySlug(slug: string): Promise<Service | null> {
      const normalized = slug.trim();
      return SAMPLE_SERVICES.find((service) => service.slug === normalized) ?? null;
    },

    async getDoctors(): Promise<readonly Doctor[]> {
      return SAMPLE_DOCTORS;
    },

    async getDoctorBySlug(slug: string): Promise<Doctor | null> {
      const normalized = slug.trim();
      return SAMPLE_DOCTORS.find((doctor) => doctor.slug === normalized) ?? null;
    },

    async getActiveOffers(now: Date = new Date()): Promise<readonly Offer[]> {
      return SAMPLE_OFFERS.filter((offer) => isOfferActiveAt(offer, now));
    },

    async getInsurancePartners(): Promise<readonly InsurancePartner[]> {
      return SAMPLE_INSURANCE_PARTNERS;
    },

    async getBlogCategories(): Promise<readonly BlogCategory[]> {
      return SAMPLE_BLOG_CATEGORIES;
    },

    async getPosts(): Promise<readonly Post[]> {
      return SAMPLE_POSTS;
    },

    async getPostBySlug(slug: string): Promise<Post | null> {
      const normalized = slug.trim();
      return SAMPLE_POSTS.find((post) => post.slug === normalized) ?? null;
    },
  };
}
