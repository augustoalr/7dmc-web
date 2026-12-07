import type { ReactNode } from 'react';
import { FloatingClinicActions } from '@/components/layout/FloatingClinicActions';
import type { MobileNavSpecialtyItem } from '@/components/layout/mobileNav.helpers';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { sortServices } from '@/components/services/services.helpers';
import { DEFAULT_LOCALE, getDictionary } from '@/i18n';
import { getBranches, getServices, getSiteSettings } from '@/lib/cms';
import type { WhatsAppEnvFallbacks } from '@/lib/contact/links';
import { SITE_ROUTES } from '@/lib/navigation';
import { resolveSiteUrl, serializeJsonLd } from '@/lib/seo/helpers';
import { buildMedicalClinicJsonLd } from '@/lib/seo/structured-data';

export interface SiteLayoutProps {
  readonly children: ReactNode;
}

export default async function SiteLayout({ children }: SiteLayoutProps) {
  const copy = getDictionary(DEFAULT_LOCALE);
  const [settingsResult, branchesResult, servicesResult] =
    await Promise.allSettled([
      getSiteSettings(),
      getBranches(),
      getServices(),
    ]);

  const settings =
    settingsResult.status === 'fulfilled' ? settingsResult.value.data : null;
  const branches =
    branchesResult.status === 'fulfilled' ? branchesResult.value.data : [];
  const rawServices =
    servicesResult.status === 'fulfilled' ? servicesResult.value.data : [];

  const specialties: readonly MobileNavSpecialtyItem[] = sortServices(
    rawServices,
  ).map((service) => ({
    id: service.id,
    title: service.title,
    slug: service.slug,
    category: service.category,
  }));

  const whatsappFallbacks: WhatsAppEnvFallbacks = {
    arjan: process.env.NEXT_PUBLIC_WHATSAPP_ARJAN,
    jumeirah: process.env.NEXT_PUBLIC_WHATSAPP_JUMEIRAH,
  };

  const siteUrl = resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
  const medicalClinicJsonLd = serializeJsonLd(
    buildMedicalClinicJsonLd({
      settings,
      branches,
      siteUrl,
    }),
  );

  return (
    <div className="flex min-h-screen flex-col bg-surface-primary text-ink-primary">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: medicalClinicJsonLd }}
      />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-brand-primary focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-ink-inverse focus:shadow-elevated focus:outline-2 focus:outline-offset-2 focus:outline-brand-accent"
      >
        {copy.navigation.skipToMain}
      </a>

      <SiteHeader
        officialName={settings?.officialName ?? copy.brand.officialName}
        navigation={copy.navigation}
        specialties={specialties}
        categoryLabels={copy.home.services.categoryLabels}
      />

      <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 focus:outline-none">
        {children}
      </main>

      <SiteFooter settings={settings} branches={branches} copy={copy} />

      <FloatingClinicActions
        branches={branches}
        whatsappMessageTemplate={copy.home.hero.whatsappMessageTemplate}
        whatsappFallbacks={whatsappFallbacks}
        bookHref={SITE_ROUTES.book}
        copy={{
          regionAriaLabel: copy.navigation.floatingActionsAriaLabel,
          bookCta: copy.navigation.bookAppointmentCta,
          bookShortCta: copy.navigation.floatingBookShortCta,
          whatsappAriaLabel: copy.navigation.floatingWhatsappAriaLabel,
          chooseBranchHeading: copy.navigation.floatingChooseBranchHeading,
          chooseBranchPrompt: copy.navigation.floatingChooseBranchPrompt,
          closeSelectorLabel: copy.navigation.floatingCloseSelectorLabel,
        }}
      />
    </div>
  );
}
