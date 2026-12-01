import Link from 'next/link';
import { formatBranchNames } from '@/components/home/home.helpers';
import { formatCopyTemplate } from '@/components/locations/locations.helpers';
import { ArrowRightIcon, WhatsAppIcon } from '@/components/ui/Icons';
import type { Dictionary } from '@/i18n';
import type { Branch, Offer } from '@/lib/cms';
import type { WhatsAppEnvFallbacks } from '@/lib/contact/links';
import { buildBookingIntentHref, getServiceHref } from '@/lib/navigation';
import {
  buildOfferWhatsAppUrl,
  formatOfferValidUntil,
  resolveOfferBookingBranchSlug,
  resolveOfferTargetBranch,
} from './offers.helpers';

export interface OfferItemProps {
  readonly offer: Offer;
  readonly branches: readonly Branch[];
  readonly activeBranchSlug: string;
  readonly copy: Dictionary['offersPage']['directory'];
  readonly whatsappFallbacks?: WhatsAppEnvFallbacks;
}

export function OfferItem({
  offer,
  branches,
  activeBranchSlug,
  copy,
  whatsappFallbacks,
}: OfferItemProps) {
  const branchLabel = formatBranchNames(
    offer.branches,
    copy.allBranchesFallback,
  );
  const formattedValidUntil = formatOfferValidUntil(offer.endsAt);
  const validUntilLabel = formattedValidUntil
    ? formatCopyTemplate(copy.validUntilTemplate, { date: formattedValidUntil })
    : null;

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

  return (
    <article className="flex flex-col gap-6 py-9 sm:py-11 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
      <div className="flex min-w-0 max-w-2xl flex-col gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium tracking-[0.16em] uppercase">
          {offer.priceBadge ? (
            <span className="text-brand-accent">{offer.priceBadge}</span>
          ) : null}

          {offer.priceBadge ? (
            <span aria-hidden="true" className="text-border-strong">
              ·
            </span>
          ) : null}

          <span className="text-ink-muted">
            {copy.availableAtLabel}: {branchLabel}
          </span>

          {validUntilLabel ? (
            <>
              <span aria-hidden="true" className="text-border-strong">
                ·
              </span>
              <span className="text-ink-muted">{validUntilLabel}</span>
            </>
          ) : null}
        </div>

        <h3 className="text-overflow-safe font-serif text-2xl font-normal leading-snug text-ink-primary sm:text-3xl">
          {offer.title}
        </h3>

        <p className="text-overflow-safe text-sm font-light leading-relaxed text-ink-secondary sm:text-base">
          {offer.description}
        </p>

        {offer.service ? (
          <div className="pt-1">
            <Link
              href={getServiceHref(offer.service.slug)}
              className="group inline-flex min-h-9 items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
            >
              <span className="text-overflow-safe">
                {copy.relatedSpecialtyLabel}: {offer.service.title}
              </span>
              <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        ) : null}
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-3">
        <Link
          href={bookingHref}
          className="inline-flex min-h-11 items-center justify-center rounded-pill bg-brand-primary px-7 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
        >
          {copy.bookCta}
        </Link>

        {whatsappUrl ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-pill border border-brand-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-brand-primary uppercase transition-colors hover:bg-brand-primary hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
          >
            <WhatsAppIcon className="h-4 w-4 shrink-0" />
            <span>{copy.whatsappCta}</span>
          </a>
        ) : (
          <span className="inline-flex min-h-11 items-center justify-center rounded-pill border border-border-subtle px-6 py-2.5 text-xs font-medium tracking-[0.14em] text-ink-muted uppercase">
            {copy.whatsappUnavailable}
          </span>
        )}
      </div>
    </article>
  );
}
