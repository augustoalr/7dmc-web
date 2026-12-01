import Link from 'next/link';
import { ArrowRightIcon, MapPinIcon } from '@/components/ui/Icons';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatePanel } from '@/components/ui/StatePanel';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { Dictionary } from '@/i18n';
import type { Offer } from '@/lib/cms';
import { SITE_ROUTES } from '@/lib/navigation';
import { formatBranchNames } from './home.helpers';

export interface OffersSectionProps {
  readonly offers: readonly Offer[];
  readonly hasError: boolean;
  readonly copy: Dictionary['home']['offers'];
  readonly statesCopy: Dictionary['states'];
}

export function OffersSection({
  offers,
  hasError,
  copy,
  statesCopy,
}: OffersSectionProps) {
  if (!hasError && offers.length === 0) {
    return null;
  }

  return (
    <section
      id="offers"
      aria-labelledby="offers-heading"
      className="scroll-mt-24 border-b border-border-subtle bg-surface-warm"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-gutter py-section lg:py-section-lg">
        <SectionHeading
          id="offers-heading"
          eyebrow={copy.eyebrow}
          title={copy.heading}
          description={copy.intro}
        />

        {hasError ? (
          <StatePanel
            variant="error"
            headingAs="h3"
            badgeLabel={copy.errorBadge}
            title={copy.errorTitle}
            description={copy.errorDescription}
            fallbackTitle={statesCopy.fallbackTitle}
            fallbackDescription={statesCopy.fallbackDescription}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {offers.map((offer) => {
              const branchLabel = formatBranchNames(
                offer.branches,
                copy.allBranchesLabel,
              );

              return (
                <article
                  key={offer.id}
                  className="flex min-w-0 flex-col justify-between gap-5 rounded-card border border-border-subtle bg-surface-primary p-card shadow-card"
                >
                  <div className="flex min-w-0 flex-col gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {offer.priceBadge ? (
                        <StatusBadge label={offer.priceBadge} tone="brand" />
                      ) : null}
                      {offer.service ? (
                        <StatusBadge
                          label={offer.service.title}
                          tone="neutral"
                        />
                      ) : null}
                    </div>

                    <h3 className="text-overflow-safe font-serif text-xl font-semibold leading-snug text-brand-primary">
                      {offer.title}
                    </h3>

                    <p className="text-overflow-safe text-sm leading-relaxed text-ink-secondary">
                      {offer.description}
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 border-t border-border-subtle pt-4">
                    <p className="text-overflow-safe flex items-center gap-1.5 text-xs text-ink-muted">
                      <MapPinIcon className="h-3.5 w-3.5 shrink-0 text-brand-accent" />
                      <span>
                        <span className="font-semibold text-ink-secondary">
                          {copy.availableAtLabel}:{' '}
                        </span>
                        {branchLabel}
                      </span>
                    </p>

                    <Link
                      href={SITE_ROUTES.book}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-primary transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                    >
                      <span>{copy.bookCta}</span>
                      <ArrowRightIcon className="h-4 w-4 shrink-0" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
