import { defineArrayMember, defineField, defineType } from 'sanity';
import {
  validateOptionalGoogleMapsEmbedUrl,
  validateSlugFormat,
} from './validation';

export const branchType = defineType({
  name: 'branch',
  title: 'Clinic Branch',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Branch Name',
      type: 'string',
      description: 'Official branch name (e.g. Arjan or Jumeirah).',
      validation: (rule) => rule.required().min(2),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      description: 'URL identifier (e.g. arjan or jumeirah).',
      options: {
        source: 'name',
        maxLength: 96,
      },
      validation: (rule) => rule.required().custom(validateSlugFormat),
    }),
    defineField({
      name: 'address',
      title: 'Exact Address',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().min(10),
    }),
    defineField({
      name: 'map',
      title: 'Map & Coordinates',
      type: 'object',
      fields: [
        defineField({
          name: 'latitude',
          title: 'Latitude',
          type: 'number',
          validation: (rule) => rule.min(-90).max(90),
        }),
        defineField({
          name: 'longitude',
          title: 'Longitude',
          type: 'number',
          validation: (rule) => rule.min(-180).max(180),
        }),
        defineField({
          name: 'embedUrl',
          title: 'Google Maps Embed URL',
          type: 'url',
          description:
            'Must use https://www.google.com/maps/embed or https://maps.google.com/.',
          validation: (rule) =>
            rule
              .uri({ scheme: ['https'] })
              .custom(validateOptionalGoogleMapsEmbedUrl),
        }),
      ],
    }),
    defineField({
      name: 'phones',
      title: 'Phone Numbers',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'string',
          validation: (rule) => rule.required().min(6),
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: 'whatsappNumber',
      title: 'WhatsApp Number',
      type: 'string',
      description: 'International format including country code (e.g. +971500000000).',
      validation: (rule) => rule.required().min(8),
    }),
    defineField({
      name: 'hours',
      title: 'Opening Hours',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'branchHours',
          fields: [
            defineField({
              name: 'days',
              title: 'Days',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'hours',
              title: 'Hours',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {
            select: {
              title: 'days',
              subtitle: 'hours',
            },
          },
        }),
      ],
      validation: (rule) => rule.required().min(1),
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
      subtitle: 'address',
    },
  },
});
