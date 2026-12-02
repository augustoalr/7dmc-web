import Image from 'next/image';
import Link from 'next/link';
import type { Dictionary } from '@/i18n';
import { BRAND_ASSETS } from '@/lib/media/assets';
import {
  FOOTER_NAV_ITEMS,
  PRIMARY_NAV_ITEMS,
  SITE_ROUTES,
} from '@/lib/navigation';
import { MobileNav } from './MobileNav';

export interface SiteHeaderProps {
  readonly officialName: string;
  readonly navigation: Dictionary['navigation'];
}

export function SiteHeader({ officialName, navigation }: SiteHeaderProps) {
  const navItems = PRIMARY_NAV_ITEMS.map((item) => ({
    id: item.id,
    href: item.href,
    label: navigation.items[item.id],
  }));

  const mobileNavItems = FOOTER_NAV_ITEMS.map((item) => ({
    id: item.id,
    href: item.href,
    label: navigation.items[item.id],
  }));

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle/70 bg-surface-primary/85 backdrop-blur-md">
      <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-4 px-gutter py-3.5 sm:py-4">
        <Link
          href={SITE_ROUTES.home}
          aria-label={navigation.homeAriaLabel}
          className="inline-flex shrink-0 items-center rounded-control focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
        >
          <Image
            src={BRAND_ASSETS.logoHorizontal}
            alt={officialName}
            width={150}
            height={47}
            priority
            className="h-8 w-auto sm:h-9"
          />
        </Link>

        <nav
          aria-label={navigation.primaryNavAriaLabel}
          className="hidden items-center gap-6 md:flex lg:gap-8"
        >
          {navItems.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="text-xs font-medium tracking-[0.2em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href={SITE_ROUTES.book}
            className="hidden min-h-10 items-center justify-center rounded-pill border border-brand-primary px-6 py-2 text-xs font-medium tracking-[0.16em] text-brand-primary uppercase transition-colors hover:bg-brand-primary hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent md:inline-flex"
          >
            {navigation.bookAppointmentCta}
          </Link>

          <MobileNav
            items={mobileNavItems}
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
