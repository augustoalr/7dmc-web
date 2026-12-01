import { defineField, defineType } from 'sanity';
import { validateRequiredImageWithAlt } from './validation';

export const insurancePartnerType = defineType({
  name: 'insurancePartner',
  title: 'Insurance Partner',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Insurer Name',
      type: 'string',
      validation: (rule) => rule.required().min(2),
    }),
    defineField({
      name: 'logo',
      title: 'Insurer Logo',
      type: 'image',
      options: {
        hotspot: false,
      },
      fields: [
        defineField({
          name: 'alt',
          title: 'Alternative Text',
          type: 'string',
          description: 'Insurer logo description for accessibility.',
          validation: (rule) => rule.required().min(3),
        }),
      ],
      validation: (rule) => rule.required().custom(validateRequiredImageWithAlt),
    }),
    defineField({
      name: 'coverageTier',
      title: 'Coverage / Network Tier',
      type: 'string',
      description: 'e.g. Direct Billing, Selected Networks, or Reimbursement.',
      validation: (rule) => rule.required().min(2),
    }),
    defineField({
      name: 'order',
      title: 'Display Order',
      type: 'number',
      initialValue: 0,
      validation: (rule) => rule.integer().min(0),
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
      title: 'name',
      subtitle: 'coverageTier',
      media: 'logo',
    },
  },
});
