'use client';

import Image from 'next/image';
import { useId, useState } from 'react';
import { formatCopyTemplate } from '@/components/locations/locations.helpers';
import { CloseIcon, SearchIcon } from '@/components/ui/Icons';
import { StatePanel } from '@/components/ui/StatePanel';
import type { Dictionary } from '@/i18n';
import type { InsurancePartner } from '@/lib/cms';
import { BRAND_ASSETS } from '@/lib/media/assets';
import {
  filterInsurancePartners,
  sortActiveInsurancePartners,
} from './insurance.helpers';

export interface InsuranceDirectoryClientProps {
  readonly partners: readonly InsurancePartner[];
  readonly copy: Dictionary['insurancePage']['directory'];
  readonly statesCopy: Dictionary['states'];
}

export function InsuranceDirectoryClient({
  partners,
  copy,
  statesCopy,
}: InsuranceDirectoryClientProps) {
  const [query, setQuery] = useState('');
  const searchInputId = useId();

  const activePartners = sortActiveInsurancePartners(partners);
  const filteredPartners = filterInsurancePartners(activePartners, query);
  const hasPartnerLogos = activePartners.some((partner) =>
    Boolean(partner.logo?.url),
  );
  const hasActiveQuery = query.trim().length > 0;

  const countText = formatCopyTemplate(copy.countTemplate, {
    count: filteredPartners.length,
    total: activePartners.length,
  });

  return (
    <div className="flex flex-col gap-10">
      {!hasPartnerLogos ? (
        <div className="border-b border-border-subtle pb-8">
          <Image
            src={BRAND_ASSETS.insurancePartnersStrip}
            alt={copy.partnersStripAlt}
            width={640}
            height={91}
            className="h-auto w-full max-w-xl object-contain"
          />
        </div>
      ) : null}

      <div className="flex flex-col gap-4 border-b border-border-subtle pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:max-w-md">
          <label
            htmlFor={searchInputId}
            className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase"
          >
            {copy.searchLabel}
          </label>

          <div className="relative flex items-center">
            <SearchIcon className="pointer-events-none absolute start-3.5 h-4 w-4 text-ink-muted" />
            <input
              id={searchInputId}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={copy.searchPlaceholder}
              autoComplete="off"
              className="min-h-11 w-full rounded-pill border border-border-strong bg-surface-primary py-2.5 ps-10 pe-10 text-sm font-normal text-ink-primary placeholder:font-light placeholder:text-ink-muted focus:border-brand-primary focus:outline-2 focus:outline-offset-2 focus:outline-brand-accent"
            />
            {hasActiveQuery ? (
              <button
                type="button"
                aria-label={copy.clearSearchCta}
                onClick={() => setQuery('')}
                className="absolute end-1.5 inline-flex h-8 w-8 items-center justify-center rounded-pill text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </div>

        <p
          role="status"
          aria-live="polite"
          className="text-overflow-safe text-xs font-medium tracking-[0.14em] text-ink-muted uppercase sm:pb-3"
        >
          {countText}
        </p>
      </div>

      {filteredPartners.length === 0 ? (
        <StatePanel
          variant="empty"
          headingAs="h3"
          badgeLabel={copy.noMatchesBadge}
          title={copy.noMatchesTitle}
          description={formatCopyTemplate(copy.noMatchesDescriptionTemplate, {
            query: query.trim(),
          })}
          fallbackTitle={statesCopy.fallbackTitle}
          fallbackDescription={statesCopy.fallbackDescription}
          action={
            <button
              type="button"
              onClick={() => setQuery('')}
              className="inline-flex min-h-11 items-center justify-center rounded-pill bg-brand-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            >
              {copy.clearSearchCta}
            </button>
          }
        />
      ) : (
        <ul className="grid grid-cols-1 sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-3 lg:gap-x-12">
          {filteredPartners.map((partner) => {
            const logoUrl = partner.logo?.url ?? null;

            return (
              <li
                key={partner.id}
                className="flex min-w-0 items-center gap-4 border-b border-border-subtle py-5"
              >
                {logoUrl ? (
                  <div className="relative h-10 w-24 shrink-0">
                    <Image
                      src={logoUrl}
                      alt={partner.logo?.alt || partner.name}
                      fill
                      sizes="96px"
                      className="object-contain object-left"
                    />
                  </div>
                ) : null}

                <div className="min-w-0">
                  <p className="text-overflow-safe font-serif text-xl font-normal leading-snug text-ink-primary sm:text-2xl">
                    {partner.name}
                  </p>
                  <p className="text-overflow-safe mt-1 text-xs font-light text-ink-muted">
                    {partner.coverageTier || copy.coverageFallback}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
