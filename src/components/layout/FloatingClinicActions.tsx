'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import {
  ArrowRightIcon,
  CalendarIcon,
  CloseIcon,
  WhatsAppIcon,
} from '@/components/ui/Icons';
import type { Branch } from '@/lib/cms';
import type { WhatsAppEnvFallbacks } from '@/lib/contact/links';
import {
  DEFAULT_FLOATING_SCROLL_THRESHOLD_PX,
  resolveFloatingWhatsAppBranches,
  shouldRevealFloatingActions,
  shouldShowFloatingActions,
  type FloatingWhatsAppBranch,
} from './floatingActions.helpers';

export interface FloatingClinicActionsCopy {
  readonly regionAriaLabel: string;
  readonly bookCta: string;
  readonly bookShortCta: string;
  readonly whatsappAriaLabel: string;
  readonly chooseBranchHeading: string;
  readonly chooseBranchPrompt: string;
  readonly closeSelectorLabel: string;
}

export interface FloatingClinicActionsProps {
  readonly branches: readonly Branch[];
  readonly whatsappMessageTemplate: string;
  readonly whatsappFallbacks?: WhatsAppEnvFallbacks;
  readonly bookHref: string;
  readonly copy: FloatingClinicActionsCopy;
  readonly scrollThresholdPx?: number;
}

interface BranchSelectorPopoverProps {
  readonly id: string;
  readonly branches: readonly FloatingWhatsAppBranch[];
  readonly heading: string;
  readonly prompt: string;
  readonly closeLabel: string;
  readonly onClose: () => void;
  readonly className: string;
}

function BranchSelectorPopover({
  id,
  branches,
  heading,
  prompt,
  closeLabel,
  onClose,
  className,
}: BranchSelectorPopoverProps) {
  return (
    <div
      id={id}
      role="dialog"
      aria-label={heading}
      className={`rounded-panel border border-border-subtle bg-surface-primary p-3 text-ink-primary shadow-elevated ${className}`}
    >
      <div className="flex items-start justify-between gap-2 border-b border-border-subtle/80 pb-2.5">
        <div className="min-w-0">
          <p className="text-[11px] font-medium tracking-[0.18em] text-brand-accent uppercase">
            {heading}
          </p>
          <p className="text-overflow-safe text-xs font-light text-ink-secondary">
            {prompt}
          </p>
        </div>
        <button
          type="button"
          aria-label={closeLabel}
          onClick={onClose}
          className="inline-flex h-7 w-7 shrink-0 touch-manipulation items-center justify-center rounded-pill text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
        >
          <CloseIcon className="h-3.5 w-3.5" />
        </button>
      </div>

      <ul className="mt-2 flex flex-col gap-1.5">
        {branches.map((branch) => (
          <li key={branch.id}>
            <a
              href={branch.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="group flex min-h-11 touch-manipulation items-center justify-between gap-3 rounded-control border border-border-subtle/80 bg-surface-secondary/60 px-3.5 py-2 text-xs font-medium tracking-[0.14em] text-ink-primary uppercase transition-colors hover:border-brand-primary hover:bg-surface-warm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            >
              <span className="inline-flex min-w-0 items-center gap-2">
                <WhatsAppIcon className="h-4 w-4 shrink-0 text-brand-accent" />
                <span className="text-overflow-safe">{branch.name}</span>
              </span>
              <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 text-ink-muted transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function FloatingClinicActions({
  branches,
  whatsappMessageTemplate,
  whatsappFallbacks,
  bookHref,
  copy,
  scrollThresholdPx = DEFAULT_FLOATING_SCROLL_THRESHOLD_PX,
}: FloatingClinicActionsProps) {
  const pathname = usePathname() ?? '/';
  const [isRevealed, setIsRevealed] = useState(false);
  const [openMenuPath, setOpenMenuPath] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const popoverId = useId();

  const isRouteAllowed = shouldShowFloatingActions(pathname);
  const isBranchMenuOpen = isRouteAllowed && isRevealed && openMenuPath === pathname;

  const whatsAppBranches = resolveFloatingWhatsAppBranches(
    branches,
    whatsappMessageTemplate,
    whatsappFallbacks,
  );
  const singleWhatsAppBranch =
    whatsAppBranches.length === 1 ? whatsAppBranches[0] : null;
  const hasMultipleWhatsAppBranches = whatsAppBranches.length > 1;

  useEffect(() => {
    if (!isRouteAllowed || typeof window === 'undefined') {
      return;
    }

    let rafId: number | null = null;

    const updateRevealState = (): void => {
      const next = shouldRevealFloatingActions(
        window.scrollY,
        scrollThresholdPx,
      );
      setIsRevealed((previous) => (previous === next ? previous : next));
    };

    const scheduleCheck = (): void => {
      if (rafId !== null) {
        return;
      }
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        updateRevealState();
      });
    };

    scheduleCheck();
    window.addEventListener('scroll', scheduleCheck, { passive: true });
    window.addEventListener('resize', scheduleCheck, { passive: true });

    return () => {
      window.removeEventListener('scroll', scheduleCheck);
      window.removeEventListener('resize', scheduleCheck);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [isRouteAllowed, pathname, scrollThresholdPx]);

  useEffect(() => {
    if (!isBranchMenuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        setOpenMenuPath(null);
      }
    };

    const handlePointerDown = (event: PointerEvent): void => {
      const container = containerRef.current;
      if (
        container &&
        event.target instanceof Node &&
        !container.contains(event.target)
      ) {
        setOpenMenuPath(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isBranchMenuOpen]);

  if (!isRouteAllowed) {
    return null;
  }

  function handleToggleBranchMenu(): void {
    setOpenMenuPath((previous) => (previous === pathname ? null : pathname));
  }

  function handleCloseBranchMenu(): void {
    setOpenMenuPath(null);
  }

  const whatsAppButtonClasses =
    'inline-flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded-pill border border-brand-primary bg-surface-primary text-brand-primary ring-2 ring-surface-primary/90 shadow-elevated transition-[background-color,color,transform] duration-150 hover:bg-brand-primary hover:text-ink-inverse active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent md:h-12 md:w-12 md:border-border-inverse/30 md:bg-brand-primary md:text-ink-inverse md:hover:bg-brand-surface md:hover:text-ink-inverse';

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={copy.regionAriaLabel}
      aria-hidden={!isRevealed}
      className={`fixed end-4 bottom-[calc(1.25rem+env(safe-area-inset-bottom))] z-40 transition-[opacity,transform,visibility] duration-300 ease-out motion-reduce:transition-none sm:end-6 sm:bottom-6 ${
        whatsAppBranches.length === 0 ? 'md:hidden' : ''
      } ${
        isRevealed
          ? 'visible translate-y-0 opacity-100'
          : 'invisible pointer-events-none translate-y-3 opacity-0'
      }`}
    >
      {isBranchMenuOpen && hasMultipleWhatsAppBranches ? (
        <BranchSelectorPopover
          id={popoverId}
          branches={whatsAppBranches}
          heading={copy.chooseBranchHeading}
          prompt={copy.chooseBranchPrompt}
          closeLabel={copy.closeSelectorLabel}
          onClose={handleCloseBranchMenu}
          className="absolute end-0 bottom-[calc(100%+0.625rem)] w-64 max-w-[calc(100vw-2rem)]"
        />
      ) : null}

      <div className="flex items-center gap-2">
        <Link
          href={bookHref}
          prefetch={true}
          tabIndex={isRevealed ? undefined : -1}
          aria-label={copy.bookCta}
          onClick={handleCloseBranchMenu}
          className="inline-flex h-11 shrink-0 touch-manipulation items-center justify-center gap-2 rounded-pill bg-brand-primary px-4 text-xs font-medium tracking-[0.14em] text-ink-inverse uppercase ring-2 ring-surface-primary shadow-elevated transition-[background-color,transform] duration-150 hover:bg-brand-surface active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent md:hidden"
        >
          <CalendarIcon className="h-3.5 w-3.5 shrink-0" />
          <span>{copy.bookShortCta}</span>
        </Link>

        {singleWhatsAppBranch ? (
          <a
            href={singleWhatsAppBranch.href}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={isRevealed ? undefined : -1}
            aria-label={copy.whatsappAriaLabel}
            className={whatsAppButtonClasses}
          >
            <WhatsAppIcon className="h-5 w-5 shrink-0" />
          </a>
        ) : hasMultipleWhatsAppBranches ? (
          <button
            type="button"
            tabIndex={isRevealed ? undefined : -1}
            aria-expanded={isBranchMenuOpen}
            aria-controls={popoverId}
            aria-label={copy.whatsappAriaLabel}
            onClick={handleToggleBranchMenu}
            className={whatsAppButtonClasses}
          >
            <WhatsAppIcon className="h-5 w-5 shrink-0" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
