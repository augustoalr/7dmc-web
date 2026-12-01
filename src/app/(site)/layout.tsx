import type { ReactNode } from 'react';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { DEFAULT_LOCALE, getDictionary } from '@/i18n';
import { getBranches, getSiteSettings } from '@/lib/cms';

export interface SiteLayoutProps {
  readonly children: ReactNode;
}

export default async function SiteLayout({ children }: SiteLayoutProps) {
  const copy = getDictionary(DEFAULT_LOCALE);
  const [settingsResult, branchesResult] = await Promise.allSettled([
    getSiteSettings(),
    getBranches(),
  ]);

  const settings =
    settingsResult.status === 'fulfilled' ? settingsResult.value.data : null;
  const branches =
    branchesResult.status === 'fulfilled' ? branchesResult.value.data : [];

  return (
    <div className="flex min-h-screen flex-col bg-surface-primary text-ink-primary">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-brand-primary focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-ink-inverse focus:shadow-elevated focus:outline-2 focus:outline-offset-2 focus:outline-brand-accent"
      >
        {copy.navigation.skipToMain}
      </a>

      <SiteHeader
        officialName={settings?.officialName ?? copy.brand.officialName}
        shortName={settings?.shortName ?? copy.brand.shortName}
        region={copy.brand.region}
        navigation={copy.navigation}
      />

      <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 focus:outline-none">
        {children}
      </main>

      <SiteFooter settings={settings} branches={branches} copy={copy} />
    </div>
  );
}
