import { DOCTOR_PORTRAIT_ASSETS, EDITORIAL_ASSETS } from '@/lib/media/assets';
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
      embedUrl: 'https://maps.google.com/maps?q=25.0604,55.2425&z=15&output=embed',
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
      embedUrl: 'https://maps.google.com/maps?q=25.2285,55.2636&z=15&output=embed',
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
    mainImage: {
      url: EDITORIAL_ASSETS.specialtyDental,
      alt: 'Sunlit minimalist dental suite at 7 Dimensions Medical Centre in Dubai',
      width: 1600,
      height: 1200,
      hotspot: null,
      crop: null,
      assetRef: null,
    },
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
    mainImage: {
      url: EDITORIAL_ASSETS.specialtyDermatology,
      alt: 'Quiet luxury dermatology and aesthetics treatment room with travertine stone surfaces',
      width: 1600,
      height: 1200,
      hotspot: null,
      crop: null,
      assetRef: null,
    },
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
    mainImage: {
      url: EDITORIAL_ASSETS.specialtyFamily,
      alt: 'Private sunlit family medicine consultation room at 7 Dimensions Medical Centre',
      width: 1600,
      height: 1200,
      hotspot: null,
      crop: null,
      assetRef: null,
    },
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
    id: 'sample-doctor-roaa-talal',
    name: 'Dr. Roaa Talal',
    slug: 'dr-roaa-talal',
    photo: {
      url: DOCTOR_PORTRAIT_ASSETS.roaaTalal,
      alt: 'Portrait of Dr. Roaa Talal, Dentist and Medical Director at 7 Dimensions Medical Centre',
      width: 480,
      height: 600,
      hotspot: null,
      crop: null,
      assetRef: null,
    },
    role: 'Dentist / Medical Director',
    specialties: SAMPLE_SERVICE_REFS.filter(
      (service) => service.slug === 'dental-care',
    ),
    branches: SAMPLE_BRANCH_REFS,
    languages: ['English', 'Arabic'],
    bio: 'Medical Director and dental clinician leading patient-centred restorative and cosmetic care at 7DMC.',
    order: 1,
    active: true,
  },
  {
    id: 'sample-doctor-iman-fares',
    name: 'Dr. Iman Fares',
    slug: 'dr-iman-fares',
    photo: {
      url: DOCTOR_PORTRAIT_ASSETS.imanFares,
      alt: 'Portrait of Dr. Iman Fares, Dermatologist at 7 Dimensions Medical Centre',
      width: 480,
      height: 600,
      hotspot: null,
      crop: null,
      assetRef: null,
    },
    role: 'Dermatologist',
    specialties: SAMPLE_SERVICE_REFS.filter(
      (service) => service.slug === 'dermatology-aesthetics',
    ),
    branches: SAMPLE_BRANCH_REFS,
    languages: ['English', 'Arabic'],
    bio: 'Specialist dermatologist offering evidence-based clinical skin care and subtle aesthetic rejuvenation.',
    order: 2,
    active: true,
  },
  {
    id: 'sample-doctor-angel-mansoor',
    name: 'Dr. Angel Mansoor',
    slug: 'dr-angel-mansoor',
    photo: {
      url: DOCTOR_PORTRAIT_ASSETS.angelMansoor,
      alt: 'Portrait of Dr. Angel Mansoor, Aesthetic Dentist and Invisalign specialist at 7 Dimensions Medical Centre',
      width: 480,
      height: 600,
      hotspot: null,
      crop: null,
      assetRef: null,
    },
    role: 'Aesthetic Dentist & Invisalign',
    specialties: SAMPLE_SERVICE_REFS.filter(
      (service) => service.slug === 'dental-care',
    ),
    branches: SAMPLE_BRANCH_REFS,
    languages: ['English', 'Arabic'],
    bio: 'Aesthetic dentist focused on natural smile design, conservative veneers, and Invisalign aligner therapy.',
    order: 3,
    active: true,
  },
  {
    id: 'sample-doctor-mohamed-koutah',
    name: 'Dr. Mohamed Koutah',
    slug: 'dr-mohamed-koutah',
    photo: {
      url: DOCTOR_PORTRAIT_ASSETS.mohamedKoutah,
      alt: 'Portrait of Dr. Mohamed Koutah, Orthopedic Surgeon at 7 Dimensions Medical Centre',
      width: 480,
      height: 600,
      hotspot: null,
      crop: null,
      assetRef: null,
    },
    role: 'Orthopedic Surgeon',
    specialties: SAMPLE_SERVICE_REFS.filter(
      (service) => service.slug === 'family-medicine',
    ),
    branches: SAMPLE_BRANCH_REFS,
    languages: ['English', 'Arabic'],
    bio: 'Orthopedic surgeon dedicated to joint preservation, sports injury recovery, and musculoskeletal care.',
    order: 4,
    active: true,
  },
  {
    id: 'sample-doctor-sam-kotkat',
    name: 'Dr. Sam Kotkat',
    slug: 'dr-sam-kotkat',
    photo: {
      url: DOCTOR_PORTRAIT_ASSETS.samKotkat,
      alt: 'Portrait of Dr. Sam Kotkat, Chinese Medicine and Hijama specialist at 7 Dimensions Medical Centre',
      width: 480,
      height: 600,
      hotspot: null,
      crop: null,
      assetRef: null,
    },
    role: 'Chinese Medicine & Hijama',
    specialties: SAMPLE_SERVICE_REFS.filter(
      (service) => service.slug === 'family-medicine',
    ),
    branches: SAMPLE_BRANCH_REFS,
    languages: ['English', 'Arabic'],
    bio: 'Integrative practitioner specializing in traditional Chinese medicine, acupuncture, and therapeutic Hijama.',
    order: 5,
    active: true,
  },
  {
    id: 'sample-doctor-juliana',
    name: 'Dr. Juliana',
    slug: 'dr-juliana',
    photo: {
      url: DOCTOR_PORTRAIT_ASSETS.juliana,
      alt: 'Portrait of Dr. Juliana, Dentist at 7 Dimensions Medical Centre',
      width: 480,
      height: 600,
      hotspot: null,
      crop: null,
      assetRef: null,
    },
    role: 'Dentist',
    specialties: SAMPLE_SERVICE_REFS.filter(
      (service) => service.slug === 'dental-care',
    ),
    branches: SAMPLE_BRANCH_REFS,
    languages: ['English', 'Arabic'],
    bio: 'General and preventive dentist committed to calm, comfortable clinical visits for adults and families.',
    order: 6,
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
    name: 'Daman',
    logo: null,
    coverageTier: 'Direct Billing — Selected Networks',
    order: 1,
    active: true,
  },
  {
    id: 'sample-insurance-nextcare',
    name: 'NextCare',
    logo: null,
    coverageTier: 'Direct Billing — Selected Networks',
    order: 2,
    active: true,
  },
  {
    id: 'sample-insurance-almadallah',
    name: 'Almadallah',
    logo: null,
    coverageTier: 'Direct Billing — Selected Networks',
    order: 3,
    active: true,
  },
  {
    id: 'sample-insurance-nas-neuron',
    name: 'NAS Neuron',
    logo: null,
    coverageTier: 'Direct Billing — Selected Networks',
    order: 4,
    active: true,
  },
  {
    id: 'sample-insurance-msh-international',
    name: 'MSH International',
    logo: null,
    coverageTier: 'Direct Billing — International & UAE Plans',
    order: 5,
    active: true,
  },
  {
    id: 'sample-insurance-cigna',
    name: 'Cigna',
    logo: null,
    coverageTier: 'Direct Billing — Selected Networks',
    order: 6,
    active: true,
  },
  {
    id: 'sample-insurance-gig-gulf',
    name: 'GIG Gulf (AXA)',
    logo: null,
    coverageTier: 'Direct Billing — Selected Networks',
    order: 7,
    active: true,
  },
  {
    id: 'sample-insurance-sukoon',
    name: 'Sukoon (Oman Insurance)',
    logo: null,
    coverageTier: 'Direct Billing — Selected Networks',
    order: 8,
    active: true,
  },
  {
    id: 'sample-insurance-mednet',
    name: 'MedNet',
    logo: null,
    coverageTier: 'Direct Billing — Selected Networks',
    order: 9,
    active: true,
  },
  {
    id: 'sample-insurance-aetna',
    name: 'Aetna International',
    logo: null,
    coverageTier: 'Direct Billing — International & UAE Plans',
    order: 10,
    active: true,
  },
  {
    id: 'sample-insurance-bupa-global',
    name: 'Bupa Global',
    logo: null,
    coverageTier: 'Direct Billing — International Plans',
    order: 11,
    active: true,
  },
  {
    id: 'sample-insurance-metlife',
    name: 'MetLife',
    logo: null,
    coverageTier: 'Direct Billing — Selected Networks',
    order: 12,
    active: true,
  },
  {
    id: 'sample-insurance-inayah',
    name: 'Inayah TPA',
    logo: null,
    coverageTier: 'Direct Billing — Selected Networks',
    order: 13,
    active: true,
  },
  {
    id: 'sample-insurance-fmc-network',
    name: 'FMC Network',
    logo: null,
    coverageTier: 'Direct Billing — Selected Networks',
    order: 14,
    active: true,
  },
  {
    id: 'sample-insurance-saico-health',
    name: 'SAICO Health',
    logo: null,
    coverageTier: 'Direct Billing — Selected Networks',
    order: 15,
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
