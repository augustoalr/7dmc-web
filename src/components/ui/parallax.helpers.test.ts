import { describe, expect, it } from 'vitest';
import {
  computeParallaxOffsetPx,
  DEFAULT_PARALLAX_MAX_OFFSET_PX,
  MAX_PARALLAX_OFFSET_PX,
  normalizeParallaxProgress,
} from './parallax.helpers';

describe('parallax helpers', () => {
  describe('normalizeParallaxProgress', () => {
    it('returns 0 when the element center aligns with the viewport center', () => {
      // Viewport 1000px (center 500px), element height 400px at top 300px (center 500px)
      expect(normalizeParallaxProgress(300, 400, 1000)).toBe(0);
    });

    it('returns +1 at the bottom viewport edge and -1 at the top viewport edge', () => {
      expect(normalizeParallaxProgress(1000, 400, 1000)).toBe(1);
      expect(normalizeParallaxProgress(-400, 400, 1000)).toBe(-1);
    });

    it('clamps extreme off-screen positions into [-1, 1]', () => {
      expect(normalizeParallaxProgress(5000, 300, 900)).toBe(1);
      expect(normalizeParallaxProgress(-5000, 300, 900)).toBe(-1);
    });

    it('returns 0 for invalid or non-positive viewport heights and non-finite numbers', () => {
      expect(normalizeParallaxProgress(100, 400, 0)).toBe(0);
      expect(normalizeParallaxProgress(100, 400, -800)).toBe(0);
      expect(normalizeParallaxProgress(Number.NaN, 400, 800)).toBe(0);
      expect(normalizeParallaxProgress(100, Number.POSITIVE_INFINITY, 800)).toBe(
        0,
      );
      expect(normalizeParallaxProgress(100, 400, Number.NaN)).toBe(0);
    });
  });

  describe('computeParallaxOffsetPx', () => {
    it('returns 0 at center progress and symmetrical offsets at opposite progress values', () => {
      expect(computeParallaxOffsetPx(0, 20)).toBe(0);
      expect(Object.is(computeParallaxOffsetPx(-0, 20), 0)).toBe(true);

      const positive = computeParallaxOffsetPx(0.5, 20);
      const negative = computeParallaxOffsetPx(-0.5, 20);
      expect(positive).toBe(10);
      expect(negative).toBe(-10);
    });

    it('clamps maxOffsetPx into [0, 32] and uses default when omitted', () => {
      expect(computeParallaxOffsetPx(1)).toBe(DEFAULT_PARALLAX_MAX_OFFSET_PX);
      expect(computeParallaxOffsetPx(1, 100)).toBe(MAX_PARALLAX_OFFSET_PX);
      expect(computeParallaxOffsetPx(-1, 100)).toBe(-MAX_PARALLAX_OFFSET_PX);
      expect(computeParallaxOffsetPx(1, -12)).toBe(0);
    });

    it('rounds offsets cleanly to 0.5px increments and clamps progress outside [-1, 1]', () => {
      expect(computeParallaxOffsetPx(0.33, 18)).toBe(6);
      expect(computeParallaxOffsetPx(0.14, 18)).toBe(2.5);
      expect(computeParallaxOffsetPx(5, 16)).toBe(16);
      expect(computeParallaxOffsetPx(-5, 16)).toBe(-16);
      expect(computeParallaxOffsetPx(Number.NaN, 16)).toBe(0);
    });
  });
});
