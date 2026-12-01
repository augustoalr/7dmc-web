import type { Metadata, Viewport } from 'next';
import {
  metadata as studioMetadata,
  viewport as studioViewport,
} from 'next-sanity/studio';
import { StatePanel } from '@/components/ui/StatePanel';
import { DEFAULT_LOCALE, getDictionary } from '@/i18n';
import {
  SANITY_PUBLIC_ENV_KEYS,
  isSanityConfigured,
} from '@/sanity/env';
import { StudioClient } from './StudioClient';

export const dynamic = 'force-dynamic';

const defaultDictionary = getDictionary(DEFAULT_LOCALE);

export const metadata: Metadata = {
  ...studioMetadata,
  title: defaultDictionary.studio.metadataTitle,
  description: defaultDictionary.studio.metadataDescription,
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  ...studioViewport,
};

export default function StudioPage() {
  if (!isSanityConfigured()) {
    const { studio, states } = getDictionary(DEFAULT_LOCALE);

    return (
      <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-gutter py-section">
        <StatePanel
          variant="warning"
          headingAs="h2"
          badgeLabel={studio.unconfiguredBadge}
          title={studio.unconfiguredTitle}
          description={studio.unconfiguredDescription}
          fallbackTitle={states.fallbackTitle}
          fallbackDescription={states.fallbackDescription}
          action={
            <div className="mt-2 rounded-panel border border-border-subtle bg-surface-primary p-card text-ink-primary">
              <p className="text-xs font-semibold tracking-wider text-ink-muted uppercase">
                {studio.requiredVariablesHeading}
              </p>
              <ul className="mt-2 flex flex-col gap-1 font-mono text-xs text-brand-primary">
                {SANITY_PUBLIC_ENV_KEYS.map((envKey) => (
                  <li key={envKey}>{envKey}</li>
                ))}
              </ul>
              <p className="text-overflow-safe mt-3 text-xs leading-relaxed text-ink-secondary">
                {studio.requiredVariablesHint}
              </p>
            </div>
          }
        />
      </main>
    );
  }

  return <StudioClient />;
}
