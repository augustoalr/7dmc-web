import { defineArrayMember, defineField, defineType } from 'sanity';
import {
  validateRequiredImageWithAlt,
  validateSlugFormat,
} from './validation';

export const SERVICE_CATEGORY_OPTIONS = [
  { title: 'Medical', value: 'medical' },
  { title: 'Dental', value: 'dental' },
  { title: 'Aesthetics', value: 'aesthetics' },
] as const;

export const serviceType = defineType({
  name: 'service',
  title: 'Medical Service',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Service Title',
      type: 'string',
      validation: (rule) => rule.required().min(2),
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
      name: 'category',
      title: 'Category',
      type: 'string',
      options: {
        list: [...SERVICE_CATEGORY_OPTIONS],
        layout: 'radio',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'summary',
      title: 'Short Summary',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().min(10).max(320),
    }),
    defineField({
      name: 'description',
      title: 'Detailed Description',
      type: 'array',
      of: [defineArrayMember({ type: 'block' })],
    }),
    defineField({
      name: 'treatmentDetails',
      title: 'Key Treatments & Procedures',
      type: 'array',
      description:
        'Clickable treatments shown on the specialty page. Each item includes a title and a clear clinical explanation of what it involves.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'treatmentItem',
          fields: [
            defineField({
              name: 'title',
              title: 'Treatment Name',
              type: 'string',
              validation: (rule) => rule.required().min(2).max(160),
            }),
            defineField({
              name: 'description',
              title: 'What It Involves',
              type: 'text',
              rows: 4,
              validation: (rule) => rule.required().min(10),
            }),
          ],
          preview: {
            select: {
              title: 'title',
              subtitle: 'description',
            },
          },
        }),
      ],
    }),
    defineField({
      name: 'treatments',
      title: 'Key Treatments',
      type: 'array',
      description:
        'Legacy list kept synchronized for backward compatibility. Edit treatments in Key Treatments & Procedures above.',
      hidden: true,
      readOnly: true,
      of: [
        defineArrayMember({
          type: 'string',
          validation: (rule) => rule.required().min(2),
        }),
      ],
    }),
    defineField({
      name: 'faqs',
      title: 'Frequently Asked Questions',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'faqItem',
          fields: [
            defineField({
              name: 'question',
              title: 'Question',
              type: 'string',
              validation: (rule) => rule.required().min(5),
            }),
            defineField({
              name: 'answer',
              title: 'Answer',
              type: 'text',
              rows: 3,
              validation: (rule) => rule.required().min(5),
            }),
          ],
          preview: {
            select: {
              title: 'question',
              subtitle: 'answer',
            },
          },
        }),
      ],
    }),
    defineField({
      name: 'mainImage',
      title: 'Main Image',
      type: 'image',
      options: {
        hotspot: true,
      },
      fields: [
        defineField({
          name: 'alt',
          title: 'Alternative Text',
          type: 'string',
          description: 'Describe the image for screen readers and SEO.',
          validation: (rule) => rule.required().min(3),
        }),
      ],
      validation: (rule) => rule.required().custom(validateRequiredImageWithAlt),
    }),
    defineField({
      name: 'branches',
      title: 'Available Branches',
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
      name: 'featured',
      title: 'Featured on Home',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'order',
      title: 'Display Order',
      type: 'number',
      initialValue: 0,
      validation: (rule) => rule.integer().min(0),
    }),
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'category',
      media: 'mainImage',
    },
  },
});
