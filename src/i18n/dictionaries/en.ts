import type { Dictionary } from '../types';

export const enDictionary: Dictionary = {
  brand: {
    officialName: '7 Dimensions Medical Centre',
    shortName: '7DMC',
    region: 'Dubai, UAE',
    tagline:
      'Multi-specialty medical, dental, and aesthetic care across Arjan and Jumeirah.',
  },
  metadata: {
    title: '7 Dimensions Medical Centre | Dubai — Arjan & Jumeirah',
    description:
      'Modern multi-specialty medical, dental, and aesthetic clinic in Arjan and Jumeirah, Dubai.',
  },
  states: {
    fallbackTitle: 'Information unavailable',
    fallbackDescription:
      'We could not display the details right now. Please try again shortly.',
    loading: {
      badge: 'Loading',
      title: 'Preparing clinic information',
      description:
        'Retrieving verified branch schedules, specialties, and medical specialists.',
    },
    error: {
      badge: 'Attention',
      title: 'Unable to load this section',
      description:
        'Please refresh the page or contact our reception team directly if the issue persists.',
    },
    empty: {
      badge: 'No items',
      title: 'No entries available yet',
      description:
        'New clinic updates and published content will appear here once added.',
    },
    ready: {
      badge: 'Ready',
      title: 'Foundation active for English and Arabic layouts',
      description:
        'Semantic design tokens, accessible contrast ratios, and text overflow safeguards are verified.',
    },
  },
  homePreview: {
    statusBadge: 'Clinical Platform Foundation',
    headline: '7 Dimensions Medical Centre',
    subheadline:
      'Minimalist, mobile-first healthcare experience crafted for patients visiting our Arjan and Jumeirah clinics in Dubai.',
    locationsHeading: 'Our Dubai Clinics',
    locationsIntro:
      'Two dedicated medical centres designed for calm, accessible multi-specialty care.',
    branches: [
      {
        id: 'arjan',
        name: 'Arjan',
        cityLabel: 'Dubai, UAE',
        focus:
          'Comprehensive family medicine, dental care, dermatology, and specialist consultations in Arjan.',
      },
      {
        id: 'jumeirah',
        name: 'Jumeirah',
        cityLabel: 'Dubai, UAE',
        focus:
          'Patient-centred medical, dental, and aesthetic treatments in the heart of Jumeirah.',
      },
    ],
    foundationHeading: 'Design System & Interface Readiness',
    foundationIntro:
      'Provisional launch surface confirming our semantic palette, typography, resilient UI states, and multilingual architecture before connecting live clinic content.',
    paletteHeading: 'Semantic Palette Tokens',
    resilienceHeading: 'Visual Resilience States',
    localeReadinessLabel: 'Language & Direction Support',
    localeReadinessValue: 'English (LTR) active · Arabic (RTL) structure ready',
    swatches: [
      {
        id: 'surfacePrimary',
        label: 'Primary Surface',
        role: 'Clean clinical canvas',
      },
      {
        id: 'surfaceSecondary',
        label: 'Pearl Surface',
        role: 'Subtle section contrast',
      },
      {
        id: 'inkPrimary',
        label: 'Deep Charcoal',
        role: 'High-contrast body ink',
      },
      {
        id: 'brandPrimary',
        label: '7DMC Navy',
        role: 'Primary brand authority',
      },
      {
        id: 'brandAccent',
        label: 'Clinical Accent',
        role: 'Focused highlights & links',
      },
    ],
    footerNote:
      '7 Dimensions Medical Centre — Arjan & Jumeirah, Dubai. Full public experience coming in subsequent milestones.',
  },
} as const;
