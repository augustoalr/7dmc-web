import { DEFAULT_LOCALE, getDictionary } from '@/i18n';

export default function SiteLoading() {
  const { home } = getDictionary(DEFAULT_LOCALE);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="flex flex-col"
    >
      <span className="sr-only">{home.loading.srLabel}</span>

      <div className="flex min-h-[82vh] items-center bg-surface-warm">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-gutter py-20">
          <div className="h-3 w-40 animate-pulse rounded-pill bg-surface-muted" />
          <div className="h-14 w-2/3 max-w-lg animate-pulse bg-surface-muted" />
          <div className="h-14 w-1/2 max-w-md animate-pulse bg-surface-muted" />
          <div className="mt-2 flex gap-3">
            <div className="h-12 w-44 animate-pulse rounded-pill bg-surface-muted" />
            <div className="h-12 w-36 animate-pulse rounded-pill bg-surface-muted" />
          </div>
        </div>
      </div>

      <div className="bg-surface-secondary">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-gutter py-20 md:grid-cols-3">
          <div className="aspect-[4/3] animate-pulse bg-surface-muted" />
          <div className="aspect-[4/3] animate-pulse bg-surface-muted" />
          <div className="aspect-[4/3] animate-pulse bg-surface-muted" />
        </div>
      </div>
    </div>
  );
}
