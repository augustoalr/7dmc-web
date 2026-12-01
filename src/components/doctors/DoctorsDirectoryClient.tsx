'use client';

import { useId, useState } from 'react';
import { formatCopyTemplate } from '@/components/locations/locations.helpers';
import { ChevronDownIcon, CloseIcon, SearchIcon } from '@/components/ui/Icons';
import { StatePanel } from '@/components/ui/StatePanel';
import type { Dictionary } from '@/i18n';
import type { Branch, Doctor, ServiceRef } from '@/lib/cms';
import { DoctorCard } from './DoctorCard';
import { filterDoctors } from './doctors.helpers';

export interface DoctorsDirectoryClientProps {
  readonly doctors: readonly Doctor[];
  readonly branches: readonly Branch[];
  readonly availableSpecialties: readonly ServiceRef[];
  readonly initialBranch: string;
  readonly initialService: string;
  readonly initialQuery?: string;
  readonly copy: Dictionary['doctorsPage']['index'];
  readonly portraitAltPrefix: string;
  readonly statesCopy: Dictionary['states'];
}

export function DoctorsDirectoryClient({
  doctors,
  branches,
  availableSpecialties,
  initialBranch,
  initialService,
  initialQuery = '',
  copy,
  portraitAltPrefix,
  statesCopy,
}: DoctorsDirectoryClientProps) {
  const [selectedBranch, setSelectedBranch] = useState<string>(initialBranch);
  const [selectedService, setSelectedService] =
    useState<string>(initialService);
  const [query, setQuery] = useState<string>(initialQuery);
  const specialtySelectId = useId();
  const searchInputId = useId();

  const activeBranches = branches.filter((branch) => branch.active !== false);
  const filteredDoctors = filterDoctors(doctors, {
    branch: selectedBranch,
    service: selectedService,
    query,
  });

  const hasActiveQuery = query.trim().length > 0;
  const hasAnyFilter =
    selectedBranch !== 'all' || selectedService !== 'all' || hasActiveQuery;

  const countText = formatCopyTemplate(copy.countTemplate, {
    count: filteredDoctors.length,
    total: doctors.length,
  });

  function handleResetFilters(): void {
    setSelectedBranch('all');
    setSelectedService('all');
    setQuery('');
  }

  return (
    <div className="flex flex-col gap-12 sm:gap-16">
      <div className="flex flex-col gap-6 border-b border-border-subtle pb-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:flex-wrap sm:items-end sm:gap-8">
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

            {availableSpecialties.length > 0 ? (
              <div className="flex min-w-0 flex-col gap-2.5 sm:min-w-64">
                <label
                  htmlFor={specialtySelectId}
                  className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase"
                >
                  {copy.specialtyFilterLabel}
                </label>
                <div className="relative flex items-center">
                  <select
                    id={specialtySelectId}
                    value={selectedService}
                    onChange={(event) => setSelectedService(event.target.value)}
                    className="min-h-11 w-full appearance-none rounded-pill border border-border-strong bg-surface-primary py-2.5 ps-5 pe-10 text-sm font-normal text-ink-primary transition-colors hover:border-brand-primary focus:border-brand-primary focus:outline-2 focus:outline-offset-2 focus:outline-brand-accent"
                  >
                    <option value="all">{copy.allSpecialtiesLabel}</option>
                    {availableSpecialties.map((specialty) => (
                      <option
                        key={specialty.id}
                        value={specialty.slug.trim().toLowerCase()}
                      >
                        {specialty.title}
                      </option>
                    ))}
                  </select>
                  <ChevronDownIcon className="pointer-events-none absolute end-3.5 h-4 w-4 text-ink-muted" />
                </div>
              </div>
            ) : null}
          </div>

          <div className="flex min-w-0 flex-col gap-2.5 lg:w-80">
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
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p
            role="status"
            aria-live="polite"
            className="text-overflow-safe text-xs font-medium tracking-[0.14em] text-ink-muted uppercase"
          >
            {countText}
          </p>

          {hasAnyFilter ? (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex min-h-9 items-center text-xs font-medium tracking-[0.14em] text-brand-accent uppercase underline-offset-4 transition-colors hover:text-ink-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            >
              {copy.resetFiltersCta}
            </button>
          ) : null}
        </div>
      </div>

      {filteredDoctors.length === 0 ? (
        <StatePanel
          variant="empty"
          headingAs="h3"
          badgeLabel={copy.noMatchesBadge}
          title={copy.noMatchesTitle}
          description={copy.noMatchesDescription}
          fallbackTitle={statesCopy.fallbackTitle}
          fallbackDescription={statesCopy.fallbackDescription}
          action={
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex min-h-11 items-center justify-center rounded-pill bg-brand-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            >
              {copy.resetFiltersCta}
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDoctors.map((doctor) => (
            <DoctorCard
              key={doctor.id}
              doctor={doctor}
              portraitAltPrefix={portraitAltPrefix}
              showBranches
              availableAtFallback={copy.availableAtFallback}
              showLanguages
              viewProfileLabel={copy.viewProfileCta}
            />
          ))}
        </div>
      )}
    </div>
  );
}
