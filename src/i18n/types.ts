import type { ServiceCategory, SocialPlatform } from '@/lib/cms';
import type { PrimaryNavKey } from '@/lib/navigation';

export type Locale = 'en' | 'ar';

export type Direction = 'ltr' | 'rtl';

export interface BranchSummaryCopy {
  readonly id: 'arjan' | 'jumeirah';
  readonly name: string;
  readonly cityLabel: string;
  readonly focus: string;
}

export interface ResilienceStateCopy {
  readonly badge: string;
  readonly title: string;
  readonly description: string;
}

export type PaletteSwatchId =
  | 'surfacePrimary'
  | 'surfaceSecondary'
  | 'inkPrimary'
  | 'brandPrimary'
  | 'brandAccent';

export interface TokenSwatchCopy {
  readonly id: PaletteSwatchId;
  readonly label: string;
  readonly role: string;
}

export interface TestimonialItemCopy {
  readonly id: string;
  readonly quote: string;
  readonly patientName: string;
  readonly visitContext: string;
  readonly branchLabel: string;
}

export interface Dictionary {
  readonly brand: {
    readonly officialName: string;
    readonly shortName: string;
    readonly region: string;
    readonly tagline: string;
  };
  readonly metadata: {
    readonly title: string;
    readonly description: string;
  };
  readonly states: {
    readonly fallbackTitle: string;
    readonly fallbackDescription: string;
    readonly loading: ResilienceStateCopy;
    readonly error: ResilienceStateCopy;
    readonly empty: ResilienceStateCopy;
    readonly ready: ResilienceStateCopy;
  };
  readonly navigation: {
    readonly skipToMain: string;
    readonly homeAriaLabel: string;
    readonly primaryNavAriaLabel: string;
    readonly mobileMenuOpenLabel: string;
    readonly mobileMenuCloseLabel: string;
    readonly mobileNavAriaLabel: string;
    readonly items: Readonly<Record<PrimaryNavKey, string>>;
    readonly bookAppointmentCta: string;
    readonly whatsappCta: string;
  };
  readonly footer: {
    readonly taglineFallback: string;
    readonly locationsHeading: string;
    readonly navigationHeading: string;
    readonly coverageHeading: string;
    readonly licensesHeading: string;
    readonly socialHeading: string;
    readonly dhaLabel: string;
    readonly mohLabel: string;
    readonly tabbyTitle: string;
    readonly tabbyAction: string;
    readonly insuranceSummary: string;
    readonly callLabel: string;
    readonly whatsappLabel: string;
    readonly directionsLabel: string;
    readonly hoursFallback: string;
    readonly branchesUnavailable: string;
    readonly languageNote: string;
    readonly copyrightSuffix: string;
    readonly socialLabels: Readonly<Record<SocialPlatform, string>>;
  };
  readonly home: {
    readonly sampleBanner: {
      readonly badge: string;
      readonly message: string;
    };
    readonly loading: {
      readonly srLabel: string;
    };
    readonly hero: {
      readonly eyebrow: string;
      readonly headline: string;
      readonly subheadline: string;
      readonly imageAlt: string;
      readonly trustSignals: readonly string[];
      readonly branchSelectorLabel: string;
      readonly branchSelectorAriaLabel: string;
      readonly activeClinicLabel: string;
      readonly addressLabel: string;
      readonly hoursLabel: string;
      readonly phoneLabel: string;
      readonly bookCta: string;
      readonly whatsappCta: string;
      readonly whatsappUnavailable: string;
      readonly whatsappMessageTemplate: string;
      readonly playFilmCta: string;
      readonly filmModalTitle: string;
      readonly filmModalCloseLabel: string;
      readonly filmIframeTitle: string;
      readonly filmUnavailable: string;
      readonly hoursFallback: string;
      readonly phoneFallback: string;
      readonly branchEmptyTitle: string;
      readonly branchEmptyDescription: string;
      readonly branchErrorTitle: string;
      readonly branchErrorDescription: string;
    };
    readonly locations: {
      readonly eyebrow: string;
      readonly heading: string;
      readonly intro: string;
      readonly addressLabel: string;
      readonly hoursLabel: string;
      readonly phoneLabel: string;
      readonly callCta: string;
      readonly whatsappCta: string;
      readonly directionsCta: string;
      readonly whatsappUnavailable: string;
      readonly hoursFallback: string;
      readonly openDailyBadge: string;
      readonly errorBadge: string;
      readonly errorTitle: string;
      readonly errorDescription: string;
      readonly emptyBadge: string;
      readonly emptyTitle: string;
      readonly emptyDescription: string;
    };
    readonly services: {
      readonly eyebrow: string;
      readonly heading: string;
      readonly intro: string;
      readonly featuredBadge: string;
      readonly treatmentsLabel: string;
      readonly availableAtLabel: string;
      readonly allBranchesLabel: string;
      readonly bookCta: string;
      readonly placeholderCaption: string;
      readonly categoryLabels: Readonly<Record<ServiceCategory, string>>;
      readonly errorBadge: string;
      readonly errorTitle: string;
      readonly errorDescription: string;
      readonly emptyBadge: string;
      readonly emptyTitle: string;
      readonly emptyDescription: string;
    };
    readonly doctors: {
      readonly eyebrow: string;
      readonly heading: string;
      readonly intro: string;
      readonly specialtiesLabel: string;
      readonly branchesLabel: string;
      readonly languagesLabel: string;
      readonly allBranchesLabel: string;
      readonly portraitAltPrefix: string;
      readonly errorBadge: string;
      readonly errorTitle: string;
      readonly errorDescription: string;
      readonly emptyBadge: string;
      readonly emptyTitle: string;
      readonly emptyDescription: string;
    };
    readonly offers: {
      readonly eyebrow: string;
      readonly heading: string;
      readonly intro: string;
      readonly availableAtLabel: string;
      readonly allBranchesLabel: string;
      readonly bookCta: string;
      readonly errorBadge: string;
      readonly errorTitle: string;
      readonly errorDescription: string;
    };
    readonly insurance: {
      readonly eyebrow: string;
      readonly heading: string;
      readonly intro: string;
      readonly partnerCoverageFallback: string;
      readonly partnersStripAlt: string;
      readonly tabbyBadge: string;
      readonly tabbyLogoAlt: string;
      readonly tabbyTitle: string;
      readonly tabbyDescription: string;
      readonly tabbyCta: string;
      readonly trustQuote: string;
      readonly trustQuoteAuthor: string;
      readonly trustQuoteIllustrative: string;
      readonly errorBadge: string;
      readonly errorTitle: string;
      readonly errorDescription: string;
      readonly emptyBadge: string;
      readonly emptyTitle: string;
      readonly emptyDescription: string;
    };
    readonly testimonials: {
      readonly eyebrow: string;
      readonly heading: string;
      readonly intro: string;
      readonly illustrativeBadge: string;
      readonly items: readonly [
        TestimonialItemCopy,
        TestimonialItemCopy,
        TestimonialItemCopy,
      ];
    };
    readonly finalCta: {
      readonly eyebrow: string;
      readonly heading: string;
      readonly description: string;
      readonly selectBranchLabel: string;
      readonly bookCta: string;
      readonly callCta: string;
      readonly whatsappCta: string;
      readonly whatsappUnavailable: string;
      readonly hoursFallback: string;
      readonly fallbackReceptionNote: string;
    };
  };
  readonly homePreview: {
    readonly statusBadge: string;
    readonly headline: string;
    readonly subheadline: string;
    readonly locationsHeading: string;
    readonly locationsIntro: string;
    readonly branches: readonly [BranchSummaryCopy, BranchSummaryCopy];
    readonly foundationHeading: string;
    readonly foundationIntro: string;
    readonly paletteHeading: string;
    readonly resilienceHeading: string;
    readonly localeReadinessLabel: string;
    readonly localeReadinessValue: string;
    readonly swatches: readonly TokenSwatchCopy[];
    readonly footerNote: string;
  };
  readonly cms: {
    readonly sampleDataBadge: string;
    readonly sampleDataTitle: string;
    readonly sampleDataDescription: string;
    readonly branchesEmptyBadge: string;
    readonly branchesEmptyTitle: string;
    readonly branchesEmptyDescription: string;
    readonly branchesErrorBadge: string;
    readonly branchesErrorTitle: string;
    readonly branchesErrorDescription: string;
  };
  readonly studio: {
    readonly metadataTitle: string;
    readonly metadataDescription: string;
    readonly unconfiguredBadge: string;
    readonly unconfiguredTitle: string;
    readonly unconfiguredDescription: string;
    readonly requiredVariablesHeading: string;
    readonly requiredVariablesHint: string;
  };
}
