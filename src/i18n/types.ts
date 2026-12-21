import type { ServiceCategory, SocialPlatform } from '@/lib/cms';
import type { FooterNavKey } from '@/lib/navigation';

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

export interface CareerAreaItemCopy {
  readonly id: string;
  readonly index: string;
  readonly title: string;
  readonly description: string;
  readonly requirementNote: string;
}

export interface AboutValueItemCopy {
  readonly id: string;
  readonly index: string;
  readonly title: string;
  readonly description: string;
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
    readonly mobileSpecialtiesExpandLabel: string;
    readonly mobileSpecialtiesCollapseLabel: string;
    readonly mobileSpecialtiesViewAllTemplate: string;
    readonly mobileSpecialtiesViewAllCta: string;
    readonly items: Readonly<Record<FooterNavKey, string>>;
    readonly bookAppointmentCta: string;
    readonly floatingBookShortCta: string;
    readonly whatsappCta: string;
    readonly floatingActionsAriaLabel: string;
    readonly floatingWhatsappAriaLabel: string;
    readonly floatingChooseBranchHeading: string;
    readonly floatingChooseBranchPrompt: string;
    readonly floatingCloseSelectorLabel: string;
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
      readonly exploreBranchCta: string;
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
      readonly exploreServiceCta: string;
      readonly exploreAllCta: string;
      readonly exploreAllTemplate: string;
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
      readonly meetAllCta: string;
      readonly meetAllTemplate: string;
      readonly carouselAriaLabel: string;
      readonly previousAriaLabel: string;
      readonly nextAriaLabel: string;
      readonly pauseLabel: string;
      readonly resumeLabel: string;
      readonly pauseAriaLabel: string;
      readonly resumeAriaLabel: string;
      readonly slideStatusTemplate: string;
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
      readonly featuredBadge: string;
      readonly availableAtLabel: string;
      readonly allBranchesLabel: string;
      readonly bookCta: string;
      readonly exploreAllCta: string;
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
      readonly viewAllCta: string;
      readonly viewAllWithCountTemplate: string;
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
      readonly verifiedSourceLabel: string;
      readonly fiveStarsAriaLabel: string;
      readonly readMoreGoogleCta: string;
      readonly googleReviewsUrl: string;
      readonly items: readonly TestimonialItemCopy[];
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
  readonly aboutPage: {
    readonly metadata: {
      readonly title: string;
      readonly description: string;
    };
    readonly breadcrumbHome: string;
    readonly breadcrumbAbout: string;
    readonly breadcrumbAriaLabel: string;
    readonly hero: {
      readonly eyebrow: string;
      readonly heading: string;
      readonly story: string;
      readonly imageAlt: string;
      readonly purposeLabel: string;
      readonly purposeQuote: string;
    };
    readonly values: {
      readonly eyebrow: string;
      readonly heading: string;
      readonly intro: string;
      readonly items: readonly [
        AboutValueItemCopy,
        AboutValueItemCopy,
        AboutValueItemCopy,
      ];
    };
    readonly visionMission: {
      readonly eyebrow: string;
      readonly heading: string;
      readonly visionLabel: string;
      readonly visionText: string;
      readonly missionLabel: string;
      readonly missionText: string;
    };
    readonly snapshot: {
      readonly eyebrow: string;
      readonly heading: string;
      readonly intro: string;
      readonly branchesLabel: string;
      readonly branchesFallback: string;
      readonly specialtiesLabel: string;
      readonly specialtiesNote: string;
      readonly doctorsLabel: string;
      readonly doctorsNote: string;
      readonly licensingLabel: string;
      readonly licensingBadge: string;
      readonly licensingFallback: string;
      readonly exploreServicesCta: string;
      readonly meetDoctorsCta: string;
      readonly bookAppointmentCta: string;
    };
  };
  readonly locations: {
    readonly metadata: {
      readonly title: string;
      readonly description: string;
      readonly branchTitleTemplate: string;
      readonly branchDescriptionTemplate: string;
    };
    readonly breadcrumbHome: string;
    readonly breadcrumbLocations: string;
    readonly breadcrumbAriaLabel: string;
    readonly index: {
      readonly eyebrow: string;
      readonly heading: string;
      readonly intro: string;
      readonly jumpToPrefix: string;
      readonly exploreBranchCta: string;
      readonly insuranceCrossLinkEyebrow: string;
      readonly insuranceCrossLinkTitle: string;
      readonly insuranceCrossLinkDescription: string;
      readonly insuranceCrossLinkCta: string;
    };
    readonly detail: {
      readonly eyebrowPrefix: string;
      readonly addressLabel: string;
      readonly hoursLabel: string;
      readonly phonesLabel: string;
      readonly phoneFallback: string;
      readonly hoursFallback: string;
      readonly whatsappCta: string;
      readonly whatsappUnavailable: string;
      readonly directionsCta: string;
      readonly bookCta: string;
      readonly specialtiesEyebrow: string;
      readonly specialtiesHeadingTemplate: string;
      readonly specialtiesIntro: string;
      readonly specialtiesMoreHeading: string;
      readonly specialtiesViewServiceCta: string;
      readonly specialtiesExploreAllTemplate: string;
      readonly specialtiesEmptyBadge: string;
      readonly specialtiesEmptyTitle: string;
      readonly specialtiesEmptyDescription: string;
      readonly specialtiesErrorBadge: string;
      readonly specialtiesErrorTitle: string;
      readonly specialtiesErrorDescription: string;
      readonly doctorsEyebrow: string;
      readonly doctorsHeadingTemplate: string;
      readonly doctorsIntro: string;
      readonly doctorsViewAllTemplate: string;
      readonly doctorsEmptyBadge: string;
      readonly doctorsEmptyTitle: string;
      readonly doctorsEmptyDescription: string;
      readonly doctorsErrorBadge: string;
      readonly doctorsErrorTitle: string;
      readonly doctorsErrorDescription: string;
      readonly otherBranchEyebrow: string;
      readonly otherBranchHeading: string;
      readonly otherBranchCtaTemplate: string;
      readonly allLocationsCta: string;
      readonly branchErrorBadge: string;
      readonly branchErrorTitle: string;
      readonly branchErrorDescription: string;
    };
    readonly map: {
      readonly eyebrow: string;
      readonly placeholderNote: string;
      readonly loadMapCta: string;
      readonly openDirectionsCta: string;
      readonly iframeTitleTemplate: string;
      readonly mapUnavailableNote: string;
    };
  };
  readonly insurancePage: {
    readonly metadata: {
      readonly title: string;
      readonly description: string;
    };
    readonly breadcrumbHome: string;
    readonly breadcrumbInsurance: string;
    readonly breadcrumbAriaLabel: string;
    readonly eyebrow: string;
    readonly heading: string;
    readonly intro: string;
    readonly directory: {
      readonly eyebrow: string;
      readonly heading: string;
      readonly searchLabel: string;
      readonly searchPlaceholder: string;
      readonly clearSearchCta: string;
      readonly countTemplate: string;
      readonly partnersStripAlt: string;
      readonly coverageFallback: string;
      readonly noMatchesBadge: string;
      readonly noMatchesTitle: string;
      readonly noMatchesDescriptionTemplate: string;
      readonly errorBadge: string;
      readonly errorTitle: string;
      readonly errorDescription: string;
      readonly emptyBadge: string;
      readonly emptyTitle: string;
      readonly emptyDescription: string;
    };
    readonly tabby: {
      readonly eyebrow: string;
      readonly heading: string;
      readonly description: string;
      readonly cta: string;
      readonly logoAlt: string;
    };
    readonly verification: {
      readonly eyebrow: string;
      readonly heading: string;
      readonly description: string;
      readonly callCta: string;
      readonly whatsappCta: string;
      readonly whatsappUnavailable: string;
      readonly whatsappMessageTemplate: string;
      readonly branchesUnavailable: string;
      readonly exploreLocationsCta: string;
    };
  };
  readonly servicesPage: {
    readonly metadata: {
      readonly title: string;
      readonly description: string;
      readonly detailTitleTemplate: string;
      readonly detailDescriptionFallbackTemplate: string;
    };
    readonly breadcrumbHome: string;
    readonly breadcrumbServices: string;
    readonly breadcrumbAriaLabel: string;
    readonly index: {
      readonly eyebrow: string;
      readonly heading: string;
      readonly intro: string;
      readonly directoryEyebrow: string;
      readonly directoryHeading: string;
      readonly categoryFilterLabel: string;
      readonly branchFilterLabel: string;
      readonly allCategoriesLabel: string;
      readonly allBranchesLabel: string;
      readonly searchLabel: string;
      readonly searchPlaceholder: string;
      readonly clearSearchCta: string;
      readonly countTemplate: string;
      readonly featuredEyebrow: string;
      readonly indexEyebrow: string;
      readonly quickJumpLabel: string;
      readonly quickJumpAriaLabel: string;
      readonly disciplineCountTemplate: string;
      readonly disciplineSingularCountTemplate: string;
      readonly viewSpecialtyCta: string;
      readonly bookSpecialtyCta: string;
      readonly moreTreatmentsTemplate: string;
      readonly treatmentsCountTemplate: string;
      readonly availableAtFallback: string;
      readonly noMatchesBadge: string;
      readonly noMatchesTitle: string;
      readonly noMatchesDescription: string;
      readonly resetFiltersCta: string;
      readonly errorBadge: string;
      readonly errorTitle: string;
      readonly errorDescription: string;
      readonly emptyBadge: string;
      readonly emptyTitle: string;
      readonly emptyDescription: string;
    };
    readonly detail: {
      readonly overviewEyebrow: string;
      readonly overviewHeading: string;
      readonly treatmentsEyebrow: string;
      readonly treatmentsHeading: string;
      readonly treatmentsIntro: string;
      readonly faqsEyebrow: string;
      readonly faqsHeading: string;
      readonly faqsIntro: string;
      readonly branchesEyebrow: string;
      readonly branchesHeading: string;
      readonly branchesIntro: string;
      readonly viewClinicCta: string;
      readonly branchesEmptyNote: string;
      readonly doctorsEyebrow: string;
      readonly doctorsHeading: string;
      readonly doctorsIntro: string;
      readonly doctorsEmptyBadge: string;
      readonly doctorsEmptyTitle: string;
      readonly doctorsEmptyDescription: string;
      readonly doctorsErrorBadge: string;
      readonly doctorsErrorTitle: string;
      readonly doctorsErrorDescription: string;
      readonly bookingEyebrow: string;
      readonly bookingHeadingTemplate: string;
      readonly bookingDescription: string;
      readonly selectBranchLabel: string;
      readonly selectBranchAriaLabel: string;
      readonly bookAppointmentCta: string;
      readonly whatsappCta: string;
      readonly whatsappUnavailable: string;
      readonly whatsappMessageTemplate: string;
      readonly relatedEyebrow: string;
      readonly relatedHeading: string;
      readonly allSpecialtiesCta: string;
      readonly serviceErrorBadge: string;
      readonly serviceErrorTitle: string;
      readonly serviceErrorDescription: string;
    };
  };
  readonly doctorsPage: {
    readonly metadata: {
      readonly title: string;
      readonly description: string;
      readonly detailTitleTemplate: string;
      readonly detailDescriptionFallbackTemplate: string;
    };
    readonly breadcrumbHome: string;
    readonly breadcrumbDoctors: string;
    readonly breadcrumbAriaLabel: string;
    readonly index: {
      readonly eyebrow: string;
      readonly heading: string;
      readonly intro: string;
      readonly directoryEyebrow: string;
      readonly directoryHeading: string;
      readonly branchFilterLabel: string;
      readonly allBranchesLabel: string;
      readonly specialtyFilterLabel: string;
      readonly allSpecialtiesLabel: string;
      readonly searchLabel: string;
      readonly searchPlaceholder: string;
      readonly clearSearchCta: string;
      readonly countTemplate: string;
      readonly viewProfileCta: string;
      readonly availableAtFallback: string;
      readonly noMatchesBadge: string;
      readonly noMatchesTitle: string;
      readonly noMatchesDescription: string;
      readonly resetFiltersCta: string;
      readonly errorBadge: string;
      readonly errorTitle: string;
      readonly errorDescription: string;
      readonly emptyBadge: string;
      readonly emptyTitle: string;
      readonly emptyDescription: string;
    };
    readonly detail: {
      readonly specialtiesLabel: string;
      readonly branchesLabel: string;
      readonly languagesLabel: string;
      readonly biographyEyebrow: string;
      readonly biographyFallback: string;
      readonly expertiseEyebrow: string;
      readonly expertiseSingularCountTemplate: string;
      readonly expertiseCountTemplate: string;
      readonly bookingEyebrow: string;
      readonly bookingHeadingTemplate: string;
      readonly bookingDescription: string;
      readonly selectBranchLabel: string;
      readonly selectBranchAriaLabel: string;
      readonly bookWithDoctorTemplate: string;
      readonly whatsappCta: string;
      readonly whatsappUnavailable: string;
      readonly whatsappMessageTemplate: string;
      readonly colleaguesEyebrow: string;
      readonly colleaguesHeading: string;
      readonly viewProfileCta: string;
      readonly allDoctorsCta: string;
      readonly doctorErrorBadge: string;
      readonly doctorErrorTitle: string;
      readonly doctorErrorDescription: string;
    };
  };
  readonly offersPage: {
    readonly metadata: {
      readonly title: string;
      readonly description: string;
    };
    readonly breadcrumbHome: string;
    readonly breadcrumbOffers: string;
    readonly breadcrumbAriaLabel: string;
    readonly eyebrow: string;
    readonly heading: string;
    readonly intro: string;
    readonly countdown: {
      readonly limitedTimeLabel: string;
      readonly endingSoonLabel: string;
      readonly endsInLabel: string;
      readonly expiredLabel: string;
      readonly daysUnit: string;
      readonly hoursUnit: string;
      readonly minutesUnit: string;
      readonly secondsUnit: string;
    };
    readonly directory: {
      readonly eyebrow: string;
      readonly heading: string;
      readonly featuredBadge: string;
      readonly branchFilterLabel: string;
      readonly allBranchesLabel: string;
      readonly countTemplate: string;
      readonly availableAtLabel: string;
      readonly allBranchesFallback: string;
      readonly validUntilTemplate: string;
      readonly relatedSpecialtyLabel: string;
      readonly bookCta: string;
      readonly whatsappCta: string;
      readonly whatsappUnavailable: string;
      readonly whatsappMessageTemplate: string;
      readonly noBranchMatchesBadge: string;
      readonly noBranchMatchesTitle: string;
      readonly noBranchMatchesDescription: string;
      readonly showAllBranchesCta: string;
      readonly errorBadge: string;
      readonly errorTitle: string;
      readonly errorDescription: string;
      readonly emptyBadge: string;
      readonly emptyTitle: string;
      readonly emptyDescription: string;
      readonly exploreServicesCta: string;
      readonly exploreLocationsCta: string;
    };
  };
  readonly careersPage: {
    readonly metadata: {
      readonly title: string;
      readonly description: string;
    };
    readonly breadcrumbHome: string;
    readonly breadcrumbCareers: string;
    readonly breadcrumbAriaLabel: string;
    readonly eyebrow: string;
    readonly heading: string;
    readonly intro: string;
    readonly clinicsLabel: string;
    readonly clinicsFallback: string;
    readonly licensingLabel: string;
    readonly licensingFallback: string;
    readonly areas: {
      readonly eyebrow: string;
      readonly heading: string;
      readonly intro: string;
      readonly items: readonly CareerAreaItemCopy[];
    };
    readonly apply: {
      readonly eyebrow: string;
      readonly heading: string;
      readonly intro: string;
      readonly checklistHeading: string;
      readonly checklistItems: readonly string[];
      readonly sendCvCta: string;
      readonly directEmailLabel: string;
      readonly emailSubject: string;
      readonly emailBody: string;
      readonly emailFallbackNote: string;
    };
  };
  readonly blogPage: {
    readonly metadata: {
      readonly title: string;
      readonly description: string;
      readonly detailTitleTemplate: string;
      readonly detailDescriptionFallbackTemplate: string;
    };
    readonly breadcrumbHome: string;
    readonly breadcrumbBlog: string;
    readonly breadcrumbAriaLabel: string;
    readonly coverFallback: {
      readonly eyebrow: string;
      readonly subtitle: string;
    };
    readonly card: {
      readonly readTimeTemplate: string;
      readonly readArticleCta: string;
      readonly allBranchesLabel: string;
      readonly uncategorizedLabel: string;
    };
    readonly index: {
      readonly eyebrow: string;
      readonly heading: string;
      readonly intro: string;
      readonly directoryEyebrow: string;
      readonly directoryHeading: string;
      readonly categoryFilterLabel: string;
      readonly allCategoriesLabel: string;
      readonly branchFilterLabel: string;
      readonly allBranchesLabel: string;
      readonly searchLabel: string;
      readonly searchPlaceholder: string;
      readonly clearSearchCta: string;
      readonly countTemplate: string;
      readonly pageIndicatorTemplate: string;
      readonly previousPageCta: string;
      readonly nextPageCta: string;
      readonly paginationAriaLabel: string;
      readonly noMatchesBadge: string;
      readonly noMatchesTitle: string;
      readonly noMatchesDescription: string;
      readonly resetFiltersCta: string;
      readonly errorBadge: string;
      readonly errorTitle: string;
      readonly errorDescription: string;
      readonly emptyBadge: string;
      readonly emptyTitle: string;
      readonly emptyDescription: string;
    };
    readonly detail: {
      readonly readTimeTemplate: string;
      readonly publishedLabel: string;
      readonly branchesLabel: string;
      readonly allBranchesLabel: string;
      readonly uncategorizedLabel: string;
      readonly authorEyebrow: string;
      readonly viewDoctorProfileCta: string;
      readonly bookingEyebrow: string;
      readonly bookingHeadingWithDoctorTemplate: string;
      readonly bookingHeadingDefault: string;
      readonly bookingDescription: string;
      readonly selectBranchLabel: string;
      readonly selectBranchAriaLabel: string;
      readonly bookWithDoctorTemplate: string;
      readonly bookAppointmentCta: string;
      readonly whatsappCta: string;
      readonly whatsappUnavailable: string;
      readonly whatsappMessageWithAuthorTemplate: string;
      readonly whatsappMessageDefaultTemplate: string;
      readonly relatedEyebrow: string;
      readonly relatedHeading: string;
      readonly backToBlogCta: string;
      readonly postErrorBadge: string;
      readonly postErrorTitle: string;
      readonly postErrorDescription: string;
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
  readonly bookingPage: {
    readonly metadata: {
      readonly title: string;
      readonly description: string;
    };
    readonly breadcrumbHome: string;
    readonly breadcrumbBook: string;
    readonly breadcrumbAriaLabel: string;
    readonly eyebrow: string;
    readonly heading: string;
    readonly intro: string;
    readonly loadingSrLabel: string;
    readonly errorBadge: string;
    readonly errorTitle: string;
    readonly errorDescription: string;
    readonly emptyBadge: string;
    readonly emptyTitle: string;
    readonly emptyDescription: string;
    readonly fallbackLocationsCta: string;
    readonly steps: {
      readonly navAriaLabel: string;
      readonly branchNumber: string;
      readonly branchLabel: string;
      readonly careNumber: string;
      readonly careLabel: string;
      readonly scheduleNumber: string;
      readonly scheduleLabel: string;
    };
    readonly step1: {
      readonly eyebrow: string;
      readonly heading: string;
      readonly intro: string;
      readonly hoursFallback: string;
      readonly selectedLabel: string;
      readonly selectLabel: string;
      readonly continueCta: string;
    };
    readonly step2: {
      readonly eyebrow: string;
      readonly heading: string;
      readonly intro: string;
      readonly offerBannerLabel: string;
      readonly clearOfferCta: string;
      readonly specialtyLabel: string;
      readonly specialtyPlaceholder: string;
      readonly noSpecialtiesNote: string;
      readonly doctorLabel: string;
      readonly doctorAnyOption: string;
      readonly doctorHint: string;
      readonly noDoctorsNote: string;
      readonly requirementNote: string;
      readonly backCta: string;
      readonly continueCta: string;
    };
    readonly step3: {
      readonly eyebrow: string;
      readonly heading: string;
      readonly intro: string;
      readonly dateLabel: string;
      readonly dateHint: string;
      readonly timeSlotLabel: string;
      readonly timeSlots: {
        readonly morning: {
          readonly label: string;
          readonly range: string;
        };
        readonly afternoon: {
          readonly label: string;
          readonly range: string;
        };
        readonly evening: {
          readonly label: string;
          readonly range: string;
        };
      };
      readonly fullNameLabel: string;
      readonly fullNamePlaceholder: string;
      readonly phoneLabel: string;
      readonly phonePlaceholder: string;
      readonly emailLabel: string;
      readonly emailOptionalTag: string;
      readonly emailPlaceholder: string;
      readonly notesLabel: string;
      readonly notesOptionalTag: string;
      readonly notesPlaceholder: string;
      readonly notesCounterTemplate: string;
      readonly websiteHoneypotLabel: string;
      readonly privacyNote: string;
      readonly backCta: string;
      readonly submitCta: string;
      readonly submittingCta: string;
    };
    readonly summary: {
      readonly eyebrow: string;
      readonly heading: string;
      readonly branchLabel: string;
      readonly offerLabel: string;
      readonly specialtyLabel: string;
      readonly doctorLabel: string;
      readonly scheduleLabel: string;
      readonly notSelectedYet: string;
      readonly anySpecialist: string;
      readonly whatsappPrompt: string;
      readonly whatsappCta: string;
      readonly whatsappUnavailable: string;
      readonly whatsappMessageTemplate: string;
    };
    readonly feedback: {
      readonly validationHeading: string;
      readonly rateLimitedHeading: string;
      readonly rateLimitedMessage: string;
      readonly unconfiguredHeading: string;
      readonly unconfiguredMessage: string;
      readonly providerErrorHeading: string;
      readonly providerErrorMessage: string;
      readonly networkErrorHeading: string;
      readonly networkErrorMessage: string;
      readonly continueOnWhatsAppCta: string;
      readonly successBadge: string;
      readonly successHeading: string;
      readonly successDescription: string;
      readonly referenceLabel: string;
      readonly successWhatsAppCta: string;
      readonly bookAnotherCta: string;
    };
  };
  readonly notFoundPage: {
    readonly eyebrow: string;
    readonly heading: string;
    readonly description: string;
    readonly quickLinksHeading: string;
    readonly quickLinksAriaLabel: string;
    readonly homeCta: string;
    readonly bookCta: string;
    readonly servicesCta: string;
    readonly doctorsCta: string;
    readonly locationsCta: string;
  };
  readonly previewAccess: {
    readonly metadata: {
      readonly title: string;
      readonly description: string;
    };
    readonly eyebrow: string;
    readonly heading: string;
    readonly description: string;
    readonly passwordLabel: string;
    readonly passwordPlaceholder: string;
    readonly submitCta: string;
    readonly submittingCta: string;
    readonly invalidPasswordError: string;
    readonly rateLimitedError: string;
    readonly genericError: string;
    readonly confidentialityNote: string;
    readonly logoAlt: string;
  };
}
