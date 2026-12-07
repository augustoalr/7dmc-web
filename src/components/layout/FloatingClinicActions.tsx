'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import {
  ArrowRightIcon,
  CalendarIcon,
  ChevronDownIcon,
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
  readonly whatsappCta: string;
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
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-pill text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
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
              className="group flex min-h-11 items-center justify-between gap-3 rounded-control border border-border-subtle/80 bg-surface-secondary/60 px-3.5 py-2 text-xs font-medium tracking-[0.14em] text-ink-primary uppercase transition-colors hover:border-brand-primary hover:bg-surface-warm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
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
  const mobilePopoverId = useId();
  const desktopPopoverId = useId();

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

  return (
    <div ref={containerRef}>
      {/* Mobile sticky Quiet Luxury bottom action bar */}
      <div
        role="region"
        aria-label={copy.regionAriaLabel}
        aria-hidden={!isRevealed}
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-border-subtle/80 bg-surface-primary/95 px-gutter pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] shadow-elevated backdrop-blur-md transition-[opacity,transform,visibility] duration-300 ease-out motion-reduce:transition-none md:hidden ${
          isRevealed
            ? 'visible translate-y-0 opacity-100'
            : 'invisible pointer-events-none translate-y-full opacity-0'
        }`}
      >
        {isBranchMenuOpen && hasMultipleWhatsAppBranches ? (
          <BranchSelectorPopover
            id={mobilePopoverId}
            branches={whatsAppBranches}
            heading={copy.chooseBranchHeading}
            prompt={copy.chooseBranchPrompt}
            closeLabel={copy.closeSelectorLabel}
            onClose={handleCloseBranchMenu}
            className="absolute inset-x-gutter bottom-[calc(100%+0.5rem)]"
          />
        ) : null}

        <div className="mx-auto flex max-w-6xl items-center gap-2.5">
          <Link
            href={bookHref}
            tabIndex={isRevealed ? undefined : -1}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-pill bg-brand-primary px-4 py-2 text-xs font-medium tracking-[0.14em] text-ink-inverse uppercase transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
          >
            <CalendarIcon className="h-4 w-4 shrink-0" />
            <span className="truncate">{copy.bookCta}</span>
          </Link>

          {singleWhatsAppBranch ? (
            <a
              href={singleWhatsAppBranch.href}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={isRevealed ? undefined : -1}
              aria-label={copy.whatsappAriaLabel}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-pill border border-brand-primary bg-surface-primary px-4 py-2 text-xs font-medium tracking-[0.14em] text-brand-primary uppercase transition-colors hover:bg-surface-warm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              <span className="truncate">{copy.whatsappCta}</span>
            </a>
          ) : hasMultipleWhatsAppBranches ? (
            <button
              type="button"
              tabIndex={isRevealed ? undefined : -1}
              aria-expanded={isBranchMenuOpen}
              aria-controls={mobilePopoverId}
              aria-label={copy.whatsappAriaLabel}
              onClick={handleToggleBranchMenu}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-pill border border-brand-primary bg-surface-primary px-4 py-2 text-xs font-medium tracking-[0.14em] text-brand-primary uppercase transition-colors hover:bg-surface-warm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              <span className="truncate">{copy.whatsappCta}</span>
              <ChevronDownIcon
                className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 motion-reduce:transition-none ${
                  isBranchMenuOpen ? 'rotate-180' : 'rotate-0'
                }`}
              />
            </button>
          ) : null}
        </div>
      </div>

      {/* Desktop sober WhatsApp pill only (Book CTA lives in sticky Header) */}
      {whatsAppBranches.length > 0 ? (
        <div
          role="region"
          aria-label={copy.whatsappAriaLabel}
          aria-hidden={!isRevealed}
          className={`fixed end-6 bottom-6 z-40 hidden flex-col items-end gap-2.5 transition-[opacity,transform,visibility] duration-300 ease-out motion-reduce:transition-none md:flex ${
            isRevealed
              ? 'visible translate-y-0 opacity-100'
              : 'invisible pointer-events-none translate-y-3 opacity-0'
          }`}
        >
          {isBranchMenuOpen && hasMultipleWhatsAppBranches ? (
            <BranchSelectorPopover
              id={desktopPopoverId}
              branches={whatsAppBranches}
              heading={copy.chooseBranchHeading}
              prompt={copy.chooseBranchPrompt}
              closeLabel={copy.closeSelectorLabel}
              onClose={handleCloseBranchMenu}
              className="w-64"
            />
          ) : null}

          {singleWhatsAppBranch ? (
            <a
              href={singleWhatsAppBranch.href}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={isRevealed ? undefined : -1}
              aria-label={copy.whatsappAriaLabel}
              className="inline-flex min-h-11 items-center gap-2.5 rounded-pill border border-border-inverse/30 bg-brand-primary px-5 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase shadow-elevated transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              <span>{copy.whatsappCta}</span>
            </a>
          ) : (
            <button
              type="button"
              tabIndex={isRevealed ? undefined : -1}
              aria-expanded={isBranchMenuOpen}
              aria-controls={desktopPopoverId}
              aria-label={copy.whatsappAriaLabel}
              onClick={handleToggleBranchMenu}
              className="inline-flex min-h-11 items-center gap-2.5 rounded-pill border border-border-inverse/30 bg-brand-primary px-5 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase shadow-elevated transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              <span>{copy.whatsappCta}</span>
              <ChevronDownIcon
                className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 motion-reduce:transition-none ${
                  isBranchMenuOpen ? 'rotate-180' : 'rotate-0'
                }`}
              />
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}
