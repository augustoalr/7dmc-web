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
