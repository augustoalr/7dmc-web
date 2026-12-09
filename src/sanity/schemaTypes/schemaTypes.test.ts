import type { ArrayDefinition, FieldDefinition, ObjectDefinition } from 'sanity';
import { describe, expect, it } from 'vitest';
import { CMS_QUERIES } from '@/lib/cms/queries';
import { SCHEMA_DOCUMENT_TYPES, schemaTypes } from './index';
import {
  validateOfferDateRange,
  validateOptionalImageWithAlt,
  validateRequiredImageWithAlt,
} from './validation';

type DocumentWithFields = {
  readonly name: string;
  readonly type: string;
  readonly fields?: readonly FieldDefinition[];
};

function getSchemaByName(name: string): DocumentWithFields {
  const found = schemaTypes.find((schema) => schema.name === name);
  if (!found) {
    throw new Error(`Expected schema "${name}" to exist.`);
  }
  return found as unknown as DocumentWithFields;
}

function getField(schemaName: string, fieldName: string): FieldDefinition {
  const schema = getSchemaByName(schemaName);
  const field = schema.fields?.find((item) => item.name === fieldName);
  if (!field) {
    throw new Error(`Expected field "${fieldName}" on schema "${schemaName}".`);
  }
  return field;
}

function getImageAltField(field: FieldDefinition): FieldDefinition | undefined {
  const imageField = field as unknown as {
    readonly fields?: readonly FieldDefinition[];
  };
  return imageField.fields?.find((subField) => subField.name === 'alt');
}

describe('Sanity schema types', () => {
  it('defines the exact 8 document types required by the architecture', () => {
    const names = schemaTypes.map((schema) => schema.name);
    expect(names).toEqual([
      'siteSettings',
      'branch',
      'service',
      'doctor',
      'offer',
      'insurancePartner',
      'blogCategory',
      'post',
    ]);
    expect(names).toEqual([...SCHEMA_DOCUMENT_TYPES]);
  });

  it('requires alt text on all image fields and enables hotspot on key editorial images', () => {
    const imageFields: readonly {
      readonly schema: string;
      readonly field: string;
      readonly requireHotspot: boolean;
    }[] = [
      { schema: 'service', field: 'mainImage', requireHotspot: true },
      { schema: 'doctor', field: 'photo', requireHotspot: true },
      { schema: 'insurancePartner', field: 'logo', requireHotspot: false },
      { schema: 'post', field: 'coverImage', requireHotspot: true },
    ];

    for (const spec of imageFields) {
      const field = getField(spec.schema, spec.field);
      expect(field.type).toBe('image');

      const altField = getImageAltField(field);
      expect(altField).toBeDefined();
      expect(altField?.type).toBe('string');
      expect(altField?.validation).toBeDefined();

      if (spec.requireHotspot) {
        const options = (field as { options?: { hotspot?: boolean } }).options;
        expect(options?.hotspot).toBe(true);
      }
    }

    const postBodyField = getField('post', 'body') as unknown as ArrayDefinition;
    const embeddedImageMember = postBodyField.of.find(
      (member) => member.type === 'image',
    ) as unknown as ObjectDefinition | undefined;
    expect(embeddedImageMember).toBeDefined();

    const embeddedAlt = embeddedImageMember?.fields?.find(
      (subField) => subField.name === 'alt',
    );
    expect(embeddedAlt).toBeDefined();
    expect(embeddedAlt?.validation).toBeDefined();
  });

  it('allows empty optional images via validateOptionalImageWithAlt while enforcing asset and alt >= 3 when provided', () => {
    expect(validateOptionalImageWithAlt(undefined)).toBe(true);
    expect(validateOptionalImageWithAlt(null)).toBe(true);
    expect(validateOptionalImageWithAlt({})).toBe(true);
    expect(validateOptionalImageWithAlt({ alt: '   ' })).toBe(true);

    expect(
      validateOptionalImageWithAlt({ alt: 'Daman Insurance logo' }),
    ).toBeTypeOf('string');
    expect(validateOptionalImageWithAlt({ asset: {} })).toBeTypeOf('string');
    expect(
      validateOptionalImageWithAlt({
        asset: { _ref: 'image-abc123-200x80-png' },
      }),
    ).toBeTypeOf('string');
    expect(
      validateOptionalImageWithAlt({
        asset: { _ref: 'image-abc123-200x80-png' },
        alt: 'ab',
      }),
    ).toBeTypeOf('string');
    expect(
      validateOptionalImageWithAlt({
        asset: { _ref: 'image-abc123-200x80-png' },
        alt: 'Daman Insurance logo',
      }),
    ).toBe(true);

    // Required image validation remains strict for service, doctor, and post
    expect(validateRequiredImageWithAlt(undefined)).toBeTypeOf('string');
    expect(
      validateRequiredImageWithAlt({
        asset: { _ref: 'image-abc123-200x80-png' },
        alt: 'ok',
      }),
    ).toBeTypeOf('string');
    expect(
      validateRequiredImageWithAlt({
        asset: { _ref: 'image-abc123-200x80-png' },
        alt: 'Valid alt text',
      }),
    ).toBe(true);
  });

  it('validates offer date ranges so endsAt cannot precede startsAt', () => {
    expect(
      validateOfferDateRange(
        '2026-06-30T23:59:59.000Z',
        '2026-06-01T00:00:00.000Z',
      ),
    ).toBe(true);

    expect(
      validateOfferDateRange(
        '2026-06-01T00:00:00.000Z',
        '2026-06-01T00:00:00.000Z',
      ),
    ).toBe(true);

    expect(
      validateOfferDateRange(
        '2026-05-31T23:59:59.000Z',
        '2026-06-01T00:00:00.000Z',
      ),
    ).toBeTypeOf('string');

    expect(validateOfferDateRange(undefined, '2026-06-01T00:00:00.000Z')).toBe(
      true,
    );
  });

  it('keeps GROQ queries aligned 1:1 with the 8 schema document types and field names', () => {
    const queryEntries = Object.entries(CMS_QUERIES);
    const schemaFieldMap = new Map<string, Set<string>>();

    for (const schema of schemaTypes) {
      const fields = (schema as unknown as DocumentWithFields).fields ?? [];
      schemaFieldMap.set(
        schema.name,
        new Set(fields.map((field) => field.name)),
      );
    }

    for (const [, query] of queryEntries) {
      const typeMatches = [...query.matchAll(/_type\s*==\s*"([a-zA-Z0-9_]+)"/g)];
      expect(typeMatches.length).toBeGreaterThan(0);

      for (const match of typeMatches) {
        const docType = match[1];
        expect(docType).toBeDefined();
        expect(schemaFieldMap.has(docType!)).toBe(true);
      }
    }

    const expectedFieldsPerSchema: Record<string, readonly string[]> = {
      siteSettings: [
        'officialName',
        'shortName',
        'globalPhones',
        'dhaLicense',
        'mohLicense',
        'tabbyUrl',
        'socialLinks',
      ],
      branch: [
        'name',
        'slug',
        'address',
        'map',
        'phones',
        'whatsappNumber',
        'hours',
        'active',
      ],
      service: [
        'title',
        'slug',
        'category',
        'summary',
        'description',
        'treatmentDetails',
        'treatments',
        'faqs',
        'mainImage',
        'branches',
        'featured',
        'order',
      ],
      doctor: [
        'name',
        'slug',
        'photo',
        'role',
        'specialties',
        'areasOfExpertise',
        'branches',
        'languages',
        'bio',
        'order',
        'active',
      ],
      offer: [
        'title',
        'slug',
        'description',
        'priceBadge',
        'service',
        'branches',
        'startsAt',
        'endsAt',
        'active',
      ],
      insurancePartner: ['name', 'logo', 'coverageTier', 'order', 'active'],
      blogCategory: ['name', 'slug', 'description'],
      post: [
        'title',
        'slug',
        'coverImage',
        'excerpt',
        'body',
        'category',
        'author',
        'branches',
        'publishedAt',
        'readTimeMinutes',
        'seo',
      ],
    };

    for (const [schemaName, expectedFields] of Object.entries(
      expectedFieldsPerSchema,
    )) {
      const actualFields = schemaFieldMap.get(schemaName);
      const query = CMS_QUERIES[schemaName as keyof typeof CMS_QUERIES];

      expect(actualFields).toBeDefined();
      expect(query).toBeDefined();

      for (const fieldName of expectedFields) {
        expect(actualFields?.has(fieldName)).toBe(true);
        expect(query).toContain(fieldName);
      }
    }

    for (const fieldName of expectedFieldsPerSchema.service ?? []) {
      expect(CMS_QUERIES.serviceBySlug).toContain(fieldName);
    }

    for (const fieldName of expectedFieldsPerSchema.doctor ?? []) {
      expect(CMS_QUERIES.doctorBySlug).toContain(fieldName);
    }
  });

  it('defines treatmentDetails as an array of treatmentItem objects with title/description validation and hides legacy treatments', () => {
    const treatmentDetailsField = getField(
      'service',
      'treatmentDetails',
    ) as unknown as ArrayDefinition;
    expect(treatmentDetailsField.type).toBe('array');
    expect(treatmentDetailsField.of).toHaveLength(1);

    const treatmentItemMember = treatmentDetailsField.of[0] as unknown as
      | (ObjectDefinition & { readonly name?: string })
      | undefined;
    expect(treatmentItemMember).toBeDefined();
    expect(treatmentItemMember?.type).toBe('object');
    expect(treatmentItemMember?.name).toBe('treatmentItem');

    const titleSubField = treatmentItemMember?.fields?.find(
      (subField) => subField.name === 'title',
    );
    const descriptionSubField = treatmentItemMember?.fields?.find(
      (subField) => subField.name === 'description',
    );

    expect(titleSubField).toBeDefined();
    expect(titleSubField?.type).toBe('string');
    expect(titleSubField?.validation).toBeDefined();

    expect(descriptionSubField).toBeDefined();
    expect(descriptionSubField?.type).toBe('text');
    expect(descriptionSubField?.validation).toBeDefined();

    const legacyTreatmentsField = getField('service', 'treatments');
    expect(legacyTreatmentsField.type).toBe('array');
    expect(legacyTreatmentsField.hidden).toBe(true);
    expect(legacyTreatmentsField.readOnly).toBe(true);
  });
});
