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
  PortableTextBlock,
  Post,
  Service,
  ServiceRef,
  SiteSettings,
} from './types';

function createSampleParagraph(key: string, text: string): PortableTextBlock {
  return {
    _type: 'block',
    _key: key,
    style: 'normal',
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

const ARJAN_BRANCH_REFS: readonly BranchRef[] = SAMPLE_BRANCH_REFS.filter(
  (branch) => branch.slug === 'arjan',
);

const JUMEIRAH_BRANCH_REFS: readonly BranchRef[] = SAMPLE_BRANCH_REFS.filter(
  (branch) => branch.slug === 'jumeirah',
);

const SAMPLE_SERVICES: readonly Service[] = [
  {
    id: 'sample-service-dental',
    title: 'Dental Care',
    slug: 'dental-care',
    category: 'dental',
    summary:
      'Preventive, restorative, and aesthetic dentistry delivered with gentle modern technology across Arjan and Jumeirah.',
    description: [
      createSampleParagraph(
        'sample-dental-block-1',
        'Our Dental Care department combines evidence-based preventive dentistry with conservative aesthetic restoration in calm, unhurried suites designed for both adults and families.',
      ),
      createSampleParagraph(
        'sample-dental-block-2',
        'Every appointment begins with a clear digital examination and a transparent treatment plan — whether you are visiting for routine hygiene, Invisalign alignment, or natural porcelain restorations.',
      ),
      createSampleParagraph(
        'sample-dental-block-3',
        'Available at both our Arjan and Jumeirah clinics, with direct billing across major UAE insurance networks and 4 interest-free installments through Tabby for eligible cosmetic care.',
      ),
    ],
    treatments: [
      'Comprehensive Dental Check-Up & Digital Diagnostics',
      'Preventive Scaling & Guided Biofilm Polishing',
      'Invisalign Clear Aligner Therapy',
      'Conservative Porcelain Veneers & Smile Design',
      'In-Clinic & Take-Home Teeth Whitening',
      'Restorative Fillings, Crowns & Root Canal Care',
    ],
    faqs: [
      {
        question: 'Do you offer dental consultations at both Arjan and Jumeirah?',
        answer:
          'Yes. Our DHA-licensed general, restorative, and aesthetic dentists consult daily at both our Arjan and Jumeirah clinics.',
      },
      {
        question: 'Is routine dental care covered by my UAE medical insurance?',
        answer:
          'We support direct billing across 15+ major UAE insurance networks depending on your policy tier. Share your Emirates ID with reception via WhatsApp for quick pre-visit verification.',
      },
      {
        question: 'Can I split Invisalign or cosmetic dental treatments with Tabby?',
        answer:
          'Yes. Eligible aesthetic and orthodontic dental plans can be divided into 4 interest-free monthly installments with Tabby.',
      },
      {
        question: 'How often should I schedule a dental check-up and cleaning?',
        answer:
          'For most adults and children, a comprehensive examination and professional cleaning every six months keeps enamel and gum health stable.',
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
      'Evidence-based clinical dermatology and personalised non-surgical skin rejuvenation for lasting skin health.',
    description: [
      createSampleParagraph(
        'sample-dermatology-block-1',
        'Led by specialist dermatologists, our Dermatology & Aesthetics department bridges medical skin diagnosis with refined, understated facial rejuvenation.',
      ),
      createSampleParagraph(
        'sample-dermatology-block-2',
        'We treat acne, rosacea, pigmentation, eczema, and hair thinning using clinically validated protocols tailored specifically to the UAE climate and diverse skin phototypes.',
      ),
      createSampleParagraph(
        'sample-dermatology-block-3',
        'Every aesthetic plan prioritizes skin barrier integrity and natural proportion — explained step by step before any procedure begins.',
      ),
    ],
    treatments: [
      'Clinical Dermatology Consultation & Mole Assessment',
      'Medical Acne, Pigmentation & Melasma Protocols',
      'HydraFacial & Medical-Grade Skin Renewal',
      'Skin Boosters & Biorevitalization',
      'PRP & Hair Restoration Therapy',
      'Targeted Chemical Peels & Microneedling',
    ],
    faqs: [
      {
        question: 'Is a specialist consultation included before aesthetic treatments?',
        answer:
          'Every treatment begins with a tailored clinical skin assessment so your dermatologist can recommend safe, appropriate protocols for your skin type.',
      },
      {
        question: 'Are your dermatology treatments suitable for all skin tones?',
        answer:
          'Yes. Our dermatologists select laser wavelengths, peel strengths, and topical regimens specifically calibrated for Fitzpatrick skin types I through VI.',
      },
      {
        question: 'How much downtime should I expect after non-surgical skin treatments?',
        answer:
          'Most medical facials and biorevitalization protocols involve minimal to zero downtime, allowing you to return to daily activities the same day.',
      },
      {
        question: 'Can medical dermatology consultations be billed through insurance?',
        answer:
          'Medical skin conditions such as eczema, allergies, infections, and clinical acne are typically eligible under qualifying UAE insurance plans, subject to policy coverage.',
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
      'Continuity of primary medical care, preventive screenings, and chronic condition management for every generation.',
    description: [
      createSampleParagraph(
        'sample-family-block-1',
        'Family Medicine is the cornerstone of coordinated healthcare at 7 Dimensions Medical Centre, offering unhurried consultations for children, adults, and seniors.',
      ),
      createSampleParagraph(
        'sample-family-block-2',
        'From same-day acute illness evaluation to structured annual health screenings, our physicians take time to review laboratory biomarkers, lifestyle factors, and long-term preventive goals.',
      ),
      createSampleParagraph(
        'sample-family-block-3',
        'When specialist input is needed, your family physician coordinates seamlessly with our internal orthopedic, dermatology, diagnostics, and rehabilitation departments.',
      ),
    ],
    treatments: [
      'Comprehensive Annual Health & Executive Check-Ups',
      'Acute Illness & Same-Day Primary Consultations',
      'Chronic Care Management (Hypertension, Diabetes, Thyroid)',
      'Preventive Laboratory Panels & Vitamin Assessments',
      'Vaccinations & Travel Medicine Guidance',
      'Paediatric & Adolescent Wellness Follow-Ups',
    ],
    faqs: [
      {
        question: 'Can I book a same-day Family Medicine appointment?',
        answer:
          'Yes. We reserve daily slots at both Arjan and Jumeirah for urgent primary care consultations — message our branch WhatsApp reception for the earliest opening.',
      },
      {
        question: 'Do you provide comprehensive blood tests and preventive panels?',
        answer:
          'Yes. Your physician can order complete metabolic, hormonal, vitamin, and cardiac risk profiles with thorough post-result follow-up.',
      },
      {
        question: 'Can one physician coordinate care for my whole family?',
        answer:
          'Yes. Continuity of care allows your family doctor to maintain complete context across preventive check-ups, chronic monitoring, and specialist referrals.',
      },
    ],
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
  {
    id: 'sample-service-orthopedic-clinic',
    title: 'Orthopedic Clinic',
    slug: 'orthopedic-clinic',
    category: 'medical',
    summary:
      'Specialist diagnosis and non-surgical or surgical pathways for joint pain, sports injuries, and spine health.',
    description: [],
    treatments: [
      'Joint Pain & Arthritis Evaluation',
      'Sports Injury Assessment & Recovery Planning',
      'Spine, Shoulder & Knee Consultations',
      'Orthobiologic & Targeted Joint Injections',
    ],
    faqs: [],
    mainImage: null,
    branches: SAMPLE_BRANCH_REFS,
    featured: false,
    order: 4,
  },
  {
    id: 'sample-service-obstetrics-gynecology',
    title: 'Obstetrics & Gynecology',
    slug: 'obstetrics-gynecology',
    category: 'medical',
    summary:
      'Discreet, compassionate women’s healthcare spanning routine screenings, prenatal follow-up, and hormonal wellness.',
    description: [],
    treatments: [
      'Well-Woman Preventive Screenings',
      'Antenatal & Postnatal Consultations',
      'Hormonal & Menopause Management',
      'Gynecological Ultrasound & Diagnostics',
    ],
    faqs: [],
    mainImage: null,
    branches: SAMPLE_BRANCH_REFS,
    featured: false,
    order: 5,
  },
  {
    id: 'sample-service-physiotherapy-rehabilitation',
    title: 'Physiotherapy & Rehabilitation',
    slug: 'physiotherapy-rehabilitation',
    category: 'medical',
    summary:
      'One-to-one manual therapy and structured movement rehabilitation to restore mobility, posture, and strength.',
    description: [],
    treatments: [
      'Post-Operative & Sports Injury Rehabilitation',
      'Manual Therapy & Joint Mobilization',
      'Postural Correction & Ergonomic Recovery',
      'Chronic Back & Neck Pain Programmes',
    ],
    faqs: [],
    mainImage: null,
    branches: SAMPLE_BRANCH_REFS,
    featured: false,
    order: 6,
  },
  {
    id: 'sample-service-radiology-department',
    title: 'Radiology Department',
    slug: 'radiology-department',
    category: 'medical',
    summary:
      'Precision diagnostic imaging with low-dose digital protocols and swift specialist reporting for confident clinical decisions.',
    description: [],
    treatments: [
      'Digital X-Ray & Musculoskeletal Imaging',
      'Diagnostic Ultrasound Studies',
      'Dental OPG & CBCT Imaging',
      'Coordinated Same-Day Physician Reporting',
    ],
    faqs: [],
    mainImage: null,
    branches: ARJAN_BRANCH_REFS,
    featured: false,
    order: 7,
  },
  {
    id: 'sample-service-chiropractic-treatment',
    title: 'Chiropractic Treatment',
    slug: 'chiropractic-treatment',
    category: 'medical',
    summary:
      'Evidence-informed spinal adjustments and neuromuscular care to relieve tension, sciatica, and mechanical stiffness.',
    description: [],
    treatments: [
      'Spinal Alignment & Mobility Assessment',
      'Gentle Chiropractic Adjustments',
      'Sciatica & Cervical Tension Care',
    ],
    faqs: [],
    mainImage: null,
    branches: ARJAN_BRANCH_REFS,
    featured: false,
    order: 8,
  },
  {
    id: 'sample-service-speech-language-therapy',
    title: 'Speech & Language Therapy',
    slug: 'speech-language-therapy',
    category: 'medical',
    summary:
      'Supportive paediatric and adult speech, articulation, and communication programmes tailored to individual milestones.',
    description: [],
    treatments: [
      'Early Childhood Speech & Language Assessments',
      'Articulation & Fluency Therapy',
      'Bilingual Communication Development Support',
    ],
    faqs: [],
    mainImage: null,
    branches: SAMPLE_BRANCH_REFS,
    featured: false,
    order: 9,
  },
  {
    id: 'sample-service-diet-nutrition',
    title: 'Diet & Nutrition',
    slug: 'diet-nutrition',
    category: 'medical',
    summary:
      'Clinical nutrition counselling grounded in metabolic biomarkers for sustainable weight, digestive, and hormonal balance.',
    description: [],
    treatments: [
      'Personalised Clinical Meal Planning',
      'Metabolic & Body Composition Assessments',
      'Medical Nutrition for Diabetes, PCOS & Gut Health',
    ],
    faqs: [],
    mainImage: null,
    branches: SAMPLE_BRANCH_REFS,
    featured: false,
    order: 10,
  },
  {
    id: 'sample-service-acupuncture-clinic',
    title: 'Acupuncture Clinic',
    slug: 'acupuncture-clinic',
    category: 'medical',
    summary:
      'Licensed traditional Chinese medicine and medical acupuncture supporting pain relief, stress recovery, and sleep quality.',
    description: [],
    treatments: [
      'Musculoskeletal & Migraine Relief Acupuncture',
      'Stress, Sleep & Nervous System Balance',
      'Integrative Chinese Medicine Consultation',
    ],
    faqs: [],
    mainImage: null,
    branches: SAMPLE_BRANCH_REFS,
    featured: false,
    order: 11,
  },
  {
    id: 'sample-service-hijama-therapy',
    title: 'Hijama Therapy',
    slug: 'hijama-therapy',
    category: 'medical',
    summary:
      'Sterile, DHA-compliant therapeutic wet and dry cupping performed in private clinical suites by qualified practitioners.',
    description: [],
    treatments: [
      'Clinical Wet Cupping (Hijama) Therapy',
      'Dry & Myofascial Decompression Cupping',
      'Pre-Session Medical Screening & Aftercare',
    ],
    faqs: [],
    mainImage: null,
    branches: SAMPLE_BRANCH_REFS,
    featured: false,
    order: 12,
  },
  {
    id: 'sample-service-iv-therapy',
    title: 'IV Therapy',
    slug: 'iv-therapy',
    category: 'medical',
    summary:
      'Physician-supervised intravenous hydration, vitamin, and micronutrient infusions formulated after clinical review.',
    description: [],
    treatments: [
      'Immunity & Antioxidant IV Drips',
      'Hydration, Energy & Recovery Infusions',
      'Skin Glow & Glutathione Protocols',
    ],
    faqs: [],
    mainImage: null,
    branches: SAMPLE_BRANCH_REFS,
    featured: false,
    order: 13,
  },
  {
    id: 'sample-service-aesthetic-clinic',
    title: 'Aesthetic Clinic',
    slug: 'aesthetic-clinic',
    category: 'aesthetics',
    summary:
      'Subtle, proportion-led non-surgical facial harmonisation and regenerative aesthetic protocols.',
    description: [],
    treatments: [
      'Facial Harmonisation & Consultation',
      'Collagen-Stimulating Bioremodelling',
      'Non-Surgical Skin Tightening',
      'Under-Eye & Neck Rejuvenation',
    ],
    faqs: [],
    mainImage: null,
    branches: JUMEIRAH_BRANCH_REFS,
    featured: false,
    order: 14,
  },
  {
    id: 'sample-service-laser-hair-removal',
    title: 'Laser Hair Removal',
    slug: 'laser-hair-removal',
    category: 'aesthetics',
    summary:
      'Medical-grade dual-wavelength laser hair reduction designed for comfort and safety across all skin tones.',
    description: [],
    treatments: [
      'Full-Body & Targeted Area Laser Sessions',
      'Cooling Comfort Protocols for Sensitive Skin',
      'Pre-Treatment Patch Test & Skin Typing',
    ],
    faqs: [],
    mainImage: null,
    branches: SAMPLE_BRANCH_REFS,
    featured: false,
    order: 15,
  },
  {
    id: 'sample-service-skin-care-treatments',
    title: 'Skin Care Treatments',
    slug: 'skin-care-treatments',
    category: 'aesthetics',
    summary:
      'Customised clinical facials, barrier repair therapies, and gentle resurfacing for clear, luminous skin.',
    description: [],
    treatments: [
      'Clinical Deep Cleansing & Barrier Facials',
      'HydraFacial & Lymphatic Drainage',
      'LED Phototherapy & Calming Protocols',
      'Personalised Home Skincare Regimens',
    ],
    faqs: [],
    mainImage: null,
    branches: SAMPLE_BRANCH_REFS,
    featured: false,
    order: 16,
  },
  {
    id: 'sample-service-plastic-facial-surgery',
    title: 'Plastic & Facial Surgery',
    slug: 'plastic-facial-surgery',
    category: 'aesthetics',
    summary:
      'Private specialist consultations for reconstructive and refined facial or body surgical procedures with accredited care.',
    description: [],
    treatments: [
      'Private Specialist Surgical Consultation',
      'Facial Contour & Eyelid Rejuvenation Planning',
      'Post-Procedure Clinical Follow-Up Care',
    ],
    faqs: [],
    mainImage: null,
    branches: JUMEIRAH_BRANCH_REFS,
    featured: false,
    order: 17,
  },
];

const SAMPLE_SERVICE_REFS: readonly ServiceRef[] = SAMPLE_SERVICES.map(
  ({ id, title, slug, category }) => ({ id, title, slug, category }),
);

function pickSampleServiceRefs(slugs: readonly string[]): readonly ServiceRef[] {
  const slugSet = new Set(slugs);
  return SAMPLE_SERVICE_REFS.filter((service) => slugSet.has(service.slug));
}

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
    specialties: pickSampleServiceRefs(['dental-care']),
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
    specialties: pickSampleServiceRefs([
      'dermatology-aesthetics',
      'skin-care-treatments',
      'laser-hair-removal',
    ]),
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
    specialties: pickSampleServiceRefs(['dental-care']),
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
    specialties: pickSampleServiceRefs([
      'orthopedic-clinic',
      'physiotherapy-rehabilitation',
    ]),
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
    specialties: pickSampleServiceRefs(['acupuncture-clinic', 'hijama-therapy']),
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
    specialties: pickSampleServiceRefs(['dental-care']),
    branches: SAMPLE_BRANCH_REFS,
    languages: ['English', 'Arabic'],
    bio: 'General and preventive dentist committed to calm, comfortable clinical visits for adults and families.',
    order: 6,
    active: true,
  },
  {
    id: 'sample-doctor-jamil-ahmad',
    name: 'Dr. Jamil Ahmad',
    slug: 'dr-jamil-ahmad',
    photo: {
      url: DOCTOR_PORTRAIT_ASSETS.jamilAhmad,
      alt: 'Portrait of Dr. Jamil Ahmad, Specialist Obstetrician and Gynecologist at 7 Dimensions Medical Centre',
      width: 480,
      height: 600,
      hotspot: null,
      crop: null,
      assetRef: null,
    },
    role: 'Specialist Obstetrician & Gynecologist',
    specialties: pickSampleServiceRefs(['obstetrics-gynecology']),
    branches: SAMPLE_BRANCH_REFS,
    languages: ['English', 'Arabic'],
    bio: 'Specialist obstetrician and gynecologist providing attentive women’s health consultations, antenatal follow-up, and preventive gynecological care.',
    order: 7,
    active: true,
  },
  {
    id: 'sample-doctor-aspasia-michalopoulou',
    name: 'Dr. Aspasia Michalopoulou',
    slug: 'dr-aspasia-michalopoulou',
    photo: {
      url: DOCTOR_PORTRAIT_ASSETS.aspasiaMichalopoulou,
      alt: 'Portrait of Dr. Aspasia Michalopoulou, Consultant Obstetrician and Gynecologist at 7 Dimensions Medical Centre',
      width: 480,
      height: 600,
      hotspot: null,
      crop: null,
      assetRef: null,
    },
    role: 'Consultant Obstetrician & Gynecologist',
    specialties: pickSampleServiceRefs(['obstetrics-gynecology']),
    branches: JUMEIRAH_BRANCH_REFS,
    languages: ['English', 'Greek'],
    bio: 'Consultant obstetrician and gynecologist offering personalised women’s healthcare, well-woman screenings, and compassionate prenatal guidance.',
    order: 8,
    active: true,
  },
  {
    id: 'sample-doctor-nycole-echeverry-alvis',
    name: 'Dr. Nycole Echeverry Alvis',
    slug: 'dr-nycole-echeverry-alvis',
    photo: {
      url: DOCTOR_PORTRAIT_ASSETS.nycoleEcheverryAlvis,
      alt: 'Portrait of Dr. Nycole Echeverry Alvis, Plastic Surgeon and Aesthetic specialist at 7 Dimensions Medical Centre',
      width: 480,
      height: 600,
      hotspot: null,
      crop: null,
      assetRef: null,
    },
    role: 'Plastic Surgeon & Aesthetic',
    specialties: pickSampleServiceRefs([
      'plastic-facial-surgery',
      'aesthetic-clinic',
    ]),
    branches: JUMEIRAH_BRANCH_REFS,
    languages: ['English', 'Spanish'],
    bio: 'Plastic and aesthetic surgeon focused on natural facial proportion, refined surgical planning, and discreet regenerative aesthetics.',
    order: 9,
    active: true,
  },
  {
    id: 'sample-doctor-naseeb-khudair',
    name: 'Dr. Naseeb Khudair',
    slug: 'dr-naseeb-khudair',
    photo: {
      url: DOCTOR_PORTRAIT_ASSETS.naseebKhudair,
      alt: 'Portrait of Dr. Naseeb Khudair, Aesthetic, Restorative and Implant Dentist at 7 Dimensions Medical Centre',
      width: 480,
      height: 600,
      hotspot: null,
      crop: null,
      assetRef: null,
    },
    role: 'Aesthetic, Restorative & Implant Dentist',
    specialties: pickSampleServiceRefs(['dental-care']),
    branches: SAMPLE_BRANCH_REFS,
    languages: ['English', 'Arabic'],
    bio: 'Aesthetic, restorative, and implant dentist delivering durable functional rehabilitation and conservative smile restoration.',
    order: 10,
    active: true,
  },
  {
    id: 'sample-doctor-salma',
    name: 'Dr. Salma',
    slug: 'dr-salma',
    photo: {
      url: DOCTOR_PORTRAIT_ASSETS.salma,
      alt: 'Portrait of Dr. Salma, Orthodontics specialist at 7 Dimensions Medical Centre',
      width: 480,
      height: 600,
      hotspot: null,
      crop: null,
      assetRef: null,
    },
    role: 'Orthodontics',
    specialties: pickSampleServiceRefs(['dental-care']),
    branches: SAMPLE_BRANCH_REFS,
    languages: ['English', 'Arabic'],
    bio: 'Orthodontic clinician specializing in clear aligner therapy, interceptive paediatric alignment, and balanced bite correction.',
    order: 11,
    active: true,
  },
  {
    id: 'sample-doctor-maya-marouf',
    name: 'Dr. Maya Marouf',
    slug: 'dr-maya-marouf',
    photo: {
      url: DOCTOR_PORTRAIT_ASSETS.mayaMarouf,
      alt: 'Portrait of Dr. Maya Marouf, Aesthetician at 7 Dimensions Medical Centre',
      width: 480,
      height: 600,
      hotspot: null,
      crop: null,
      assetRef: null,
    },
    role: 'Aesthetician',
    specialties: pickSampleServiceRefs([
      'aesthetic-clinic',
      'skin-care-treatments',
      'laser-hair-removal',
    ]),
    branches: SAMPLE_BRANCH_REFS,
    languages: ['English', 'Arabic'],
    bio: 'Clinical aesthetician dedicated to barrier-first facial rejuvenation, tailored medical skincare protocols, and safe laser hair reduction.',
    order: 12,
    active: true,
  },
  {
    id: 'sample-doctor-grece-el-asmar',
    name: 'Grece El Asmar',
    slug: 'grece-el-asmar',
    photo: {
      url: DOCTOR_PORTRAIT_ASSETS.greceElAsmar,
      alt: 'Portrait of Grece El Asmar, Senior Physiotherapist and Personal Trainer at 7 Dimensions Medical Centre',
      width: 480,
      height: 600,
      hotspot: null,
      crop: null,
      assetRef: null,
    },
    role: 'Senior Physiotherapist & Personal Trainer',
    specialties: pickSampleServiceRefs(['physiotherapy-rehabilitation']),
    branches: SAMPLE_BRANCH_REFS,
    languages: ['English', 'Arabic', 'French'],
    bio: 'Senior physiotherapist combining hands-on manual therapy with structured movement rehabilitation for lasting mobility and injury recovery.',
    order: 13,
    active: true,
  },
  {
    id: 'sample-doctor-janice',
    name: 'Dr. Janice',
    slug: 'dr-janice',
    photo: {
      url: DOCTOR_PORTRAIT_ASSETS.janice,
      alt: 'Portrait of Dr. Janice, Chiropractor at 7 Dimensions Medical Centre',
      width: 480,
      height: 600,
      hotspot: null,
      crop: null,
      assetRef: null,
    },
    role: 'Chiropractor',
    specialties: pickSampleServiceRefs(['chiropractic-treatment']),
    branches: ARJAN_BRANCH_REFS,
    languages: ['English'],
    bio: 'Chiropractor providing gentle spinal adjustments, postural evaluation, and evidence-informed relief for neck, back, and joint tension.',
    order: 14,
    active: true,
  },
  {
    id: 'sample-doctor-sumaya',
    name: 'Dr. Sumaya',
    slug: 'dr-sumaya',
    photo: {
      url: DOCTOR_PORTRAIT_ASSETS.sumaya,
      alt: 'Portrait of Dr. Sumaya, Chiropractic specialist at 7 Dimensions Medical Centre',
      width: 480,
      height: 600,
      hotspot: null,
      crop: null,
      assetRef: null,
    },
    role: 'Chiropractic',
    specialties: pickSampleServiceRefs(['chiropractic-treatment']),
    branches: ARJAN_BRANCH_REFS,
    languages: ['English', 'Arabic'],
    bio: 'Chiropractic clinician focused on neuromuscular alignment, sciatica management, and restorative everyday ergonomics.',
    order: 15,
    active: true,
  },
  {
    id: 'sample-doctor-maysa-nofal',
    name: 'Ms. Maysa Nofal',
    slug: 'ms-maysa-nofal',
    photo: {
      url: DOCTOR_PORTRAIT_ASSETS.maysaNofal,
      alt: 'Portrait of Ms. Maysa Nofal, Speech and Language Therapist at 7 Dimensions Medical Centre',
      width: 480,
      height: 600,
      hotspot: null,
      crop: null,
      assetRef: null,
    },
    role: 'Speech and Language Therapist',
    specialties: pickSampleServiceRefs(['speech-language-therapy']),
    branches: SAMPLE_BRANCH_REFS,
    languages: ['English', 'Arabic'],
    bio: 'Speech and language therapist supporting children and adults with articulation, fluency, and bilingual communication development.',
    order: 16,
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
  {
    id: 'sample-offer-hydrafacial-renewal',
    title: 'Medical HydraFacial & Skin Renewal',
    slug: 'medical-hydrafacial-skin-renewal',
    description:
      'Sample dermatology package combining a clinical skin assessment, signature HydraFacial, and barrier-calming LED therapy.',
    priceBadge: 'Seasonal Package',
    service: pickSampleServiceRefs(['dermatology-aesthetics'])[0] ?? null,
    branches: JUMEIRAH_BRANCH_REFS,
    startsAt: '2025-01-01T00:00:00.000Z',
    endsAt: '2028-06-30T23:59:59.000Z',
    active: true,
  },
  {
    id: 'sample-offer-family-wellness',
    title: 'Comprehensive Family Wellness Screening',
    slug: 'comprehensive-family-wellness-screening',
    description:
      'Sample preventive care package with a Family Medicine consultation, core metabolic and vitamin laboratory panel, and personalised follow-up review.',
    priceBadge: 'Preventive Care',
    service: pickSampleServiceRefs(['family-medicine'])[0] ?? null,
    branches: ARJAN_BRANCH_REFS,
    startsAt: '2025-01-01T00:00:00.000Z',
    endsAt: '2028-12-31T23:59:59.000Z',
    active: true,
  },
  {
    id: 'sample-offer-expired-winter-checkup',
    title: 'Archived Winter Consultation Package',
    slug: 'archived-winter-consultation-package',
    description:
      'Sample expired seasonal package retained in sample data to verify automatic expiry filtering.',
    priceBadge: 'Expired Sample',
    service: pickSampleServiceRefs(['family-medicine'])[0] ?? null,
    branches: SAMPLE_BRANCH_REFS,
    startsAt: '2024-01-01T00:00:00.000Z',
    endsAt: '2024-12-31T23:59:59.000Z',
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
