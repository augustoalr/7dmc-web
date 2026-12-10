'use client';

import { useId, useState } from 'react';
import { formatCopyTemplate } from '@/components/locations/locations.helpers';
import { CloseIcon, SearchIcon } from '@/components/ui/Icons';
import { StatePanel } from '@/components/ui/StatePanel';
import type { Dictionary } from '@/i18n';
import type { BlogCategory, Branch, Post } from '@/lib/cms';
import {
  BLOG_POSTS_PER_PAGE,
  filterPosts,
  paginatePosts,
  prepareBlogFilterCategories,
  resolveCanonicalBlogCategorySlug,
} from './blog.helpers';
import { BlogPostCard } from './BlogPostCard';

const FILTER_GROUP_CLASSES =
  '-mx-gutter flex flex-nowrap items-center gap-2 overflow-x-auto scrollbar-none px-gutter pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0';
const FILTER_PILL_BASE_CLASSES =
  'inline-flex shrink-0 touch-manipulation items-center justify-center whitespace-nowrap rounded-pill border px-3.5 py-1.5 text-[11px] font-medium tracking-[0.14em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent';
const FILTER_PILL_ACTIVE_CLASSES =
  'border-brand-primary bg-brand-primary text-ink-inverse';
const FILTER_PILL_INACTIVE_CLASSES =
  'border-border-strong bg-surface-primary text-ink-primary hover:border-brand-primary';

export interface BlogDirectoryClientProps {
  readonly posts: readonly Post[];
  readonly categories: readonly BlogCategory[];
  readonly branches: readonly Branch[];
  readonly initialCategory: string;
  readonly initialBranch: string;
  readonly initialQuery?: string;
  readonly copy: Dictionary['blogPage']['index'];
  readonly cardCopy: Dictionary['blogPage']['card'];
  readonly coverFallbackCopy: Dictionary['blogPage']['coverFallback'];
  readonly statesCopy: Dictionary['states'];
}

export function BlogDirectoryClient({
  posts,
  categories,
  branches,
  initialCategory,
  initialBranch,
  initialQuery = '',
  copy,
  cardCopy,
  coverFallbackCopy,
  statesCopy,
}: BlogDirectoryClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(() => {
    const normalizedInitial = initialCategory.trim().toLowerCase();
    if (!normalizedInitial || normalizedInitial === 'all') {
      return 'all';
    }
    return resolveCanonicalBlogCategorySlug(normalizedInitial) || 'all';
  });
  const [selectedBranch, setSelectedBranch] = useState<string>(initialBranch);
  const [query, setQuery] = useState<string>(initialQuery);
  const [page, setPage] = useState<number>(1);
  const searchInputId = useId();

  const preparedCategories = prepareBlogFilterCategories(categories);
  const activeBranches = branches.filter((branch) => branch.active !== false);
  const filteredPosts = filterPosts(posts, {
    category: selectedCategory,
    branch: selectedBranch,
    query,
  });
  const pagination = paginatePosts(filteredPosts, page, BLOG_POSTS_PER_PAGE);

  const hasActiveQuery = query.trim().length > 0;
  const hasAnyFilter =
    selectedCategory !== 'all' || selectedBranch !== 'all' || hasActiveQuery;

  const countText = formatCopyTemplate(copy.countTemplate, {
    count: filteredPosts.length,
    total: posts.length,
  });

  const pageIndicatorText = formatCopyTemplate(copy.pageIndicatorTemplate, {
    current: pagination.currentPage,
    total: pagination.totalPages,
  });

  function handleCategoryChange(categorySlug: string): void {
    setSelectedCategory(categorySlug);
    setPage(1);
  }

  function handleBranchChange(branchSlug: string): void {
    setSelectedBranch(branchSlug);
    setPage(1);
  }

  function handleQueryChange(nextQuery: string): void {
    setQuery(nextQuery);
    setPage(1);
  }

  function handleResetFilters(): void {
    setSelectedCategory('all');
    setSelectedBranch('all');
    setQuery('');
    setPage(1);
  }

  return (
    <div className="flex flex-col gap-8 sm:gap-12">
      <div className="flex flex-col gap-4 border-b border-border-subtle pb-6 md:gap-6 md:pb-8">
        <div className="flex flex-col gap-5 md:gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex min-w-0 flex-1 flex-col gap-4 md:gap-5">
            {preparedCategories.length > 0 ? (
              <div className="flex flex-col gap-2.5">
                <p className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase">
                  {copy.categoryFilterLabel}
                </p>
                <div
                  role="group"
                  aria-label={copy.categoryFilterLabel}
                  className={FILTER_GROUP_CLASSES}
                >
                  <button
                    type="button"
                    aria-pressed={selectedCategory === 'all'}
                    onClick={() => handleCategoryChange('all')}
                    className={`${FILTER_PILL_BASE_CLASSES} ${
                      selectedCategory === 'all'
                        ? FILTER_PILL_ACTIVE_CLASSES
                        : FILTER_PILL_INACTIVE_CLASSES
                    }`}
                  >
                    {copy.allCategoriesLabel}
                  </button>

                  {preparedCategories.map((category) => {
                    const categorySlug = category.slug;
                    const isActive = selectedCategory === categorySlug;

                    return (
                      <button
                        key={category.id}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => handleCategoryChange(categorySlug)}
                        className={`${FILTER_PILL_BASE_CLASSES} ${
                          isActive
                            ? FILTER_PILL_ACTIVE_CLASSES
                            : FILTER_PILL_INACTIVE_CLASSES
                        }`}
                      >
                        {category.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {activeBranches.length > 0 ? (
              <div className="flex flex-col gap-2.5">
                <p className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase">
                  {copy.branchFilterLabel}
                </p>
                <div
                  role="group"
                  aria-label={copy.branchFilterLabel}
                  className={FILTER_GROUP_CLASSES}
                >
                  <button
                    type="button"
                    aria-pressed={selectedBranch === 'all'}
                    onClick={() => handleBranchChange('all')}
                    className={`${FILTER_PILL_BASE_CLASSES} ${
                      selectedBranch === 'all'
                        ? FILTER_PILL_ACTIVE_CLASSES
                        : FILTER_PILL_INACTIVE_CLASSES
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
                        onClick={() => handleBranchChange(branchSlug)}
                        className={`${FILTER_PILL_BASE_CLASSES} ${
                          isActive
                            ? FILTER_PILL_ACTIVE_CLASSES
                            : FILTER_PILL_INACTIVE_CLASSES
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

          <div className="flex min-w-0 flex-col gap-2.5 lg:w-80 lg:shrink-0">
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
                onChange={(event) => handleQueryChange(event.target.value)}
                placeholder={copy.searchPlaceholder}
                autoComplete="off"
                className="min-h-11 w-full rounded-pill border border-border-strong bg-surface-primary py-2.5 ps-10 pe-10 text-sm font-normal text-ink-primary placeholder:font-light placeholder:text-ink-muted focus:border-brand-primary focus:outline-2 focus:outline-offset-2 focus:outline-brand-accent"
              />
              {hasActiveQuery ? (
                <button
                  type="button"
                  aria-label={copy.clearSearchCta}
                  onClick={() => handleQueryChange('')}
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

      {pagination.totalItems === 0 ? (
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
        <div className="flex flex-col gap-12 sm:gap-16">
          <div className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {pagination.items.map((post) => (
              <BlogPostCard
                key={post.id}
                post={post}
                cardCopy={cardCopy}
                coverFallbackCopy={coverFallbackCopy}
              />
            ))}
          </div>

          {pagination.totalPages > 1 ? (
            <nav
              aria-label={copy.paginationAriaLabel}
              className="flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-8"
            >
              <button
                type="button"
                disabled={!pagination.hasPreviousPage}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="inline-flex min-h-11 items-center justify-center rounded-pill border border-border-strong bg-surface-primary px-6 py-2 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:border-brand-primary hover:bg-brand-primary hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent disabled:cursor-not-allowed disabled:border-border-subtle disabled:text-ink-muted disabled:hover:bg-surface-primary disabled:hover:text-ink-muted"
              >
                {copy.previousPageCta}
              </button>

              <p className="text-xs font-medium tracking-[0.16em] text-ink-muted uppercase">
                {pageIndicatorText}
              </p>

              <button
                type="button"
                disabled={!pagination.hasNextPage}
                onClick={() =>
                  setPage((current) =>
                    Math.min(pagination.totalPages, current + 1),
                  )
                }
                className="inline-flex min-h-11 items-center justify-center rounded-pill border border-border-strong bg-surface-primary px-6 py-2 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:border-brand-primary hover:bg-brand-primary hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent disabled:cursor-not-allowed disabled:border-border-subtle disabled:text-ink-muted disabled:hover:bg-surface-primary disabled:hover:text-ink-muted"
              >
                {copy.nextPageCta}
              </button>
            </nav>
          ) : null}
        </div>
      )}
    </div>
  );
}
