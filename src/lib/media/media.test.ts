import { existsSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { createSampleCmsProvider } from '@/lib/cms/sample.provider';
import { ALL_LOCAL_IMAGE_ASSETS } from './assets';
import {
  buildClinicFilmEmbedUrl,
  OFFICIAL_CLINIC_FILM_YOUTUBE_ID,
} from './clinicFilm';

describe('buildClinicFilmEmbedUrl', () => {
  it('builds a youtube-nocookie embed URL for valid YouTube IDs', () => {
    expect(buildClinicFilmEmbedUrl(OFFICIAL_CLINIC_FILM_YOUTUBE_ID)).toBe(
      'https://www.youtube-nocookie.com/embed/ZKTthO4-Dn8?autoplay=1&rel=0',
    );
    expect(buildClinicFilmEmbedUrl('  ZKTthO4-Dn8  ')).toBe(
      'https://www.youtube-nocookie.com/embed/ZKTthO4-Dn8?autoplay=1&rel=0',
    );
  });

  it('rejects empty, malformed, path-traversal, or injection video IDs', () => {
    expect(buildClinicFilmEmbedUrl('')).toBeNull();
    expect(buildClinicFilmEmbedUrl(null)).toBeNull();
    expect(buildClinicFilmEmbedUrl(undefined)).toBeNull();
    expect(buildClinicFilmEmbedUrl('abc')).toBeNull();
    expect(buildClinicFilmEmbedUrl('ZKTthO4-Dn8?evil=1')).toBeNull();
    expect(buildClinicFilmEmbedUrl('ZKTthO4-Dn8/../../etc')).toBeNull();
    expect(
      buildClinicFilmEmbedUrl('https://www.youtube.com/watch?v=ZKTthO4-Dn8'),
    ).toBeNull();
    expect(buildClinicFilmEmbedUrl('javascript:alert(1)')).toBeNull();
  });
});

describe('local public/images assets integrity', () => {
  const publicDir = resolve(process.cwd(), 'public');

  it('verifies every registered local image asset exists on disk and is non-empty', () => {
    expect(ALL_LOCAL_IMAGE_ASSETS.length).toBe(24);

    for (const assetPath of ALL_LOCAL_IMAGE_ASSETS) {
      expect(assetPath.startsWith('/images/')).toBe(true);
      const absolutePath = join(publicDir, assetPath.replace(/^\/+/, ''));
      expect(existsSync(absolutePath), `Missing asset on disk: ${assetPath}`).toBe(
        true,
      );
      expect(
        statSync(absolutePath).size,
        `Empty asset file on disk: ${assetPath}`,
      ).toBeGreaterThan(0);
    }
  });

  it('verifies featured sample CMS services and all doctors reference existing local images with descriptive alt text', async () => {
    const provider = createSampleCmsProvider();
    const [services, doctors] = await Promise.all([
      provider.getServices(),
      provider.getDoctors(),
    ]);

    expect(services).toHaveLength(17);
    const featuredServices = services.filter((service) => service.featured);
    expect(featuredServices).toHaveLength(3);

    for (const service of featuredServices) {
      expect(service.mainImage?.url).toBeTruthy();
    }

    for (const service of services) {
      if (!service.mainImage?.url) {
        continue;
      }

      expect(service.mainImage.alt.trim().length).toBeGreaterThan(10);
      const absolutePath = join(
        publicDir,
        service.mainImage.url.replace(/^\/+/, ''),
      );
      expect(
        existsSync(absolutePath),
        `Missing service image on disk: ${service.mainImage.url}`,
      ).toBe(true);
    }

    expect(doctors).toHaveLength(16);
    for (const doctor of doctors) {
      expect(doctor.photo?.url).toBeTruthy();
      expect(doctor.photo?.alt.trim().length).toBeGreaterThan(10);
      const absolutePath = join(
        publicDir,
        (doctor.photo?.url ?? '').replace(/^\/+/, ''),
      );
      expect(
        existsSync(absolutePath),
        `Missing doctor image on disk: ${doctor.photo?.url}`,
      ).toBe(true);
    }
  });
});
