import { SITE_SETTINGS_DOCUMENT_ID } from '@/sanity/schemaTypes/constants';

const IMAGE_PROJECTION = `{
  asset,
  hotspot,
  crop,
  alt,
  "dimensions": asset->metadata.dimensions{
    width,
    height
  }
}`;

const BRANCH_REF_PROJECTION = `{
  _id,
  name,
  "slug": slug.current
}`;

const SERVICE_REF_PROJECTION = `{
  _id,
  title,
  "slug": slug.current,
  category
}`;

export const SITE_SETTINGS_QUERY = `*[_type == "siteSettings" && _id == "${SITE_SETTINGS_DOCUMENT_ID}"][0]{
  officialName,
  shortName,
  globalPhones,
  dhaLicense,
  mohLicense,
  tabbyUrl,
  socialLinks[]{
    platform,
    url
  }
}`;

export const BRANCHES_QUERY = `*[_type == "branch" && active == true] | order(name asc){
  _id,
  name,
  "slug": slug.current,
  address,
  map{
    latitude,
    longitude,
    embedUrl
  },
  phones,
  whatsappNumber,
  hours[]{
    days,
    hours
  },
  active
}`;

export const SERVICES_QUERY = `*[_type == "service"] | order(order asc, title asc){
  _id,
  title,
  "slug": slug.current,
  category,
  summary,
  description,
  treatmentDetails[]{
    title,
    description
  },
  treatments,
  faqs[]{
    question,
    answer
  },
  mainImage${IMAGE_PROJECTION},
  branches[]->${BRANCH_REF_PROJECTION},
  featured,
  order
}`;

export const SERVICE_BY_SLUG_QUERY = `*[_type == "service" && slug.current == $slug][0]{
  _id,
  title,
  "slug": slug.current,
  category,
  summary,
  description,
  treatmentDetails[]{
    title,
    description
  },
  treatments,
  faqs[]{
    question,
    answer
  },
  mainImage${IMAGE_PROJECTION},
  branches[]->${BRANCH_REF_PROJECTION},
  featured,
  order
}`;

export const DOCTORS_QUERY = `*[_type == "doctor" && active == true] | order(order asc, name asc){
  _id,
  name,
  "slug": slug.current,
  photo${IMAGE_PROJECTION},
  role,
  specialties[]->${SERVICE_REF_PROJECTION},
  areasOfExpertise,
  branches[]->${BRANCH_REF_PROJECTION},
  languages,
  bio,
  order,
  active
}`;

export const DOCTOR_BY_SLUG_QUERY = `*[_type == "doctor" && active == true && slug.current == $slug][0]{
  _id,
  name,
  "slug": slug.current,
  photo${IMAGE_PROJECTION},
  role,
  specialties[]->${SERVICE_REF_PROJECTION},
  areasOfExpertise,
  branches[]->${BRANCH_REF_PROJECTION},
  languages,
  bio,
  order,
  active
}`;

export const OFFERS_QUERY = `*[_type == "offer" && active == true] | order(startsAt desc, title asc){
  _id,
  title,
  "slug": slug.current,
  description,
  priceBadge,
  service->${SERVICE_REF_PROJECTION},
  branches[]->${BRANCH_REF_PROJECTION},
  startsAt,
  endsAt,
  active
}`;

export const INSURANCE_PARTNERS_QUERY = `*[_type == "insurancePartner" && active == true] | order(order asc, name asc){
  _id,
  name,
  logo${IMAGE_PROJECTION},
  coverageTier,
  order,
  active
}`;

export const BLOG_CATEGORIES_QUERY = `*[_type == "blogCategory"] | order(name asc){
  _id,
  name,
  "slug": slug.current,
  description
}`;

export const POSTS_QUERY = `*[_type == "post"] | order(publishedAt desc){
  _id,
  title,
  "slug": slug.current,
  coverImage${IMAGE_PROJECTION},
  excerpt,
  body,
  category->{
    _id,
    name,
    "slug": slug.current,
    description
  },
  author->{
    _id,
    name,
    "slug": slug.current,
    role,
    photo${IMAGE_PROJECTION}
  },
  branches[]->${BRANCH_REF_PROJECTION},
  publishedAt,
  readTimeMinutes,
  seo{
    metaTitle,
    metaDescription
  }
}`;

export const POST_BY_SLUG_QUERY = `*[_type == "post" && slug.current == $slug][0]{
  _id,
  title,
  "slug": slug.current,
  coverImage${IMAGE_PROJECTION},
  excerpt,
  body,
  category->{
    _id,
    name,
    "slug": slug.current,
    description
  },
  author->{
    _id,
    name,
    "slug": slug.current,
    role,
    photo${IMAGE_PROJECTION}
  },
  branches[]->${BRANCH_REF_PROJECTION},
  publishedAt,
  readTimeMinutes,
  seo{
    metaTitle,
    metaDescription
  }
}`;

export const CMS_QUERIES = {
  siteSettings: SITE_SETTINGS_QUERY,
  branch: BRANCHES_QUERY,
  service: SERVICES_QUERY,
  serviceBySlug: SERVICE_BY_SLUG_QUERY,
  doctor: DOCTORS_QUERY,
  doctorBySlug: DOCTOR_BY_SLUG_QUERY,
  offer: OFFERS_QUERY,
  insurancePartner: INSURANCE_PARTNERS_QUERY,
  blogCategory: BLOG_CATEGORIES_QUERY,
  post: POSTS_QUERY,
  postBySlug: POST_BY_SLUG_QUERY,
} as const;
