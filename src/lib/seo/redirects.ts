import {
  LEGACY_ARABIC_POST_REDIRECT,
  LEGACY_BLOG_POST_SLUGS,
} from './legacy-post-slugs';

export interface LegacyRedirectRule {
  readonly source: string;
  readonly destination: string;
  readonly permanent: boolean;
}

export interface ResolvedLegacyRedirect {
  readonly destination: string;
  readonly permanent: boolean;
  readonly source: string;
}

const LEGACY_ROOT_PAGE_REDIRECTS: readonly LegacyRedirectRule[] = [
  { source: '/blogs', destination: '/blog', permanent: true },
  { source: '/career', destination: '/careers', permanent: true },
  { source: '/arjan', destination: '/locations/arjan', permanent: true },
  { source: '/jumeirah', destination: '/locations/jumeirah', permanent: true },
  { source: '/insurance-partners', destination: '/insurance', permanent: true },
  { source: '/packages', destination: '/offers', permanent: true },
  { source: '/treatments', destination: '/services', permanent: true },
  { source: '/treatments/:slug', destination: '/services', permanent: true },
  {
    source: '/pediatrics-service',
    destination: '/services/family-medicine',
    permanent: true,
  },
  {
    source: '/gynecology-service',
    destination: '/services/obstetrics-gynecology',
    permanent: true,
  },
  {
    source: '/dental-implant',
    destination: '/services/dental-care',
    permanent: true,
  },
  {
    source: '/metal-tooth-aligner',
    destination: '/services/dental-care',
    permanent: true,
  },
  {
    source: '/about-7-dimensions-medical-centre',
    destination: '/locations',
    permanent: true,
  },
  // Temporary 307 redirect until T-11 creates `/book`; switch destination to `/book` and `permanent: true` in T-11.
  {
    source: '/enquire-now',
    destination: '/#book-cta',
    permanent: false,
  },
] as const;

// Specific department aliases MUST precede the `/medical-services/:slug` wildcard.
const LEGACY_MEDICAL_SERVICE_REDIRECTS: readonly LegacyRedirectRule[] = [
  {
    source: '/medical-services/family-medicine-clinic',
    destination: '/services/family-medicine',
    permanent: true,
  },
  {
    source: '/medical-services/plastic-surgery',
    destination: '/services/plastic-facial-surgery',
    permanent: true,
  },
  {
    source: '/medical-services/dentistry',
    destination: '/services/dental-care',
    permanent: true,
  },
  {
    source: '/medical-services/skin-care-treatments-and-services',
    destination: '/services/skin-care-treatments',
    permanent: true,
  },
  {
    source: '/medical-services/dermatology-and-aesthetics',
    destination: '/services/dermatology-aesthetics',
    permanent: true,
  },
  {
    source: '/medical-services/obstetrics-and-gynecology',
    destination: '/services/obstetrics-gynecology',
    permanent: true,
  },
  {
    source: '/medical-services/speech-language-therapy-clinic',
    destination: '/services/speech-language-therapy',
    permanent: true,
  },
  {
    source: '/medical-services/acupunctur',
    destination: '/services/acupuncture-clinic',
    permanent: true,
  },
  {
    source: '/medical-services',
    destination: '/services',
    permanent: true,
  },
  {
    source: '/medical-services/:slug',
    destination: '/services/:slug',
    permanent: true,
  },
] as const;

// Specific doctor alias MUST precede the `/doctor-profile/:slug` wildcard.
const LEGACY_DOCTOR_PROFILE_REDIRECTS: readonly LegacyRedirectRule[] = [
  {
    source: '/doctor-profile/dr-nycole-echeverry-plastic-surgeon-dubai',
    destination: '/doctors/dr-nycole-echeverry-alvis',
    permanent: true,
  },
  {
    source: '/doctor-profile',
    destination: '/doctors',
    permanent: true,
  },
  {
    source: '/doctor-profile/:slug',
    destination: '/doctors/:slug',
    permanent: true,
  },
] as const;

/**
 * Returns the complete, ordered, auditable Next.js redirect list for legacy WordPress URLs.
 * Every rule targets an internal relative path (never `//` or external origins).
 */
export function buildLegacyRedirects(): LegacyRedirectRule[] {
  const blogPostRedirects: LegacyRedirectRule[] = LEGACY_BLOG_POST_SLUGS.map(
    (slug) => ({
      source: `/${slug}`,
      destination: `/blog/${slug}`,
      permanent: true,
    }),
  );

  // Next.js 16 matches redirect sources against percent-encoded pathnames via path-to-regexp
  // (case-insensitive by default), so using the ASCII percent-encoded slug matches /%d9%85...,
  // /%D9%85..., and Unicode incoming requests without returning 404.
  const arabicPostRedirect: LegacyRedirectRule = {
    source: `/${LEGACY_ARABIC_POST_REDIRECT.encodedSlug}`,
    destination: `/blog/${LEGACY_ARABIC_POST_REDIRECT.destinationSlug}`,
    permanent: true,
  };

  return [
    ...LEGACY_ROOT_PAGE_REDIRECTS,
    ...LEGACY_MEDICAL_SERVICE_REDIRECTS,
    ...LEGACY_DOCTOR_PROFILE_REDIRECTS,
    ...blogPostRedirects,
    arabicPostRedirect,
  ];
}

function normalizePathnameForLookup(rawPathname: string): string {
  const withoutQueryOrHash = rawPathname.split(/[?#]/, 1)[0] ?? '';
  let decoded = withoutQueryOrHash.trim();

  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    // Keep original string if malformed percent-encoding is passed.
  }

  if (!decoded.startsWith('/')) {
    decoded = `/${decoded}`;
  }

  if (decoded.length > 1) {
    decoded = decoded.replace(/\/+$/, '');
  }

  return decoded;
}

/**
 * Evaluates an incoming pathname (encoded or decoded, with or without trailing slash)
 * against `buildLegacyRedirects()` using the same precedence as Next.js.
 */
export function resolveLegacyRedirect(
  pathname: string,
): ResolvedLegacyRedirect | null {
  const normalized = normalizePathnameForLookup(pathname);
  const rules = buildLegacyRedirects();

  for (const rule of rules) {
    if (normalizePathnameForLookup(rule.source) === normalized) {
      return {
        source: rule.source,
        destination: rule.destination,
        permanent: rule.permanent,
      };
    }

    if (rule.source.endsWith('/:slug')) {
      const prefix = rule.source.slice(0, -'/:slug'.length);
      if (normalized.startsWith(`${prefix}/`)) {
        const remainder = normalized.slice(prefix.length + 1);
        if (remainder.length > 0 && !remainder.includes('/')) {
          const resolvedDestination = rule.destination.includes(':slug')
            ? rule.destination.replace(':slug', remainder)
            : rule.destination;
          return {
            source: rule.source,
            destination: resolvedDestination,
            permanent: rule.permanent,
          };
        }
      }
    }
  }

  return null;
}
