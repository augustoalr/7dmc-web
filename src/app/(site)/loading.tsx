import { DEFAULT_LOCALE, getDictionary } from '@/i18n';

export default function SiteLoading() {
  const { home } = getDictionary(DEFAULT_LOCALE);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="mx-auto flex max-w-6xl flex-col gap-12 px-gutter py-section"
    >
      <span className="sr-only">{home.loading.srLabel}</span>

      <div className="rounded-card border border-border-subtle bg-surface-warm p-card sm:p-card-lg">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-7">
            <div className="h-4 w-40 animate-pulse rounded-pill bg-surface-muted" />
            <div className="h-10 w-11/12 animate-pulse rounded-control bg-surface-muted" />
            <div className="h-10 w-3/4 animate-pulse rounded-control bg-surface-muted" />
            <div className="h-4 w-full animate-pulse rounded-control bg-surface-muted" />
            <div className="h-4 w-5/6 animate-pulse rounded-control bg-surface-muted" />
          </div>
          <div className="flex flex-col gap-4 rounded-panel border border-border-subtle bg-surface-primary p-card lg:col-span-5">
            <div className="h-10 w-full animate-pulse rounded-control bg-surface-muted" />
            <div className="h-4 w-3/4 animate-pulse rounded-control bg-surface-muted" />
            <div className="h-4 w-1/2 animate-pulse rounded-control bg-surface-muted" />
            <div className="mt-2 grid grid-cols-2 gap-3">
              <div className="h-11 animate-pulse rounded-control bg-surface-muted" />
              <div className="h-11 animate-pulse rounded-control bg-surface-muted" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="h-48 animate-pulse rounded-card border border-border-subtle bg-surface-secondary" />
        <div className="h-48 animate-pulse rounded-card border border-border-subtle bg-surface-secondary" />
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-56 animate-pulse rounded-card border border-border-subtle bg-surface-secondary" />
        <div className="h-56 animate-pulse rounded-card border border-border-subtle bg-surface-secondary" />
        <div className="h-56 animate-pulse rounded-card border border-border-subtle bg-surface-secondary" />
      </div>
    </div>
  );
}
