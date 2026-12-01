import type { Dictionary } from '@/i18n';

export interface SampleDataBannerProps {
  readonly copy: Dictionary['home']['sampleBanner'];
}

export function SampleDataBanner({ copy }: SampleDataBannerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="border-b border-border-subtle bg-surface-warm text-ink-secondary"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-1 px-gutter py-2 text-center text-xs">
        <span className="font-medium tracking-[0.18em] text-brand-accent uppercase">
          {copy.badge}
        </span>
        <span aria-hidden="true" className="text-border-strong">
          ·
        </span>
        <p className="text-overflow-safe font-light tracking-wide text-ink-secondary">
          {copy.message}
        </p>
      </div>
    </div>
  );
}
