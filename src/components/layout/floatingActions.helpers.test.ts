import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import BookLoading from '@/app/(site)/book/loading';
import { WhatsAppIcon } from '@/components/ui/Icons';
import { DEFAULT_LOCALE, getDictionary } from '@/i18n';
import type { Branch } from '@/lib/cms';
import {
  DEFAULT_FLOATING_SCROLL_THRESHOLD_PX,
  resolveFloatingWhatsAppBranches,
  shouldRevealFloatingActions,
  shouldShowFloatingActions,
} from './floatingActions.helpers';

const SAMPLE_BRANCHES: readonly Branch[] = [
  {
    id: 'branch-arjan',
    name: 'Arjan',
    slug: 'arjan',
    address: 'Al Sayyah Residence, Arjan, Dubai',
    map: { latitude: 25.0604, longitude: 55.2425, embedUrl: null },
    phones: ['+971 4 000 0001'],
    whatsappNumber: '+971500000001',
    hours: [{ days: 'Daily', hours: '09:00 AM – 09:00 PM' }],
    active: true,
  },
  {
    id: 'branch-jumeirah',
    name: 'Jumeirah',
    slug: 'jumeirah',
    address: 'Jumeirah Road, Jumeirah 1, Dubai',
    map: { latitude: 25.2285, longitude: 55.2636, embedUrl: null },
    phones: ['+971 4 000 0002'],
    whatsappNumber: '',
    hours: [{ days: 'Daily', hours: '09:00 AM – 09:00 PM' }],
    active: true,
  },
  {
    id: 'branch-inactive',
    name: 'Archived Clinic',
    slug: 'archived',
    address: 'Dubai',
    map: { latitude: null, longitude: null, embedUrl: null },
    phones: [],
    whatsappNumber: '+971500000099',
    hours: [],
    active: false,
  },
];

describe('floating clinic actions helpers', () => {
  describe('shouldShowFloatingActions', () => {
    it('hides floating actions on /book, /book/*, /studio, and /studio/*', () => {
      expect(shouldShowFloatingActions('/book')).toBe(false);
      expect(shouldShowFloatingActions('/book/')).toBe(false);
      expect(shouldShowFloatingActions('/book/confirm')).toBe(false);
      expect(shouldShowFloatingActions('/BOOK/confirm')).toBe(false);
      expect(shouldShowFloatingActions('/studio')).toBe(false);
      expect(shouldShowFloatingActions('/studio/desk')).toBe(false);
    });

    it('shows floating actions on public clinical routes', () => {
      expect(shouldShowFloatingActions('/')).toBe(true);
      expect(shouldShowFloatingActions('/services')).toBe(true);
      expect(shouldShowFloatingActions('/services/dental-care')).toBe(true);
      expect(shouldShowFloatingActions('/doctors')).toBe(true);
      expect(shouldShowFloatingActions('/about')).toBe(true);
      expect(shouldShowFloatingActions('/locations/arjan')).toBe(true);
      expect(shouldShowFloatingActions('/blog')).toBe(true);
    });
  });

  describe('shouldRevealFloatingActions', () => {
    it('reveals only once scrollY meets or exceeds the threshold', () => {
      expect(shouldRevealFloatingActions(0)).toBe(false);
      expect(
        shouldRevealFloatingActions(DEFAULT_FLOATING_SCROLL_THRESHOLD_PX - 1),
      ).toBe(false);
      expect(
        shouldRevealFloatingActions(DEFAULT_FLOATING_SCROLL_THRESHOLD_PX),
      ).toBe(true);
      expect(shouldRevealFloatingActions(480)).toBe(true);
    });

    it('supports custom thresholds and rejects non-finite scroll values', () => {
      expect(shouldRevealFloatingActions(150, 120)).toBe(true);
      expect(shouldRevealFloatingActions(100, 120)).toBe(false);
      expect(shouldRevealFloatingActions(Number.NaN)).toBe(false);
    });
  });

  describe('resolveFloatingWhatsAppBranches', () => {
    it('builds valid wa.me links for active branches using CMS numbers and env fallbacks', () => {
      const resolved = resolveFloatingWhatsAppBranches(
        SAMPLE_BRANCHES,
        'Hello 7DMC, I would like to book an appointment at the {branch} branch.',
        { jumeirah: '+971 50 000 0002' },
      );

      expect(resolved).toHaveLength(2);
      expect(resolved.map((branch) => branch.slug)).toEqual([
        'arjan',
        'jumeirah',
      ]);

      const arjanUrl = new URL(resolved[0]!.href);
      expect(arjanUrl.origin).toBe('https://wa.me');
      expect(arjanUrl.pathname).toBe('/971500000001');
      expect(arjanUrl.searchParams.get('text')).toBe(
        'Hello 7DMC, I would like to book an appointment at the Arjan branch.',
      );

      const jumeirahUrl = new URL(resolved[1]!.href);
      expect(jumeirahUrl.pathname).toBe('/971500000002');
      expect(jumeirahUrl.searchParams.get('text')).toBe(
        'Hello 7DMC, I would like to book an appointment at the Jumeirah branch.',
      );
    });

    it('omits branches without a valid WhatsApp phone number', () => {
      const resolved = resolveFloatingWhatsAppBranches(
        SAMPLE_BRANCHES,
        'Hello {branch}',
      );

      expect(resolved.map((branch) => branch.slug)).toEqual(['arjan']);
    });
  });

  describe('WhatsAppIcon & /book instant loading UI', () => {
    it('renders WhatsAppIcon with the recognizable bubble + handset paths and aria-hidden', () => {
      const markup = renderToStaticMarkup(createElement(WhatsAppIcon));
      const pathCount = (markup.match(/<path\b/g) ?? []).length;

      expect(markup).toContain('aria-hidden="true"');
      expect(markup).toContain('fill="currentColor"');
      expect(pathCount).toBe(2);
    });

    it('renders /book loading skeleton with accessible status attributes and i18n label', () => {
      const { bookingPage } = getDictionary(DEFAULT_LOCALE);
      const markup = renderToStaticMarkup(createElement(BookLoading));

      expect(markup).toContain('role="status"');
      expect(markup).toContain('aria-live="polite"');
      expect(markup).toContain('aria-busy="true"');
      expect(markup).toContain(bookingPage.loadingSrLabel);
    });
  });
});
