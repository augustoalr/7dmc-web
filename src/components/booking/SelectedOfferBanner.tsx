import { SparklesIcon } from '@/components/ui/Icons';
import type { Offer } from '@/lib/cms';

export interface SelectedOfferBannerProps {
  readonly offer: Offer;
  readonly eyebrowLabel: string;
  readonly clearCta: string;
  readonly onClear: () => void;
}

export function SelectedOfferBanner({
  offer,
  eyebrowLabel,
  clearCta,
  onClear,
}: SelectedOfferBannerProps) {
  const priceBadgeText = offer.priceBadge.trim();
  const descriptionText = offer.description.trim();

  return (
    <div className="relative overflow-hidden rounded-panel border border-border-inverse/20 bg-brand-primary p-5 text-ink-inverse shadow-elevated sm:p-6">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 bg-brand-accent"
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-overflow-safe text-xs font-medium tracking-[0.18em] text-ink-inverse-muted uppercase">
              {eyebrowLabel}
            </span>

            {priceBadgeText ? (
              <span className="inline-flex max-w-full items-center gap-1.5 rounded-pill bg-surface-warm px-3 py-1 text-xs font-semibold tracking-[0.14em] text-brand-primary uppercase">
                <SparklesIcon className="h-3.5 w-3.5 shrink-0 text-brand-accent" />
                <span className="text-overflow-safe">{priceBadgeText}</span>
              </span>
            ) : null}
          </div>

          <h3 className="text-overflow-safe font-serif text-xl font-normal leading-snug text-ink-inverse sm:text-2xl">
            {offer.title}
          </h3>

          {descriptionText ? (
            <p className="text-overflow-safe line-clamp-2 text-xs font-light leading-relaxed text-ink-inverse-muted sm:text-sm">
              {descriptionText}
            </p>
          ) : null}
        </div>

        <button
          type="button"
          onClick={onClear}
          className="inline-flex min-h-10 shrink-0 items-center justify-center self-start rounded-pill border border-ink-inverse/35 px-4 py-1.5 text-xs font-medium tracking-[0.14em] text-ink-inverse uppercase transition-colors hover:bg-surface-primary hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface-warm"
        >
          {clearCta}
        </button>
      </div>
    </div>
  );
}
