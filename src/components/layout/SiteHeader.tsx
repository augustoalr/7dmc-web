import Link from 'next/link';
import { CalendarIcon } from '@/components/ui/Icons';
import type { Dictionary } from '@/i18n';
import { PRIMARY_NAV_ITEMS, SITE_ROUTES } from '@/lib/navigation';
import { MobileNav } from './MobileNav';

export interface SiteHeaderProps {
  readonly officialName: string;
  readonly shortName: string;
  readonly region: string;
  readonly navigation: Dictionary['navigation'];
}

export function SiteHeader({
  officialName,
  shortName,
  region,
  navigation,
}: SiteHeaderProps) {
  const navItems = PRIMARY_NAV_ITEMS.map((item) => ({
    id: item.id,
    href: item.href,
    label: navigation.items[item.id],
  }));

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface-primary/95 backdrop-blur-md">
      <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-3 px-gutter py-3">
        <Link
          href={SITE_ROUTES.home}
          aria-label={navigation.homeAriaLabel}
          className="group flex min-w-0 items-center gap-3 rounded-control focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
        >
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-panel bg-brand-primary font-serif text-sm font-semibold tracking-tight text-ink-inverse shadow-subtle transition-colors group-hover:bg-brand-accent"
          >
            {shortName}
          </span>
          <span className="flex min-w-0 flex-col text-start">
            <span className="truncate font-serif text-base font-semibold leading-tight tracking-tight text-brand-primary sm:text-lg">
              {officialName}
            </span>
            <span className="truncate text-xs font-medium text-ink-muted">
              {region}
            </span>
          </span>
        </Link>

        <nav
          aria-label={navigation.primaryNavAriaLabel}
          className="hidden items-center gap-1 md:flex"
        >
          {navItems.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="rounded-control px-3 py-2 text-sm font-medium text-ink-secondary transition-colors hover:bg-surface-secondary hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href={SITE_ROUTES.book}
            className="hidden min-h-11 items-center gap-2 rounded-control bg-brand-primary px-4 py-2 text-sm font-semibold text-ink-inverse shadow-subtle transition-colors hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent md:inline-flex"
          >
            <CalendarIcon className="h-4 w-4 shrink-0" />
            <span>{navigation.bookAppointmentCta}</span>
          </Link>

          <MobileNav
            items={navItems}
            bookHref={SITE_ROUTES.book}
            bookLabel={navigation.bookAppointmentCta}
            openMenuLabel={navigation.mobileMenuOpenLabel}
            closeMenuLabel={navigation.mobileMenuCloseLabel}
            navAriaLabel={navigation.mobileNavAriaLabel}
          />
        </div>
      </div>
    </header>
  );
}
