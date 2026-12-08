'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { formatCopyTemplate } from '@/components/locations/locations.helpers';
import { ClockIcon } from '@/components/ui/Icons';
import type { Dictionary } from '@/i18n';
import {
  computeOfferCountdown,
  padCountdownUnit,
} from './offerCountdown.helpers';
import { formatOfferValidUntil } from './offers.helpers';

const NORMAL_TICK_MS = 1_000;
const REDUCED_MOTION_TICK_MS = 60_000;

export interface OfferCountdownProps {
  readonly endsAt: string | null | undefined;
  readonly variant: 'dark' | 'light';
  readonly copy: Dictionary['offersPage']['countdown'];
  readonly validUntilTemplate: string;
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

function getServerFalseSnapshot(): boolean {
  return false;
}

export function OfferCountdown({
  endsAt,
  variant,
  copy,
  validUntilTemplate,
}: OfferCountdownProps) {
  const formattedValidUntil = formatOfferValidUntil(endsAt);
  const [nowMs, setNowMs] = useState<number | null>(null);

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

  useEffect(() => {
    if (!formattedValidUntil || isPageHidden) {
      return;
    }

    const targetMs = typeof endsAt === 'string' ? Date.parse(endsAt.trim()) : NaN;
    const tickMs = prefersReducedMotion
      ? REDUCED_MOTION_TICK_MS
      : NORMAL_TICK_MS;

    let intervalId: number | null = null;

    const tick = () => {
      const current = Date.now();
      setNowMs(current);
      if (Number.isFinite(targetMs) && current >= targetMs && intervalId !== null) {
        window.clearInterval(intervalId);
        intervalId = null;
      }
    };

    const initialTimerId = window.setTimeout(tick, 0);
    intervalId = window.setInterval(tick, tickMs);

    return () => {
      window.clearTimeout(initialTimerId);
      if (intervalId !== null) {
        window.clearInterval(intervalId);
      }
    };
  }, [endsAt, formattedValidUntil, isPageHidden, prefersReducedMotion]);

  if (!formattedValidUntil) {
    return null;
  }

  const validUntilLabel = formatCopyTemplate(validUntilTemplate, {
    date: formattedValidUntil,
  });

  const isDark = variant === 'dark';

  if (nowMs === null) {
    return (
      <div
        className={`inline-flex max-w-full items-center gap-2 rounded-pill border px-3.5 py-1.5 text-xs font-medium tracking-[0.14em] uppercase ${
          isDark
            ? 'border-border-inverse/35 bg-ink-inverse/10 text-ink-inverse-muted'
            : 'border-brand-accent/30 bg-surface-warm text-ink-secondary'
        }`}
      >
        <ClockIcon
          className={`h-3.5 w-3.5 shrink-0 ${
            isDark ? 'text-ink-inverse-muted' : 'text-brand-accent'
          }`}
        />
        <span className="text-overflow-safe">{validUntilLabel}</span>
      </div>
    );
  }

  const snapshot = computeOfferCountdown(endsAt, nowMs);
  if (!snapshot) {
    return null;
  }

  if (snapshot.status === 'expired') {
    return (
      <div
        role="status"
        className={`inline-flex max-w-full items-center gap-2 rounded-pill border px-3.5 py-1.5 text-xs font-medium tracking-[0.14em] uppercase ${
          isDark
            ? 'border-border-inverse/35 bg-ink-inverse/10 text-ink-inverse-muted'
            : 'border-border-strong bg-surface-muted text-ink-muted'
        }`}
      >
        <ClockIcon className="h-3.5 w-3.5 shrink-0" />
        <span className="text-overflow-safe">{copy.expiredLabel}</span>
      </div>
    );
  }

  const statusLabel = snapshot.isUrgent
    ? copy.endingSoonLabel
    : copy.limitedTimeLabel;

  const units = prefersReducedMotion
    ? [
        { key: 'days', value: snapshot.days, label: copy.daysUnit },
        { key: 'hours', value: snapshot.hours, label: copy.hoursUnit },
        { key: 'minutes', value: snapshot.minutes, label: copy.minutesUnit },
      ]
    : [
        { key: 'days', value: snapshot.days, label: copy.daysUnit },
        { key: 'hours', value: snapshot.hours, label: copy.hoursUnit },
        { key: 'minutes', value: snapshot.minutes, label: copy.minutesUnit },
        { key: 'seconds', value: snapshot.seconds, label: copy.secondsUnit },
      ];

  const containerClassName = isDark
    ? 'flex flex-col gap-3 rounded-panel border border-border-inverse/30 bg-brand-surface/55 p-4'
    : 'flex flex-col gap-3 rounded-panel border border-brand-accent/20 bg-surface-warm/60 p-4';

  const cellClassName = isDark
    ? 'flex flex-col items-center justify-center rounded-control border border-border-inverse/25 bg-ink-inverse/10 px-2 py-2.5 text-ink-inverse'
    : 'flex flex-col items-center justify-center rounded-control border border-brand-accent/30 bg-surface-warm px-2 py-2.5 text-ink-primary';

  const unitLabelClassName = isDark
    ? 'mt-1 text-[10px] font-medium tracking-[0.16em] text-ink-inverse-muted uppercase'
    : 'mt-1 text-[10px] font-medium tracking-[0.16em] text-ink-muted uppercase';

  return (
    <div
      role="timer"
      aria-label={`${statusLabel} — ${copy.endsInLabel}: ${validUntilLabel}`}
      className={containerClassName}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <span
          className={`inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.16em] uppercase ${
            isDark
              ? snapshot.isUrgent
                ? 'text-surface-warm'
                : 'text-ink-inverse-muted'
              : 'text-brand-accent'
          }`}
        >
          <ClockIcon className="h-3.5 w-3.5 shrink-0" />
          <span className="text-overflow-safe">{statusLabel}</span>
        </span>

        <span
          className={`text-[11px] font-medium tracking-[0.14em] uppercase ${
            isDark ? 'text-ink-inverse-muted' : 'text-ink-muted'
          }`}
        >
          {copy.endsInLabel}
        </span>
      </div>

      <div
        className={`grid gap-2 ${
          prefersReducedMotion ? 'grid-cols-3' : 'grid-cols-4'
        }`}
      >
        {units.map((unit) => (
          <div key={unit.key} className={cellClassName}>
            <span className="font-serif text-xl font-normal leading-none tabular-nums sm:text-2xl">
              {padCountdownUnit(unit.value)}
            </span>
            <span className={unitLabelClassName}>{unit.label}</span>
          </div>
        ))}
      </div>

      <p
        className={`text-overflow-safe text-xs ${
          isDark ? 'text-ink-inverse-muted' : 'text-ink-muted'
        }`}
      >
        {validUntilLabel}
      </p>
    </div>
  );
}
