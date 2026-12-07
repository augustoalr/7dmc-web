'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useState } from 'react';
import { formatCopyTemplate } from '@/components/locations/locations.helpers';
import { ArrowRightIcon, ChevronDownIcon } from '@/components/ui/Icons';
import type { ServiceCategory } from '@/lib/cms';
import { getServiceHref, SITE_ROUTES } from '@/lib/navigation';
import {
  groupSpecialtiesByCategory,
  type MobileNavSpecialtyItem,
} from './mobileNav.helpers';

export interface MobileNavLinkItem {
  readonly id: string;
  readonly label: string;
  readonly href: string;
}

export interface MobileNavProps {
  readonly items: readonly MobileNavLinkItem[];
  readonly specialties?: readonly MobileNavSpecialtyItem[];
  readonly categoryLabels: Readonly<Record<ServiceCategory, string>>;
  readonly servicesHref?: string;
  readonly bookHref: string;
  readonly bookLabel: string;
  readonly openMenuLabel: string;
  readonly closeMenuLabel: string;
  readonly navAriaLabel: string;
  readonly specialtiesExpandLabel: string;
  readonly specialtiesCollapseLabel: string;
  readonly viewAllSpecialtiesTemplate: string;
  readonly viewAllSpecialtiesCta: string;
}

export function MobileNav({
  items,
  specialties = [],
  categoryLabels,
  servicesHref = SITE_ROUTES.services,
  bookHref,
  bookLabel,
  openMenuLabel,
  closeMenuLabel,
  navAriaLabel,
  specialtiesExpandLabel,
  specialtiesCollapseLabel,
  viewAllSpecialtiesTemplate,
  viewAllSpecialtiesCta,
}: MobileNavProps) {
  const pathname = usePathname() ?? '/';
  const [openedPathname, setOpenedPathname] = useState<string | null>(null);
  const [expandedSpecialtiesPathname, setExpandedSpecialtiesPathname] =
    useState<string | null>(null);

  const panelId = useId();
  const specialtiesPanelId = useId();

  const isOpen = openedPathname === pathname;
  const isSpecialtiesOpen =
    isOpen && expandedSpecialtiesPathname === pathname;

  const specialtyGroups = groupSpecialtiesByCategory(specialties);
  const hasSpecialtiesDropdown = specialtyGroups.length > 0;

  const viewAllLabel =
    specialties.length > 0
      ? formatCopyTemplate(viewAllSpecialtiesTemplate, {
          count: specialties.length,
        })
      : viewAllSpecialtiesCta;

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenedPathname(null);
        setExpandedSpecialtiesPathname(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  function handleToggleMenu(): void {
    if (isOpen) {
      setOpenedPathname(null);
      setExpandedSpecialtiesPathname(null);
      return;
    }

    setOpenedPathname(pathname);
  }

  function handleCloseMenu(): void {
    setOpenedPathname(null);
    setExpandedSpecialtiesPathname(null);
  }

  function handleToggleSpecialties(): void {
    setExpandedSpecialtiesPathname((previous) =>
      previous === pathname ? null : pathname,
    );
  }

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-label={isOpen ? closeMenuLabel : openMenuLabel}
        onClick={handleToggleMenu}
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-pill text-ink-primary transition-colors hover:bg-surface-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
      >
        <span
          aria-hidden="true"
          className="relative flex h-4 w-5 items-center justify-center"
        >
          <span
            className={`absolute start-0 h-[1.5px] w-5 rounded-pill bg-current transition-all duration-300 ease-out motion-reduce:transition-none ${
              isOpen
                ? 'top-1/2 -translate-y-1/2 rotate-45'
                : 'top-0.5 translate-y-0 rotate-0'
            }`}
          />
          <span
            className={`absolute start-0 top-1/2 h-[1.5px] w-5 -translate-y-1/2 rounded-pill bg-current transition-all duration-300 ease-out motion-reduce:transition-none ${
              isOpen ? 'scale-x-0 opacity-0' : 'scale-x-100 opacity-100'
            }`}
          />
          <span
            className={`absolute start-0 h-[1.5px] w-5 rounded-pill bg-current transition-all duration-300 ease-out motion-reduce:transition-none ${
              isOpen
                ? 'bottom-1/2 translate-y-1/2 -rotate-45'
                : 'bottom-0.5 translate-y-0 rotate-0'
            }`}
          />
        </span>
      </button>

      {/* Backdrop overlay */}
      <div
        aria-hidden="true"
        onClick={handleCloseMenu}
        className={`absolute inset-x-0 top-full z-40 h-[100dvh] bg-brand-primary/25 backdrop-blur-[2px] transition-opacity duration-300 ease-out motion-reduce:transition-none ${
          isOpen
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
      />

      {/* Animated drawer panel */}
      <div
        id={panelId}
        aria-hidden={!isOpen}
        className={`absolute inset-x-0 top-full z-50 max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-b border-border-subtle bg-surface-primary/95 shadow-elevated backdrop-blur-md transition-[opacity,transform,visibility] duration-300 ease-out motion-reduce:transition-none ${
          isOpen
            ? 'visible translate-y-0 opacity-100'
            : 'invisible pointer-events-none -translate-y-2 opacity-0'
        }`}
      >
        <nav
          aria-label={navAriaLabel}
          className="mx-auto flex max-w-6xl flex-col gap-1 px-gutter py-6"
        >
          {items.map((item) => {
            if (item.id === 'services' && hasSpecialtiesDropdown) {
              return (
                <div
                  key={item.id}
                  className="border-b border-border-subtle/60"
                >
                  <button
                    type="button"
                    tabIndex={isOpen ? undefined : -1}
                    aria-expanded={isSpecialtiesOpen}
                    aria-controls={specialtiesPanelId}
                    aria-label={
                      isSpecialtiesOpen
                        ? specialtiesCollapseLabel
                        : specialtiesExpandLabel
                    }
                    onClick={handleToggleSpecialties}
                    className="text-overflow-safe flex min-h-11 w-full items-center justify-between gap-3 px-1 text-xs font-medium tracking-[0.2em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                  >
                    <span>{item.label}</span>
                    <ChevronDownIcon
                      className={`h-4 w-4 shrink-0 text-ink-muted transition-transform duration-300 ease-out motion-reduce:transition-none ${
                        isSpecialtiesOpen ? 'rotate-180' : 'rotate-0'
                      }`}
                    />
                  </button>

                  <div
                    id={specialtiesPanelId}
                    aria-hidden={!isSpecialtiesOpen}
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
                      isSpecialtiesOpen
                        ? 'grid-rows-[1fr] opacity-100'
                        : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="flex flex-col gap-4 pt-1 pb-4 ps-3 pe-1">
                        <Link
                          href={servicesHref}
                          tabIndex={isSpecialtiesOpen ? undefined : -1}
                          onClick={handleCloseMenu}
                          className="group inline-flex min-h-10 items-center justify-between gap-2 rounded-control border border-border-subtle bg-surface-warm/80 px-3.5 py-2 text-xs font-medium tracking-[0.14em] text-brand-primary uppercase transition-colors hover:border-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                        >
                          <span className="text-overflow-safe">
                            {viewAllLabel}
                          </span>
                          <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180" />
                        </Link>

                        {specialtyGroups.map((group) => (
                          <div
                            key={group.category}
                            className="flex flex-col gap-1"
                          >
                            <p className="px-1 text-[11px] font-medium tracking-[0.2em] text-brand-accent uppercase">
                              {categoryLabels[group.category]}
                            </p>
                            <ul className="flex flex-col">
                              {group.items.map((specialty) => (
                                <li key={specialty.id}>
                                  <Link
                                    href={getServiceHref(specialty.slug)}
                                    tabIndex={
                                      isSpecialtiesOpen ? undefined : -1
                                    }
                                    onClick={handleCloseMenu}
                                    className="text-overflow-safe flex min-h-10 items-center rounded-control px-1 text-sm font-normal text-ink-secondary transition-colors hover:bg-surface-secondary hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                                  >
                                    {specialty.title}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <Link
                key={item.id}
                href={item.href}
                tabIndex={isOpen ? undefined : -1}
                onClick={handleCloseMenu}
                className="text-overflow-safe flex min-h-11 items-center border-b border-border-subtle/60 px-1 text-xs font-medium tracking-[0.2em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
              >
                {item.label}
              </Link>
            );
          })}

          <div className="pt-5">
            <Link
              href={bookHref}
              tabIndex={isOpen ? undefined : -1}
              onClick={handleCloseMenu}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-pill bg-brand-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            >
              {bookLabel}
            </Link>
          </div>
        </nav>
      </div>
    </div>
  );
}
