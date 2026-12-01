import { describe, expect, it } from 'vitest';
import {
  normalizeDisplayText,
  resolveStatePanelConfig,
} from './statePanel.helpers';

describe('statePanel helpers', () => {
  it('configures loading state with polite status role, aria-busy, and skeleton', () => {
    const config = resolveStatePanelConfig({
      variant: 'loading',
      title: 'Loading appointments',
      description: 'Please wait.',
      fallbackTitle: 'Fallback title',
      fallbackDescription: 'Fallback description',
    });

    expect(config.role).toBe('status');
    expect(config.ariaLive).toBe('polite');
    expect(config.ariaBusy).toBe(true);
    expect(config.showSkeleton).toBe(true);
    expect(config.displayTitle).toBe('Loading appointments');
  });

  it('configures error state with assertive alert role and danger semantic tokens', () => {
    const config = resolveStatePanelConfig({
      variant: 'error',
      title: 'Connection error',
      description: 'Unable to fetch data.',
      fallbackTitle: 'Fallback title',
      fallbackDescription: 'Fallback description',
    });

    expect(config.role).toBe('alert');
    expect(config.ariaLive).toBe('assertive');
    expect(config.ariaBusy).toBe(false);
    expect(config.showSkeleton).toBe(false);
    expect(config.badgeTone).toBe('danger');
    expect(config.containerClassName).toContain('bg-status-danger-surface');
  });

  it('uses fallback strings when title or description are empty or whitespace', () => {
    const config = resolveStatePanelConfig({
      variant: 'empty',
      title: '   ',
      description: undefined,
      fallbackTitle: 'No items available',
      fallbackDescription: 'Check back soon.',
    });

    expect(config.displayTitle).toBe('No items available');
    expect(config.displayDescription).toBe('Check back soon.');
  });

  it('preserves long unbreakable strings safely without truncation errors', () => {
    const longToken = 'VeryLongClinicServiceIdentifier'.repeat(10);

    expect(normalizeDisplayText(`  ${longToken}  `, 'Fallback')).toBe(longToken);
  });
});
