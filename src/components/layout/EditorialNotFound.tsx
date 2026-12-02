import Link from 'next/link';
import { ArrowRightIcon } from '@/components/ui/Icons';
import type { Dictionary } from '@/i18n';
import { SITE_ROUTES } from '@/lib/navigation';

export interface EditorialNotFoundProps {
  readonly copy: Dictionary['notFoundPage'];
}

export function EditorialNotFound({ copy }: EditorialNotFoundProps) {
  const secondaryLinks: ReadonlyArray<{
    readonly href: string;
    readonly label: string;
  }> = [
    { href: SITE_ROUTES.services, label: copy.servicesCta },
    { href: SITE_ROUTES.doctors, label: copy.doctorsCta },
    { href: SITE_ROUTES.locations, label: copy.locationsCta },
  ];

  return (
    <section
      aria-labelledby="not-found-heading"
      className="bg-surface-warm"
    >
      <div className="mx-auto flex max-w-4xl flex-col gap-10 px-gutter py-20 sm:py-28">
        <div className="flex max-w-2xl flex-col gap-5">
          <p className="text-overflow-safe text-xs font-medium tracking-[0.22em] text-brand-accent uppercase">
            {copy.eyebrow}
          </p>

          <h1
            id="not-found-heading"
            className="text-overflow-safe font-serif text-4xl font-normal leading-[1.08] tracking-tight text-ink-primary sm:text-6xl"
          >
            {copy.heading}
          </h1>

          <p className="text-overflow-safe text-base font-light leading-relaxed text-ink-secondary sm:text-lg">
            {copy.description}
          </p>
        </div>

        <nav
          aria-label={copy.quickLinksAriaLabel}
          className="flex flex-col gap-6 border-t border-border-subtle pt-8"
        >
          <p className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase">
            {copy.quickLinksHeading}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={SITE_ROUTES.book}
              className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-brand-primary px-7 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            >
              <span>{copy.bookCta}</span>
              <ArrowRightIcon className="h-3.5 w-3.5 shrink-0" />
            </Link>

            <Link
              href={SITE_ROUTES.home}
              className="inline-flex min-h-11 items-center justify-center rounded-pill border border-brand-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-brand-primary uppercase transition-colors hover:bg-brand-primary hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            >
              {copy.homeCta}
            </Link>

            {secondaryLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-11 items-center justify-center rounded-pill border border-border-strong bg-surface-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:border-brand-primary hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </section>
  );
}
