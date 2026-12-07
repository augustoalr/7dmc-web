import { DEFAULT_LOCALE, getDictionary } from '@/i18n';

export default function BookLoading() {
  const { bookingPage } = getDictionary(DEFAULT_LOCALE);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="flex flex-col"
    >
      <span className="sr-only">{bookingPage.loadingSrLabel}</span>

      <section className="border-b border-border-subtle bg-surface-warm">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-gutter py-16 sm:py-24">
          <div className="h-3 w-36 animate-pulse rounded-pill bg-surface-muted motion-reduce:animate-none" />

          <div className="flex max-w-3xl flex-col gap-4">
            <div className="h-3 w-48 animate-pulse rounded-pill bg-surface-muted motion-reduce:animate-none" />
            <div className="h-11 w-3/4 max-w-lg animate-pulse bg-surface-muted motion-reduce:animate-none sm:h-14" />
            <div className="h-4 w-full max-w-xl animate-pulse bg-surface-muted motion-reduce:animate-none" />
            <div className="h-4 w-2/3 max-w-md animate-pulse bg-surface-muted motion-reduce:animate-none" />
          </div>
        </div>
      </section>

      <section className="bg-surface-primary">
        <div className="mx-auto flex max-w-6xl flex-col gap-10 px-gutter py-16 sm:py-24">
          <div className="grid grid-cols-3 gap-3 border-b border-border-subtle pb-6">
            <div className="h-10 animate-pulse bg-surface-muted motion-reduce:animate-none" />
            <div className="h-10 animate-pulse bg-surface-muted motion-reduce:animate-none" />
            <div className="h-10 animate-pulse bg-surface-muted motion-reduce:animate-none" />
          </div>

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="flex flex-col gap-8 lg:col-span-8">
              <div className="flex flex-col gap-3">
                <div className="h-3 w-40 animate-pulse rounded-pill bg-surface-muted motion-reduce:animate-none" />
                <div className="h-9 w-2/3 max-w-sm animate-pulse bg-surface-muted motion-reduce:animate-none" />
                <div className="h-4 w-5/6 max-w-lg animate-pulse bg-surface-muted motion-reduce:animate-none" />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-4 border border-border-subtle bg-surface-primary p-6">
                  <div className="h-3 w-24 animate-pulse rounded-pill bg-surface-muted motion-reduce:animate-none" />
                  <div className="h-7 w-32 animate-pulse bg-surface-muted motion-reduce:animate-none" />
                  <div className="h-4 w-full animate-pulse bg-surface-muted motion-reduce:animate-none" />
                  <div className="h-4 w-3/4 animate-pulse bg-surface-muted motion-reduce:animate-none" />
                </div>

                <div className="flex flex-col gap-4 border border-border-subtle bg-surface-primary p-6">
                  <div className="h-3 w-24 animate-pulse rounded-pill bg-surface-muted motion-reduce:animate-none" />
                  <div className="h-7 w-32 animate-pulse bg-surface-muted motion-reduce:animate-none" />
                  <div className="h-4 w-full animate-pulse bg-surface-muted motion-reduce:animate-none" />
                  <div className="h-4 w-3/4 animate-pulse bg-surface-muted motion-reduce:animate-none" />
                </div>
              </div>

              <div className="h-11 w-56 animate-pulse rounded-pill bg-surface-muted motion-reduce:animate-none" />
            </div>

            <div className="lg:col-span-4">
              <div className="flex flex-col gap-5 border border-border-subtle bg-surface-secondary p-6">
                <div className="h-3 w-32 animate-pulse rounded-pill bg-surface-muted motion-reduce:animate-none" />
                <div className="h-7 w-44 animate-pulse bg-surface-muted motion-reduce:animate-none" />
                <div className="flex flex-col gap-3 border-t border-border-subtle pt-4">
                  <div className="h-4 w-full animate-pulse bg-surface-muted motion-reduce:animate-none" />
                  <div className="h-4 w-5/6 animate-pulse bg-surface-muted motion-reduce:animate-none" />
                  <div className="h-4 w-2/3 animate-pulse bg-surface-muted motion-reduce:animate-none" />
                </div>
                <div className="mt-2 h-11 w-full animate-pulse rounded-pill bg-surface-muted motion-reduce:animate-none" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
