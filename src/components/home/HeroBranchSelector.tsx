'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  CalendarIcon,
  ClockIcon,
  MapPinIcon,
  PhoneIcon,
  WhatsAppIcon,
} from '@/components/ui/Icons';
import { StatePanel } from '@/components/ui/StatePanel';
import type { Dictionary } from '@/i18n';
import type { Branch } from '@/lib/cms';
import {
  buildTelHref,
  buildWhatsAppUrl,
  resolveBranchWhatsAppPhone,
  type WhatsAppEnvFallbacks,
} from '@/lib/contact/links';
import { SITE_ROUTES } from '@/lib/navigation';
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

  if (hasError) {
    return (
      <StatePanel
        variant="error"
        headingAs="h2"
        badgeLabel={statesCopy.error.badge}
        title={copy.branchErrorTitle}
        description={copy.branchErrorDescription}
        fallbackTitle={statesCopy.fallbackTitle}
        fallbackDescription={statesCopy.fallbackDescription}
      />
    );
  }

  const activeBranch = resolveActiveBranch(branches, selectedSlug);
  if (!activeBranch) {
    return (
      <StatePanel
        variant="empty"
        headingAs="h2"
        badgeLabel={statesCopy.empty.badge}
        title={copy.branchEmptyTitle}
        description={copy.branchEmptyDescription}
        fallbackTitle={statesCopy.fallbackTitle}
        fallbackDescription={statesCopy.fallbackDescription}
      />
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
    <div className="flex min-w-0 flex-col gap-5 rounded-card border border-border-subtle bg-surface-primary p-card shadow-card">
      <div className="flex flex-col gap-2.5">
        <p className="text-xs font-semibold tracking-widest text-ink-muted uppercase">
          {copy.branchSelectorLabel}
        </p>
        <div
          role="group"
          aria-label={copy.branchSelectorAriaLabel}
          className="grid grid-cols-2 gap-2 rounded-panel bg-surface-secondary p-1"
        >
          {branches.map((branch) => {
            const isSelected = branch.slug === activeBranch.slug;

            return (
              <button
                key={branch.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedSlug(branch.slug)}
                className={`min-h-11 rounded-control px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent ${
                  isSelected
                    ? 'bg-brand-primary text-ink-inverse shadow-subtle'
                    : 'text-ink-secondary hover:bg-surface-primary hover:text-brand-primary'
                }`}
              >
                {branch.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-3 border-t border-border-subtle pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-serif text-lg font-semibold text-brand-primary">
            {activeBranch.name}
          </p>
          <span className="rounded-pill bg-surface-muted px-2.5 py-0.5 text-xs font-medium text-ink-secondary">
            {copy.activeClinicLabel}
          </span>
        </div>

        <dl className="flex flex-col gap-2.5 text-sm">
          <div className="flex min-w-0 items-start gap-2.5">
            <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-accent" />
            <div className="min-w-0">
              <dt className="sr-only">{copy.addressLabel}</dt>
              <dd className="text-overflow-safe leading-relaxed text-ink-secondary">
                {activeBranch.address}
              </dd>
            </div>
          </div>

          <div className="flex min-w-0 items-start gap-2.5">
            <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-accent" />
            <div className="min-w-0">
              <dt className="sr-only">{copy.hoursLabel}</dt>
              <dd className="text-overflow-safe text-ink-secondary">
                {hoursSummary}
              </dd>
            </div>
          </div>

          <div className="flex min-w-0 items-start gap-2.5">
            <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-accent" />
            <div className="min-w-0">
              <dt className="sr-only">{copy.phoneLabel}</dt>
              <dd className="text-overflow-safe">
                {telHref && primaryPhone ? (
                  <a
                    href={telHref}
                    className="font-semibold text-brand-primary underline-offset-4 hover:text-brand-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                  >
                    {primaryPhone}
                  </a>
                ) : (
                  <span className="text-ink-muted">{copy.phoneFallback}</span>
                )}
              </dd>
            </div>
          </div>
        </dl>
      </div>

      <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
        <Link
          href={SITE_ROUTES.book}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-brand-primary px-4 py-2.5 text-sm font-semibold text-ink-inverse shadow-subtle transition-colors hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
        >
          <CalendarIcon className="h-4 w-4 shrink-0" />
          <span>{copy.bookCta}</span>
        </Link>

        {whatsAppUrl ? (
          <a
            href={whatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-border-strong bg-surface-primary px-4 py-2.5 text-sm font-semibold text-brand-primary transition-colors hover:border-brand-primary hover:bg-surface-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
          >
            <WhatsAppIcon className="h-4 w-4 shrink-0" />
            <span>{copy.whatsappCta}</span>
          </a>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex min-h-11 cursor-not-allowed items-center justify-center gap-2 rounded-control border border-border-subtle bg-surface-muted px-4 py-2.5 text-sm font-semibold text-ink-muted"
          >
            <WhatsAppIcon className="h-4 w-4 shrink-0" />
            <span>{copy.whatsappUnavailable}</span>
          </span>
        )}
      </div>
    </div>
  );
}
