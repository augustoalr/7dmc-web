export type StatePanelVariant =
  | 'loading'
  | 'error'
  | 'empty'
  | 'info'
  | 'success'
  | 'warning';

export type StatusBadgeTone =
  | 'neutral'
  | 'brand'
  | 'info'
  | 'success'
  | 'warning'
  | 'danger';

export interface ResolvedStatePanelConfig {
  readonly role: 'status' | 'alert';
  readonly ariaLive: 'polite' | 'assertive';
  readonly ariaBusy: boolean;
  readonly showSkeleton: boolean;
  readonly containerClassName: string;
  readonly titleClassName: string;
  readonly descriptionClassName: string;
  readonly badgeTone: StatusBadgeTone;
  readonly displayTitle: string;
  readonly displayDescription: string;
}

const VARIANT_STYLES: Readonly<
  Record<
    StatePanelVariant,
    Omit<ResolvedStatePanelConfig, 'displayTitle' | 'displayDescription'>
  >
> = {
  loading: {
    role: 'status',
    ariaLive: 'polite',
    ariaBusy: true,
    showSkeleton: true,
    containerClassName:
      'bg-surface-secondary border-border-subtle text-ink-primary',
    titleClassName: 'text-ink-primary',
    descriptionClassName: 'text-ink-secondary',
    badgeTone: 'neutral',
  },
  error: {
    role: 'alert',
    ariaLive: 'assertive',
    ariaBusy: false,
    showSkeleton: false,
    containerClassName:
      'bg-status-danger-surface border-status-danger-border text-status-danger',
    titleClassName: 'text-status-danger',
    descriptionClassName: 'text-status-danger',
    badgeTone: 'danger',
  },
  empty: {
    role: 'status',
    ariaLive: 'polite',
    ariaBusy: false,
    showSkeleton: false,
    containerClassName:
      'bg-surface-secondary border-border-subtle text-ink-primary',
    titleClassName: 'text-ink-primary',
    descriptionClassName: 'text-ink-secondary',
    badgeTone: 'neutral',
  },
  info: {
    role: 'status',
    ariaLive: 'polite',
    ariaBusy: false,
    showSkeleton: false,
    containerClassName:
      'bg-status-info-surface border-status-info-border text-status-info',
    titleClassName: 'text-status-info',
    descriptionClassName: 'text-status-info',
    badgeTone: 'info',
  },
  success: {
    role: 'status',
    ariaLive: 'polite',
    ariaBusy: false,
    showSkeleton: false,
    containerClassName:
      'bg-status-success-surface border-status-success-border text-status-success',
    titleClassName: 'text-status-success',
    descriptionClassName: 'text-status-success',
    badgeTone: 'success',
  },
  warning: {
    role: 'status',
    ariaLive: 'polite',
    ariaBusy: false,
    showSkeleton: false,
    containerClassName:
      'bg-status-warning-surface border-status-warning-border text-status-warning',
    titleClassName: 'text-status-warning',
    descriptionClassName: 'text-status-warning',
    badgeTone: 'warning',
  },
} as const;

export function normalizeDisplayText(
  value: string | undefined,
  fallback: string,
): string {
  const trimmed = value?.trim();

  if (!trimmed) {
    return fallback.trim();
  }

  return trimmed;
}

export function resolveStatePanelConfig(params: {
  readonly variant: StatePanelVariant;
  readonly title?: string;
  readonly description?: string;
  readonly fallbackTitle: string;
  readonly fallbackDescription: string;
}): ResolvedStatePanelConfig {
  const preset = VARIANT_STYLES[params.variant];

  return {
    ...preset,
    displayTitle: normalizeDisplayText(params.title, params.fallbackTitle),
    displayDescription: normalizeDisplayText(
      params.description,
      params.fallbackDescription,
    ),
  };
}
