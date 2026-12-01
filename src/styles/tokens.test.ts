import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  SEMANTIC_COLOR_TOKENS,
  SEMANTIC_RADIUS_TOKENS,
  SEMANTIC_SHADOW_TOKENS,
  SEMANTIC_SPACING_TOKENS,
  cssVarReference,
} from './tokens';

function hexToRelativeLuminance(hex: string): number {
  const cleanHex = hex.replace('#', '');
  const r = Number.parseInt(cleanHex.slice(0, 2), 16) / 255;
  const g = Number.parseInt(cleanHex.slice(2, 4), 16) / 255;
  const b = Number.parseInt(cleanHex.slice(4, 6), 16) / 255;

  const toLinear = (channel: number) =>
    channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;

  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = hexToRelativeLuminance(foregroundHex);
  const l2 = hexToRelativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);

  return (lighter + 0.05) / (darker + 0.05);
}

describe('semantic design tokens', () => {
  it('formats CSS variable references cleanly', () => {
    expect(cssVarReference(SEMANTIC_COLOR_TOKENS.brandPrimary.cssVar)).toBe(
      'var(--dmc-brand-primary)',
    );
  });

  it('keeps every TypeScript token synchronized with globals.css', () => {
    const globalsCss = readFileSync(
      resolve(process.cwd(), 'src/app/globals.css'),
      'utf8',
    );

    const allTokens = [
      ...Object.values(SEMANTIC_COLOR_TOKENS),
      ...Object.values(SEMANTIC_SPACING_TOKENS),
      ...Object.values(SEMANTIC_RADIUS_TOKENS),
      ...Object.values(SEMANTIC_SHADOW_TOKENS),
    ];

    for (const token of allTokens) {
      expect(globalsCss).toContain(`${token.cssVar}:`);
      expect(globalsCss).toContain(`${token.tailwindToken}:`);
    }
  });

  it('meets WCAG AA contrast (>= 4.5:1) for ink, brand, and all status color pairs', () => {
    const pairs: ReadonlyArray<readonly [string, string]> = [
      [
        SEMANTIC_COLOR_TOKENS.inkPrimary.value,
        SEMANTIC_COLOR_TOKENS.surfacePrimary.value,
      ],
      [
        SEMANTIC_COLOR_TOKENS.inkSecondary.value,
        SEMANTIC_COLOR_TOKENS.surfaceSecondary.value,
      ],
      [
        SEMANTIC_COLOR_TOKENS.inkMuted.value,
        SEMANTIC_COLOR_TOKENS.surfaceMuted.value,
      ],
      [
        SEMANTIC_COLOR_TOKENS.inkInverse.value,
        SEMANTIC_COLOR_TOKENS.brandPrimary.value,
      ],
      [
        SEMANTIC_COLOR_TOKENS.inkInverse.value,
        SEMANTIC_COLOR_TOKENS.brandSurface.value,
      ],
      [
        SEMANTIC_COLOR_TOKENS.inkInverseMuted.value,
        SEMANTIC_COLOR_TOKENS.brandPrimary.value,
      ],
      [
        SEMANTIC_COLOR_TOKENS.inkInverseMuted.value,
        SEMANTIC_COLOR_TOKENS.brandSurface.value,
      ],
      [
        SEMANTIC_COLOR_TOKENS.inkSecondary.value,
        SEMANTIC_COLOR_TOKENS.surfaceWarm.value,
      ],
      [
        SEMANTIC_COLOR_TOKENS.inkMuted.value,
        SEMANTIC_COLOR_TOKENS.surfaceWarm.value,
      ],
      [
        SEMANTIC_COLOR_TOKENS.brandAccent.value,
        SEMANTIC_COLOR_TOKENS.surfacePrimary.value,
      ],
      [
        SEMANTIC_COLOR_TOKENS.statusSuccess.value,
        SEMANTIC_COLOR_TOKENS.statusSuccessSurface.value,
      ],
      [
        SEMANTIC_COLOR_TOKENS.statusWarning.value,
        SEMANTIC_COLOR_TOKENS.statusWarningSurface.value,
      ],
      [
        SEMANTIC_COLOR_TOKENS.statusDanger.value,
        SEMANTIC_COLOR_TOKENS.statusDangerSurface.value,
      ],
      [
        SEMANTIC_COLOR_TOKENS.statusInfo.value,
        SEMANTIC_COLOR_TOKENS.statusInfoSurface.value,
      ],
    ];

    for (const [foreground, background] of pairs) {
      expect(contrastRatio(foreground, background)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
