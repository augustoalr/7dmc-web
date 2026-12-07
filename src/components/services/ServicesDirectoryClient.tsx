'use client';

import { useId, useState } from 'react';
import { formatCopyTemplate } from '@/components/locations/locations.helpers';
import { CloseIcon, SearchIcon } from '@/components/ui/Icons';
import { StatePanel } from '@/components/ui/StatePanel';
import type { Dictionary } from '@/i18n';
import type { Branch, Service, ServiceCategory } from '@/lib/cms';
import { ServiceDirectoryCard } from './ServiceDirectoryCard';
import {
  countServicesByCategory,
  filterServices,
  groupServicesByCategory,
  SERVICE_CATEGORY_FILTERS,
  type ServiceCategoryFilter,
} from './services.helpers';

export interface ServicesDirectoryClientProps {
  readonly services: readonly Service[];
  readonly branches: readonly Branch[];
  readonly initialCategory: ServiceCategoryFilter;
  readonly initialBranch: string;
  readonly initialQuery?: string;
  readonly copy: Dictionary['servicesPage']['index'];
  readonly categoryLabels: Readonly<Record<ServiceCategory, string>>;
  readonly statesCopy: Dictionary['states'];
}

export function ServicesDirectoryClient({
  services,
  branches,
  initialCategory,
  initialBranch,
  initialQuery = '',
  copy,
  categoryLabels,
  statesCopy,
}: ServicesDirectoryClientProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<ServiceCategoryFilter>(initialCategory);
  const [selectedBranch, setSelectedBranch] = useState<string>(initialBranch);
  const [query, setQuery] = useState<string>(initialQuery);
  const searchInputId = useId();

  const activeBranches = branches.filter((branch) => branch.active !== false);

  // Live discipline counts scoped dynamically to the currently selected clinic branch.
  const branchScopedServices = filterServices(services, {
    category: 'all',
    branch: selectedBranch,
  });
  const categoryCounts = countServicesByCategory(branchScopedServices);

  const filteredServices = filterServices(services, {
    category: selectedCategory,
    branch: selectedBranch,
    query,
  });

  const groupedServices = groupServicesByCategory(filteredServices);

  const hasActiveQuery = query.trim().length > 0;
  const hasAnyFilter =
    selectedCategory !== 'all' || selectedBranch !== 'all' || hasActiveQuery;

  const countText = formatCopyTemplate(copy.countTemplate, {
    count: filteredServices.length,
    total: services.length,
  });

  function handleResetFilters(): void {
    setSelectedCategory('all');
    setSelectedBranch('all');
    setQuery('');
  }

  return (
    <div className="flex flex-col gap-8 sm:gap-10">
      {/* Compact clinical search + filter toolbar */}
      <div className="flex flex-col gap-5 rounded-panel border border-border-subtle bg-surface-secondary/50 p-4 sm:p-6">
        <div className="flex min-w-0 flex-col gap-2">
          <label
            htmlFor={searchInputId}
            className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase"
          >
            {copy.searchLabel}
          </label>
          <div className="relative flex items-center">
            <SearchIcon className="pointer-events-none absolute start-4 h-4 w-4 text-ink-muted" />
            <input
              id={searchInputId}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={copy.searchPlaceholder}
              autoComplete="off"
              className="min-h-12 w-full rounded-pill border border-border-strong bg-surface-primary py-3 ps-11 pe-11 text-sm font-normal text-ink-primary placeholder:font-light placeholder:text-ink-muted focus:border-brand-primary focus:outline-2 focus:outline-offset-2 focus:outline-brand-accent"
            />
            {hasActiveQuery ? (
              <button
                type="button"
                aria-label={copy.clearSearchCta}
                onClick={() => setQuery('')}
                className="absolute end-2 inline-flex h-8 w-8 items-center justify-center rounded-pill text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-2">
            <p className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase">
              {copy.categoryFilterLabel}
            </p>
            <div
              role="group"
              aria-label={copy.categoryFilterLabel}
              className="flex flex-wrap items-center gap-2"
            >
              {SERVICE_CATEGORY_FILTERS.map((category) => {
                const isActive = selectedCategory === category;
                const label =
                  category === 'all'
                    ? copy.allCategoriesLabel
                    : categoryLabels[category];
                const count = categoryCounts[category];

                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelectedCategory(category)}
                    className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-pill border px-4 py-1.5 text-xs font-medium tracking-[0.14em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent ${
                      isActive
                        ? 'border-brand-primary bg-brand-primary text-ink-inverse'
                        : 'border-border-strong bg-surface-primary text-ink-primary hover:border-brand-primary'
                    }`}
                  >
                    <span>{label}</span>
                    <span
                      className={`tabular-nums ${
                        isActive ? 'text-ink-inverse-muted' : 'text-ink-muted'
                      }`}
                    >
                      ({count})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {activeBranches.length > 0 ? (
            <div className="flex flex-col gap-2">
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
                  className={`inline-flex min-h-10 items-center justify-center rounded-pill border px-4 py-1.5 text-xs font-medium tracking-[0.14em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent ${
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
                      className={`inline-flex min-h-10 items-center justify-center rounded-pill border px-4 py-1.5 text-xs font-medium tracking-[0.14em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent ${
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
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle/80 pt-3">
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

      {/* Quick-jump discipline index when viewing all disciplines */}
      {selectedCategory === 'all' && groupedServices.length > 1 ? (
        <nav
          aria-label={copy.quickJumpAriaLabel}
          className="flex flex-wrap items-center gap-2 border-b border-border-subtle pb-4"
        >
          <span className="me-1 text-[11px] font-medium tracking-[0.18em] text-ink-muted uppercase">
            {copy.quickJumpLabel}
          </span>
          {groupedServices.map((group) => (
            <a
              key={group.category}
              href={`#discipline-${group.category}`}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-pill border border-border-subtle bg-surface-warm/70 px-3.5 py-1 text-xs font-medium tracking-[0.14em] text-ink-primary uppercase transition-colors hover:border-brand-primary hover:bg-surface-warm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            >
              <span>{categoryLabels[group.category]}</span>
              <span aria-hidden="true" className="text-border-strong">
                ·
              </span>
              <span className="text-brand-accent tabular-nums">
                {group.services.length}
              </span>
            </a>
          ))}
        </nav>
      ) : null}

      {filteredServices.length === 0 ? (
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
        <div className="flex flex-col gap-12 sm:gap-14">
          {groupedServices.map((group) => {
            const disciplineHeadingId = `discipline-heading-${group.category}`;
            const countTemplate =
              group.services.length === 1
                ? copy.disciplineSingularCountTemplate
                : copy.disciplineCountTemplate;

            return (
              <section
                key={group.category}
                id={`discipline-${group.category}`}
                aria-labelledby={disciplineHeadingId}
                className="scroll-mt-28 flex flex-col gap-5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border-subtle pb-3">
                  <h2
                    id={disciplineHeadingId}
                    className="text-overflow-safe font-serif text-2xl font-normal leading-snug text-ink-primary sm:text-3xl"
                  >
                    {categoryLabels[group.category]}
                  </h2>
                  <span className="text-xs font-medium tracking-[0.16em] text-brand-accent uppercase tabular-nums">
                    {formatCopyTemplate(countTemplate, {
                      count: group.services.length,
                    })}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
                  {group.services.map((service) => (
                    <ServiceDirectoryCard
                      key={service.id}
                      service={service}
                      categoryLabel={categoryLabels[service.category]}
                      selectedBranch={selectedBranch}
                      availableAtFallback={copy.availableAtFallback}
                      viewSpecialtyCta={copy.viewSpecialtyCta}
                      bookSpecialtyCta={copy.bookSpecialtyCta}
                      moreTreatmentsTemplate={copy.moreTreatmentsTemplate}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
