import { afterEach, describe, expect, it } from 'vitest';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import type { Branch, SiteSettings } from '@/lib/cms';
import { resolveSiteUrl, serializeJsonLd } from './helpers';
import {
  STATIC_PUBLIC_SITEMAP_ROUTES,
  buildSitemapEntries,
} from './sitemap';
import { buildMedicalClinicJsonLd } from './structured-data';

const ORIGINAL_ENV = {
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_SANITY_PROJECT_ID: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  NEXT_PUBLIC_SANITY_DATASET: process.env.NEXT_PUBLIC_SANITY_DATASET,
  DEMO_ACCESS_PASSWORD: process.env.DEMO_ACCESS_PASSWORD,
  DEMO_ANONYMIZE_DOCTORS: process.env.DEMO_ANONYMIZE_DOCTORS,
};

afterEach(() => {
  for (const [key, value] of Object.entries(ORIGINAL_ENV)) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
});

describe('robots()', () => {
  it('allows public crawling, blocks /studio and /api/, and advertises the HTTPS sitemap', () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    delete process.env.DEMO_ACCESS_PASSWORD;
    delete process.env.DEMO_ANONYMIZE_DOCTORS;
    const config = robots();

    const rules = Array.isArray(config.rules) ? config.rules : [config.rules];
    expect(rules.length).toBeGreaterThan(0);

    const wildcardRule = rules.find((rule) => rule.userAgent === '*');
    expect(wildcardRule).toBeDefined();
    expect(wildcardRule?.allow).toBe('/');
    expect(wildcardRule?.disallow).toEqual(
      expect.arrayContaining(['/studio', '/studio/', '/api/']),
    );
    expect(config.sitemap).toBe('https://7dmc.ae/sitemap.xml');
  });

  it('uses a valid NEXT_PUBLIC_SITE_URL and rejects non-HTTPS overrides', () => {
    delete process.env.DEMO_ACCESS_PASSWORD;
    delete process.env.DEMO_ANONYMIZE_DOCTORS;
    process.env.NEXT_PUBLIC_SITE_URL = 'https://preview.7dmc.ae/';
    expect(robots().sitemap).toBe('https://preview.7dmc.ae/sitemap.xml');

    process.env.NEXT_PUBLIC_SITE_URL = 'http://insecure.example.com';
    expect(robots().sitemap).toBe('https://7dmc.ae/sitemap.xml');
    expect(resolveSiteUrl('javascript:alert(1)')).toBe('https://7dmc.ae');
  });

  it('blocks all crawling without allow or sitemap when DEMO_ACCESS_PASSWORD is set', () => {
    process.env.DEMO_ACCESS_PASSWORD = 'private-demo-gate-pass';
    const config = robots();

    expect(config).toEqual({
      rules: [
        {
          userAgent: '*',
          disallow: '/',
        },
      ],
    });
    expect(config.sitemap).toBeUndefined();
  });
});

describe('sitemap()', () => {
  it('includes all 10 static routes, 2 branches, 17 specialties, 16 doctors, and blog posts with zero duplicates or private paths', async () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    delete process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
    delete process.env.NEXT_PUBLIC_SANITY_DATASET;
    delete process.env.DEMO_ACCESS_PASSWORD;
    delete process.env.DEMO_ANONYMIZE_DOCTORS;

    const entries = await sitemap();
    const urls = entries.map((entry) => entry.url);
    const uniqueUrls = new Set(urls);

    expect(uniqueUrls.size).toBe(urls.length);
    expect(urls.every((url) => url.startsWith('https://'))).toBe(true);
    expect(
      urls.some((url) => url.includes('/studio') || url.includes('/api/')),
    ).toBe(false);

    // 10 static public routes (including /about)
    expect(STATIC_PUBLIC_SITEMAP_ROUTES).toHaveLength(10);
    expect(uniqueUrls.has('https://7dmc.ae/about')).toBe(true);
    for (const staticRoute of STATIC_PUBLIC_SITEMAP_ROUTES) {
      const expectedUrl =
        staticRoute.path === '/'
          ? 'https://7dmc.ae/'
          : `https://7dmc.ae${staticRoute.path}`;
      expect(uniqueUrls.has(expectedUrl)).toBe(true);
    }

    // Active branches (Arjan & Jumeirah)
    expect(uniqueUrls.has('https://7dmc.ae/locations/arjan')).toBe(true);
    expect(uniqueUrls.has('https://7dmc.ae/locations/jumeirah')).toBe(true);

    // 17 specialties + 16 doctors + sample blog posts
    const serviceUrls = urls.filter((url) =>
      url.startsWith('https://7dmc.ae/services/'),
    );
    const doctorUrls = urls.filter((url) =>
      url.startsWith('https://7dmc.ae/doctors/'),
    );
    const blogUrls = urls.filter((url) =>
      url.startsWith('https://7dmc.ae/blog/'),
    );

    expect(serviceUrls).toHaveLength(17);
    expect(doctorUrls).toHaveLength(16);
    expect(blogUrls.length).toBeGreaterThanOrEqual(1);
  });

  it('tolerates partial CMS rejection without throwing and still returns valid static and surviving dynamic routes', async () => {
    const entries = await buildSitemapEntries({
      siteUrl: 'https://7dmc.ae',
      now: new Date('2026-12-02T00:00:00.000Z'),
      getBranches: async () => ({
        source: 'sample',
        data: [
          {
            id: 'b-arjan',
            name: 'Arjan',
            slug: 'arjan',
            address: 'Al Sayyah Residence, Arjan, Dubai',
            map: { latitude: 25.0604, longitude: 55.2425, embedUrl: null },
            phones: ['+971 4 000 0001'],
            whatsappNumber: '+971500000001',
            hours: [{ days: 'Daily', hours: '09:00 AM – 09:00 PM' }],
            active: true,
          },
        ],
      }),
      getServices: async () => {
        throw new Error('Sanity services timeout');
      },
      getDoctors: async () => {
        throw new Error('Sanity doctors timeout');
      },
      getPosts: async () => ({
        source: 'sample',
        data: [],
      }),
    });

    const urls = entries.map((entry) => entry.url);
    expect(urls).toContain('https://7dmc.ae/');
    expect(urls).toContain('https://7dmc.ae/book');
    expect(urls).toContain('https://7dmc.ae/locations/arjan');
    expect(urls.length).toBe(STATIC_PUBLIC_SITEMAP_ROUTES.length + 1);
  });

  it('emits anonymized /doctors/specialist-01..16 slugs and zero real doctor slugs when DEMO_ANONYMIZE_DOCTORS=true', async () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    delete process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
    delete process.env.NEXT_PUBLIC_SANITY_DATASET;
    delete process.env.DEMO_ACCESS_PASSWORD;
    process.env.DEMO_ANONYMIZE_DOCTORS = 'true';

    const entries = await sitemap();
    const doctorUrls = entries
      .map((entry) => entry.url)
      .filter((url) => url.startsWith('https://7dmc.ae/doctors/'));

    expect(doctorUrls).toHaveLength(16);
    for (let slot = 1; slot <= 16; slot += 1) {
      const padded = String(slot).padStart(2, '0');
      expect(doctorUrls).toContain(`https://7dmc.ae/doctors/specialist-${padded}`);
    }

    const joined = doctorUrls.join('\n').toLowerCase();
    expect(joined).not.toContain('roaa');
    expect(joined).not.toContain('iman');
    expect(joined).not.toContain('angel');
    expect(joined).not.toContain('jamil');
    expect(joined).not.toContain('maysa');
  });
});

describe('buildMedicalClinicJsonLd()', () => {
  const MOCK_SETTINGS: SiteSettings = {
    officialName: '7 Dimensions Medical Centre',
    shortName: '7DMC',
    globalPhones: ['+971 4 000 0001'],
    dhaLicense: 'DHA-123456',
    mohLicense: 'MOH-654321',
    tabbyUrl: 'https://tabby.ai/en-AE',
    socialLinks: [
      {
        platform: 'instagram',
        url: 'https://www.instagram.com/7dimensionsmedicalcentre',
      },
      {
        platform: 'youtube',
        url: 'http://insecure.youtube.com/channel',
      },
      {
        platform: 'x',
        url: 'javascript:alert(1)',
      },
    ],
  };

  const MOCK_BRANCHES: readonly Branch[] = [
    {
      id: 'b-arjan',
      name: 'Arjan',
      slug: 'arjan',
      address: 'Al Sayyah Residence, Arjan, Dubai, UAE',
      map: { latitude: 25.0604, longitude: 55.2425, embedUrl: null },
      phones: ['+971 4 000 0001'],
      whatsappNumber: '+971500000001',
      hours: [{ days: 'Daily', hours: '09:00 AM – 09:00 PM' }],
      active: true,
    },
    {
      id: 'b-jumeirah',
      name: 'Jumeirah',
      slug: 'jumeirah',
      address: 'Jumeirah Road, Jumeirah 1, Dubai, UAE',
      map: { latitude: 25.2285, longitude: 55.2636, embedUrl: null },
      phones: ['+971 4 000 0002'],
      whatsappNumber: '+971500000002',
      hours: [{ days: 'Daily', hours: '09:00 AM – 09:00 PM' }],
      active: true,
    },
    {
      id: 'b-closed',
      name: 'Closed Branch',
      slug: 'closed-branch',
      address: 'Closed',
      map: { latitude: null, longitude: null, embedUrl: null },
      phones: [],
      whatsappNumber: '',
      hours: [],
      active: false,
    },
  ];

  it('generates valid Schema.org MedicalClinic JSON-LD with both branches, DHA/MOH licenses, and HTTPS-only sameAs', () => {
    const schema = buildMedicalClinicJsonLd({
      settings: MOCK_SETTINGS,
      branches: MOCK_BRANCHES,
      siteUrl: 'https://7dmc.ae',
    });

    expect(schema['@context']).toBe('https://schema.org');
    expect(schema['@type']).toBe('MedicalClinic');
    expect(schema.name).toBe('7 Dimensions Medical Centre');
    expect(schema.alternateName).toBe('7DMC');
    expect(schema.email).toBe('info@7dmc.ae');
    expect(schema.logo).toBe('https://7dmc.ae/images/brand/7dmc-logo.svg');
    expect(schema.image).toBe(
      'https://7dmc.ae/images/editorial/hero-clinic.jpg',
    );
    expect(schema.telephone).toBe('+971 4 000 0001');

    // Only validated HTTPS social links
    expect(schema.sameAs).toEqual([
      'https://www.instagram.com/7dimensionsmedicalcentre',
    ]);

    // DHA & MOH licenses
    expect(schema.identifier).toEqual([
      {
        '@type': 'PropertyValue',
        propertyID: 'DHA',
        name: 'Dubai Health Authority (DHA)',
        value: 'DHA-123456',
      },
      {
        '@type': 'PropertyValue',
        propertyID: 'MOH',
        name: 'Ministry of Health and Prevention (MOH)',
        value: 'MOH-654321',
      },
    ]);

    // Active branches only (Arjan & Jumeirah)
    expect(schema.department).toHaveLength(2);
    expect(schema.department?.[0]).toMatchObject({
      '@type': 'MedicalClinic',
      name: '7 Dimensions Medical Centre — Arjan',
      url: 'https://7dmc.ae/locations/arjan',
      telephone: '+971 4 000 0001',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Dubai',
        addressCountry: 'AE',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: 25.0604,
        longitude: 55.2425,
      },
      openingHours: ['Daily 09:00 AM – 09:00 PM'],
    });
    expect(schema.department?.[1]?.name).toBe(
      '7 Dimensions Medical Centre — Jumeirah',
    );
    expect(schema.department?.[1]?.url).toBe(
      'https://7dmc.ae/locations/jumeirah',
    );
  });

  it('escapes script breakout characters safely via serializeJsonLd()', () => {
    const schema = buildMedicalClinicJsonLd({
      settings: {
        ...MOCK_SETTINGS,
        officialName: '7DMC </script><script>alert("xss")</script> & Care',
      },
      branches: MOCK_BRANCHES,
      siteUrl: 'https://7dmc.ae',
    });

    const serialized = serializeJsonLd(schema);
    expect(serialized).not.toContain('</script>');
    expect(serialized).not.toContain('<script>');
    expect(serialized).toContain('\\u003c/script\\u003e');
    expect(serialized).toContain('\\u0026');
    expect(JSON.parse(serialized)).toEqual(schema);
  });
});
