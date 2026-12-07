'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import {
  computeParallaxOffsetPx,
  DEFAULT_PARALLAX_MAX_OFFSET_PX,
  normalizeParallaxProgress,
} from './parallax.helpers';

export type ParallaxFrameMode = 'background' | 'frame';

export interface ParallaxFrameProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly innerClassName?: string;
  readonly maxOffsetPx?: number;
  readonly mode?: ParallaxFrameMode;
}

const OUTER_MODE_CLASSES: Readonly<Record<ParallaxFrameMode, string>> = {
  background: 'pointer-events-none absolute inset-0 overflow-hidden',
  frame: 'relative h-full w-full overflow-hidden',
};

const ZERO_TRANSFORM = 'translate3d(0, 0, 0)';

export function ParallaxFrame({
  children,
  className = '',
  innerClassName = '',
  maxOffsetPx = DEFAULT_PARALLAX_MAX_OFFSET_PX,
  mode = 'frame',
}: ParallaxFrameProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) {
      return;
    }

    if (
      typeof window === 'undefined' ||
      typeof IntersectionObserver === 'undefined'
    ) {
      return;
    }

    if (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      inner.style.transform = ZERO_TRANSFORM;
      return;
    }

    let rafId: number | null = null;
    let isListening = false;

    const updateTransform = (): void => {
      const rect = outer.getBoundingClientRect();
      const progress = normalizeParallaxProgress(
        rect.top,
        rect.height,
        window.innerHeight,
      );
      const offsetPx = computeParallaxOffsetPx(progress, maxOffsetPx);
      inner.style.transform = `translate3d(0, ${offsetPx}px, 0)`;
    };

    const scheduleUpdate = (): void => {
      if (rafId !== null) {
        return;
      }

      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        updateTransform();
      });
    };

    const attachListeners = (): void => {
      if (isListening) {
        return;
      }
      isListening = true;
      window.addEventListener('scroll', scheduleUpdate, { passive: true });
      window.addEventListener('resize', scheduleUpdate, { passive: true });
      scheduleUpdate();
    };

    const detachListeners = (): void => {
      if (!isListening) {
        return;
      }
      isListening = false;
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) {
          return;
        }

        if (entry.isIntersecting) {
          attachListeners();
        } else {
          detachListeners();
        }
      },
      {
        rootMargin: '120px 0px 120px 0px',
      },
    );

    observer.observe(outer);

    return () => {
      observer.disconnect();
      detachListeners();
    };
  }, [maxOffsetPx]);

  const outerClasses = [OUTER_MODE_CLASSES[mode], className]
    .filter(Boolean)
    .join(' ');

  const innerClasses = [
    'absolute -inset-y-8 inset-x-0 will-change-transform',
    innerClassName,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div ref={outerRef} className={outerClasses}>
      <div
        ref={innerRef}
        className={innerClasses}
        style={{ transform: ZERO_TRANSFORM }}
      >
        {children}
      </div>
    </div>
  );
}
