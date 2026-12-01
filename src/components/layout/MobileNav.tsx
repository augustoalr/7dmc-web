'use client';

import Link from 'next/link';
import { useEffect, useId, useState } from 'react';
import { CloseIcon, MenuIcon } from '@/components/ui/Icons';

export interface MobileNavLinkItem {
  readonly id: string;
  readonly label: string;
  readonly href: string;
}

export interface MobileNavProps {
  readonly items: readonly MobileNavLinkItem[];
  readonly bookHref: string;
  readonly bookLabel: string;
  readonly openMenuLabel: string;
  readonly closeMenuLabel: string;
  readonly navAriaLabel: string;
}

export function MobileNav({
  items,
  bookHref,
  bookLabel,
  openMenuLabel,
  closeMenuLabel,
  navAriaLabel,
}: MobileNavProps) {
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-label={isOpen ? closeMenuLabel : openMenuLabel}
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-pill text-ink-primary transition-colors hover:bg-surface-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
      >
        {isOpen ? (
          <CloseIcon className="h-5 w-5" />
        ) : (
          <MenuIcon className="h-5 w-5" />
        )}
      </button>

      {isOpen ? (
        <div
          id={panelId}
          className="absolute inset-x-0 top-full z-50 border-b border-border-subtle bg-surface-primary/95 backdrop-blur-md shadow-elevated"
        >
          <nav
            aria-label={navAriaLabel}
            className="mx-auto flex max-w-6xl flex-col gap-1 px-gutter py-6"
          >
            {items.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className="text-overflow-safe flex min-h-11 items-center border-b border-border-subtle/60 px-1 text-xs font-medium tracking-[0.2em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
              >
                {item.label}
              </Link>
            ))}

            <div className="pt-5">
              <Link
                href={bookHref}
                onClick={() => setIsOpen(false)}
                className="inline-flex min-h-11 w-full items-center justify-center rounded-pill bg-brand-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
              >
                {bookLabel}
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </div>
  );
}
