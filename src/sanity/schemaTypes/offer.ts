import { defineArrayMember, defineField, defineType } from 'sanity';
import {
  validateOfferDateRange,
  validateSlugFormat,
} from './validation';

export const offerType = defineType({
  name: 'offer',
  title: 'Promotional Offer',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Offer Title',
      type: 'string',
      validation: (rule) => rule.required().min(3),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: (rule) => rule.required().custom(validateSlugFormat),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 4,
      validation: (rule) => rule.required().min(10),
    }),
    defineField({
      name: 'priceBadge',
      title: 'Price / Discount Label',
      type: 'string',
      description: 'Short highlight label (e.g. AED 299 or 20% Off).',
      validation: (rule) => rule.required().min(2),
    }),
    defineField({
      name: 'service',
      title: 'Related Service (Optional)',
      type: 'reference',
      to: [{ type: 'service' }],
    }),
    defineField({
      name: 'branches',
      title: 'Participating Branches',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'reference',
          to: [{ type: 'branch' }],
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: 'startsAt',
      title: 'Starts At',
      type: 'datetime',
    }),
    defineField({
      name: 'endsAt',
      title: 'Ends At',
      type: 'datetime',
      validation: (rule) =>
        rule.custom((endsAt, context) => {
          const document = context.document as { startsAt?: unknown } | undefined;
          return validateOfferDateRange(endsAt, document?.startsAt);
        }),
    }),
    defineField({
      name: 'active',
      title: 'Active',
      type: 'boolean',
      initialValue: true,
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'priceBadge',
    },
  },
});
