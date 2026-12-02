import { EDITORIAL_ASSETS } from '@/lib/media/assets';
import {
  ARJAN_BRANCH_REFS,
  CLINIC_BRANCHES,
  CLINIC_BRANCH_REFS,
  CLINIC_DOCTORS,
  CLINIC_INSURANCE_PARTNERS,
  CLINIC_OFFERS,
  CLINIC_SERVICES,
  CLINIC_SITE_SETTINGS,
  JUMEIRAH_BRANCH_REFS,
  createCatalogParagraph,
} from './clinic-catalog.data';
import { isOfferActiveAt } from './mappers';
import type {
  BlogCategory,
  Branch,
  CmsRepository,
  Doctor,
  DoctorRef,
  InsurancePartner,
  Offer,
  PortableTextBlock,
  Post,
  Service,
  SiteSettings,
} from './types';

function createSampleHeading(
  key: string,
  text: string,
  style: 'h2' | 'h3' = 'h2',
): PortableTextBlock {
  return {
    _type: 'block',
    _key: key,
    style,
    markDefs: [],
    children: [
      {
        _type: 'span',
        _key: `${key}-span`,
        text,
        marks: [],
      },
    ],
  };
}

function createSampleListItem(
  key: string,
  text: string,
  listItem: 'bullet' | 'number' = 'bullet',
): PortableTextBlock {
  return {
    _type: 'block',
    _key: key,
    style: 'normal',
    listItem,
    markDefs: [],
    children: [
      {
        _type: 'span',
        _key: `${key}-span`,
        text,
        marks: [],
      },
    ],
  };
}

const SAMPLE_SITE_SETTINGS: SiteSettings = CLINIC_SITE_SETTINGS;
const SAMPLE_BRANCHES: readonly Branch[] = CLINIC_BRANCHES;
const SAMPLE_BRANCH_REFS = CLINIC_BRANCH_REFS;
const SAMPLE_SERVICES: readonly Service[] = CLINIC_SERVICES;
const SAMPLE_DOCTORS: readonly Doctor[] = CLINIC_DOCTORS;
const SAMPLE_OFFERS: readonly Offer[] = CLINIC_OFFERS;
const SAMPLE_INSURANCE_PARTNERS: readonly InsurancePartner[] =
  CLINIC_INSURANCE_PARTNERS;
const createSampleParagraph = createCatalogParagraph;

const SAMPLE_BLOG_CATEGORIES: readonly BlogCategory[] = [
  {
    id: 'sample-category-preventive',
    name: 'Preventive Care',
    slug: 'preventive-care',
    description: 'Practical clinical guidance for long-term everyday health.',
  },
  {
    id: 'sample-category-dental',
    name: 'Dental Health',
    slug: 'dental-health',
    description:
      'Evidence-based preventive, restorative, orthodontic, and aesthetic dentistry insights.',
  },
  {
    id: 'sample-category-dermatology',
    name: 'Dermatology & Aesthetics',
    slug: 'dermatology-aesthetics',
    description:
      'Clinical skin health, sun protection, and subtle regenerative aesthetic guidance for the UAE climate.',
  },
  {
    id: 'sample-category-family',
    name: 'Family & Pediatrics',
    slug: 'family-pediatrics',
    description:
      'Coordinated primary care, developmental milestones, and everyday wellness for every generation.',
  },
];

function findSampleDoctorRef(slug: string): DoctorRef | null {
  const doctor = SAMPLE_DOCTORS.find((entry) => entry.slug === slug);
  if (!doctor) {
    return null;
  }

  return {
    id: doctor.id,
    name: doctor.name,
    slug: doctor.slug,
    role: doctor.role,
    photo: doctor.photo,
  };
}

function findSampleBlogCategory(slug: string): BlogCategory | null {
  return SAMPLE_BLOG_CATEGORIES.find((category) => category.slug === slug) ?? null;
}

const SAMPLE_POSTS: readonly Post[] = [
  {
    id: 'sample-post-invisalign-vs-veneers',
    title: 'Invisalign or Porcelain Veneers: Choosing a Conservative Smile Plan',
    slug: 'invisalign-vs-porcelain-veneers-dubai',
    coverImage: {
      url: EDITORIAL_ASSETS.specialtyDental,
      alt: 'Sunlit dental suite at 7 Dimensions Medical Centre in Dubai',
      width: 1600,
      height: 1200,
      hotspot: { x: 0.5, y: 0.45, width: 0.6, height: 0.6 },
      crop: null,
      assetRef: null,
    },
    excerpt:
      'Understanding when clear aligner therapy protects natural enamel best, and when conservative porcelain restorations deliver balanced proportion.',
    body: [
      createSampleParagraph(
        'post-invisalign-p1',
        'Patients exploring aesthetic dentistry often ask whether clear aligners or porcelain veneers will achieve a more natural result. In clinical practice, the right starting point depends on tooth alignment, bite stability, and how much natural enamel can be preserved.',
      ),
      createSampleHeading(
        'post-invisalign-h1',
        'When Clear Aligners Are the Right First Step',
      ),
      createSampleParagraph(
        'post-invisalign-p2',
        'When crowding, spacing, or bite imbalance is the primary concern, Invisalign repositions your own teeth gently without removing healthy tooth structure. Aligning teeth first also ensures that any later whitening or edge bonding remains minimal.',
      ),
      createSampleListItem(
        'post-invisalign-li1',
        'Preserves 100% of natural enamel while correcting crowding or spacing',
      ),
      createSampleListItem(
        'post-invisalign-li2',
        'Supports healthier gums and easier long-term brushing and flossing',
      ),
      createSampleListItem(
        'post-invisalign-li3',
        'Removable trays fit smoothly around meals and daily routines in Dubai',
      ),
      createSampleHeading(
        'post-invisalign-h2',
        'When Conservative Veneers Make Sense',
        'h3',
      ),
      createSampleParagraph(
        'post-invisalign-p3',
        'Ultra-thin porcelain veneers are suited to worn enamel, intrinsic discolouration that does not respond to bleaching, or asymmetrical tooth proportions. During a digital smile assessment at our Arjan or Jumeirah clinic, we map both options transparently before you decide.',
      ),
    ],
    category: findSampleBlogCategory('dental-health'),
    author: findSampleDoctorRef('dr-angel-mansoor'),
    branches: SAMPLE_BRANCH_REFS,
    publishedAt: '2026-02-18T09:00:00.000Z',
    readTimeMinutes: 5,
    seo: {
      metaTitle: 'Invisalign vs Porcelain Veneers in Dubai | 7DMC',
      metaDescription:
        'A clinical guide from 7 Dimensions Medical Centre comparing clear aligners and conservative porcelain veneers in Arjan and Jumeirah.',
    },
  },
  {
    id: 'sample-post-skin-barrier-dubai',
    title: 'Protecting Your Skin Barrier in Dubai’s Year-Round Sun and Air Conditioning',
    slug: 'protecting-skin-barrier-dubai-climate',
    coverImage: {
      url: EDITORIAL_ASSETS.specialtyDermatology,
      alt: 'Minimalist dermatology consultation room with warm travertine accents at 7DMC',
      width: 1600,
      height: 1200,
      hotspot: { x: 0.5, y: 0.5, width: 0.6, height: 0.6 },
      crop: null,
      assetRef: null,
    },
    excerpt:
      'How UV exposure and dry indoor air disrupt skin hydration, and the simple dermatologist-backed routine that restores calm resilience.',
    body: [
      createSampleParagraph(
        'post-barrier-p1',
        'Living in Dubai exposes skin to two opposing stressors every day: high ultraviolet index outdoors and continuous dehumidified air conditioning indoors. Over time, this cycle weakens the lipid barrier, triggering tightness, redness, and rebound oiliness.',
      ),
      createSampleHeading(
        'post-barrier-h1',
        'Three Clinical Habits That Support Barrier Health',
      ),
      createSampleListItem(
        'post-barrier-li1',
        'Cleanse gently with a fragrance-free, pH-balanced wash instead of foaming scrubs',
      ),
      createSampleListItem(
        'post-barrier-li2',
        'Apply broad-spectrum SPF 50+ every morning and reapply before midday errands',
      ),
      createSampleListItem(
        'post-barrier-li3',
        'Layer ceramides or niacinamide beneath lightweight hydration rather than stacking multiple exfoliating acids',
      ),
      createSampleHeading(
        'post-barrier-h2',
        'When to Schedule a Dermatology Assessment',
        'h3',
      ),
      createSampleParagraph(
        'post-barrier-p2',
        'Persistent flaking, stinging when applying basic moisturiser, or recurring breakouts around the jawline are signs that your skin needs a tailored clinical plan rather than stronger over-the-counter actives.',
      ),
    ],
    category: findSampleBlogCategory('dermatology-aesthetics'),
    author: findSampleDoctorRef('dr-iman-fares'),
    branches: SAMPLE_BRANCH_REFS,
    publishedAt: '2026-02-11T09:00:00.000Z',
    readTimeMinutes: 4,
    seo: {
      metaTitle: 'Skin Barrier Care in Dubai’s Climate | 7DMC Dermatology',
      metaDescription:
        'Dermatologist guidance on protecting skin hydration against UV exposure and dry air conditioning in Dubai.',
    },
  },
  {
    id: 'sample-post-family-care-continuity',
    title: 'Why Continuity of Care Matters for Busy Families in Dubai',
    slug: 'continuity-of-care-families-dubai',
    coverImage: {
      url: EDITORIAL_ASSETS.specialtyFamily,
      alt: 'Private sunlit family medicine consultation room at 7 Dimensions Medical Centre',
      width: 1600,
      height: 1200,
      hotspot: { x: 0.5, y: 0.45, width: 0.6, height: 0.6 },
      crop: null,
      assetRef: null,
    },
    excerpt:
      'Having one trusted clinic that knows your family’s health history reduces repeat testing, speeds up specialist referrals, and brings calm to everyday care.',
    body: [
      createSampleParagraph(
        'post-family-p1',
        'Many residents only visit a clinic when an urgent symptom appears, seeing a different clinician each time. While episodic visits solve immediate issues, they rarely build a complete picture of long-term wellbeing.',
      ),
      createSampleHeading(
        'post-family-h1',
        'What Coordinated Multi-Specialty Care Looks Like',
      ),
      createSampleParagraph(
        'post-family-p2',
        'When your primary physician collaborates directly with dental, dermatology, women’s health, and rehabilitation colleagues under one roof, follow-ups become calmer and more coherent for both parents and children.',
      ),
      createSampleListItem(
        'post-family-li1',
        'Track blood pressure, vitamin D, thyroid, and metabolic markers across seasons',
      ),
      createSampleListItem(
        'post-family-li2',
        'Coordinate vaccinations, school medical forms, and specialist referrals smoothly',
      ),
      createSampleListItem(
        'post-family-li3',
        'Review medications and allergies accurately without repeating your story at every visit',
      ),
    ],
    category: findSampleBlogCategory('family-pediatrics'),
    author: findSampleDoctorRef('dr-jamil-ahmad'),
    branches: SAMPLE_BRANCH_REFS,
    publishedAt: '2026-02-04T09:00:00.000Z',
    readTimeMinutes: 4,
    seo: {
      metaTitle: 'Continuity of Family Healthcare in Dubai | 7DMC',
      metaDescription:
        'Learn how coordinated family care at 7 Dimensions Medical Centre supports long-term wellness in Arjan and Jumeirah.',
    },
  },
  {
    id: 'sample-post-six-month-dental-hygiene',
    title: 'What Actually Happens During a Six-Month Preventive Dental Visit',
    slug: 'six-month-preventive-dental-visit-dubai',
    coverImage: {
      url: EDITORIAL_ASSETS.heroClinic,
      alt: 'Calm travertine reception lounge at 7 Dimensions Medical Centre in Dubai',
      width: 1600,
      height: 1067,
      hotspot: { x: 0.5, y: 0.5, width: 0.6, height: 0.6 },
      crop: null,
      assetRef: null,
    },
    excerpt:
      'Beyond polishing, routine check-ups detect subtle gum inflammation, micro-wear, and early enamel changes long before discomfort begins.',
    body: [
      createSampleParagraph(
        'post-hygiene-p1',
        'A routine dental check-up is one of the highest-value preventive appointments in medicine. Even diligent daily brushing cannot remove mineralised tartar along the gumline or reveal early changes beneath existing fillings.',
      ),
      createSampleHeading(
        'post-hygiene-h1',
        'Four Steps Included in Every Routine Review',
      ),
      createSampleListItem(
        'post-hygiene-li1',
        'Gentle examination of teeth, gums, bite alignment, and soft tissues',
        'number',
      ),
      createSampleListItem(
        'post-hygiene-li2',
        'Targeted low-dose digital imaging only when clinically indicated',
        'number',
      ),
      createSampleListItem(
        'post-hygiene-li3',
        'Ultrasonic scaling and guided biofilm polishing for comfortable stain removal',
        'number',
      ),
      createSampleListItem(
        'post-hygiene-li4',
        'Personalised home hygiene guidance tailored to sensitivity or orthodontic retainers',
        'number',
      ),
      createSampleParagraph(
        'post-hygiene-p2',
        'Most adults and children benefit from visiting every six months, while patients managing gum sensitivity or orthodontic aligners may schedule slightly closer reviews.',
      ),
    ],
    category: findSampleBlogCategory('dental-health'),
    author: findSampleDoctorRef('dr-roaa-talal'),
    branches: SAMPLE_BRANCH_REFS,
    publishedAt: '2026-01-27T09:00:00.000Z',
    readTimeMinutes: 4,
    seo: {
      metaTitle: 'Six-Month Preventive Dental Check-Up Guide | 7DMC Dubai',
      metaDescription:
        'Discover what happens during a routine dental examination and guided polishing session at 7DMC Arjan and Jumeirah.',
    },
  },
  {
    id: 'sample-post-annual-checkup',
    title: 'Preparing for Your Annual Health Check-Up in Dubai',
    slug: 'preparing-annual-health-checkup-dubai',
    coverImage: null,
    excerpt:
      'A concise sample checklist covering routine screenings and questions to bring to your consultation.',
    body: [
      createSampleParagraph(
        'sample-post-block-1',
        'Regular preventive consultations help identify health trends early and keep your care plan tailored to your lifestyle.',
      ),
      createSampleHeading(
        'sample-post-block-2',
        'How to Prepare Before Your Morning Blood Panel',
      ),
      createSampleParagraph(
        'sample-post-block-3',
        'A few simple steps the evening before your check-up keep fasting glucose, lipid profiles, and vitamin readings reliable and clear.',
      ),
      createSampleListItem(
        'sample-post-block-4',
        'Fast for 8 to 10 hours if a metabolic or lipid panel is planned, drinking plain water freely',
      ),
      createSampleListItem(
        'sample-post-block-5',
        'Bring your Emirates ID, insurance card, and a list of current supplements or prescriptions',
      ),
      createSampleListItem(
        'sample-post-block-6',
        'Note any changes in sleep, energy, or family medical history to discuss with your physician',
      ),
    ],
    category: findSampleBlogCategory('preventive-care'),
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
  {
    id: 'sample-post-bilingual-speech-milestones',
    title: 'Early Speech Milestones for Bilingual Children Growing Up in Dubai',
    slug: 'early-speech-milestones-bilingual-children-dubai',
    coverImage: {
      url: EDITORIAL_ASSETS.specialtyFamily,
      alt: 'Warm private consultation room designed for family and paediatric visits at 7DMC',
      width: 1600,
      height: 1200,
      hotspot: { x: 0.5, y: 0.5, width: 0.6, height: 0.6 },
      crop: null,
      assetRef: null,
    },
    excerpt:
      'Separating normal bilingual language development from early signs that benefit from a supportive speech and language evaluation.',
    body: [
      createSampleParagraph(
        'post-speech-p1',
        'Raising children across Arabic, English, and additional home languages is one of the great strengths of family life in Dubai. Contrary to a common myth, learning two languages simultaneously does not cause speech delay.',
      ),
      createSampleHeading(
        'post-speech-h1',
        'What Parents Can Expect Between Ages One and Four',
      ),
      createSampleParagraph(
        'post-speech-p2',
        'Bilingual toddlers often mix vocabulary across languages while their combined word count grows steadily. Clinicians evaluate total communication across every language spoken at home rather than counting one language in isolation.',
      ),
      createSampleListItem(
        'post-speech-li1',
        'By 18 months: consistent gestures, eye contact, and at least 15–20 meaningful words across languages',
      ),
      createSampleListItem(
        'post-speech-li2',
        'By 24 months: combining two-word phrases and following simple everyday directions',
      ),
      createSampleListItem(
        'post-speech-li3',
        'By 3 years: expressing needs clearly enough that family members understand most speech',
      ),
      createSampleHeading(
        'post-speech-h2',
        'When an Early Assessment Helps',
        'h3',
      ),
      createSampleParagraph(
        'post-speech-p3',
        'If your child seems frustrated trying to be understood or is slow to respond to familiar words, an early, play-based evaluation at our Arjan clinic offers practical strategies parents can use naturally at home.',
      ),
    ],
    category: findSampleBlogCategory('family-pediatrics'),
    author: findSampleDoctorRef('ms-maysa-nofal'),
    branches: ARJAN_BRANCH_REFS,
    publishedAt: '2026-01-08T09:00:00.000Z',
    readTimeMinutes: 5,
    seo: {
      metaTitle: 'Bilingual Speech Milestones for Children in Dubai | 7DMC',
      metaDescription:
        'Practical guidance from 7DMC speech and language therapy on bilingual communication milestones in Dubai.',
    },
  },
  {
    id: 'sample-post-pigmentation-melasma-care',
    title: 'Managing Pigmentation & Melasma Safely Across All Skin Tones',
    slug: 'managing-pigmentation-melasma-all-skin-tones',
    coverImage: {
      url: EDITORIAL_ASSETS.specialtyDermatology,
      alt: 'Quiet luxury dermatology treatment suite at 7 Dimensions Medical Centre Jumeirah',
      width: 1600,
      height: 1200,
      hotspot: { x: 0.5, y: 0.4, width: 0.6, height: 0.6 },
      crop: null,
      assetRef: null,
    },
    excerpt:
      'Why heat and visible light matter as much as UV rays, and how gentle staged protocols brighten uneven tone without rebound darkening.',
    body: [
      createSampleParagraph(
        'post-melasma-p1',
        'Uneven pigmentation and melasma are among the most common dermatological concerns in the UAE. Because melanocytes respond not only to sunlight but also to heat and inflammation, overly aggressive peels can worsen discolouration.',
      ),
      createSampleHeading(
        'post-melasma-h1',
        'A Measured, Skin-Tone-Safe Clinical Strategy',
      ),
      createSampleParagraph(
        'post-melasma-p2',
        'Effective care starts with identifying whether pigment sits near the surface or deeper within the dermis. From there, steady pigment-inhibiting topicals, tinted mineral sun protection, and carefully calibrated clinical facials work together safely.',
      ),
      createSampleListItem(
        'post-melasma-li1',
        'Use iron-oxide tinted sunscreen to shield against visible light as well as UVA and UVB',
      ),
      createSampleListItem(
        'post-melasma-li2',
        'Avoid unverified high-strength bleaching creams that thin the skin barrier',
      ),
      createSampleListItem(
        'post-melasma-li3',
        'Schedule gradual maintenance visits tailored to Fitzpatrick skin types I through VI',
      ),
    ],
    category: findSampleBlogCategory('dermatology-aesthetics'),
    author: findSampleDoctorRef('dr-maya-marouf'),
    branches: JUMEIRAH_BRANCH_REFS,
    publishedAt: '2025-12-19T09:00:00.000Z',
    readTimeMinutes: 5,
    seo: {
      metaTitle: 'Safe Pigmentation & Melasma Care in Dubai | 7DMC Jumeirah',
      metaDescription:
        'Evidence-based approaches to melasma and uneven pigmentation calibrated for all skin tones at 7DMC Jumeirah.',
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
