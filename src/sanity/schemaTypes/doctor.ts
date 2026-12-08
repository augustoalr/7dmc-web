import { defineArrayMember, defineField, defineType } from 'sanity';
import {
  validateRequiredImageWithAlt,
  validateSlugFormat,
} from './validation';

export const doctorType = defineType({
  name: 'doctor',
  title: 'Doctor',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Full Name',
      type: 'string',
      validation: (rule) => rule.required().min(3),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'name',
        maxLength: 96,
      },
      validation: (rule) => rule.required().custom(validateSlugFormat),
    }),
    defineField({
      name: 'photo',
      title: 'Portrait Photo',
      type: 'image',
      description: 'Use the hotspot tool to center the doctor’s face.',
      options: {
        hotspot: true,
      },
      fields: [
        defineField({
          name: 'alt',
          title: 'Alternative Text',
          type: 'string',
          description: 'Describe the doctor’s portrait for accessibility.',
          validation: (rule) => rule.required().min(3),
        }),
      ],
      validation: (rule) => rule.required().custom(validateRequiredImageWithAlt),
    }),
    defineField({
      name: 'role',
      title: 'Title / Role',
      type: 'string',
      description: 'Clinical title (e.g. Specialist Dermatologist).',
      validation: (rule) => rule.required().min(2),
    }),
    defineField({
      name: 'specialties',
      title: 'Specialties',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'reference',
          to: [{ type: 'service' }],
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: 'areasOfExpertise',
      title: 'Specialized In / Areas of Expertise',
      type: 'array',
      description:
        'Specific clinical specialties, procedures, and conditions this doctor excels in (displayed directly on the doctor profile).',
      of: [
        defineArrayMember({
          type: 'string',
          validation: (rule) => rule.required().min(2).max(160),
        }),
      ],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'branches',
      title: 'Clinic Branches',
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
      name: 'languages',
      title: 'Languages Spoken',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'string',
          validation: (rule) => rule.required().min(2),
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: 'bio',
      title: 'Clinical Biography',
      type: 'text',
      rows: 5,
      validation: (rule) => rule.required().min(10),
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
      subtitle: 'role',
      media: 'photo',
    },
  },
});
