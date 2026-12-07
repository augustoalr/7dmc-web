import Link from 'next/link';
import { ArrowRightIcon } from '@/components/ui/Icons';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatePanel } from '@/components/ui/StatePanel';
import type { Dictionary } from '@/i18n';
import type { Offer } from '@/lib/cms';
import { buildBookingIntentHref, SITE_ROUTES } from '@/lib/navigation';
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
      className="scroll-mt-24 border-y border-border-subtle bg-surface-warm"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-gutter py-16 sm:py-20">
        <ScrollReveal>
          <SectionHeading
            id="offers-heading"
            eyebrow={copy.eyebrow}
            title={copy.heading}
            description={copy.intro}
          />
        </ScrollReveal>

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
          <ScrollReveal delayMs={100}>
            <div className="divide-y divide-border-subtle border-y border-border-subtle">
            {offers.map((offer) => {
              const branchLabel = formatBranchNames(
                offer.branches,
                copy.allBranchesLabel,
              );

              return (
                <article
                  key={offer.id}
                  className="flex flex-col gap-6 py-8 md:flex-row md:items-center md:justify-between"
                >
                  <div className="flex min-w-0 max-w-2xl flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium tracking-[0.16em] text-brand-accent uppercase">
                      {offer.priceBadge ? <span>{offer.priceBadge}</span> : null}
                      {offer.priceBadge ? (
                        <span aria-hidden="true" className="text-border-strong">
                          ·
                        </span>
                      ) : null}
                      <span className="text-ink-muted">
                        {copy.availableAtLabel}: {branchLabel}
                      </span>
                    </div>

                    <h3 className="text-overflow-safe font-serif text-2xl font-normal leading-snug text-ink-primary sm:text-3xl">
                      {offer.title}
                    </h3>

                    <p className="text-overflow-safe text-sm font-light leading-relaxed text-ink-secondary">
                      {offer.description}
                    </p>
                  </div>

                  <div className="shrink-0">
                    <Link
                      href={buildBookingIntentHref({
                        offer: offer.slug,
                        service: offer.service?.slug,
                      })}
                      className="inline-flex min-h-11 items-center justify-center rounded-pill border border-brand-primary px-7 py-2.5 text-xs font-medium tracking-[0.16em] text-brand-primary uppercase transition-colors hover:bg-brand-primary hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                    >
                      {copy.bookCta}
                    </Link>
                  </div>
                </article>
              );
            })}
            </div>
          </ScrollReveal>
        )}

        {!hasError ? (
          <div className="pt-2">
            <Link
              href={SITE_ROUTES.offers}
              className="group inline-flex min-h-11 items-center gap-2.5 text-xs font-medium tracking-[0.18em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
            >
              <span>{copy.exploreAllCta}</span>
              <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
