'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  formatPrimaryHours,
  resolveActiveBranch,
} from '@/components/home/home.helpers';
import { formatCopyTemplate } from '@/components/locations/locations.helpers';
import type { Dictionary } from '@/i18n';
import type { Branch } from '@/lib/cms';
import type { WhatsAppEnvFallbacks } from '@/lib/contact/links';
import { buildBookingIntentHref } from '@/lib/navigation';
import { buildServiceWhatsAppUrl } from './services.helpers';

export interface ServiceBookingCtaProps {
  readonly serviceSlug: string;
  readonly serviceTitle: string;
  readonly branches: readonly Branch[];
  readonly hoursFallback: string;
  readonly copy: Dictionary['servicesPage']['detail'];
  readonly whatsappFallbacks?: WhatsAppEnvFallbacks;
}

export function ServiceBookingCta({
  serviceSlug,
  serviceTitle,
  branches,
  hoursFallback,
  copy,
  whatsappFallbacks,
}: ServiceBookingCtaProps) {
  const initialBranch = resolveActiveBranch(branches);
  const [selectedBranchSlug, setSelectedBranchSlug] = useState<string>(
    initialBranch?.slug ?? '',
  );

  const activeBranch = resolveActiveBranch(branches, selectedBranchSlug);
  const bookingHref = buildBookingIntentHref({
    service: serviceSlug,
    branch: activeBranch?.slug,
  });

  const whatsAppHref = activeBranch
    ? buildServiceWhatsAppUrl({
        branch: activeBranch,
        serviceTitle,
        messageTemplate: copy.whatsappMessageTemplate,
        fallbacks: whatsappFallbacks,
      })
    : null;

  const heading = formatCopyTemplate(copy.bookingHeadingTemplate, {
    service: serviceTitle,
  });

  return (
    <section
      aria-labelledby="service-booking-cta-heading"
      className="bg-brand-primary text-ink-inverse"
    >
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-8 px-gutter py-20 text-center sm:py-28">
        <p className="text-overflow-safe text-xs font-medium tracking-[0.22em] text-ink-inverse-muted uppercase">
          {copy.bookingEyebrow}
        </p>

        <h2
          id="service-booking-cta-heading"
          className="text-overflow-safe font-serif text-4xl font-normal leading-[1.1] tracking-tight text-ink-inverse sm:text-5xl"
        >
          {heading}
        </h2>

        <p className="text-overflow-safe max-w-xl text-sm font-light leading-relaxed text-ink-inverse-muted sm:text-base">
          {copy.bookingDescription}
        </p>

        {branches.length > 0 ? (
          <div className="flex flex-col items-center gap-3">
            <p className="text-xs font-medium tracking-[0.18em] text-ink-inverse-muted uppercase">
              {copy.selectBranchLabel}
            </p>

            <div
              role="group"
              aria-label={copy.selectBranchAriaLabel}
              className="flex flex-wrap items-center justify-center gap-2.5"
            >
              {branches.map((branch) => {
                const isSelected = activeBranch?.slug === branch.slug;

                return (
                  <button
                    key={branch.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedBranchSlug(branch.slug)}
                    className={`inline-flex min-h-11 items-center justify-center rounded-pill border px-6 py-2 text-xs font-medium tracking-[0.16em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-inverse ${
                      isSelected
                        ? 'border-surface-primary bg-surface-primary text-brand-primary'
                        : 'border-ink-inverse/35 bg-transparent text-ink-inverse hover:border-ink-inverse'
                    }`}
                  >
                    {branch.name}
                  </button>
                );
              })}
            </div>

            {activeBranch ? (
              <p className="text-overflow-safe pt-1 text-xs font-light tracking-wide text-ink-inverse-muted">
                {activeBranch.address} ·{' '}
                {formatPrimaryHours(activeBranch.hours, hoursFallback)}
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href={bookingHref}
            className="inline-flex min-h-12 items-center justify-center rounded-pill bg-surface-primary px-8 py-3 text-xs font-medium tracking-[0.16em] text-brand-primary uppercase transition-colors hover:bg-surface-warm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-inverse"
          >
            {copy.bookAppointmentCta}
          </Link>

          {whatsAppHref ? (
            <a
              href={whatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center rounded-pill border border-ink-inverse/40 px-8 py-3 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:border-ink-inverse hover:bg-ink-inverse hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-inverse"
            >
              {copy.whatsappCta}
            </a>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex min-h-12 cursor-not-allowed items-center justify-center rounded-pill border border-border-inverse px-8 py-3 text-xs font-medium tracking-[0.16em] text-ink-inverse-muted uppercase"
            >
              {copy.whatsappUnavailable}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
