export const DEFAULT_PARALLAX_MAX_OFFSET_PX = 18;
export const MAX_PARALLAX_OFFSET_PX = 32;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function normalizeZero(value: number): number {
  return Object.is(value, -0) || value === 0 ? 0 : value;
}

/**
 * Normalizes an element's vertical viewport position into [-1, 1],
 * returning 0 when the element center aligns with the viewport center
 * or when viewport dimensions are invalid.
 */
export function normalizeParallaxProgress(
  rectTop: number,
  rectHeight: number,
  viewportHeight: number,
): number {
  if (
    !Number.isFinite(rectTop) ||
    !Number.isFinite(rectHeight) ||
    !Number.isFinite(viewportHeight) ||
    viewportHeight <= 0
  ) {
    return 0;
  }

  const safeHeight = Math.max(0, rectHeight);
  const elementCenter = rectTop + safeHeight / 2;
  const viewportCenter = viewportHeight / 2;
  const travelHalfRange = (viewportHeight + safeHeight) / 2;

  if (travelHalfRange <= 0) {
    return 0;
  }

  const rawProgress = (elementCenter - viewportCenter) / travelHalfRange;
  return normalizeZero(clamp(rawProgress, -1, 1));
}

/**
 * Computes a GPU-ready vertical parallax offset in pixels, clamping maxOffsetPx
 * to [0, 32] and snapping to 0.5px increments within [-safeMax, +safeMax].
 */
export function computeParallaxOffsetPx(
  progress: number,
  maxOffsetPx: number = DEFAULT_PARALLAX_MAX_OFFSET_PX,
): number {
  if (!Number.isFinite(progress) || !Number.isFinite(maxOffsetPx)) {
    return 0;
  }

  const safeMax = clamp(maxOffsetPx, 0, MAX_PARALLAX_OFFSET_PX);
  if (safeMax === 0) {
    return 0;
  }

  const clampedProgress = clamp(progress, -1, 1);
  const rawOffset = clampedProgress * safeMax;
  const rounded = Math.round(rawOffset * 2) / 2;

  return normalizeZero(clamp(rounded, -safeMax, safeMax));
}
