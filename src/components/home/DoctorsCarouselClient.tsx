'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
} from 'react';
import { DoctorCard } from '@/components/doctors/DoctorCard';
import { formatCopyTemplate } from '@/components/locations/locations.helpers';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  PauseIcon,
  PlayIcon,
} from '@/components/ui/Icons';
import type { Dictionary } from '@/i18n';
import type { Doctor } from '@/lib/cms';
import {
  DOCTORS_CAROUSEL_AUTOPLAY_MS,
  clampCarouselIndex,
  formatCarouselCounter,
  getNextCarouselIndex,
  getPreviousCarouselIndex,
  resolveNearestSlideIndex,
} from './doctorsCarousel.helpers';

export interface DoctorsCarouselClientProps {
  readonly doctors: readonly Doctor[];
  readonly portraitAltPrefix: string;
  readonly copy: Dictionary['home']['doctors'];
}

function subscribeReducedMotion(onStoreChange: () => void): () => void {
  if (
    typeof window === 'undefined' ||
    typeof window.matchMedia !== 'function'
  ) {
    return () => {};
  }

  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  mediaQuery.addEventListener('change', onStoreChange);
  return () => mediaQuery.removeEventListener('change', onStoreChange);
}

function getReducedMotionSnapshot(): boolean {
  if (
    typeof window === 'undefined' ||
    typeof window.matchMedia !== 'function'
  ) {
    return false;
  }

  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getServerFalseSnapshot(): boolean {
  return false;
}

function subscribePageVisibility(onStoreChange: () => void): () => void {
  if (typeof document === 'undefined') {
    return () => {};
  }

  document.addEventListener('visibilitychange', onStoreChange);
  return () => document.removeEventListener('visibilitychange', onStoreChange);
}

function getPageHiddenSnapshot(): boolean {
  if (typeof document === 'undefined') {
    return false;
  }

  return document.visibilityState === 'hidden';
}

export function DoctorsCarouselClient({
  doctors,
  portraitAltPrefix,
  copy,
}: DoctorsCarouselClientProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<Array<HTMLDivElement | null>>([]);
  const activeIndexRef = useRef(0);
  const scrollSyncRafRef = useRef<number | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [userPlayOverride, setUserPlayOverride] = useState<
    'paused' | 'playing' | null
  >(null);
  const [isHoverPaused, setIsHoverPaused] = useState(false);
  const [isPointerPaused, setIsPointerPaused] = useState(false);
  const [isFocusPaused, setIsFocusPaused] = useState(false);

  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getServerFalseSnapshot,
  );
  const isPageHidden = useSyncExternalStore(
    subscribePageVisibility,
    getPageHiddenSnapshot,
    getServerFalseSnapshot,
  );

  const totalDoctors = doctors.length;
  const safeActiveIndex = clampCarouselIndex(activeIndex, totalDoctors);

  useEffect(() => {
    activeIndexRef.current = safeActiveIndex;
  }, [safeActiveIndex]);

  const isManuallyPaused =
    userPlayOverride === null
      ? prefersReducedMotion
      : userPlayOverride === 'paused';

  const isAutoplayActive =
    totalDoctors > 1 &&
    !isManuallyPaused &&
    !isHoverPaused &&
    !isPointerPaused &&
    !isFocusPaused &&
    !isPageHidden;

  const scrollToSlide = useCallback(
    (targetIndex: number, behavior: ScrollBehavior) => {
      const track = trackRef.current;
      const clampedIndex = clampCarouselIndex(targetIndex, totalDoctors);
      const slideNode = slideRefs.current[clampedIndex];

      if (!track || !slideNode) {
        setActiveIndex(clampedIndex);
        activeIndexRef.current = clampedIndex;
        return;
      }

      const maxScrollLeft = Math.max(0, track.scrollWidth - track.clientWidth);
      const rawLeft = Math.max(0, slideNode.offsetLeft - track.offsetLeft);
      const nextLeft = Math.min(rawLeft, maxScrollLeft);

      setActiveIndex(clampedIndex);
      activeIndexRef.current = clampedIndex;
      track.scrollTo({
        left: nextLeft,
        behavior,
      });
    },
    [totalDoctors],
  );

  const handleAdvanceNext = useCallback(
    (behaviorOverride?: ScrollBehavior) => {
      if (totalDoctors <= 1) {
        return;
      }

      const behavior =
        behaviorOverride ?? (prefersReducedMotion ? 'auto' : 'smooth');
      const track = trackRef.current;
      const current = activeIndexRef.current;
      const nextIndex = getNextCarouselIndex(current, totalDoctors);

      if (track && nextIndex > current) {
        const maxScrollLeft = Math.max(0, track.scrollWidth - track.clientWidth);
        const alreadyAtEnd =
          maxScrollLeft > 0 && Math.abs(track.scrollLeft) >= maxScrollLeft - 4;
        if (alreadyAtEnd) {
          scrollToSlide(0, behavior);
          return;
        }
      }

      scrollToSlide(nextIndex, behavior);
    },
    [prefersReducedMotion, scrollToSlide, totalDoctors],
  );

  const handleAdvancePrevious = useCallback(() => {
    if (totalDoctors <= 1) {
      return;
    }

    const behavior = prefersReducedMotion ? 'auto' : 'smooth';
    const previousIndex = getPreviousCarouselIndex(
      activeIndexRef.current,
      totalDoctors,
    );
    scrollToSlide(previousIndex, behavior);
  }, [prefersReducedMotion, scrollToSlide, totalDoctors]);

  useEffect(() => {
    if (!isAutoplayActive) {
      return;
    }

    const intervalId = window.setInterval(() => {
      handleAdvanceNext('smooth');
    }, DOCTORS_CAROUSEL_AUTOPLAY_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [handleAdvanceNext, isAutoplayActive]);

  useEffect(() => {
    return () => {
      if (scrollSyncRafRef.current !== null) {
        window.cancelAnimationFrame(scrollSyncRafRef.current);
      }
    };
  }, []);

  const handleTrackScroll = useCallback(() => {
    if (scrollSyncRafRef.current !== null) {
      return;
    }

    scrollSyncRafRef.current = window.requestAnimationFrame(() => {
      scrollSyncRafRef.current = null;
      const track = trackRef.current;
      if (!track || totalDoctors <= 1) {
        return;
      }

      const offsets = slideRefs.current
        .slice(0, totalDoctors)
        .map((node) => (node ? node.offsetLeft - track.offsetLeft : 0));

      const nearest = resolveNearestSlideIndex(track.scrollLeft, offsets);
      if (nearest !== activeIndexRef.current) {
        activeIndexRef.current = nearest;
        setActiveIndex(nearest);
      }
    });
  }, [totalDoctors]);

  const handleContainerFocus = useCallback(() => {
    setIsFocusPaused(true);
  }, []);

  const handleContainerBlur = useCallback(
    (event: FocusEvent<HTMLDivElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
        setIsFocusPaused(false);
      }
    },
    [],
  );

  const handleTogglePause = useCallback(() => {
    setUserPlayOverride(isManuallyPaused ? 'playing' : 'paused');
  }, [isManuallyPaused]);

  if (totalDoctors === 0) {
    return null;
  }

  const counterText = formatCarouselCounter(safeActiveIndex, totalDoctors);
  const slideStatusText = formatCopyTemplate(copy.slideStatusTemplate, {
    current: safeActiveIndex + 1,
    total: totalDoctors,
  });

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={copy.carouselAriaLabel}
      onMouseEnter={() => setIsHoverPaused(true)}
      onMouseLeave={() => {
        setIsHoverPaused(false);
        setIsPointerPaused(false);
      }}
      onFocus={handleContainerFocus}
      onBlur={handleContainerBlur}
      className="flex flex-col gap-6"
    >
      {totalDoctors > 1 ? (
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-5">
          <p
            aria-live="polite"
            className="text-xs font-medium tracking-[0.22em] text-ink-muted uppercase tabular-nums"
          >
            <span className="sr-only">{slideStatusText}</span>
            <span aria-hidden="true">{counterText}</span>
          </p>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleTogglePause}
              aria-pressed={isManuallyPaused}
              aria-label={
                isManuallyPaused ? copy.resumeAriaLabel : copy.pauseAriaLabel
              }
              className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-border-subtle bg-surface-primary px-4 py-2 text-xs font-medium tracking-[0.16em] text-ink-secondary uppercase transition-colors hover:border-brand-primary hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            >
              {isManuallyPaused ? (
                <PlayIcon className="h-3 w-3 shrink-0" />
              ) : (
                <PauseIcon className="h-3 w-3 shrink-0" />
              )}
              <span>
                {isManuallyPaused ? copy.resumeLabel : copy.pauseLabel}
              </span>
            </button>

            <button
              type="button"
              onClick={handleAdvancePrevious}
              aria-label={copy.previousAriaLabel}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-pill border border-brand-primary/35 bg-surface-primary text-ink-primary transition-colors hover:border-brand-primary hover:bg-brand-primary hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            >
              <ArrowLeftIcon className="h-4 w-4 shrink-0 rtl:rotate-180" />
            </button>

            <button
              type="button"
              onClick={() => handleAdvanceNext()}
              aria-label={copy.nextAriaLabel}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-pill border border-brand-primary/35 bg-surface-primary text-ink-primary transition-colors hover:border-brand-primary hover:bg-brand-primary hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            >
              <ArrowRightIcon className="h-4 w-4 shrink-0 rtl:rotate-180" />
            </button>
          </div>
        </div>
      ) : null}

      <div
        ref={trackRef}
        onScroll={handleTrackScroll}
        onPointerDown={() => setIsPointerPaused(true)}
        onPointerUp={() => setIsPointerPaused(false)}
        onPointerCancel={() => setIsPointerPaused(false)}
        onTouchStart={() => setIsPointerPaused(true)}
        onTouchEnd={() => setIsPointerPaused(false)}
        onTouchCancel={() => setIsPointerPaused(false)}
        className="scrollbar-none flex snap-x snap-mandatory gap-6 overflow-x-auto pb-2 sm:gap-8"
      >
        {doctors.map((doctor, index) => (
          <div
            key={doctor.id}
            ref={(node) => {
              slideRefs.current[index] = node;
            }}
            className="basis-[82%] shrink-0 snap-start sm:basis-[46%] lg:basis-[31.5%]"
          >
            <DoctorCard
              doctor={doctor}
              portraitAltPrefix={portraitAltPrefix}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
