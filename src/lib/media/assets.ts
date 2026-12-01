export const BRAND_ASSETS = {
  logoHorizontal: '/images/brand/7dmc-logo.svg',
  logoStacked: '/images/brand/7dmc-logo-black.png',
  tabbyCharcoal: '/images/brand/tabby-charcoal.webp',
  insurancePartnersStrip: '/images/brand/insurance-partners.jpg',
} as const;

export const EDITORIAL_ASSETS = {
  heroClinic: '/images/editorial/hero-clinic.jpg',
  specialtyDental: '/images/editorial/specialty-dental.jpg',
  specialtyDermatology: '/images/editorial/specialty-dermatology.jpg',
  specialtyFamily: '/images/editorial/specialty-family.jpg',
} as const;

export const DOCTOR_PORTRAIT_ASSETS = {
  roaaTalal: '/images/doctors/dr-roaa-talal.webp',
  imanFares: '/images/doctors/dr-iman-fares.webp',
  angelMansoor: '/images/doctors/dr-angel-mansoor.webp',
  mohamedKoutah: '/images/doctors/dr-mohamed-koutah.webp',
  samKotkat: '/images/doctors/dr-sam-kotkat.webp',
  juliana: '/images/doctors/dr-juliana.webp',
} as const;

export const ALL_LOCAL_IMAGE_ASSETS: readonly string[] = [
  ...Object.values(BRAND_ASSETS),
  ...Object.values(EDITORIAL_ASSETS),
  ...Object.values(DOCTOR_PORTRAIT_ASSETS),
];
