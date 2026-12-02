import { describe, expect, it } from 'vitest';
import nextConfig from '../../../next.config';
import {
  LEGACY_ARABIC_POST_REDIRECT,
  LEGACY_BLOG_POST_SLUGS,
} from './legacy-post-slugs';
import { buildLegacyRedirects, resolveLegacyRedirect } from './redirects';

const ACTIVE_APP_ROUTES = [
  '/',
  '/locations',
  '/services',
  '/doctors',
  '/offers',
  '/blog',
  '/insurance',
  '/careers',
  '/book',
  '/studio',
  '/api',
] as const;

describe('next.config.ts SEO redirects integrity and safety', () => {
  it('exposes audited internal-only redirects without duplicates, loops, open redirects, or route collisions', async () => {
    expect(typeof nextConfig.redirects).toBe('function');
    const configuredRedirects = await nextConfig.redirects?.();

    expect(Array.isArray(configuredRedirects)).toBe(true);
    expect(configuredRedirects?.length).toBe(buildLegacyRedirects().length);
    expect(configuredRedirects!.length).toBeGreaterThan(200);
    expect(configuredRedirects!.length).toBeLessThan(1024);

    const seenSources = new Set<string>();
    const activeRouteSet = new Set<string>(ACTIVE_APP_ROUTES);

    for (const rule of configuredRedirects!) {
      expect(rule.source.startsWith('/')).toBe(true);
      expect(rule.source.startsWith('//')).toBe(false);

      // Internal relative destination only (zero open redirects)
      expect(rule.destination.startsWith('/')).toBe(true);
      expect(rule.destination.startsWith('//')).toBe(false);
      expect(rule.destination).not.toMatch(/^https?:/i);

      // Zero duplicate sources
      expect(seenSources.has(rule.source), `Duplicate source: ${rule.source}`).toBe(
        false,
      );
      seenSources.add(rule.source);

      // Zero self-loops
      expect(rule.source).not.toBe(rule.destination);

      // Zero collisions with active Next.js routes
      expect(
        activeRouteSet.has(rule.source),
        `Redirect source collides with active route: ${rule.source}`,
      ).toBe(false);
    }

    // Zero chained loops: no exact destination should also be a redirect source
    for (const rule of configuredRedirects!) {
      const destPathOnly = rule.destination.split(/[?#]/, 1)[0] ?? rule.destination;
      if (!destPathOnly.includes(':slug')) {
        expect(
          seenSources.has(destPathOnly),
          `Chained redirect detected: ${rule.source} -> ${destPathOnly}`,
        ).toBe(false);
      }
    }

    // Verify all 178 ASCII slugs are valid and <= 96 chars
    expect(LEGACY_BLOG_POST_SLUGS).toHaveLength(178);
    for (const slug of LEGACY_BLOG_POST_SLUGS) {
      expect(slug).toMatch(/^[a-z0-9-]+$/);
      expect(slug.length).toBeLessThanOrEqual(96);
    }
  });

  it('redirects legacy root pages with 301 and /enquire-now with temporary 307', () => {
    const permanentCases: ReadonlyArray<readonly [string, string]> = [
      ['/blogs', '/blog'],
      ['/blogs/', '/blog'],
      ['/career', '/careers'],
      ['/arjan', '/locations/arjan'],
      ['/jumeirah', '/locations/jumeirah'],
      ['/insurance-partners', '/insurance'],
      ['/packages', '/offers'],
      ['/treatments', '/services'],
      ['/treatments/invisalign/', '/services'],
      ['/pediatrics-service', '/services/family-medicine'],
      ['/gynecology-service', '/services/obstetrics-gynecology'],
      ['/dental-implant', '/services/dental-care'],
      ['/metal-tooth-aligner', '/services/dental-care'],
      ['/about-7-dimensions-medical-centre', '/locations'],
    ];

    for (const [legacyPath, expectedDestination] of permanentCases) {
      expect(resolveLegacyRedirect(legacyPath)).toMatchObject({
        destination: expectedDestination,
        permanent: true,
      });
    }

    expect(resolveLegacyRedirect('/enquire-now')).toMatchObject({
      destination: '/#book-cta',
      permanent: false,
    });
    expect(resolveLegacyRedirect('/enquire-now/')).toMatchObject({
      destination: '/#book-cta',
      permanent: false,
    });
  });

  it('resolves all 7 /medical-services aliases, errata, and general 1:1 wildcard before fallback', () => {
    const serviceCases: ReadonlyArray<readonly [string, string]> = [
      ['/medical-services/family-medicine-clinic', '/services/family-medicine'],
      ['/medical-services/plastic-surgery', '/services/plastic-facial-surgery'],
      ['/medical-services/dentistry', '/services/dental-care'],
      [
        '/medical-services/skin-care-treatments-and-services',
        '/services/skin-care-treatments',
      ],
      [
        '/medical-services/dermatology-and-aesthetics',
        '/services/dermatology-aesthetics',
      ],
      [
        '/medical-services/obstetrics-and-gynecology',
        '/services/obstetrics-gynecology',
      ],
      [
        '/medical-services/speech-language-therapy-clinic',
        '/services/speech-language-therapy',
      ],
      ['/medical-services/acupunctur', '/services/acupuncture-clinic'],
      ['/medical-services', '/services'],
      ['/medical-services/radiology-department/', '/services/radiology-department'],
    ];

    for (const [legacyPath, expectedDestination] of serviceCases) {
      expect(resolveLegacyRedirect(legacyPath)).toMatchObject({
        destination: expectedDestination,
        permanent: true,
      });
    }
  });

  it('resolves /doctor-profile alias and wildcard accurately', () => {
    expect(
      resolveLegacyRedirect(
        '/doctor-profile/dr-nycole-echeverry-plastic-surgeon-dubai/',
      ),
    ).toMatchObject({
      destination: '/doctors/dr-nycole-echeverry-alvis',
      permanent: true,
    });

    expect(resolveLegacyRedirect('/doctor-profile')).toMatchObject({
      destination: '/doctors',
      permanent: true,
    });

    expect(resolveLegacyRedirect('/doctor-profile/dr-jamil-ahmad/')).toMatchObject({
      destination: '/doctors/dr-jamil-ahmad',
      permanent: true,
    });
  });

  it('resolves audited ASCII blog slugs and the Arabic post 2091 (both encoded and decoded)', async () => {
    const configuredRedirects = await nextConfig.redirects?.();
    const arabicRule = configuredRedirects?.find(
      (rule) => rule.destination === `/blog/${LEGACY_ARABIC_POST_REDIRECT.destinationSlug}`,
    );
    expect(arabicRule).toEqual({
      source: `/${LEGACY_ARABIC_POST_REDIRECT.encodedSlug}`,
      destination: `/blog/${LEGACY_ARABIC_POST_REDIRECT.destinationSlug}`,
      permanent: true,
    });
    expect(arabicRule?.source).toMatch(/^\/[a-z0-9%-]+$/);

    expect(resolveLegacyRedirect('/invisalign-in-dubai')).toMatchObject({
      destination: '/blog/invisalign-in-dubai',
      permanent: true,
    });
    expect(resolveLegacyRedirect('/zoom-teeth-whitening/')).toMatchObject({
      destination: '/blog/zoom-teeth-whitening',
      permanent: true,
    });

    // Encoded form (lowercase & uppercase percent-encoding)
    expect(
      resolveLegacyRedirect(`/${LEGACY_ARABIC_POST_REDIRECT.encodedSlug}`),
    ).toMatchObject({
      destination: `/blog/${LEGACY_ARABIC_POST_REDIRECT.destinationSlug}`,
      permanent: true,
    });
    expect(
      resolveLegacyRedirect(
        `/${LEGACY_ARABIC_POST_REDIRECT.encodedSlug.toUpperCase()}/`,
      ),
    ).toMatchObject({
      destination: `/blog/${LEGACY_ARABIC_POST_REDIRECT.destinationSlug}`,
      permanent: true,
    });

    // Decoded UTF-8 form
    expect(
      resolveLegacyRedirect(`/${LEGACY_ARABIC_POST_REDIRECT.decodedSlug}`),
    ).toMatchObject({
      destination: `/blog/${LEGACY_ARABIC_POST_REDIRECT.destinationSlug}`,
      permanent: true,
    });

    // Active routes are never intercepted
    for (const activeRoute of ACTIVE_APP_ROUTES) {
      expect(resolveLegacyRedirect(activeRoute)).toBeNull();
    }
  });
});
