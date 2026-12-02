'use client';

import Link from 'next/link';
import { Fragment, useState } from 'react';
import { PlayIcon } from '@/components/ui/Icons';
import { StatePanel } from '@/components/ui/StatePanel';
import type { Dictionary } from '@/i18n';
import type { Branch } from '@/lib/cms';
import {
  buildTelHref,
  buildWhatsAppUrl,
  resolveBranchWhatsAppPhone,
  type WhatsAppEnvFallbacks,
} from '@/lib/contact/links';
import { buildBookingIntentHref } from '@/lib/navigation';
import { ClinicFilmModal } from './ClinicFilmModal';
import { formatPrimaryHours, resolveActiveBranch } from './home.helpers';

export interface HeroBranchSelectorProps {
  readonly branches: readonly Branch[];
  readonly hasError: boolean;
  readonly copy: Dictionary['home']['hero'];
  readonly statesCopy: Dictionary['states'];
  readonly whatsappFallbacks?: WhatsAppEnvFallbacks;
}

export function HeroBranchSelector({
  branches,
  hasError,
  copy,
  statesCopy,
  whatsappFallbacks,
}: HeroBranchSelectorProps) {
  const initialBranch = resolveActiveBranch(branches);
  const [selectedSlug, setSelectedSlug] = useState<string>(
    initialBranch?.slug ?? '',
  );
  const [isFilmOpen, setIsFilmOpen] = useState(false);

  if (hasError) {
    return (
      <div className="max-w-md pt-2">
        <StatePanel
          variant="error"
          headingAs="h2"
          badgeLabel={statesCopy.error.badge}
          title={copy.branchErrorTitle}
          description={copy.branchErrorDescription}
          fallbackTitle={statesCopy.fallbackTitle}
          fallbackDescription={statesCopy.fallbackDescription}
        />
      </div>
    );
  }

  const activeBranch = resolveActiveBranch(branches, selectedSlug);
  if (!activeBranch) {
    return (
      <div className="max-w-md pt-2">
        <StatePanel
          variant="empty"
          headingAs="h2"
          badgeLabel={statesCopy.empty.badge}
          title={copy.branchEmptyTitle}
          description={copy.branchEmptyDescription}
          fallbackTitle={statesCopy.fallbackTitle}
          fallbackDescription={statesCopy.fallbackDescription}
        />
      </div>
    );
  }

  const primaryPhone = activeBranch.phones[0] ?? null;
  const telHref = buildTelHref(primaryPhone);
  const hoursSummary = formatPrimaryHours(
    activeBranch.hours,
    copy.hoursFallback,
  );
  const resolvedWhatsAppPhone = resolveBranchWhatsAppPhone(
    activeBranch,
    whatsappFallbacks,
  );
  const whatsAppUrl = buildWhatsAppUrl({
    phone: resolvedWhatsAppPhone,
    branchName: activeBranch.name,
    message: copy.whatsappMessageTemplate,
  });

  return (
    <>
      <div className="flex min-w-0 flex-col gap-6">
        <div className="flex flex-col gap-2">
          <div
            role="group"
            aria-label={copy.branchSelectorAriaLabel}
            className="flex flex-wrap items-center gap-x-4 gap-y-2"
          >
            {branches.map((branch, index) => {
              const isSelected = branch.slug === activeBranch.slug;

              return (
                <Fragment key={branch.id}>
                  {index > 0 ? (
                    <span
                      aria-hidden="true"
                      className="text-sm font-light text-border-strong"
                    >
                      |
                    </span>
                  ) : null}
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedSlug(branch.slug)}
                    className={`min-h-10 border-b pb-1 text-xs tracking-[0.18em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent ${
                      isSelected
                        ? 'border-brand-primary font-medium text-ink-primary'
                        : 'border-transparent font-normal text-ink-muted hover:text-ink-primary'
                    }`}
                  >
                    {branch.name}
                  </button>
                </Fragment>
              );
            })}
          </div>

          <p className="text-overflow-safe text-xs font-normal tracking-wide text-ink-secondary sm:text-sm">
            <span>{hoursSummary}</span>
            {telHref && primaryPhone ? (
              <>
                <span aria-hidden="true" className="mx-2 text-border-strong">
                  ·
                </span>
                <a
                  href={telHref}
                  className="font-medium text-ink-primary underline-offset-4 transition-colors hover:text-brand-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                >
                  {primaryPhone}
                </a>
              </>
            ) : null}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link
            href={buildBookingIntentHref({ branch: activeBranch.slug })}
            className="inline-flex min-h-12 items-center justify-center rounded-pill bg-brand-primary px-7 py-3 text-sm font-medium tracking-wide text-ink-inverse shadow-subtle transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
          >
            {copy.bookCta}
          </Link>

          {whatsAppUrl ? (
            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center rounded-pill border border-brand-primary/30 bg-surface-primary/65 px-7 py-3 text-sm font-medium tracking-wide text-ink-primary backdrop-blur-sm transition-colors hover:border-brand-primary hover:bg-surface-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            >
              {copy.whatsappCta}
            </a>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex min-h-12 cursor-not-allowed items-center justify-center rounded-pill border border-border-subtle bg-surface-muted/80 px-7 py-3 text-sm font-medium text-ink-muted"
            >
              {copy.whatsappUnavailable}
            </span>
          )}
        </div>

        <div>
          <button
            type="button"
            onClick={() => setIsFilmOpen(true)}
            className="group inline-flex min-h-10 items-center gap-2.5 text-xs font-medium tracking-[0.18em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-pill border border-brand-primary/35 bg-surface-primary/70 transition-colors group-hover:border-brand-primary group-hover:bg-brand-primary group-hover:text-ink-inverse">
              <PlayIcon className="ms-0.5 h-3 w-3" />
            </span>
            <span>{copy.playFilmCta}</span>
          </button>
        </div>
      </div>

      <ClinicFilmModal
        isOpen={isFilmOpen}
        onClose={() => setIsFilmOpen(false)}
        title={copy.filmModalTitle}
        closeLabel={copy.filmModalCloseLabel}
        iframeTitle={copy.filmIframeTitle}
        unavailableLabel={copy.filmUnavailable}
      />
    </>
  );
}
