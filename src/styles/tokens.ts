export const SEMANTIC_COLOR_TOKENS = {
  surfacePrimary: {
    cssVar: '--dmc-surface-primary',
    tailwindToken: '--color-surface-primary',
    value: '#FFFFFF',
    group: 'surface',
  },
  surfaceSecondary: {
    cssVar: '--dmc-surface-secondary',
    tailwindToken: '--color-surface-secondary',
    value: '#F7F8FA',
    group: 'surface',
  },
  surfaceMuted: {
    cssVar: '--dmc-surface-muted',
    tailwindToken: '--color-surface-muted',
    value: '#EEF1F5',
    group: 'surface',
  },
  surfaceWarm: {
    cssVar: '--dmc-surface-warm',
    tailwindToken: '--color-surface-warm',
    value: '#FAF8F5',
    group: 'surface',
  },
  inkPrimary: {
    cssVar: '--dmc-ink-primary',
    tailwindToken: '--color-ink-primary',
    value: '#141923',
    group: 'ink',
  },
  inkSecondary: {
    cssVar: '--dmc-ink-secondary',
    tailwindToken: '--color-ink-secondary',
    value: '#3B4559',
    group: 'ink',
  },
  inkMuted: {
    cssVar: '--dmc-ink-muted',
    tailwindToken: '--color-ink-muted',
    value: '#556073',
    group: 'ink',
  },
  inkInverse: {
    cssVar: '--dmc-ink-inverse',
    tailwindToken: '--color-ink-inverse',
    value: '#FFFFFF',
    group: 'ink',
  },
  inkInverseMuted: {
    cssVar: '--dmc-ink-inverse-muted',
    tailwindToken: '--color-ink-inverse-muted',
    value: '#CBD5E1',
    group: 'ink',
  },
  brandPrimary: {
    cssVar: '--dmc-brand-primary',
    tailwindToken: '--color-brand-primary',
    value: '#102A43',
    group: 'brand',
  },
  brandSurface: {
    cssVar: '--dmc-brand-surface',
    tailwindToken: '--color-brand-surface',
    value: '#0B1F33',
    group: 'brand',
  },
  brandAccent: {
    cssVar: '--dmc-brand-accent',
    tailwindToken: '--color-brand-accent',
    value: '#244F75',
    group: 'brand',
  },
  borderSubtle: {
    cssVar: '--dmc-border-subtle',
    tailwindToken: '--color-border-subtle',
    value: '#DCE2EA',
    group: 'border',
  },
  borderStrong: {
    cssVar: '--dmc-border-strong',
    tailwindToken: '--color-border-strong',
    value: '#B8C2D1',
    group: 'border',
  },
  borderInverse: {
    cssVar: '--dmc-border-inverse',
    tailwindToken: '--color-border-inverse',
    value: '#2B4662',
    group: 'border',
  },
  statusSuccess: {
    cssVar: '--dmc-status-success',
    tailwindToken: '--color-status-success',
    value: '#14532D',
    group: 'status',
  },
  statusSuccessSurface: {
    cssVar: '--dmc-status-success-surface',
    tailwindToken: '--color-status-success-surface',
    value: '#ECFDF3',
    group: 'status',
  },
  statusSuccessBorder: {
    cssVar: '--dmc-status-success-border',
    tailwindToken: '--color-status-success-border',
    value: '#A7F3D0',
    group: 'status',
  },
  statusWarning: {
    cssVar: '--dmc-status-warning',
    tailwindToken: '--color-status-warning',
    value: '#78350F',
    group: 'status',
  },
  statusWarningSurface: {
    cssVar: '--dmc-status-warning-surface',
    tailwindToken: '--color-status-warning-surface',
    value: '#FFFBEB',
    group: 'status',
  },
  statusWarningBorder: {
    cssVar: '--dmc-status-warning-border',
    tailwindToken: '--color-status-warning-border',
    value: '#FDE68A',
    group: 'status',
  },
  statusDanger: {
    cssVar: '--dmc-status-danger',
    tailwindToken: '--color-status-danger',
    value: '#991B1B',
    group: 'status',
  },
  statusDangerSurface: {
    cssVar: '--dmc-status-danger-surface',
    tailwindToken: '--color-status-danger-surface',
    value: '#FEF2F2',
    group: 'status',
  },
  statusDangerBorder: {
    cssVar: '--dmc-status-danger-border',
    tailwindToken: '--color-status-danger-border',
    value: '#FECACA',
    group: 'status',
  },
  statusInfo: {
    cssVar: '--dmc-status-info',
    tailwindToken: '--color-status-info',
    value: '#1E3A5F',
    group: 'status',
  },
  statusInfoSurface: {
    cssVar: '--dmc-status-info-surface',
    tailwindToken: '--color-status-info-surface',
    value: '#EFF6FF',
    group: 'status',
  },
  statusInfoBorder: {
    cssVar: '--dmc-status-info-border',
    tailwindToken: '--color-status-info-border',
    value: '#BFDBFE',
    group: 'status',
  },
} as const;

export const SEMANTIC_SPACING_TOKENS = {
  gutter: {
    cssVar: '--dmc-space-gutter',
    tailwindToken: '--spacing-gutter',
    value: '1.25rem',
  },
  card: {
    cssVar: '--dmc-space-card',
    tailwindToken: '--spacing-card',
    value: '1.5rem',
  },
  cardLg: {
    cssVar: '--dmc-space-card-lg',
    tailwindToken: '--spacing-card-lg',
    value: '2rem',
  },
  section: {
    cssVar: '--dmc-space-section',
    tailwindToken: '--spacing-section',
    value: '3.5rem',
  },
  sectionLg: {
    cssVar: '--dmc-space-section-lg',
    tailwindToken: '--spacing-section-lg',
    value: '5rem',
  },
} as const;

export const SEMANTIC_RADIUS_TOKENS = {
  control: {
    cssVar: '--dmc-radius-control',
    tailwindToken: '--radius-control',
    value: '0.5rem',
  },
  panel: {
    cssVar: '--dmc-radius-panel',
    tailwindToken: '--radius-panel',
    value: '0.75rem',
  },
  card: {
    cssVar: '--dmc-radius-card',
    tailwindToken: '--radius-card',
    value: '1rem',
  },
  pill: {
    cssVar: '--dmc-radius-pill',
    tailwindToken: '--radius-pill',
    value: '9999px',
  },
} as const;

export const SEMANTIC_SHADOW_TOKENS = {
  subtle: {
    cssVar: '--dmc-shadow-subtle',
    tailwindToken: '--shadow-subtle',
    value: '0 1px 2px 0 rgb(16 42 67 / 0.05)',
  },
  card: {
    cssVar: '--dmc-shadow-card',
    tailwindToken: '--shadow-card',
    value: '0 8px 24px -12px rgb(16 42 67 / 0.12)',
  },
  elevated: {
    cssVar: '--dmc-shadow-elevated',
    tailwindToken: '--shadow-elevated',
    value: '0 16px 36px -16px rgb(16 42 67 / 0.18)',
  },
} as const;

export const SEMANTIC_TYPOGRAPHY_TOKENS = {
  serifVar: '--font-serif-family',
  sansVar: '--font-sans-family',
  serifFallback: 'Georgia, "Times New Roman", serif',
  sansFallback: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
} as const;

export type SemanticColorTokenName = keyof typeof SEMANTIC_COLOR_TOKENS;

export function cssVarReference(cssVar: string): string {
  return `var(${cssVar})`;
}
