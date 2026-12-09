import Link from 'next/link';
import { OfferCountdown } from '@/components/offers/OfferCountdown';
import { selectSpotlightOfferIndex } from '@/components/offers/offerCountdown.helpers';
import {
  ArrowRightIcon,
  CalendarIcon,
  MapPinIcon,
  SparklesIcon,
} from '@/components/ui/Icons';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatePanel } from '@/components/ui/StatePanel';
import type { Dictionary } from '@/i18n';
import type { Offer } from '@/lib/cms';
import { buildBookingIntentHref, SITE_ROUTES } from '@/lib/navigation';
import { formatBranchNames } from './home.helpers';

const MAX_SECONDARY_HOME_OFFERS = 2;

export interface OffersSectionProps {
  readonly offers: readonly Offer[];
  readonly hasError: boolean;
  readonly copy: Dictionary['home']['offers'];
  readonly countdownCopy: Dictionary['offersPage']['countdown'];
  readonly validUntilTemplate: string;
  readonly statesCopy: Dictionary['states'];
}

export function OffersSection({
  offers,
  hasError,
  copy,
  countdownCopy,
  validUntilTemplate,
  statesCopy,
}: OffersSectionProps) {
  if (!hasError && offers.length === 0) {
    return null;
  }

  const spotlightIndex = selectSpotlightOfferIndex(offers);
  const spotlightOffer =
    spotlightIndex >= 0 ? (offers[spotlightIndex] ?? null) : null;
  const secondaryOffers = offers
    .filter((_, index) => index !== spotlightIndex)
    .slice(0, MAX_SECONDARY_HOME_OFFERS);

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
            <div className="flex flex-col gap-6 sm:gap-8">
              {spotlightOffer ? (
                <article className="relative overflow-hidden rounded-panel border border-border-inverse/20 bg-brand-primary p-7 text-ink-inverse shadow-elevated sm:p-10">
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 bg-brand-accent"
                  />

                  <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
                    <div className="flex min-w-0 flex-col gap-4 lg:col-span-7">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="inline-flex max-w-full items-center gap-1.5 rounded-pill bg-surface-warm px-4 py-1.5 text-xs font-semibold tracking-[0.16em] text-brand-primary uppercase">
                          <SparklesIcon className="h-3.5 w-3.5 shrink-0 text-brand-accent" />
                          <span className="text-overflow-safe">
                            {spotlightOffer.priceBadge.trim() ||
                              copy.featuredBadge}
                          </span>
                        </span>

                        <span className="inline-flex max-w-full items-center gap-1.5 text-xs font-medium tracking-[0.16em] text-ink-inverse-muted uppercase">
                          <MapPinIcon className="h-3.5 w-3.5 shrink-0 text-ink-inverse-muted" />
                          <span className="text-overflow-safe">
                            {copy.availableAtLabel}:{' '}
                            {formatBranchNames(
                              spotlightOffer.branches,
                              copy.allBranchesLabel,
                            )}
                          </span>
                        </span>
                      </div>

                      <h3 className="text-overflow-safe font-serif text-3xl font-normal leading-[1.1] tracking-tight text-ink-inverse sm:text-4xl lg:text-[2.6rem]">
                        {spotlightOffer.title}
                      </h3>

                      <p className="text-overflow-safe max-w-2xl text-sm font-light leading-relaxed text-ink-inverse-muted sm:text-base">
                        {spotlightOffer.description}
                      </p>
                    </div>

                    <div className="flex flex-col gap-5 lg:col-span-5 lg:border-s lg:border-border-inverse/60 lg:ps-8">
                      <OfferCountdown
                        endsAt={spotlightOffer.endsAt}
                        variant="dark"
                        copy={countdownCopy}
                        validUntilTemplate={validUntilTemplate}
                      />

                      <Link
                        href={buildBookingIntentHref({
                          offer: spotlightOffer.slug,
                          service: spotlightOffer.service?.slug,
                        })}
                        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-pill bg-surface-primary px-7 py-3 text-xs font-semibold tracking-[0.16em] text-brand-primary uppercase transition-colors hover:bg-surface-warm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface-warm"
                      >
                        <CalendarIcon className="h-4 w-4 shrink-0" />
                        <span>{copy.bookCta}</span>
                      </Link>
                    </div>
                  </div>
                </article>
              ) : null}

              {secondaryOffers.length > 0 ? (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {secondaryOffers.map((offer) => {
                    const branchLabel = formatBranchNames(
                      offer.branches,
                      copy.allBranchesLabel,
                    );
                    const priceBadgeText = offer.priceBadge.trim();

                    return (
                      <article
                        key={offer.id}
                        className="relative flex h-full flex-col justify-between gap-6 overflow-hidden rounded-panel border border-border-subtle bg-surface-primary p-6 shadow-sm transition-[border-color,box-shadow] duration-300 hover:border-brand-primary hover:shadow-elevated sm:p-8"
                      >
                        <div
                          aria-hidden="true"
                          className="absolute inset-x-0 top-0 h-0.5 bg-brand-accent/70"
                        />

                        <div className="flex min-w-0 flex-col gap-4">
                          <div className="flex flex-wrap items-center gap-3">
                            {priceBadgeText ? (
                              <span className="inline-flex max-w-full items-center gap-1.5 rounded-pill border border-brand-accent/40 bg-surface-warm px-3.5 py-1.5 text-xs font-semibold tracking-[0.16em] text-brand-accent uppercase">
                                <SparklesIcon className="h-3.5 w-3.5 shrink-0" />
                                <span className="text-overflow-safe">
                                  {priceBadgeText}
                                </span>
                              </span>
                            ) : null}

                            <span className="inline-flex max-w-full items-center gap-1.5 text-xs font-medium tracking-[0.14em] text-ink-muted uppercase">
                              <MapPinIcon className="h-3.5 w-3.5 shrink-0 text-brand-accent" />
                              <span className="text-overflow-safe">
                                {copy.availableAtLabel}: {branchLabel}
                              </span>
                            </span>
                          </div>

                          <h3 className="text-overflow-safe font-serif text-2xl font-normal leading-snug text-ink-primary sm:text-3xl">
                            {offer.title}
                          </h3>

                          <p className="text-overflow-safe text-sm font-light leading-relaxed text-ink-secondary">
                            {offer.description}
                          </p>
                        </div>

                        <div className="flex flex-col gap-5">
                          <OfferCountdown
                            endsAt={offer.endsAt}
                            variant="light"
                            copy={countdownCopy}
                            validUntilTemplate={validUntilTemplate}
                          />

                          <div className="border-t border-border-subtle pt-5">
                            <Link
                              href={buildBookingIntentHref({
                                offer: offer.slug,
                                service: offer.service?.slug,
                              })}
                              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-pill bg-brand-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent sm:w-auto"
                            >
                              <CalendarIcon className="h-4 w-4 shrink-0" />
                              <span>{copy.bookCta}</span>
                            </Link>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : null}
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
              <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
