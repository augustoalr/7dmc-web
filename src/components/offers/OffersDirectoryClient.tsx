'use client';

import { useState } from 'react';
import { formatCopyTemplate } from '@/components/locations/locations.helpers';
import { StatePanel } from '@/components/ui/StatePanel';
import type { Dictionary } from '@/i18n';
import type { Branch, Offer } from '@/lib/cms';
import type { WhatsAppEnvFallbacks } from '@/lib/contact/links';
import { OfferItem } from './OfferItem';
import { selectSpotlightOfferIndex } from './offerCountdown.helpers';
import { filterOffersByBranch } from './offers.helpers';

export interface OffersDirectoryClientProps {
  readonly offers: readonly Offer[];
  readonly branches: readonly Branch[];
  readonly initialBranch: string;
  readonly copy: Dictionary['offersPage']['directory'];
  readonly countdownCopy: Dictionary['offersPage']['countdown'];
  readonly statesCopy: Dictionary['states'];
  readonly whatsappFallbacks?: WhatsAppEnvFallbacks;
}

export function OffersDirectoryClient({
  offers,
  branches,
  initialBranch,
  copy,
  countdownCopy,
  statesCopy,
  whatsappFallbacks,
}: OffersDirectoryClientProps) {
  const [selectedBranch, setSelectedBranch] = useState<string>(initialBranch);

  const activeBranches = branches.filter((branch) => branch.active !== false);
  const filteredOffers = filterOffersByBranch(offers, selectedBranch);
  const isFiltered = selectedBranch !== 'all';

  const spotlightIndex = selectSpotlightOfferIndex(filteredOffers);
  const spotlightOffer =
    spotlightIndex >= 0 ? (filteredOffers[spotlightIndex] ?? null) : null;
  const secondaryOffers = filteredOffers.filter(
    (_, index) => index !== spotlightIndex,
  );

  const countText = formatCopyTemplate(copy.countTemplate, {
    count: filteredOffers.length,
    total: offers.length,
  });

  return (
    <div className="flex flex-col gap-10 sm:gap-12">
      <div className="flex flex-col gap-5 border-b border-border-subtle pb-8">
        {activeBranches.length > 0 ? (
          <div className="flex flex-col gap-2.5">
            <p className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase">
              {copy.branchFilterLabel}
            </p>
            <div
              role="group"
              aria-label={copy.branchFilterLabel}
              className="flex flex-wrap items-center gap-2"
            >
              <button
                type="button"
                aria-pressed={selectedBranch === 'all'}
                onClick={() => setSelectedBranch('all')}
                className={`inline-flex min-h-11 items-center justify-center rounded-pill border px-5 py-2 text-xs font-medium tracking-[0.14em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent ${
                  selectedBranch === 'all'
                    ? 'border-brand-primary bg-brand-primary text-ink-inverse'
                    : 'border-border-strong bg-surface-primary text-ink-primary hover:border-brand-primary'
                }`}
              >
                {copy.allBranchesLabel}
              </button>

              {activeBranches.map((branch) => {
                const branchSlug = branch.slug.trim().toLowerCase();
                const isActive = selectedBranch === branchSlug;

                return (
                  <button
                    key={branch.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelectedBranch(branchSlug)}
                    className={`inline-flex min-h-11 items-center justify-center rounded-pill border px-5 py-2 text-xs font-medium tracking-[0.14em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent ${
                      isActive
                        ? 'border-brand-primary bg-brand-primary text-ink-inverse'
                        : 'border-border-strong bg-surface-primary text-ink-primary hover:border-brand-primary'
                    }`}
                  >
                    {branch.name}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p
            role="status"
            aria-live="polite"
            className="text-overflow-safe text-xs font-medium tracking-[0.14em] text-ink-muted uppercase"
          >
            {countText}
          </p>

          {isFiltered ? (
            <button
              type="button"
              onClick={() => setSelectedBranch('all')}
              className="inline-flex min-h-9 items-center text-xs font-medium tracking-[0.14em] text-brand-accent uppercase underline-offset-4 transition-colors hover:text-ink-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            >
              {copy.showAllBranchesCta}
            </button>
          ) : null}
        </div>
      </div>

      {filteredOffers.length === 0 ? (
        <StatePanel
          variant="empty"
          headingAs="h3"
          badgeLabel={copy.noBranchMatchesBadge}
          title={copy.noBranchMatchesTitle}
          description={copy.noBranchMatchesDescription}
          fallbackTitle={statesCopy.fallbackTitle}
          fallbackDescription={statesCopy.fallbackDescription}
          action={
            <button
              type="button"
              onClick={() => setSelectedBranch('all')}
              className="inline-flex min-h-11 items-center justify-center rounded-pill bg-brand-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            >
              {copy.showAllBranchesCta}
            </button>
          }
        />
      ) : (
        <div className="flex flex-col gap-8">
          {spotlightOffer ? (
            <OfferItem
              offer={spotlightOffer}
              branches={activeBranches}
              activeBranchSlug={selectedBranch}
              copy={copy}
              countdownCopy={countdownCopy}
              whatsappFallbacks={whatsappFallbacks}
              featured
            />
          ) : null}

          {secondaryOffers.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {secondaryOffers.map((offer) => (
                <OfferItem
                  key={offer.id}
                  offer={offer}
                  branches={activeBranches}
                  activeBranchSlug={selectedBranch}
                  copy={copy}
                  countdownCopy={countdownCopy}
                  whatsappFallbacks={whatsappFallbacks}
                />
              ))}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
