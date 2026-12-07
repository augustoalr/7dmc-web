export const DOCTORS_CAROUSEL_AUTOPLAY_MS = 4500;
export const SCROLL_REVEAL_MIN_DELAY_MS = 0;
export const SCROLL_REVEAL_MAX_DELAY_MS = 600;

/**
 * Clamps any slide index safely within `[0, total - 1]`, returning `0` for empty lists.
 */
export function clampCarouselIndex(index: number, total: number): number {
  if (!Number.isFinite(total) || total <= 0) {
    return 0;
  }

  const safeTotal = Math.floor(total);
  if (!Number.isFinite(index)) {
    return 0;
  }

  const normalized = Math.trunc(index);
  if (normalized < 0) {
    return 0;
  }

  if (normalized >= safeTotal) {
    return safeTotal - 1;
  }

  return normalized;
}

/**
 * Advances one step to the right, looping cleanly back to `0` after the last item.
 */
export function getNextCarouselIndex(
  currentIndex: number,
  total: number,
): number {
  if (!Number.isFinite(total) || total <= 1) {
    return 0;
  }

  const safeTotal = Math.floor(total);
  const clamped = clampCarouselIndex(currentIndex, safeTotal);
  return (clamped + 1) % safeTotal;
}

/**
 * Moves one step to the left, looping cleanly to the last item from `0`.
 */
export function getPreviousCarouselIndex(
  currentIndex: number,
  total: number,
): number {
  if (!Number.isFinite(total) || total <= 1) {
    return 0;
  }

  const safeTotal = Math.floor(total);
  const clamped = clampCarouselIndex(currentIndex, safeTotal);
  return (clamped - 1 + safeTotal) % safeTotal;
}

/**
 * Formats the editorial slide counter (e.g., `01 / 16`).
 */
export function formatCarouselCounter(
  currentIndex: number,
  total: number,
): string {
  if (!Number.isFinite(total) || total <= 0) {
    return '00 / 00';
  }

  const safeTotal = Math.floor(total);
  const currentOneBased = clampCarouselIndex(currentIndex, safeTotal) + 1;
  const padWidth = Math.max(2, String(safeTotal).length);

  return `${String(currentOneBased).padStart(padWidth, '0')} / ${String(safeTotal).padStart(padWidth, '0')}`;
}

/**
 * Resolves the slide index whose horizontal offset is closest to the current scroll position.
 */
export function resolveNearestSlideIndex(
  scrollLeft: number,
  slideOffsets: readonly number[],
): number {
  if (slideOffsets.length === 0) {
    return 0;
  }

  const safeScrollLeft = Number.isFinite(scrollLeft) ? Math.abs(scrollLeft) : 0;
  let nearestIndex = 0;
  let smallestDistance = Number.POSITIVE_INFINITY;

  for (let i = 0; i < slideOffsets.length; i += 1) {
    const offset = slideOffsets[i];
    if (typeof offset !== 'number' || !Number.isFinite(offset)) {
      continue;
    }

    const distance = Math.abs(Math.abs(offset) - safeScrollLeft);
    if (distance < smallestDistance) {
      smallestDistance = distance;
      nearestIndex = i;
    }
  }

  return nearestIndex;
}

/**
 * Clamps optional ScrollReveal stagger delays into a subtle, safe editorial range (`0..600ms`).
 */
export function clampScrollRevealDelay(delayMs?: number): number {
  if (typeof delayMs !== 'number' || !Number.isFinite(delayMs)) {
    return SCROLL_REVEAL_MIN_DELAY_MS;
  }

  const rounded = Math.round(delayMs);
  if (rounded <= SCROLL_REVEAL_MIN_DELAY_MS) {
    return SCROLL_REVEAL_MIN_DELAY_MS;
  }

  if (rounded >= SCROLL_REVEAL_MAX_DELAY_MS) {
    return SCROLL_REVEAL_MAX_DELAY_MS;
  }

  return rounded;
}
