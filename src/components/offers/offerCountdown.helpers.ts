import type { Offer } from '@/lib/cms';
import { formatOfferValidUntil } from './offers.helpers';

export const URGENT_OFFER_THRESHOLD_MS = 72 * 60 * 60 * 1000;

export interface OfferCountdownSnapshot {
  readonly status: 'active' | 'expired';
  readonly days: number;
  readonly hours: number;
  readonly minutes: number;
  readonly seconds: number;
  readonly isUrgent: boolean;
}

export function computeOfferCountdown(
  endsAt: string | null | undefined,
  nowMs: number,
): OfferCountdownSnapshot | null {
  if (typeof endsAt !== 'string' || !Number.isFinite(nowMs)) {
    return null;
  }

  const trimmed = endsAt.trim();
  if (!trimmed) {
    return null;
  }

  const targetMs = Date.parse(trimmed);
  if (Number.isNaN(targetMs)) {
    return null;
  }

  const remainingMs = targetMs - nowMs;
  if (remainingMs <= 0) {
    return {
      status: 'expired',
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isUrgent: false,
    };
  }

  const totalSeconds = Math.floor(remainingMs / 1000);
  const days = Math.floor(totalSeconds / 86_400);
  const hours = Math.floor((totalSeconds % 86_400) / 3_600);
  const minutes = Math.floor((totalSeconds % 3_600) / 60);
  const seconds = totalSeconds % 60;

  return {
    status: 'active',
    days,
    hours,
    minutes,
    seconds,
    isUrgent: remainingMs <= URGENT_OFFER_THRESHOLD_MS,
  };
}

export function padCountdownUnit(value: number): string {
  if (!Number.isFinite(value) || value <= 0) {
    return '00';
  }

  const safeInteger = Math.floor(value);
  return safeInteger >= 100
    ? String(safeInteger)
    : String(safeInteger).padStart(2, '0');
}

export function selectSpotlightOfferIndex(offers: readonly Offer[]): number {
  if (offers.length === 0) {
    return -1;
  }

  const firstTimedOfferIndex = offers.findIndex(
    (offer) => formatOfferValidUntil(offer.endsAt) !== null,
  );

  return firstTimedOfferIndex !== -1 ? firstTimedOfferIndex : 0;
}
