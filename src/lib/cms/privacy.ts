import type { Dictionary } from '@/i18n';
import { EDITORIAL_ASSETS } from '@/lib/media/assets';
import type {
  CmsImage,
  Doctor,
  DoctorRef,
  Post,
  ServiceCategory,
} from './types';

const ANONYMIZED_PHOTO_ALT =
  'Clinical specialist at 7 Dimensions Medical Centre in Dubai';
const ANONYMIZED_PHOTO_WIDTH = 1600;
const ANONYMIZED_PHOTO_HEIGHT = 1200;

const DOCTOR_NAME_IN_QUOTE_PATTERN =
  /\bDr\.?\s+[A-Z][a-z'-]+(?:\s+[A-Z][a-z'-]+)*/g;

const ANONYMIZED_TESTIMONIAL_DEPARTMENTS: Readonly<Record<string, string>> = {
  'dr. roaa talal': 'Dental Department',
  'dr. roaa': 'Dental Department',
  'dr. angel mansoor': 'Aesthetic Dentistry',
  'dr. angel': 'Aesthetic Dentistry',
  'dr. juliana': 'Restorative Dentistry',
};

export interface AnonymizedDoctorLookup {
  readonly doctors: readonly Doctor[];
  readonly byRawId: ReadonlyMap<string, Doctor>;
  readonly byRawSlug: ReadonlyMap<string, Doctor>;
  readonly byAnonymizedSlug: ReadonlyMap<string, Doctor>;
}

export function isDoctorAnonymizationEnabled(
  rawValue: string | undefined = process.env.DEMO_ANONYMIZE_DOCTORS,
): boolean {
  const normalized = rawValue?.trim().toLowerCase();
  return normalized === 'true' || normalized === '1';
}

function sortDoctorsDeterministically(
  doctors: readonly Doctor[],
): readonly Doctor[] {
  return [...doctors].sort(
    (a, b) => a.order - b.order || a.id.localeCompare(b.id),
  );
}

function resolveEditorialPhotoUrl(
  category: ServiceCategory | undefined,
): string {
  switch (category) {
    case 'dental':
      return EDITORIAL_ASSETS.specialtyDental;
    case 'aesthetics':
      return EDITORIAL_ASSETS.specialtyDermatology;
    case 'medical':
      return EDITORIAL_ASSETS.specialtyFamily;
    default:
      return EDITORIAL_ASSETS.heroClinic;
  }
}

function buildAnonymizedPhoto(doctor: Doctor): CmsImage {
  const primaryCategory = doctor.specialties[0]?.category;
  return {
    url: resolveEditorialPhotoUrl(primaryCategory),
    alt: ANONYMIZED_PHOTO_ALT,
    width: ANONYMIZED_PHOTO_WIDTH,
    height: ANONYMIZED_PHOTO_HEIGHT,
    hotspot: null,
    crop: null,
    assetRef: null,
  };
}

function formatSpecialtyTitles(titles: readonly string[]): string {
  if (titles.length === 0) {
    return '';
  }

  if (titles.length === 1) {
    return titles[0] ?? '';
  }

  if (titles.length === 2) {
    return `${titles[0]} and ${titles[1]}`;
  }

  const head = titles.slice(0, -1).join(', ');
  const tail = titles[titles.length - 1];
  return `${head}, and ${tail}`;
}

function buildAnonymizedBio(doctor: Doctor): string {
  const roleLabel = doctor.role.trim() || 'Clinical Specialist';
  const specialtyTitles = doctor.specialties
    .map((specialty) => specialty.title.trim())
    .filter((title) => title.length > 0);
  const formattedSpecialties = formatSpecialtyTitles(specialtyTitles);

  const firstParagraph = formattedSpecialties
    ? `DHA-licensed clinical specialist (${roleLabel}) practicing within ${formattedSpecialties} at 7 Dimensions Medical Centre in Dubai, providing attentive, evidence-based consultations and individualized treatment planning.`
    : `DHA-licensed clinical specialist (${roleLabel}) at 7 Dimensions Medical Centre in Dubai, providing attentive, evidence-based consultations and individualized treatment planning.`;

  const secondParagraph =
    'Clinician name, personal credentials, and portrait photography are temporarily anonymized in this private preview environment and will be restored prior to public launch.';

  return `${firstParagraph}\n\n${secondParagraph}`;
}

function createAnonymizedDoctor(doctor: Doctor, slot: number): Doctor {
  const padded = String(slot).padStart(2, '0');
  return {
    ...doctor,
    id: `anon-specialist-${padded}`,
    name: `Clinical Specialist ${padded}`,
    slug: `specialist-${padded}`,
    photo: buildAnonymizedPhoto(doctor),
    bio: buildAnonymizedBio(doctor),
  };
}

export function anonymizeDoctorsList(
  doctors: readonly Doctor[],
): readonly Doctor[] {
  const sorted = sortDoctorsDeterministically(doctors);
  return sorted.map((doctor, index) =>
    createAnonymizedDoctor(doctor, index + 1),
  );
}

export function buildAnonymizedDoctorLookup(
  rawDoctors: readonly Doctor[],
): AnonymizedDoctorLookup {
  const sortedRaw = sortDoctorsDeterministically(rawDoctors);
  const anonymized = sortedRaw.map((doctor, index) =>
    createAnonymizedDoctor(doctor, index + 1),
  );

  const byRawId = new Map<string, Doctor>();
  const byRawSlug = new Map<string, Doctor>();
  const byAnonymizedSlug = new Map<string, Doctor>();

  for (let index = 0; index < sortedRaw.length; index += 1) {
    const rawDoctor = sortedRaw[index];
    const anonymizedDoctor = anonymized[index];
    if (!rawDoctor || !anonymizedDoctor) {
      continue;
    }

    byRawId.set(rawDoctor.id, anonymizedDoctor);
    byRawSlug.set(rawDoctor.slug.trim().toLowerCase(), anonymizedDoctor);
    byAnonymizedSlug.set(anonymizedDoctor.slug, anonymizedDoctor);
  }

  return {
    doctors: anonymized,
    byRawId,
    byRawSlug,
    byAnonymizedSlug,
  };
}

function toDoctorRef(doctor: Doctor): DoctorRef {
  return {
    id: doctor.id,
    name: doctor.name,
    slug: doctor.slug,
    role: doctor.role,
    photo: doctor.photo,
  };
}

export function anonymizePostAuthor(
  post: Post,
  lookup: AnonymizedDoctorLookup,
): Post {
  if (!post.author) {
    return post;
  }

  const matched =
    lookup.byRawId.get(post.author.id) ??
    lookup.byRawSlug.get(post.author.slug.trim().toLowerCase()) ??
    null;

  if (!matched || matched.active === false) {
    return {
      ...post,
      author: null,
    };
  }

  return {
    ...post,
    author: toDoctorRef(matched),
  };
}

function anonymizeTestimonialQuote(quote: string): string {
  return quote.replace(
    DOCTOR_NAME_IN_QUOTE_PATTERN,
    (_match, offset: number, fullString: string) => {
      const prefix = fullString.slice(0, offset);
      const isSentenceStart =
        prefix.trim().length === 0 || /[.!?]\s*$/.test(prefix);
      return isSentenceStart
        ? 'Our dental specialist'
        : 'our dental specialist';
    },
  );
}

function anonymizeTestimonialBranchLabel(branchLabel: string): string {
  const normalized = branchLabel.trim().toLowerCase();
  const mappedDepartment = ANONYMIZED_TESTIMONIAL_DEPARTMENTS[normalized];
  if (mappedDepartment) {
    return mappedDepartment;
  }

  if (/\bdr\.?\s+/i.test(branchLabel)) {
    return 'Clinical Department';
  }

  return branchLabel;
}

export function anonymizeTestimonialsCopy(
  testimonials: Dictionary['home']['testimonials'],
): Dictionary['home']['testimonials'] {
  return {
    ...testimonials,
    items: testimonials.items.map((item) => ({
      ...item,
      quote: anonymizeTestimonialQuote(item.quote),
      branchLabel: anonymizeTestimonialBranchLabel(item.branchLabel),
    })),
  };
}
