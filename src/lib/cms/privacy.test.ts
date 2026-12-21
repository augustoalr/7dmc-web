import { describe, expect, it } from 'vitest';
import { getDictionary } from '@/i18n';
import { EDITORIAL_ASSETS } from '@/lib/media/assets';
import { createCmsFacade } from './index';
import {
  anonymizeTestimonialsCopy,
  isDoctorAnonymizationEnabled,
} from './privacy';
import { createSampleCmsProvider } from './sample.provider';
import type { CmsRepository } from './types';

const REAL_DOCTOR_NAME_TOKENS = [
  'Roaa',
  'Iman',
  'Angel',
  'Mohamed',
  'Koutah',
  'Kotkat',
  'Juliana',
  'Jamil',
  'Aspasia',
  'Nycole',
  'Naseeb',
  'Salma',
  'Maya',
  'Grece',
  'Janice',
  'Sumaya',
  'Maysa',
] as const;

describe('isDoctorAnonymizationEnabled()', () => {
  it('enables anonymization only for true or 1 (case-insensitive, trimmed)', () => {
    expect(isDoctorAnonymizationEnabled(undefined)).toBe(false);
    expect(isDoctorAnonymizationEnabled('')).toBe(false);
    expect(isDoctorAnonymizationEnabled('false')).toBe(false);
    expect(isDoctorAnonymizationEnabled('0')).toBe(false);
    expect(isDoctorAnonymizationEnabled('yes')).toBe(false);

    expect(isDoctorAnonymizationEnabled('true')).toBe(true);
    expect(isDoctorAnonymizationEnabled(' TRUE ')).toBe(true);
    expect(isDoctorAnonymizationEnabled('1')).toBe(true);
    expect(isDoctorAnonymizationEnabled(' 1 ')).toBe(true);
  });
});

describe('CMS doctor & post author anonymization', () => {
  it('anonymizes all 16 doctors, ids, slugs, photos, bios, and blog authors with zero real-identity leaks when enabled', async () => {
    const sampleProvider = createSampleCmsProvider();
    const rawDoctors = await sampleProvider.getDoctors();
    const facade = createCmsFacade({
      isConfigured: () => false,
      sampleProvider,
      anonymizeDoctors: () => true,
    });

    const doctorsResult = await facade.getDoctors();
    const postsResult = await facade.getPosts();

    expect(doctorsResult.data).toHaveLength(16);
    expect(postsResult.data.length).toBeGreaterThanOrEqual(1);

    const serializedDoctors = JSON.stringify(doctorsResult.data);
    const serializedAuthors = JSON.stringify(
      postsResult.data.map((post) => post.author),
    );
    const combinedSerialized = `${serializedDoctors}\n${serializedAuthors}`;
    const combinedLower = combinedSerialized.toLowerCase();

    for (const realToken of REAL_DOCTOR_NAME_TOKENS) {
      expect(
        combinedLower,
        `Anonymized payload must not leak "${realToken}"`,
      ).not.toContain(realToken.toLowerCase());
    }

    for (const rawDoctor of rawDoctors) {
      expect(combinedSerialized).not.toContain(rawDoctor.id);
      expect(combinedSerialized).not.toContain(rawDoctor.slug);
    }

    expect(combinedLower).not.toContain('/images/doctors/');
    expect(combinedLower).not.toContain('cdn.sanity.io');

    for (const doctor of doctorsResult.data) {
      expect(doctor.id).toMatch(/^anon-specialist-\d{2}$/);
      expect(doctor.name).toMatch(/^Clinical Specialist \d{2}$/);
      expect(doctor.slug).toMatch(/^specialist-\d{2}$/);
      expect(doctor.bio.toLowerCase()).not.toContain('sample');
      expect(Object.values(EDITORIAL_ASSETS)).toContain(doctor.photo?.url);
    }

    // Real slug must resolve to null (404)
    const byRealSlug = await facade.getDoctorBySlug('dr-roaa-talal');
    expect(byRealSlug.data).toBeNull();

    // Anonymized slug resolves to deterministic anonymized specialist preserving clinical metadata
    const byAnonSlug = await facade.getDoctorBySlug('specialist-01');
    expect(byAnonSlug.data).not.toBeNull();
    expect(byAnonSlug.data?.id).toBe('anon-specialist-01');
    expect(byAnonSlug.data?.name).toBe('Clinical Specialist 01');
    expect(byAnonSlug.data?.slug).toBe('specialist-01');
    expect(byAnonSlug.data?.specialties).toEqual(rawDoctors[0]?.specialties);
    expect(byAnonSlug.data?.areasOfExpertise).toEqual(
      rawDoctors[0]?.areasOfExpertise,
    );
    expect(byAnonSlug.data?.branches).toEqual(rawDoctors[0]?.branches);
    expect(byAnonSlug.data?.languages).toEqual(rawDoctors[0]?.languages);

    // Single post lookup also anonymizes author
    const postDetail = await facade.getPostBySlug(
      'invisalign-vs-porcelain-veneers-dubai',
    );
    expect(postDetail.data?.author).not.toBeNull();
    expect(postDetail.data?.author?.id).toMatch(/^anon-specialist-\d{2}$/);
    expect(postDetail.data?.author?.slug).toMatch(/^specialist-\d{2}$/);
    expect(postDetail.data?.author?.name).toMatch(/^Clinical Specialist \d{2}$/);
  });

  it('falls back safely to author: null on posts when getDoctors() rejects while anonymization is enabled', async () => {
    const sampleProvider = createSampleCmsProvider();
    const failingDoctorsProvider: CmsRepository = {
      ...sampleProvider,
      async getDoctors() {
        throw new Error('Sanity doctors query failed');
      },
    };

    const facade = createCmsFacade({
      isConfigured: () => false,
      sampleProvider: failingDoctorsProvider,
      anonymizeDoctors: () => true,
    });

    const postsResult = await facade.getPosts();
    expect(postsResult.data.length).toBeGreaterThan(0);
    expect(postsResult.data.every((post) => post.author === null)).toBe(true);

    const postBySlug = await facade.getPostBySlug(
      'invisalign-vs-porcelain-veneers-dubai',
    );
    expect(postBySlug.data).not.toBeNull();
    expect(postBySlug.data?.author).toBeNull();
  });

  it('preserves all real doctor profiles and blog authors intact when anonymization is disabled', async () => {
    const facade = createCmsFacade({
      isConfigured: () => false,
      anonymizeDoctors: () => false,
    });

    const doctorsResult = await facade.getDoctors();
    expect(doctorsResult.data[0]?.name).toBe('Dr. Roaa Talal');
    expect(doctorsResult.data[0]?.slug).toBe('dr-roaa-talal');

    const byRealSlug = await facade.getDoctorBySlug('dr-roaa-talal');
    expect(byRealSlug.data?.name).toBe('Dr. Roaa Talal');

    const postDetail = await facade.getPostBySlug(
      'invisalign-vs-porcelain-veneers-dubai',
    );
    expect(postDetail.data?.author?.name).toBe('Dr. Angel Mansoor');
    expect(postDetail.data?.author?.slug).toBe('dr-angel-mansoor');
  });
});

describe('anonymizeTestimonialsCopy()', () => {
  it('removes real doctor names with proper sentence-start capitalization without mutating en.ts dictionary', () => {
    const originalTestimonials = getDictionary('en').home.testimonials;
    const originalSnapshot = JSON.stringify(originalTestimonials);

    const anonymized = anonymizeTestimonialsCopy(originalTestimonials);

    // Original dictionary remains completely untouched
    expect(JSON.stringify(getDictionary('en').home.testimonials)).toBe(
      originalSnapshot,
    );

    const anonymizedSerialized = JSON.stringify(anonymized).toLowerCase();
    expect(anonymizedSerialized).not.toContain('roaa');
    expect(anonymizedSerialized).not.toContain('angel');
    expect(anonymizedSerialized).not.toContain('juliana');

    // Mid-sentence lowercase vs sentence-start uppercase
    const francisco = anonymized.items.find(
      (item) => item.id === 'francisco-lin',
    );
    expect(francisco?.quote).toContain(
      'and our dental specialist was on another level',
    );
    expect(francisco?.branchLabel).toBe('Dental Department');

    const rachel = anonymized.items.find((item) => item.id === 'rachel-braidy');
    expect(rachel?.quote).toContain(
      'at home. Our dental specialist is such a gentle',
    );
    expect(rachel?.branchLabel).toBe('Aesthetic Dentistry');

    const siofradh = anonymized.items.find(
      (item) => item.id === 'siofradh-colleran',
    );
    expect(siofradh?.quote.startsWith('Our dental specialist is a fantastic dentist')).toBe(
      true,
    );
    expect(siofradh?.branchLabel).toBe('Restorative Dentistry');

    // Non-doctor label remains preserved
    const noele = anonymized.items.find((item) => item.id === 'noele-beauty');
    expect(noele?.branchLabel).toBe('7DMC Aesthetics');
  });
});
