import { createHash } from 'node:crypto';
import { afterEach, describe, expect, it } from 'vitest';
import {
  EXCLUDED_SAMPLE_OFFER_ID,
  SEED_SAMPLE_WORD_PATTERN,
  buildClinicSeedPlan,
  buildSeedDoctorDraft,
  normalizeDoctorAreasOfExpertise,
  normalizeSeedIdentifier,
  parseSeedCliArgs,
  resolveAndValidateLocalImageFile,
  runClinicSeed,
  validateSeedDocuments,
  type SanitySeedClient,
  type SanitySeedTransaction,
  type SeedFinalDocument,
} from './seed-clinic.ts';
import { CLINIC_DOCTORS } from '../cms/clinic-catalog.data.ts';

const ORIGINAL_WRITE_TOKEN = process.env.SANITY_API_WRITE_TOKEN;

afterEach(() => {
  if (ORIGINAL_WRITE_TOKEN === undefined) {
    delete process.env.SANITY_API_WRITE_TOKEN;
  } else {
    process.env.SANITY_API_WRITE_TOKEN = ORIGINAL_WRITE_TOKEN;
  }
});

function collectAllStringsAndKeys(value: unknown, bucket: string[]): void {
  if (typeof value === 'string') {
    bucket.push(value);
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      collectAllStringsAndKeys(item, bucket);
    }
    return;
  }
  if (typeof value === 'object' && value !== null) {
    for (const [key, nested] of Object.entries(value)) {
      bucket.push(key);
      collectAllStringsAndKeys(nested, bucket);
    }
  }
}

describe('Clinic seed plan (54 deterministic documents & anti-sample hygiene)', () => {
  it('builds exactly 54 deterministic documents passing validateSeedDocuments with zero sample text or null fields', async () => {
    const plan = buildClinicSeedPlan();

    expect(plan.siteSettings._id).toBe('siteSettings');
    expect(plan.branches).toHaveLength(2);
    expect(plan.services).toHaveLength(17);
    expect(plan.doctors).toHaveLength(16);
    expect(plan.offers).toHaveLength(3);
    expect(plan.insurancePartners).toHaveLength(15);

    const total =
      1 +
      plan.branches.length +
      plan.services.length +
      plan.doctors.length +
      plan.offers.length +
      plan.insurancePartners.length;
    expect(total).toBe(54);

    // Expired sample offer must be excluded
    expect(
      plan.offers.some(
        (offer) =>
          offer._id.includes('expired') ||
          offer.slug.current === 'archived-winter-consultation-package' ||
          offer._id === EXCLUDED_SAMPLE_OFFER_ID,
      ),
    ).toBe(false);

    // All 54 documents pass schema + reference + anti-sample validation
    const validation = validateSeedDocuments(plan);
    expect(validation.errors).toEqual([]);
    expect(validation.ok).toBe(true);

    // siteSettings omits dhaLicense and mohLicense completely
    const settingsRecord = plan.siteSettings as unknown as Record<string, unknown>;
    expect('dhaLicense' in settingsRecord).toBe(false);
    expect('mohLicense' in settingsRecord).toBe(false);

    // Offers omit endsAt when absent (never null) and have clean editorial priceBadge
    const dentalOffer = plan.offers.find(
      (offer) => offer.slug.current === 'dental-checkup-polishing-package',
    );
    expect(dentalOffer).toBeDefined();
    expect(dentalOffer?.priceBadge).toBe('Dental Check-Up Package');
    expect('endsAt' in (dentalOffer as unknown as Record<string, unknown>)).toBe(
      false,
    );

    for (const offer of plan.offers) {
      const rec = offer as unknown as Record<string, unknown>;
      expect(rec.endsAt).not.toBeNull();
      expect(rec.startsAt).not.toBeNull();
    }

    // All 16 doctors have a valid sanity.imageHotspot object (never null) and valid areasOfExpertise
    for (const doctor of plan.doctors) {
      expect(doctor.photoPlan.hotspot).not.toBeNull();
      expect(doctor.photoPlan.hotspot._type).toBe('sanity.imageHotspot');
      expect(doctor.photoPlan.alt.trim().length).toBeGreaterThanOrEqual(3);
      expect(doctor.areasOfExpertise.length).toBeGreaterThanOrEqual(3);
      const uniqueAreas = new Set(
        doctor.areasOfExpertise.map((area) => area.trim().toLowerCase()),
      );
      expect(uniqueAreas.size).toBe(doctor.areasOfExpertise.length);
    }

    // All 15 insurance partners have unique normalized IDs and omit logo
    const insuranceIds = new Set(plan.insurancePartners.map((p) => p._id));
    expect(insuranceIds.size).toBe(15);
    for (const partner of plan.insurancePartners) {
      expect(partner._id).toMatch(/^seed-insurance-[a-z0-9-]+$/);
      expect('logo' in (partner as unknown as Record<string, unknown>)).toBe(
        false,
      );
    }

    // Every local image file for services (17) and doctors (16) exists under public/images/
    const repoRoot = process.cwd();
    for (const service of plan.services) {
      expect(service.mainImagePlan.alt.trim().length).toBeGreaterThanOrEqual(3);
      const resolved = await resolveAndValidateLocalImageFile(
        service.mainImagePlan.localAssetPath,
        repoRoot,
      );
      expect(resolved.relativePath.startsWith('public/images/')).toBe(true);
    }
    for (const doctor of plan.doctors) {
      const resolved = await resolveAndValidateLocalImageFile(
        doctor.photoPlan.localAssetPath,
        repoRoot,
      );
      expect(resolved.relativePath.startsWith('public/images/doctors/')).toBe(
        true,
      );
      expect(resolved.contentType).toBe('image/webp');
    }

    // Strict anti-sample assertion across every text value, _key, and property across all 54 docs
    const allStrings: string[] = [];
    collectAllStringsAndKeys(plan, allStrings);
    const sampleMatches = allStrings.filter((entry) =>
      SEED_SAMPLE_WORD_PATTERN.test(entry),
    );
    expect(sampleMatches).toEqual([]);
  });

  it('rejects path traversal, SVG images, and missing files in resolveAndValidateLocalImageFile', async () => {
    const repoRoot = process.cwd();

    await expect(
      resolveAndValidateLocalImageFile('/images/../../package.json', repoRoot),
    ).rejects.toThrow(/path traversal/i);

    await expect(
      resolveAndValidateLocalImageFile('/images/brand/7dmc-logo.svg', repoRoot),
    ).rejects.toThrow(/Unsupported local image extension/i);

    await expect(
      resolveAndValidateLocalImageFile(
        '/images/editorial/does-not-exist.jpg',
        repoRoot,
      ),
    ).rejects.toThrow(/not found on disk/i);

    await expect(
      resolveAndValidateLocalImageFile('src/app/layout.tsx', repoRoot),
    ).rejects.toThrow(/must be located under public\/images\//i);
  });

  it('normalizes insurance identifiers cleanly and rejects invalid CLI flags', () => {
    expect(normalizeSeedIdentifier('GIG Gulf (AXA)')).toBe('gig-gulf-axa');
    expect(normalizeSeedIdentifier('Sukoon (Oman Insurance)')).toBe(
      'sukoon-oman-insurance',
    );

    expect(parseSeedCliArgs([])).toEqual({
      mode: 'dry-run',
      confirmBackup: false,
      confirmRollback: false,
      onlyDoctors: false,
      onlyServices: false,
    });
    expect(parseSeedCliArgs(['--apply', '--confirm-backup'])).toEqual({
      mode: 'apply',
      confirmBackup: true,
      confirmRollback: false,
      onlyDoctors: false,
      onlyServices: false,
    });
    expect(
      parseSeedCliArgs(['--apply', '--confirm-backup', '--only-doctors']),
    ).toEqual({
      mode: 'apply',
      confirmBackup: true,
      confirmRollback: false,
      onlyDoctors: true,
      onlyServices: false,
    });
    expect(parseSeedCliArgs(['--dry-run', '--only-doctors'])).toEqual({
      mode: 'dry-run',
      confirmBackup: false,
      confirmRollback: false,
      onlyDoctors: true,
      onlyServices: false,
    });
    expect(parseSeedCliArgs(['--dry-run', '--only-services'])).toEqual({
      mode: 'dry-run',
      confirmBackup: false,
      confirmRollback: false,
      onlyDoctors: false,
      onlyServices: true,
    });
    expect(
      parseSeedCliArgs(['--apply', '--confirm-backup', '--only-services']),
    ).toEqual({
      mode: 'apply',
      confirmBackup: true,
      confirmRollback: false,
      onlyDoctors: false,
      onlyServices: true,
    });
    expect(() => parseSeedCliArgs(['--unknown'])).toThrow(/Unknown seed CLI/);
    expect(() => parseSeedCliArgs(['--apply', '--rollback'])).toThrow(
      /only one execution mode/,
    );
    expect(() =>
      parseSeedCliArgs(['--rollback', '--confirm-rollback', '--only-doctors']),
    ).toThrow(/Cannot combine --rollback with --only-doctors/);
    expect(() =>
      parseSeedCliArgs(['--rollback', '--confirm-rollback', '--only-services']),
    ).toThrow(/Cannot combine --rollback with --only-services/);
    expect(() =>
      parseSeedCliArgs(['--dry-run', '--only-doctors', '--only-services']),
    ).toThrow(/Cannot combine --only-doctors with --only-services/);
  });

  it('validates complete service content (description, listItem level, treatments uniqueness, and FAQs)', () => {
    const plan = buildClinicSeedPlan();

    // Every bullet listItem block across the 17 services must carry level === 1 for Sanity Studio
    const bulletBlocks = plan.services.flatMap((service) =>
      service.description.filter((block) => block.listItem === 'bullet'),
    );
    expect(bulletBlocks.length).toBeGreaterThan(0);
    expect(bulletBlocks.every((block) => block.level === 1)).toBe(true);

    const emptyDescription = validateSeedDocuments({
      ...plan,
      services: [
        { ...plan.services[0]!, description: [] },
        ...plan.services.slice(1),
      ],
    });
    expect(emptyDescription.ok).toBe(false);
    expect(
      emptyDescription.errors.some((err) => err.includes('description block')),
    ).toBe(true);

    const missingListLevel = validateSeedDocuments({
      ...plan,
      services: [
        {
          ...plan.services[0]!,
          description: [
            {
              _type: 'block',
              _key: 'seed-service-dental-care-block-bullet-invalid',
              style: 'normal',
              listItem: 'bullet',
              markDefs: [],
              children: [
                {
                  _type: 'span',
                  _key: 'seed-service-dental-care-span-invalid',
                  text: 'Missing level bullet item',
                  marks: [],
                },
              ],
            },
          ],
        },
        ...plan.services.slice(1),
      ],
    });
    expect(missingListLevel.ok).toBe(false);
    expect(
      missingListLevel.errors.some((err) => err.includes('level >= 1')),
    ).toBe(true);

    const emptyTreatments = validateSeedDocuments({
      ...plan,
      services: [
        { ...plan.services[0]!, treatments: [] },
        ...plan.services.slice(1),
      ],
    });
    expect(emptyTreatments.ok).toBe(false);
    expect(
      emptyTreatments.errors.some((err) => err.includes('at least 1 treatment')),
    ).toBe(true);

    const duplicateTreatments = validateSeedDocuments({
      ...plan,
      services: [
        {
          ...plan.services[0]!,
          treatments: ['Dental Implants', '  dental implants  '],
        },
        ...plan.services.slice(1),
      ],
    });
    expect(duplicateTreatments.ok).toBe(false);
    expect(
      duplicateTreatments.errors.some((err) =>
        err.includes('duplicate treatment'),
      ),
    ).toBe(true);

    const emptyFaqs = validateSeedDocuments({
      ...plan,
      services: [
        { ...plan.services[0]!, faqs: [] },
        ...plan.services.slice(1),
      ],
    });
    expect(emptyFaqs.ok).toBe(false);
    expect(
      emptyFaqs.errors.some((err) => err.includes('at least 1 FAQ')),
    ).toBe(true);

    const emptyTreatmentDetails = validateSeedDocuments({
      ...plan,
      services: [
        { ...plan.services[0]!, treatmentDetails: [] },
        ...plan.services.slice(1),
      ],
    });
    expect(emptyTreatmentDetails.ok).toBe(false);
    expect(
      emptyTreatmentDetails.errors.some((err) =>
        err.includes('at least 1 treatmentDetails'),
      ),
    ).toBe(true);

    const invalidTreatmentType = validateSeedDocuments({
      ...plan,
      services: [
        {
          ...plan.services[0]!,
          treatmentDetails: [
            {
              ...plan.services[0]!.treatmentDetails[0]!,
              _type: 'wrongType' as unknown as 'treatmentItem',
            },
            ...plan.services[0]!.treatmentDetails.slice(1),
          ],
        },
        ...plan.services.slice(1),
      ],
    });
    expect(invalidTreatmentType.ok).toBe(false);
    expect(
      invalidTreatmentType.errors.some((err) =>
        err.includes('_type="treatmentItem"'),
      ),
    ).toBe(true);

    const emptyTreatmentKey = validateSeedDocuments({
      ...plan,
      services: [
        {
          ...plan.services[0]!,
          treatmentDetails: [
            {
              ...plan.services[0]!.treatmentDetails[0]!,
              _key: '   ',
            },
            ...plan.services[0]!.treatmentDetails.slice(1),
          ],
        },
        ...plan.services.slice(1),
      ],
    });
    expect(emptyTreatmentKey.ok).toBe(false);
    expect(
      emptyTreatmentKey.errors.some((err) => err.includes('non-empty _key')),
    ).toBe(true);

    const shortTreatmentDescription = validateSeedDocuments({
      ...plan,
      services: [
        {
          ...plan.services[0]!,
          treatmentDetails: [
            {
              ...plan.services[0]!.treatmentDetails[0]!,
              description: 'Too short',
            },
            ...plan.services[0]!.treatmentDetails.slice(1),
          ],
        },
        ...plan.services.slice(1),
      ],
    });
    expect(shortTreatmentDescription.ok).toBe(false);
    expect(
      shortTreatmentDescription.errors.some((err) =>
        err.includes('>= 10 characters'),
      ),
    ).toBe(true);

    const duplicateTreatmentDetails = validateSeedDocuments({
      ...plan,
      services: [
        {
          ...plan.services[0]!,
          treatmentDetails: [
            {
              _type: 'treatmentItem',
              _key: 'seed-service-dental-care-treatment-1',
              title: 'Dental Implants',
              description: 'Permanent replacement for missing teeth in Dubai.',
            },
            {
              _type: 'treatmentItem',
              _key: 'seed-service-dental-care-treatment-2',
              title: '  dental implants  ',
              description: 'Duplicate case-insensitive treatment description.',
            },
          ],
          treatments: ['Dental Implants', 'dental implants'],
        },
        ...plan.services.slice(1),
      ],
    });
    expect(duplicateTreatmentDetails.ok).toBe(false);
    expect(
      duplicateTreatmentDetails.errors.some((err) =>
        err.includes('duplicate treatmentDetails title'),
      ),
    ).toBe(true);

    const desyncedTreatments = validateSeedDocuments({
      ...plan,
      services: [
        {
          ...plan.services[0]!,
          treatments: ['Completely Unrelated Treatment'],
        },
        ...plan.services.slice(1),
      ],
    });
    expect(desyncedTreatments.ok).toBe(false);
    expect(
      desyncedTreatments.errors.some((err) =>
        err.includes('synchronized 1:1 with treatmentDetails'),
      ),
    ).toBe(true);
  });

  it('deduplicates areasOfExpertise case-insensitively while preserving order and validates constraints', () => {
    expect(
      normalizeDoctorAreasOfExpertise([
        '  Porcelain Veneers  ',
        '',
        '   ',
        'porcelain veneers',
        'Invisalign® Clear Aligners',
        'INVISALIGN® CLEAR ALIGNERS',
      ]),
    ).toEqual(['Porcelain Veneers', 'Invisalign® Clear Aligners']);

    const draft = buildSeedDoctorDraft({
      ...CLINIC_DOCTORS[0]!,
      areasOfExpertise: [
        '  Root Canal Treatment ',
        'root canal treatment',
        '',
        'Porcelain Veneers',
      ],
    });
    expect(draft.areasOfExpertise).toEqual([
      'Root Canal Treatment',
      'Porcelain Veneers',
    ]);

    const plan = buildClinicSeedPlan();
    const invalidEmpty = validateSeedDocuments({
      ...plan,
      doctors: [
        { ...plan.doctors[0]!, areasOfExpertise: [] },
        ...plan.doctors.slice(1),
      ],
    });
    expect(invalidEmpty.ok).toBe(false);
    expect(
      invalidEmpty.errors.some((err) => err.includes('area of expertise')),
    ).toBe(true);

    const invalidDuplicate = validateSeedDocuments({
      ...plan,
      doctors: [
        {
          ...plan.doctors[0]!,
          areasOfExpertise: ['Porcelain Veneers', 'porcelain veneers'],
        },
        ...plan.doctors.slice(1),
      ],
    });
    expect(invalidDuplicate.ok).toBe(false);
    expect(
      invalidDuplicate.errors.some((err) => err.includes('duplicate areasOfExpertise')),
    ).toBe(true);
  });
});

describe('Clinic seed runner: apply order, SHA-1 deduplication, and safe reverse rollback', () => {
  it('commits documents in strict strong-reference order, deduplicates assets by sha1hash across re-runs, and rolls back safely in reverse order', async () => {
    const storedDocs = new Map<string, Record<string, unknown>>();
    const assetSha1ToId = new Map<string, string>();
    const operationLog: string[] = [];
    const executedQueries: string[] = [];
    let uploadCounter = 0;

    // Seed pre-existing manual documents that MUST NEVER be touched by rollback:
    // 1. Manual docs with misleading names containing "seed"
    storedDocs.set('custom-seed-branch', {
      _id: 'custom-seed-branch',
      _type: 'branch',
      name: 'Manual Branch',
    });
    storedDocs.set('manual-doctor', {
      _id: 'manual-doctor',
      _type: 'doctor',
      name: 'Manual Doctor',
      branches: [{ _type: 'reference', _ref: 'seed-branch-arjan' }],
    });
    // 2. Manual blog post referencing a seeded Arjan-only doctor (so rollback skips that doctor,
    // its Arjan-only service, and Arjan branch, while cleanly deleting Jumeirah branch in reverse order)
    storedDocs.set('manual-blog-post-1', {
      _id: 'manual-blog-post-1',
      _type: 'post',
      author: { _type: 'reference', _ref: 'seed-doctor-dr-janice' },
    });

    const isReferencedByAnyStoredDoc = (targetId: string): boolean => {
      for (const [docId, doc] of storedDocs.entries()) {
        if (docId === targetId) {
          continue;
        }
        const serialized = JSON.stringify(doc);
        if (serialized.includes(`"_ref":"${targetId}"`)) {
          return true;
        }
      }
      return false;
    };

    const fakeSanityClient: SanitySeedClient = {
      async fetch<T>(query: string, params?: Record<string, unknown>): Promise<T> {
        executedQueries.push(query);

        if (
          query.includes('_type == "sanity.imageAsset"') &&
          query.includes('sha1hash == $sha1')
        ) {
          const sha1 = typeof params?.sha1 === 'string' ? params.sha1 : '';
          return (assetSha1ToId.get(sha1) ?? null) as unknown as T;
        }

        const startsWithMatch = query.match(
          /\*\[_type == "([a-zA-Z0-9_]+)" && string::startsWith\(_id, "([a-z0-9-]+)"\)( && count\(\*\[references\(\^\._id\)\]\) == 0)?\]\._id/,
        );

        if (startsWithMatch) {
          const docType = startsWithMatch[1];
          const prefix = startsWithMatch[2] ?? '';
          const requireZeroRefs = Boolean(startsWithMatch[3]);

          const matchedIds = Array.from(storedDocs.values())
            .filter((doc) => {
              const id = typeof doc._id === 'string' ? doc._id : '';
              const type = typeof doc._type === 'string' ? doc._type : '';
              if (type !== docType || !id.startsWith(prefix)) {
                return false;
              }
              if (requireZeroRefs && isReferencedByAnyStoredDoc(id)) {
                return false;
              }
              return true;
            })
            .map((doc) => String(doc._id));

          return matchedIds as unknown as T;
        }

        return [] as unknown as T;
      },
      transaction(): SanitySeedTransaction {
        const queuedOps: {
          readonly kind: 'upsert' | 'delete';
          readonly doc?: SeedFinalDocument;
          readonly id: string;
        }[] = [];

        const tx: SanitySeedTransaction = {
          createOrReplace(doc) {
            queuedOps.push({ kind: 'upsert', doc, id: doc._id });
            return tx;
          },
          delete(documentId) {
            queuedOps.push({ kind: 'delete', id: documentId });
            return tx;
          },
          async commit() {
            for (const op of queuedOps) {
              if (op.kind === 'upsert' && op.doc) {
                operationLog.push(`upsert:${op.doc._type}:${op.id}`);
                storedDocs.set(
                  op.id,
                  op.doc as unknown as Record<string, unknown>,
                );
              } else if (op.kind === 'delete') {
                const existing = storedDocs.get(op.id);
                const existingType =
                  typeof existing?._type === 'string'
                    ? existing._type
                    : 'unknown';
                operationLog.push(`delete:${existingType}:${op.id}`);
                storedDocs.delete(op.id);
              }
            }
          },
        };

        return tx;
      },
      assets: {
        async upload(_assetType, body, options) {
          uploadCounter += 1;
          const sha1 = createHash('sha1').update(body).digest('hex');
          const id = `image-seed-asset-${uploadCounter}`;
          assetSha1ToId.set(sha1, id);
          operationLog.push(`upload:${options?.filename ?? 'unknown'}`);
          return { _id: id };
        },
      },
    };

    // 1. First --apply run: uploads 19 unique images (3 service editorial + 16 doctors), reuses 14 in-memory
    const firstApply = await runClinicSeed({
      mode: 'apply',
      confirmBackup: true,
      sanityClient: fakeSanityClient,
    });

    expect(firstApply.mode).toBe('apply');
    expect(firstApply.counts).toEqual({
      siteSettings: 1,
      branches: 2,
      services: 17,
      doctors: 16,
      offers: 3,
      insurancePartners: 15,
      total: 54,
    });
    expect(firstApply.uniqueLocalImagesCount).toBe(19);
    expect(firstApply.uploadedAssetsCount).toBe(19);
    expect(firstApply.reusedAssetsCount).toBe(14);

    // Verify strict strong-reference commit order:
    // siteSettings -> branch -> service -> doctor -> offer -> insurancePartner
    const upsertTypesInOrder = operationLog
      .filter((entry) => entry.startsWith('upsert:'))
      .map((entry) => entry.split(':')[1]);

    const stageOrder = [
      'siteSettings',
      'branch',
      'service',
      'doctor',
      'offer',
      'insurancePartner',
    ] as const;

    let previousLastIndex = -1;
    for (const stage of stageOrder) {
      const firstIdx = upsertTypesInOrder.indexOf(stage);
      const lastIdx = upsertTypesInOrder.lastIndexOf(stage);
      expect(firstIdx).toBeGreaterThan(previousLastIndex);
      expect(lastIdx).toBeGreaterThanOrEqual(firstIdx);
      previousLastIndex = lastIdx;
    }

    // 2. Second --apply run (idempotency check): 0 uploads, all 33 image refs reused via sha1hash query + cache
    operationLog.length = 0;
    const secondApply = await runClinicSeed({
      mode: 'apply',
      confirmBackup: true,
      sanityClient: fakeSanityClient,
    });
    expect(secondApply.uploadedAssetsCount).toBe(0);
    expect(secondApply.reusedAssetsCount).toBe(33);
    expect(operationLog.some((entry) => entry.startsWith('upload:'))).toBe(false);

    // 3. Rollback in strict reverse order using string::startsWith + zero references
    operationLog.length = 0;
    executedQueries.length = 0;

    const rollbackSummary = await runClinicSeed({
      mode: 'rollback',
      confirmRollback: true,
      sanityClient: fakeSanityClient,
    });

    // Zero `_id match` queries allowed
    expect(executedQueries.some((q) => q.includes('_id match'))).toBe(false);

    const expectedRollbackQueries = [
      '*[_type == "offer" && string::startsWith(_id, "seed-offer-") && count(*[references(^._id)]) == 0]._id',
      '*[_type == "insurancePartner" && string::startsWith(_id, "seed-insurance-") && count(*[references(^._id)]) == 0]._id',
      '*[_type == "doctor" && string::startsWith(_id, "seed-doctor-") && count(*[references(^._id)]) == 0]._id',
      '*[_type == "service" && string::startsWith(_id, "seed-service-") && count(*[references(^._id)]) == 0]._id',
      '*[_type == "branch" && string::startsWith(_id, "seed-branch-") && count(*[references(^._id)]) == 0]._id',
    ];
    for (const expectedQuery of expectedRollbackQueries) {
      expect(executedQueries).toContain(expectedQuery);
    }

    // Verify strict reverse delete order across types
    const deletedTypesInOrder = operationLog
      .filter((entry) => entry.startsWith('delete:'))
      .map((entry) => entry.split(':')[1]);

    const reverseStageOrder = [
      'offer',
      'insurancePartner',
      'doctor',
      'service',
      'branch',
    ] as const;

    let prevDeleteLastIdx = -1;
    for (const stage of reverseStageOrder) {
      const firstIdx = deletedTypesInOrder.indexOf(stage);
      const lastIdx = deletedTypesInOrder.lastIndexOf(stage);
      expect(firstIdx).toBeGreaterThan(prevDeleteLastIdx);
      expect(lastIdx).toBeGreaterThanOrEqual(firstIdx);
      prevDeleteLastIdx = lastIdx;
    }

    // Verify counts:
    // - All 3 offers deleted
    // - All 15 insurancePartners deleted
    // - 15 of 16 doctors deleted (dr-janice skipped because manual-blog-post-1 references it)
    // - 16 of 17 services deleted (chiropractic-treatment skipped because dr-janice references it)
    // - 1 of 2 branches deleted (jumeirah deleted cleanly; arjan skipped because manual-doctor + dr-janice + chiropractic-treatment reference it)
    expect(rollbackSummary.deletedCounts).toEqual({
      offers: 3,
      insurancePartners: 15,
      doctors: 15,
      services: 16,
      branches: 1,
    });
    expect(rollbackSummary.skippedReferencedCounts).toEqual({
      offers: 0,
      insurancePartners: 0,
      doctors: 1,
      services: 1,
      branches: 1,
    });

    // siteSettings and manual docs are NEVER deleted
    expect(storedDocs.has('siteSettings')).toBe(true);
    expect(storedDocs.has('custom-seed-branch')).toBe(true);
    expect(storedDocs.has('manual-doctor')).toBe(true);
    expect(storedDocs.has('manual-blog-post-1')).toBe(true);
    expect(storedDocs.has('seed-doctor-dr-janice')).toBe(true);
    expect(storedDocs.has('seed-service-chiropractic-treatment')).toBe(true);
    expect(storedDocs.has('seed-branch-arjan')).toBe(true);
    expect(storedDocs.has('seed-branch-jumeirah')).toBe(false);
  });

  it('deletes all 53 prefixed seed docs when no external references exist while preserving siteSettings', async () => {
    const storedDocs = new Map<string, Record<string, unknown>>();
    const assetSha1ToId = new Map<string, string>();
    let uploadCounter = 0;

    const isReferenced = (targetId: string): boolean => {
      for (const [docId, doc] of storedDocs.entries()) {
        if (docId !== targetId && JSON.stringify(doc).includes(`"_ref":"${targetId}"`)) {
          return true;
        }
      }
      return false;
    };

    const client: SanitySeedClient = {
      async fetch<T>(query: string, params?: Record<string, unknown>): Promise<T> {
        if (query.includes('sha1hash == $sha1')) {
          return (assetSha1ToId.get(String(params?.sha1 ?? '')) ?? null) as unknown as T;
        }
        const match = query.match(
          /\*\[_type == "([a-zA-Z0-9_]+)" && string::startsWith\(_id, "([a-z0-9-]+)"\)( && count\(\*\[references\(\^\._id\)\]\) == 0)?\]\._id/,
        );
        if (match) {
          const [, docType, prefix = '', zeroRefs] = match;
          return Array.from(storedDocs.values())
            .filter((doc) => {
              const id = String(doc._id ?? '');
              if (doc._type !== docType || !id.startsWith(prefix)) {
                return false;
              }
              return !zeroRefs || !isReferenced(id);
            })
            .map((doc) => String(doc._id)) as unknown as T;
        }
        return [] as unknown as T;
      },
      transaction(): SanitySeedTransaction {
        const ops: { kind: 'upsert' | 'delete'; doc?: SeedFinalDocument; id: string }[] = [];
        const tx: SanitySeedTransaction = {
          createOrReplace(doc) {
            ops.push({ kind: 'upsert', doc, id: doc._id });
            return tx;
          },
          delete(id) {
            ops.push({ kind: 'delete', id });
            return tx;
          },
          async commit() {
            for (const op of ops) {
              if (op.kind === 'upsert' && op.doc) {
                storedDocs.set(op.id, op.doc as unknown as Record<string, unknown>);
              } else {
                storedDocs.delete(op.id);
              }
            }
          },
        };
        return tx;
      },
      assets: {
        async upload(_type, body) {
          uploadCounter += 1;
          const sha1 = createHash('sha1').update(body).digest('hex');
          const id = `image-clean-${uploadCounter}`;
          assetSha1ToId.set(sha1, id);
          return { _id: id };
        },
      },
    };

    await runClinicSeed({
      mode: 'apply',
      confirmBackup: true,
      sanityClient: client,
    });
    expect(storedDocs.size).toBe(54);

    const rollback = await runClinicSeed({
      mode: 'rollback',
      confirmRollback: true,
      sanityClient: client,
    });

    expect(rollback.deletedCounts).toEqual({
      offers: 3,
      insurancePartners: 15,
      doctors: 16,
      services: 17,
      branches: 2,
    });
    expect(rollback.skippedReferencedCounts).toEqual({
      offers: 0,
      insurancePartners: 0,
      doctors: 0,
      services: 0,
      branches: 0,
    });
    expect(Array.from(storedDocs.keys())).toEqual(['siteSettings']);
  });
});

describe('Clinic seed security guards (R-11, R-16)', () => {
  it('never leaks SANITY_API_WRITE_TOKEN in dry-run logs, summaries, or thrown errors', async () => {
    const testSecret = 'sk-test-seed-secret-999';
    process.env.SANITY_API_WRITE_TOKEN = testSecret;

    const logs: string[] = [];
    const dryRunSummary = await runClinicSeed({
      mode: 'dry-run',
      logger: {
        info: (msg) => logs.push(msg),
        warn: (msg) => logs.push(msg),
      },
    });

    expect(dryRunSummary.mode).toBe('dry-run');
    expect(dryRunSummary.counts.total).toBe(54);
    expect(dryRunSummary.uniqueLocalImagesCount).toBe(19);

    const combinedDryRunOutput = `${logs.join('\n')}\n${JSON.stringify(dryRunSummary)}`;
    expect(combinedDryRunOutput).not.toContain(testSecret);

    const failingClient: SanitySeedClient = {
      async fetch() {
        throw new Error(
          `401 Unauthorized — Authorization: Bearer ${testSecret}`,
        );
      },
      transaction() {
        throw new Error(`Transaction failed with Bearer ${testSecret}`);
      },
      assets: {
        async upload() {
          throw new Error(`Upload failed with Authorization: Bearer ${testSecret}`);
        },
      },
    };

    try {
      await runClinicSeed({
        mode: 'apply',
        confirmBackup: true,
        sanityClient: failingClient,
      });
      expect.fail('Expected runClinicSeed to throw on failingClient');
    } catch (thrown) {
      const errorText = String(thrown);
      expect(errorText).not.toContain(testSecret);
      expect(errorText).toContain('[REDACTED]');
    }

    try {
      await runClinicSeed({
        mode: 'rollback',
        confirmRollback: true,
        sanityClient: failingClient,
      });
      expect.fail('Expected rollback to throw on failingClient');
    } catch (thrown) {
      const errorText = String(thrown);
      expect(errorText).not.toContain(testSecret);
      expect(errorText).toContain('[REDACTED]');
    }
  });

  it('aborts --apply without --confirm-backup and --rollback without --confirm-rollback with zero Sanity calls', async () => {
    let touchedSanity = false;
    const guardClient: SanitySeedClient = {
      async fetch() {
        touchedSanity = true;
        return [] as never;
      },
      transaction() {
        touchedSanity = true;
        throw new Error('must not touch transaction');
      },
      assets: {
        async upload() {
          touchedSanity = true;
          throw new Error('must not touch upload');
        },
      },
    };

    await expect(
      runClinicSeed({
        mode: 'apply',
        confirmBackup: false,
        sanityClient: guardClient,
      }),
    ).rejects.toThrow(/--confirm-backup/);

    await expect(
      runClinicSeed({
        mode: 'rollback',
        confirmRollback: false,
        sanityClient: guardClient,
      }),
    ).rejects.toThrow(/--confirm-rollback/);

    await expect(
      runClinicSeed({
        mode: 'rollback',
        confirmRollback: true,
        onlyDoctors: true,
        sanityClient: guardClient,
      }),
    ).rejects.toThrow(/Cannot combine --rollback with --only-doctors/);

    await expect(
      runClinicSeed({
        mode: 'rollback',
        confirmRollback: true,
        onlyServices: true,
        sanityClient: guardClient,
      }),
    ).rejects.toThrow(/Cannot combine --rollback with --only-services/);

    await expect(
      runClinicSeed({
        mode: 'dry-run',
        onlyDoctors: true,
        onlyServices: true,
        sanityClient: guardClient,
      }),
    ).rejects.toThrow(/Cannot combine --only-doctors with --only-services/);

    expect(touchedSanity).toBe(false);
  });

  it('supports --dry-run --only-doctors with 16 doctor images, counts.doctors=16, counts.total=16, and zero writes', async () => {
    const summary = await runClinicSeed({
      mode: 'dry-run',
      onlyDoctors: true,
    });

    expect(summary.mode).toBe('dry-run');
    expect(summary.counts).toEqual({
      siteSettings: 0,
      branches: 0,
      services: 0,
      doctors: 16,
      offers: 0,
      insurancePartners: 0,
      total: 16,
    });
    expect(summary.uniqueLocalImagesCount).toBe(16);
    expect(summary.uploadedAssetsCount).toBe(0);
    expect(summary.reusedAssetsCount).toBe(0);
  });

  it('aborts --apply --only-doctors BEFORE uploading any assets if branch or service references are missing in Sanity', async () => {
    const testSecret = 'sk-only-doctors-secret-123';
    process.env.SANITY_API_WRITE_TOKEN = testSecret;

    let uploadCalls = 0;
    let transactionCalls = 0;
    const queriesRun: string[] = [];

    const missingRefClient: SanitySeedClient = {
      async fetch<T>(query: string, params?: Record<string, unknown>): Promise<T> {
        queriesRun.push(query);
        if (query === '*[_id in $ids && _type in ["branch", "service"]]._id') {
          const requestedIds = Array.isArray(params?.ids)
            ? (params.ids as string[])
            : [];
          return requestedIds.filter(
            (id) => id !== 'seed-service-dental-care' && id !== 'seed-branch-arjan',
          ) as unknown as T;
        }
        return [] as unknown as T;
      },
      transaction() {
        transactionCalls += 1;
        throw new Error('must not open transaction when references are missing');
      },
      assets: {
        async upload() {
          uploadCalls += 1;
          throw new Error('must not upload assets when references are missing');
        },
      },
    };

    try {
      await runClinicSeed({
        mode: 'apply',
        confirmBackup: true,
        onlyDoctors: true,
        sanityClient: missingRefClient,
      });
      expect.fail('Expected --apply --only-doctors to abort on missing refs');
    } catch (thrown) {
      const errorText = String(thrown);
      expect(errorText).toContain('seed-branch-arjan');
      expect(errorText).toContain('seed-service-dental-care');
      expect(errorText).not.toContain(testSecret);
    }

    expect(queriesRun).toEqual([
      '*[_id in $ids && _type in ["branch", "service"]]._id',
    ]);
    expect(uploadCalls).toBe(0);
    expect(transactionCalls).toBe(0);
  });

  it('applies ONLY the 16 seed-doctor-* documents in --apply --only-doctors when references exist, without leaking secrets', async () => {
    const testSecret = 'sk-only-doctors-apply-secret-456';
    process.env.SANITY_API_WRITE_TOKEN = testSecret;

    const upsertedDocs: SeedFinalDocument[] = [];
    const assetSha1ToId = new Map<string, string>();
    const logs: string[] = [];
    let uploadCounter = 0;

    const validRefClient: SanitySeedClient = {
      async fetch<T>(query: string, params?: Record<string, unknown>): Promise<T> {
        if (query === '*[_id in $ids && _type in ["branch", "service"]]._id') {
          const requestedIds = Array.isArray(params?.ids)
            ? (params.ids as string[])
            : [];
          return requestedIds as unknown as T;
        }
        if (
          query.includes('_type == "sanity.imageAsset"') &&
          query.includes('sha1hash == $sha1')
        ) {
          const sha1 = typeof params?.sha1 === 'string' ? params.sha1 : '';
          return (assetSha1ToId.get(sha1) ?? null) as unknown as T;
        }
        return [] as unknown as T;
      },
      transaction(): SanitySeedTransaction {
        const queued: SeedFinalDocument[] = [];
        const tx: SanitySeedTransaction = {
          createOrReplace(doc) {
            queued.push(doc);
            return tx;
          },
          delete() {
            throw new Error('must not delete during --apply --only-doctors');
          },
          async commit() {
            upsertedDocs.push(...queued);
          },
        };
        return tx;
      },
      assets: {
        async upload(_assetType, body) {
          uploadCounter += 1;
          const sha1 = createHash('sha1').update(body).digest('hex');
          const id = `image-doctor-only-${uploadCounter}`;
          assetSha1ToId.set(sha1, id);
          return { _id: id };
        },
      },
    };

    const summary = await runClinicSeed({
      mode: 'apply',
      confirmBackup: true,
      onlyDoctors: true,
      sanityClient: validRefClient,
      logger: {
        info: (msg) => logs.push(msg),
        warn: (msg) => logs.push(msg),
      },
    });

    expect(summary.mode).toBe('apply');
    expect(summary.counts).toEqual({
      siteSettings: 0,
      branches: 0,
      services: 0,
      doctors: 16,
      offers: 0,
      insurancePartners: 0,
      total: 16,
    });
    expect(summary.uniqueLocalImagesCount).toBe(16);
    expect(summary.uploadedAssetsCount).toBe(16);
    expect(summary.reusedAssetsCount).toBe(0);

    expect(upsertedDocs).toHaveLength(16);
    expect(upsertedDocs.every((doc) => doc._type === 'doctor')).toBe(true);
    expect(
      upsertedDocs.every((doc) => doc._id.startsWith('seed-doctor-')),
    ).toBe(true);
    for (const doc of upsertedDocs) {
      if (doc._type === 'doctor') {
        expect(doc.areasOfExpertise.length).toBeGreaterThanOrEqual(3);
      }
    }

    const combinedOutput = `${logs.join('\n')}\n${JSON.stringify(summary)}`;
    expect(combinedOutput).not.toContain(testSecret);
  });

  it('supports --dry-run --only-services with 3 unique local service images, counts.services=17, counts.total=17, and zero writes', async () => {
    const logs: string[] = [];
    const summary = await runClinicSeed({
      mode: 'dry-run',
      onlyServices: true,
      logger: {
        info: (msg) => logs.push(msg),
        warn: (msg) => logs.push(msg),
      },
    });

    expect(summary.mode).toBe('dry-run');
    expect(summary.counts).toEqual({
      siteSettings: 0,
      branches: 0,
      services: 17,
      doctors: 0,
      offers: 0,
      insurancePartners: 0,
      total: 17,
    });
    expect(summary.uniqueLocalImagesCount).toBe(3);
    expect(summary.uploadedAssetsCount).toBe(0);
    expect(summary.reusedAssetsCount).toBe(0);
    expect(logs).toContain(
      '[dry-run --only-services] Validated 17 service documents and 3 unique local service images. Zero writes performed.',
    );
  });

  it('aborts --apply --only-services BEFORE uploading any assets if branch references are missing in Sanity', async () => {
    const testSecret = 'sk-only-services-secret-789';
    process.env.SANITY_API_WRITE_TOKEN = testSecret;

    let uploadCalls = 0;
    let transactionCalls = 0;
    const queriesRun: string[] = [];

    const missingBranchClient: SanitySeedClient = {
      async fetch<T>(query: string, params?: Record<string, unknown>): Promise<T> {
        queriesRun.push(query);
        if (query === '*[_id in $ids && _type == "branch"]._id') {
          const requestedIds = Array.isArray(params?.ids)
            ? (params.ids as string[])
            : [];
          return requestedIds.filter(
            (id) => id !== 'seed-branch-jumeirah',
          ) as unknown as T;
        }
        return [] as unknown as T;
      },
      transaction() {
        transactionCalls += 1;
        throw new Error('must not open transaction when branch references are missing');
      },
      assets: {
        async upload() {
          uploadCalls += 1;
          throw new Error('must not upload assets when branch references are missing');
        },
      },
    };

    try {
      await runClinicSeed({
        mode: 'apply',
        confirmBackup: true,
        onlyServices: true,
        sanityClient: missingBranchClient,
      });
      expect.fail('Expected --apply --only-services to abort on missing branch refs');
    } catch (thrown) {
      const errorText = String(thrown);
      expect(errorText).toContain('seed-branch-jumeirah');
      expect(errorText).not.toContain(testSecret);
    }

    expect(queriesRun).toEqual(['*[_id in $ids && _type == "branch"]._id']);
    expect(uploadCalls).toBe(0);
    expect(transactionCalls).toBe(0);
  });

  it('applies ONLY the 17 seed-service-* documents in --apply --only-services with SHA-1 deduplication and idempotent re-runs without leaking secrets', async () => {
    const testSecret = 'sk-only-services-apply-secret-321';
    process.env.SANITY_API_WRITE_TOKEN = testSecret;

    const upsertedDocs: SeedFinalDocument[] = [];
    const assetSha1ToId = new Map<string, string>();
    const logs: string[] = [];
    let uploadCounter = 0;

    const validBranchClient: SanitySeedClient = {
      async fetch<T>(query: string, params?: Record<string, unknown>): Promise<T> {
        if (query === '*[_id in $ids && _type == "branch"]._id') {
          const requestedIds = Array.isArray(params?.ids)
            ? (params.ids as string[])
            : [];
          return requestedIds as unknown as T;
        }
        if (
          query.includes('_type == "sanity.imageAsset"') &&
          query.includes('sha1hash == $sha1')
        ) {
          const sha1 = typeof params?.sha1 === 'string' ? params.sha1 : '';
          return (assetSha1ToId.get(sha1) ?? null) as unknown as T;
        }
        return [] as unknown as T;
      },
      transaction(): SanitySeedTransaction {
        const queued: SeedFinalDocument[] = [];
        const tx: SanitySeedTransaction = {
          createOrReplace(doc) {
            queued.push(doc);
            return tx;
          },
          delete() {
            throw new Error('must not delete during --apply --only-services');
          },
          async commit() {
            upsertedDocs.push(...queued);
          },
        };
        return tx;
      },
      assets: {
        async upload(_assetType, body) {
          uploadCounter += 1;
          const sha1 = createHash('sha1').update(body).digest('hex');
          const id = `image-service-only-${uploadCounter}`;
          assetSha1ToId.set(sha1, id);
          return { _id: id };
        },
      },
    };

    // First run: 3 unique editorial images uploaded, 14 reused across 17 services
    const firstSummary = await runClinicSeed({
      mode: 'apply',
      confirmBackup: true,
      onlyServices: true,
      sanityClient: validBranchClient,
      logger: {
        info: (msg) => logs.push(msg),
        warn: (msg) => logs.push(msg),
      },
    });

    expect(firstSummary.mode).toBe('apply');
    expect(firstSummary.counts).toEqual({
      siteSettings: 0,
      branches: 0,
      services: 17,
      doctors: 0,
      offers: 0,
      insurancePartners: 0,
      total: 17,
    });
    expect(firstSummary.uniqueLocalImagesCount).toBe(3);
    expect(firstSummary.uploadedAssetsCount).toBe(3);
    expect(firstSummary.reusedAssetsCount).toBe(14);

    expect(upsertedDocs).toHaveLength(17);
    expect(upsertedDocs.every((doc) => doc._type === 'service')).toBe(true);
    expect(
      upsertedDocs.every((doc) => doc._id.startsWith('seed-service-')),
    ).toBe(true);

    let bulletBlockCount = 0;
    for (const doc of upsertedDocs) {
      if (doc._type === 'service') {
        expect(doc.description.length).toBeGreaterThanOrEqual(6);
        expect(doc.treatmentDetails.length).toBeGreaterThanOrEqual(5);
        expect(doc.treatments.length).toBeGreaterThanOrEqual(5);
        expect(doc.treatments).toEqual(
          doc.treatmentDetails.map((item) => item.title),
        );
        doc.treatmentDetails.forEach((item, index) => {
          expect(item._type).toBe('treatmentItem');
          expect(item._key).toBe(
            `seed-service-${doc.slug.current}-treatment-${index + 1}`,
          );
          expect(item.title.trim().length).toBeGreaterThanOrEqual(2);
          expect(item.description.trim().length).toBeGreaterThanOrEqual(30);
        });
        expect(doc.faqs.length).toBeGreaterThanOrEqual(6);
        for (const block of doc.description) {
          if (block.listItem) {
            bulletBlockCount += 1;
            expect(block.level).toBe(1);
          }
        }
      }
    }
    expect(bulletBlockCount).toBeGreaterThan(0);

    // Second run (idempotency): 0 uploads, all 17 image refs reused via sha1hash
    upsertedDocs.length = 0;
    const secondSummary = await runClinicSeed({
      mode: 'apply',
      confirmBackup: true,
      onlyServices: true,
      sanityClient: validBranchClient,
      logger: {
        info: (msg) => logs.push(msg),
        warn: (msg) => logs.push(msg),
      },
    });

    expect(secondSummary.uploadedAssetsCount).toBe(0);
    expect(secondSummary.reusedAssetsCount).toBe(17);
    expect(upsertedDocs).toHaveLength(17);

    // Secret redaction check on error path for --only-services as well
    const failingOnlyServicesClient: SanitySeedClient = {
      async fetch() {
        throw new Error(`401 Unauthorized — Authorization: Bearer ${testSecret}`);
      },
      transaction() {
        throw new Error(`Transaction failed with Bearer ${testSecret}`);
      },
      assets: {
        async upload() {
          throw new Error(`Upload failed with Bearer ${testSecret}`);
        },
      },
    };

    try {
      await runClinicSeed({
        mode: 'apply',
        confirmBackup: true,
        onlyServices: true,
        sanityClient: failingOnlyServicesClient,
      });
      expect.fail('Expected --apply --only-services to throw on failing client');
    } catch (thrown) {
      const errorText = String(thrown);
      expect(errorText).not.toContain(testSecret);
      expect(errorText).toContain('[REDACTED]');
    }

    const combinedOutput = `${logs.join('\n')}\n${JSON.stringify(firstSummary)}\n${JSON.stringify(secondSummary)}`;
    expect(combinedOutput).not.toContain(testSecret);
  });
});
