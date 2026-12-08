import Link from 'next/link';
import { formatBranchNames } from '@/components/home/home.helpers';
import {
  ArrowRightIcon,
  CalendarIcon,
  MapPinIcon,
  SparklesIcon,
  WhatsAppIcon,
} from '@/components/ui/Icons';
import type { Dictionary } from '@/i18n';
import type { Branch, Offer } from '@/lib/cms';
import type { WhatsAppEnvFallbacks } from '@/lib/contact/links';
import { buildBookingIntentHref, getServiceHref } from '@/lib/navigation';
import { OfferCountdown } from './OfferCountdown';
import {
  buildOfferWhatsAppUrl,
  resolveOfferBookingBranchSlug,
  resolveOfferTargetBranch,
} from './offers.helpers';

export interface OfferItemProps {
  readonly offer: Offer;
  readonly branches: readonly Branch[];
  readonly activeBranchSlug: string;
  readonly copy: Dictionary['offersPage']['directory'];
  readonly countdownCopy: Dictionary['offersPage']['countdown'];
  readonly whatsappFallbacks?: WhatsAppEnvFallbacks;
  readonly featured?: boolean;
}

export function OfferItem({
  offer,
  branches,
  activeBranchSlug,
  copy,
  countdownCopy,
  whatsappFallbacks,
  featured = false,
}: OfferItemProps) {
  const branchLabel = formatBranchNames(
    offer.branches,
    copy.allBranchesFallback,
  );
  const priceBadgeText =
    offer.priceBadge.trim() || (featured ? copy.featuredBadge : '');

  const bookingBranchSlug = resolveOfferBookingBranchSlug(
    offer,
    activeBranchSlug,
  );
  const bookingHref = buildBookingIntentHref({
    offer: offer.slug,
    service: offer.service?.slug,
    branch: bookingBranchSlug,
  });

  const targetBranch = resolveOfferTargetBranch(
    offer,
    branches,
    activeBranchSlug,
  );
  const whatsappUrl = targetBranch
    ? buildOfferWhatsAppUrl({
        branch: targetBranch,
        offerTitle: offer.title,
        messageTemplate: copy.whatsappMessageTemplate,
        fallbacks: whatsappFallbacks,
      })
    : null;

  if (featured) {
    return (
      <article className="relative overflow-hidden rounded-panel border border-border-inverse/20 bg-brand-primary p-7 text-ink-inverse shadow-elevated sm:p-10">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-brand-accent"
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="flex min-w-0 flex-col gap-4 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-3">
              {priceBadgeText ? (
                <span className="inline-flex max-w-full items-center gap-1.5 rounded-pill bg-surface-warm px-4 py-1.5 text-xs font-semibold tracking-[0.16em] text-brand-primary uppercase">
                  <SparklesIcon className="h-3.5 w-3.5 shrink-0 text-brand-accent" />
                  <span className="text-overflow-safe">{priceBadgeText}</span>
                </span>
              ) : null}

              <span className="inline-flex max-w-full items-center gap-1.5 text-xs font-medium tracking-[0.16em] text-ink-inverse-muted uppercase">
                <MapPinIcon className="h-3.5 w-3.5 shrink-0 text-ink-inverse-muted" />
                <span className="text-overflow-safe">
                  {copy.availableAtLabel}: {branchLabel}
                </span>
              </span>
            </div>

            <h3 className="text-overflow-safe font-serif text-3xl font-normal leading-[1.1] tracking-tight text-ink-inverse sm:text-4xl lg:text-[2.6rem]">
              {offer.title}
            </h3>

            <p className="text-overflow-safe max-w-2xl text-sm font-light leading-relaxed text-ink-inverse-muted sm:text-base">
              {offer.description}
            </p>

            {offer.service ? (
              <div className="pt-1">
                <Link
                  href={getServiceHref(offer.service.slug)}
                  className="group inline-flex min-h-9 items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:text-ink-inverse-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-surface-warm"
                >
                  <span className="text-overflow-safe">
                    {copy.relatedSpecialtyLabel}: {offer.service.title}
                  </span>
                  <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                </Link>
              </div>
            ) : null}
          </div>

          <div className="flex flex-col gap-5 lg:col-span-5 lg:border-s lg:border-border-inverse/60 lg:ps-8">
            <OfferCountdown
              endsAt={offer.endsAt}
              variant="dark"
              copy={countdownCopy}
              validUntilTemplate={copy.validUntilTemplate}
            />

            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <Link
                href={bookingHref}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-pill bg-surface-primary px-7 py-3 text-xs font-semibold tracking-[0.16em] text-brand-primary uppercase transition-colors hover:bg-surface-warm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface-warm"
              >
                <CalendarIcon className="h-4 w-4 shrink-0" />
                <span>{copy.bookCta}</span>
              </Link>

              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-pill border border-ink-inverse/40 px-6 py-3 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:border-surface-primary hover:bg-surface-primary hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface-warm"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  <span>{copy.whatsappCta}</span>
                </a>
              ) : (
                <span className="inline-flex min-h-12 w-full items-center justify-center rounded-pill border border-border-inverse px-6 py-3 text-xs font-medium tracking-[0.14em] text-ink-inverse-muted uppercase">
                  {copy.whatsappUnavailable}
                </span>
              )}
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="relative flex h-full flex-col justify-between gap-6 overflow-hidden rounded-panel border border-border-subtle bg-surface-primary p-6 shadow-sm transition-[border-color,box-shadow] duration-300 hover:border-brand-primary hover:shadow-elevated sm:p-8">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-0.5 bg-brand-accent/70"
      />

      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {priceBadgeText ? (
            <span className="inline-flex max-w-full items-center gap-1.5 rounded-pill border border-brand-accent/40 bg-surface-warm px-3.5 py-1.5 text-xs font-semibold tracking-[0.16em] text-brand-accent uppercase">
              <SparklesIcon className="h-3.5 w-3.5 shrink-0" />
              <span className="text-overflow-safe">{priceBadgeText}</span>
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

        <p className="text-overflow-safe text-sm font-light leading-relaxed text-ink-secondary sm:text-base">
          {offer.description}
        </p>

        {offer.service ? (
          <div className="pt-0.5">
            <Link
              href={getServiceHref(offer.service.slug)}
              className="group inline-flex min-h-9 items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
            >
              <span className="text-overflow-safe">
                {copy.relatedSpecialtyLabel}: {offer.service.title}
              </span>
              <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
            </Link>
          </div>
        ) : null}
      </div>

      <div className="flex flex-col gap-5">
        <OfferCountdown
          endsAt={offer.endsAt}
          variant="light"
          copy={countdownCopy}
          validUntilTemplate={copy.validUntilTemplate}
        />

        <div className="flex flex-wrap items-center gap-3 border-t border-border-subtle pt-5">
          <Link
            href={bookingHref}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-pill bg-brand-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
          >
            <CalendarIcon className="h-4 w-4 shrink-0" />
            <span>{copy.bookCta}</span>
          </Link>

          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-pill border border-brand-primary px-5 py-2.5 text-xs font-medium tracking-[0.16em] text-brand-primary uppercase transition-colors hover:bg-brand-primary hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              <span>{copy.whatsappCta}</span>
            </a>
          ) : (
            <span className="inline-flex min-h-11 items-center justify-center rounded-pill border border-border-subtle px-5 py-2.5 text-xs font-medium tracking-[0.14em] text-ink-muted uppercase">
              {copy.whatsappUnavailable}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
