'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { clampScrollRevealDelay } from '@/components/home/doctorsCarousel.helpers';

export type ScrollRevealElement = 'div' | 'section' | 'article';
export type ScrollRevealOffset = 'sm' | 'md';

export interface ScrollRevealProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly delayMs?: number;
  readonly yOffset?: ScrollRevealOffset;
  readonly as?: ScrollRevealElement;
}

type RevealPhase = 'initial' | 'hidden' | 'revealed';

const HIDDEN_OFFSET_CLASS: Readonly<Record<ScrollRevealOffset, string>> = {
  sm: 'translate-y-3',
  md: 'translate-y-5',
};

export function ScrollReveal({
  children,
  className = '',
  delayMs = 0,
  yOffset = 'md',
  as = 'div',
}: ScrollRevealProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [phase, setPhase] = useState<RevealPhase>('initial');
  const safeDelayMs = clampScrollRevealDelay(delayMs);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) {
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
      return;
    }

    let hasResolved = false;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry || hasResolved) {
          return;
        }

        // Reveal immediately if intersecting or already scrolled above the viewport.
        if (entry.isIntersecting || entry.boundingClientRect.bottom <= 0) {
          hasResolved = true;
          setPhase('revealed');
          observer.disconnect();
          return;
        }

        // Only hide elements resting below the initial fold so visible content never flashes.
        if (entry.boundingClientRect.top > 0) {
          setPhase('hidden');
        }
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      },
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, []);

  const motionClasses =
    phase === 'hidden'
      ? `opacity-0 ${HIDDEN_OFFSET_CLASS[yOffset]}`
      : 'opacity-100 translate-y-0';

  const transitionClasses =
    phase === 'initial'
      ? ''
      : 'transition-[opacity,transform] duration-700 ease-out will-change-[opacity,transform]';

  const combinedClassName = [transitionClasses, motionClasses, className]
    .filter(Boolean)
    .join(' ');

  const transitionStyle =
    phase === 'revealed' && safeDelayMs > 0
      ? { transitionDelay: `${safeDelayMs}ms` }
      : undefined;

  if (as === 'section') {
    return (
      <section
        ref={containerRef}
        className={combinedClassName}
        style={transitionStyle}
      >
        {children}
      </section>
    );
  }

  if (as === 'article') {
    return (
      <article
        ref={containerRef}
        className={combinedClassName}
        style={transitionStyle}
      >
        {children}
      </article>
    );
  }

  return (
    <div
      ref={containerRef}
      className={combinedClassName}
      style={transitionStyle}
    >
      {children}
    </div>
  );
}
