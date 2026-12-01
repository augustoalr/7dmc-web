import { defineArrayMember, defineField, defineType } from 'sanity';
import {
  applyHttpsUrlRule,
  validateRequiredHttpsUrl,
} from './validation';

export const SOCIAL_PLATFORM_OPTIONS = [
  { title: 'Instagram', value: 'instagram' },
  { title: 'Facebook', value: 'facebook' },
  { title: 'LinkedIn', value: 'linkedin' },
  { title: 'YouTube', value: 'youtube' },
  { title: 'TikTok', value: 'tiktok' },
  { title: 'X (Twitter)', value: 'x' },
] as const;

export const siteSettingsType = defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  fields: [
    defineField({
      name: 'officialName',
      title: 'Official Clinic Name',
      type: 'string',
      initialValue: '7 Dimensions Medical Centre',
      validation: (rule) => rule.required().min(3),
    }),
    defineField({
      name: 'shortName',
      title: 'Short Brand Name',
      type: 'string',
      initialValue: '7DMC',
      validation: (rule) => rule.required().min(2),
    }),
    defineField({
      name: 'globalPhones',
      title: 'Global Phone Numbers',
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
      name: 'dhaLicense',
      title: 'DHA License',
      type: 'string',
      description: 'Dubai Health Authority license reference displayed in footer.',
    }),
    defineField({
      name: 'mohLicense',
      title: 'MOH License',
      type: 'string',
      description: 'Ministry of Health license reference displayed in footer.',
    }),
    defineField({
      name: 'tabbyUrl',
      title: 'Tabby Payment Link',
      type: 'url',
      description: 'Official https:// link for Tabby split-payment information.',
      validation: applyHttpsUrlRule,
    }),
    defineField({
      name: 'socialLinks',
      title: 'Social Media Links',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'socialLink',
          fields: [
            defineField({
              name: 'platform',
              title: 'Platform',
              type: 'string',
              options: {
                list: [...SOCIAL_PLATFORM_OPTIONS],
              },
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'url',
              title: 'Profile URL',
              type: 'url',
              validation: (rule) =>
                rule
                  .required()
                  .uri({ scheme: ['https'] })
                  .custom(validateRequiredHttpsUrl),
            }),
          ],
          preview: {
            select: {
              title: 'platform',
              subtitle: 'url',
            },
          },
        }),
      ],
    }),
  ],
  preview: {
    select: {
      title: 'officialName',
      subtitle: 'shortName',
    },
  },
});
