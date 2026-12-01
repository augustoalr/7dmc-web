import { StatusBadge } from '@/components/ui/StatusBadge';
import type { Dictionary } from '@/i18n';

export interface SampleDataBannerProps {
  readonly copy: Dictionary['home']['sampleBanner'];
}

export function SampleDataBanner({ copy }: SampleDataBannerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="border-b border-status-warning-border bg-status-warning-surface text-status-warning"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-2 px-gutter py-2.5 text-xs">
        <StatusBadge label={copy.badge} tone="warning" />
        <p className="text-overflow-safe min-w-0 flex-1 leading-relaxed font-medium">
          {copy.message}
        </p>
      </div>
    </div>
  );
}
