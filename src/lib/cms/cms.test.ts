import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildSanityImageUrl } from './image';
import { createCmsFacade } from './index';
import {
  isOfferActiveAt,
  mapBranch,
  mapDoctor,
  mapPost,
  mapService,
  mapSiteSettings,
  sanitizeGoogleMapsEmbedUrl,
  sanitizeHttpsUrl,
} from './mappers';
import { resolveRevalidationTargets } from './revalidation';
import { createSanityCmsProvider } from './sanity.provider';

const ORIGINAL_ENV = {
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
};

afterEach(() => {
  if (ORIGINAL_ENV.projectId === undefined) {
    delete process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  } else {
    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = ORIGINAL_ENV.projectId;
  }

  if (ORIGINAL_ENV.dataset === undefined) {
    delete process.env.NEXT_PUBLIC_SANITY_DATASET;
  } else {
    process.env.NEXT_PUBLIC_SANITY_DATASET = ORIGINAL_ENV.dataset;
  }
});

describe('CMS URL sanitization and mappers', () => {
  it('accepts valid https URLs and rejects javascript:, data:, http:, and malformed URLs', () => {
    expect(sanitizeHttpsUrl('https://tabby.ai/en-AE')).toBe(
      'https://tabby.ai/en-AE',
    );
    expect(sanitizeHttpsUrl('  https://7dmc.ae/locations  ')).toBe(
      'https://7dmc.ae/locations',
    );

    expect(sanitizeHttpsUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeHttpsUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(sanitizeHttpsUrl('http://7dmc.ae')).toBeNull();
    expect(sanitizeHttpsUrl('not-a-valid-url')).toBeNull();
    expect(sanitizeHttpsUrl('')).toBeNull();
    expect(sanitizeHttpsUrl(null)).toBeNull();
  });

  it('restricts branch.embedUrl strictly to trusted Google Maps embed hosts', () => {
    expect(
      sanitizeGoogleMapsEmbedUrl('https://www.google.com/maps/embed?pb=123'),
    ).toBe('https://www.google.com/maps/embed?pb=123');

    expect(
      sanitizeGoogleMapsEmbedUrl('https://maps.google.com/maps?q=Dubai&output=embed'),
    ).toBe('https://maps.google.com/maps?q=Dubai&output=embed');

    expect(
      sanitizeGoogleMapsEmbedUrl('https://evil.example.com/maps/embed?pb=123'),
    ).toBeNull();
    expect(
      sanitizeGoogleMapsEmbedUrl('https://maps.google.com.evil.com/?q=Dubai'),
    ).toBeNull();
    expect(
      sanitizeGoogleMapsEmbedUrl('https://www.google.com/search?q=Dubai'),
    ).toBeNull();
    expect(
      sanitizeGoogleMapsEmbedUrl('http://www.google.com/maps/embed?pb=123'),
    ).toBeNull();
    expect(sanitizeGoogleMapsEmbedUrl('javascript:alert(1)')).toBeNull();
  });

  it('sanitizes untrusted URLs inside mapped SiteSettings, Branch, and Post Portable Text', () => {
    const settings = mapSiteSettings({
      officialName: '7 Dimensions Medical Centre',
      shortName: '7DMC',
      globalPhones: ['+971 4 000 0001'],
      tabbyUrl: 'javascript:alert(1)',
      socialLinks: [
        { platform: 'instagram', url: 'https://www.instagram.com/7dmc' },
        { platform: 'facebook', url: 'http://insecure.example.com' },
      ],
    });

    expect(settings?.tabbyUrl).toBeNull();
    expect(settings?.socialLinks).toEqual([
      { platform: 'instagram', url: 'https://www.instagram.com/7dmc' },
    ]);

    const branch = mapBranch({
      _id: 'branch-1',
      name: 'Arjan',
      slug: 'arjan',
      address: 'Arjan, Dubai',
      map: {
        latitude: 25.06,
        longitude: 55.24,
        embedUrl: 'https://untrusted.example/embed',
      },
      phones: ['+971 4 000 0001'],
      whatsappNumber: '+971500000001',
      hours: [{ days: 'Daily', hours: '09:00 - 21:00' }],
      active: true,
    });

    expect(branch?.map.embedUrl).toBeNull();

    const post = mapPost({
      _id: 'post-1',
      title: 'Preventive Care',
      slug: 'preventive-care',
      excerpt: 'Summary',
      publishedAt: '2026-02-01T10:00:00.000Z',
      readTimeMinutes: 0,
      body: [
        {
          _type: 'block',
          markDefs: [
            { _key: 'bad', _type: 'link', href: 'javascript:alert(1)' },
            { _key: 'good', _type: 'link', href: 'https://7dmc.ae' },
          ],
        },
      ],
    });

    expect(post?.readTimeMinutes).toBe(1);
    const markDefs = post?.body[0]?.markDefs as Array<{ href: string | null }>;
    expect(markDefs[0]?.href).toBeNull();
    expect(markDefs[1]?.href).toBe('https://7dmc.ae/');
  });

  it('normalizes doctor areasOfExpertise and defaults cleanly to [] when omitted in Sanity', () => {
    const withExpertise = mapDoctor({
      _id: 'seed-doctor-dr-angel-mansoor',
      name: 'Dr. Angel Mansoor',
      slug: 'dr-angel-mansoor',
      role: 'Aesthetic Dentist & Invisalign',
      areasOfExpertise: [
        '  Porcelain Veneers  ',
        '',
        '   ',
        42,
        null,
        'Invisalign® Clear Aligners',
      ],
      languages: ['English', 'Arabic'],
      bio: 'Aesthetic dentist.',
      order: 3,
      active: true,
    });

    expect(withExpertise?.areasOfExpertise).toEqual([
      'Porcelain Veneers',
      'Invisalign® Clear Aligners',
    ]);

    const legacyDoctor = mapDoctor({
      _id: 'legacy-doctor-1',
      name: 'Dr. Legacy Specialist',
      slug: 'dr-legacy-specialist',
      role: 'Consultant',
      languages: ['English'],
      bio: 'Published before areasOfExpertise existed.',
      order: 1,
      active: true,
    });

    expect(legacyDoctor?.areasOfExpertise).toEqual([]);
  });

  it('maps service treatmentDetails, deduplicates case-insensitively, derives treatments, and falls back cleanly for legacy services', () => {
    const mapped = mapService({
      _id: 'seed-service-dental-care',
      title: 'Dental Care',
      slug: 'dental-care',
      category: 'dental',
      summary: 'Comprehensive dentistry in Dubai.',
      treatmentDetails: [
        {
          title: '  Teeth Cleaning  ',
          description: '  Scaling and polishing to protect gums.  ',
        },
        null,
        {
          title: '   ',
          description: 'Ignored empty title.',
        },
        {
          title: 'teeth cleaning',
          description: 'Duplicate entry that must be dropped.',
        },
        {
          title: 'Dental Implants',
          description: 'Permanent replacement for missing teeth.',
        },
      ],
      treatments: ['Outdated Legacy Treatment'],
      faqs: [],
      order: 1,
    });

    expect(mapped?.treatmentDetails).toEqual([
      {
        title: 'Teeth Cleaning',
        description: 'Scaling and polishing to protect gums.',
      },
      {
        title: 'Dental Implants',
        description: 'Permanent replacement for missing teeth.',
      },
    ]);
    expect(mapped?.treatments).toEqual(['Teeth Cleaning', 'Dental Implants']);

    const legacyService = mapService({
      _id: 'legacy-service-1',
      title: 'Legacy Service',
      slug: 'legacy-service',
      category: 'medical',
      summary: 'Published before treatmentDetails existed.',
      treatments: ['  Consultation  ', '', 'Follow-Up'],
      faqs: [],
      order: 2,
    });

    expect(legacyService?.treatmentDetails).toEqual([]);
    expect(legacyService?.treatments).toEqual(['Consultation', 'Follow-Up']);
  });
});

describe('Offer validity logic', () => {
  const referenceNow = new Date('2026-06-15T12:00:00.000Z');

  it('returns true only for active offers within their scheduled window', () => {
    expect(
      isOfferActiveAt(
        {
          active: true,
          startsAt: '2026-06-01T00:00:00.000Z',
          endsAt: '2026-06-30T23:59:59.000Z',
        },
        referenceNow,
      ),
    ).toBe(true);

    expect(
      isOfferActiveAt(
        {
          active: true,
          startsAt: null,
          endsAt: null,
        },
        referenceNow,
      ),
    ).toBe(true);
  });

  it('returns false for inactive, not-yet-started, or expired offers', () => {
    expect(
      isOfferActiveAt(
        {
          active: false,
          startsAt: '2026-06-01T00:00:00.000Z',
          endsAt: '2026-06-30T23:59:59.000Z',
        },
        referenceNow,
      ),
    ).toBe(false);

    expect(
      isOfferActiveAt(
        {
          active: true,
          startsAt: '2026-07-01T00:00:00.000Z',
          endsAt: '2026-07-31T23:59:59.000Z',
        },
        referenceNow,
      ),
    ).toBe(false);

    expect(
      isOfferActiveAt(
        {
          active: true,
          startsAt: '2026-05-01T00:00:00.000Z',
          endsAt: '2026-06-14T23:59:59.000Z',
        },
        referenceNow,
      ),
    ).toBe(false);
  });
});

describe('Sanity image URL builder wrapper', () => {
  it('returns null safely when Sanity is unconfigured or asset is missing', () => {
    delete process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
    expect(
      buildSanityImageUrl({
        asset: { _ref: 'image-abc1234567890abcdef-1200x800-jpg' },
      }),
    ).toBeNull();

    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = 'abc12345';
    process.env.NEXT_PUBLIC_SANITY_DATASET = 'production';
    expect(buildSanityImageUrl({ asset: null })).toBeNull();
  });

  it('builds a cdn.sanity.io URL preserving crop and hotspot when configured', () => {
    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = 'abc12345';
    process.env.NEXT_PUBLIC_SANITY_DATASET = 'production';

    const url = buildSanityImageUrl(
      {
        asset: { _ref: 'image-abc1234567890abcdef-1200x800-jpg' },
        hotspot: { x: 0.5, y: 0.3, width: 0.4, height: 0.4 },
        crop: { top: 0.05, bottom: 0.05, left: 0.05, right: 0.05 },
      },
      { width: 600, height: 600, quality: 85 },
    );

    expect(url).not.toBeNull();
    expect(url).toContain('https://cdn.sanity.io/images/abc12345/production/');
    expect(url).toContain('w=600');
    expect(url).toContain('h=600');
    expect(url).toContain('fit=crop');
  });
});

describe('CMS facade fallback and error propagation (R-10)', () => {
  it('uses sample provider tagged with source="sample" when Sanity is not configured', async () => {
    const facade = createCmsFacade({
      isConfigured: () => false,
    });

    const branches = await facade.getBranches();
    expect(branches.source).toBe('sample');
    expect(branches.data.map((branch) => branch.name)).toEqual([
      'Arjan',
      'Jumeirah',
    ]);

    const serialized = JSON.stringify(branches.data);
    expect(serialized).not.toContain('Jumeriah');
    expect(serialized).not.toContain('Mircale');
  });

  it('propagates Sanity errors without silently falling back to sample data when configured', async () => {
    const failingClient = {
      fetch: vi.fn().mockRejectedValue(new Error('Sanity upstream timeout')),
    };
    const sanityProvider = createSanityCmsProvider(() => failingClient);
    const facade = createCmsFacade({
      isConfigured: () => true,
      sanityProvider,
    });

    await expect(facade.getBranches()).rejects.toThrow(
      'Sanity upstream timeout',
    );
    expect(failingClient.fetch).toHaveBeenCalledTimes(1);
  });
});

describe('Revalidation target resolution', () => {
  it('accepts allowlisted types and valid slugs while rejecting unknown types or malicious slugs', () => {
    const valid = resolveRevalidationTargets({
      _type: 'post',
      slug: { current: 'dental-care-dubai' },
    });
    expect(valid).toEqual({
      ok: true,
      type: 'post',
      slug: 'dental-care-dubai',
      tags: ['cms:post', 'cms:post:dental-care-dubai'],
      paths: ['/', '/blog', '/blog/dental-care-dubai'],
    });

    expect(resolveRevalidationTargets({ _type: 'unknown' })).toEqual({
      ok: false,
      reason: 'invalid_type',
    });

    expect(
      resolveRevalidationTargets({ _type: 'post', slug: '../etc/passwd' }),
    ).toEqual({
      ok: false,
      reason: 'invalid_slug',
    });
  });
});
