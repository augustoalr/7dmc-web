'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useId, useState } from 'react';
import {
  computeHotspotObjectPosition,
  formatBranchNames,
} from '@/components/home/home.helpers';
import { formatCopyTemplate } from '@/components/locations/locations.helpers';
import { ArrowRightIcon, CloseIcon, SearchIcon } from '@/components/ui/Icons';
import { StatePanel } from '@/components/ui/StatePanel';
import type { Dictionary } from '@/i18n';
import type { Branch, Service, ServiceCategory } from '@/lib/cms';
import { getServiceHref } from '@/lib/navigation';
import {
  filterServices,
  partitionFeaturedPhotoServices,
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
  const filteredServices = filterServices(services, {
    category: selectedCategory,
    branch: selectedBranch,
    query,
  });

  const { featuredWithPhotos, directoryServices } =
    partitionFeaturedPhotoServices(filteredServices, 3);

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
    <div className="flex flex-col gap-12 sm:gap-16">
      <div className="flex flex-col gap-6 border-b border-border-subtle pb-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:flex-wrap sm:items-end sm:gap-8">
            <div className="flex flex-col gap-2.5">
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

                  return (
                    <button
                      key={category}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setSelectedCategory(category)}
                      className={`inline-flex min-h-11 items-center justify-center rounded-pill border px-5 py-2 text-xs font-medium tracking-[0.14em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent ${
                        isActive
                          ? 'border-brand-primary bg-brand-primary text-ink-inverse'
                          : 'border-border-strong bg-surface-primary text-ink-primary hover:border-brand-primary'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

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
          </div>

          <div className="flex min-w-0 flex-col gap-2 lg:w-80">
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
        <div className="flex flex-col gap-16">
          {featuredWithPhotos.length > 0 ? (
            <div className="flex flex-col gap-8">
              <p className="text-xs font-medium tracking-[0.2em] text-brand-accent uppercase">
                {copy.featuredEyebrow}
              </p>

              <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8 lg:gap-10">
                {featuredWithPhotos.map((service) => {
                  const serviceHref = getServiceHref(service.slug);
                  const imageUrl = service.mainImage?.url ?? null;
                  const branchSummary = formatBranchNames(
                    service.branches,
                    copy.availableAtFallback,
                  );

                  return (
                    <article
                      key={service.id}
                      className="group flex min-w-0 flex-col gap-5"
                    >
                      {imageUrl ? (
                        <Link
                          href={serviceHref}
                          className="relative block aspect-[4/3] w-full overflow-hidden bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
                        >
                          <Image
                            src={imageUrl}
                            alt={service.mainImage?.alt || service.title}
                            fill
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                            style={{
                              objectPosition: computeHotspotObjectPosition(
                                service.mainImage?.hotspot,
                              ),
                            }}
                          />
                        </Link>
                      ) : null}

                      <div className="flex min-w-0 flex-col gap-2.5">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium tracking-[0.16em] uppercase">
                          <span className="text-brand-accent">
                            {categoryLabels[service.category]}
                          </span>
                          <span aria-hidden="true" className="text-border-strong">
                            ·
                          </span>
                          <span className="text-ink-muted">{branchSummary}</span>
                        </div>

                        <h3 className="text-overflow-safe font-serif text-2xl font-normal leading-snug text-ink-primary sm:text-3xl">
                          <Link
                            href={serviceHref}
                            className="transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
                          >
                            {service.title}
                          </Link>
                        </h3>

                        <p className="text-overflow-safe text-sm font-light leading-relaxed text-ink-secondary">
                          {service.summary}
                        </p>

                        <div className="pt-1">
                          <Link
                            href={serviceHref}
                            className="inline-flex min-h-10 items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
                          >
                            <span>{copy.viewSpecialtyCta}</span>
                            <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ) : null}

          {directoryServices.length > 0 ? (
            <div className="flex flex-col gap-6">
              {featuredWithPhotos.length > 0 ? (
                <p className="text-xs font-medium tracking-[0.2em] text-brand-accent uppercase">
                  {copy.indexEyebrow}
                </p>
              ) : null}

              <ul className="divide-y divide-border-subtle border-y border-border-subtle">
                {directoryServices.map((service) => {
                  const serviceHref = getServiceHref(service.slug);
                  const branchSummary = formatBranchNames(
                    service.branches,
                    copy.availableAtFallback,
                  );

                  return (
                    <li key={service.id} className="group py-7 sm:py-8">
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-baseline md:gap-8">
                        <div className="flex min-w-0 flex-col gap-1.5 md:col-span-4">
                          <p className="text-xs font-medium tracking-[0.18em] text-brand-accent uppercase">
                            {categoryLabels[service.category]}
                          </p>
                          <h3 className="text-overflow-safe font-serif text-2xl font-normal leading-snug text-ink-primary sm:text-[1.75rem]">
                            <Link
                              href={serviceHref}
                              className="transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
                            >
                              {service.title}
                            </Link>
                          </h3>
                        </div>

                        <div className="flex min-w-0 flex-col gap-2 md:col-span-5">
                          <p className="text-overflow-safe text-sm font-light leading-relaxed text-ink-secondary">
                            {service.summary}
                          </p>
                          <p className="text-overflow-safe text-xs font-normal tracking-[0.12em] text-ink-muted uppercase">
                            {branchSummary}
                            {service.treatments.length > 0 ? (
                              <>
                                {' '}
                                ·{' '}
                                {formatCopyTemplate(
                                  copy.treatmentsCountTemplate,
                                  { count: service.treatments.length },
                                )}
                              </>
                            ) : null}
                          </p>
                        </div>

                        <div className="flex items-center md:col-span-3 md:justify-end">
                          <Link
                            href={serviceHref}
                            className="inline-flex min-h-11 items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
                          >
                            <span>{copy.viewSpecialtyCta}</span>
                            <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                          </Link>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
