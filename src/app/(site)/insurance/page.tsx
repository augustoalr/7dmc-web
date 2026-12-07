import type { Metadata } from 'next';
import Link from 'next/link';
import { hasSampleSource } from '@/components/home/home.helpers';
import { SampleDataBanner } from '@/components/home/SampleDataBanner';
import { sortActiveInsurancePartners } from '@/components/insurance/insurance.helpers';
import { InsuranceDirectoryClient } from '@/components/insurance/InsuranceDirectoryClient';
import { InsuranceTabbyVerificationSection } from '@/components/insurance/InsuranceTabbyVerificationSection';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatePanel } from '@/components/ui/StatePanel';
import { DEFAULT_LOCALE, getDictionary } from '@/i18n';
import {
  getBranches,
  getInsurancePartners,
  getSiteSettings,
} from '@/lib/cms';
import type { WhatsAppEnvFallbacks } from '@/lib/contact/links';
import { SITE_ROUTES } from '@/lib/navigation';

const defaultCopy = getDictionary(DEFAULT_LOCALE);

export const metadata: Metadata = {
  title: defaultCopy.insurancePage.metadata.title,
  description: defaultCopy.insurancePage.metadata.description,
};

export default async function InsurancePage() {
  const copy = getDictionary(DEFAULT_LOCALE);
  const { home, insurancePage, states } = copy;

  const [partnersSettled, settingsSettled, branchesSettled] =
    await Promise.allSettled([
      getInsurancePartners(),
      getSiteSettings(),
      getBranches(),
    ]);

  const rawPartners =
    partnersSettled.status === 'fulfilled' ? partnersSettled.value.data : [];
  const partners = sortActiveInsurancePartners(rawPartners);
  const hasPartnersError = partnersSettled.status === 'rejected';

  const settings =
    settingsSettled.status === 'fulfilled' ? settingsSettled.value.data : null;

  const branches =
    branchesSettled.status === 'fulfilled' ? branchesSettled.value.data : [];

  const isSampleMode = hasSampleSource([
    partnersSettled.status === 'fulfilled'
      ? partnersSettled.value.source
      : null,
    settingsSettled.status === 'fulfilled'
      ? settingsSettled.value.source
      : null,
    branchesSettled.status === 'fulfilled'
      ? branchesSettled.value.source
      : null,
  ]);

  const whatsappFallbacks: WhatsAppEnvFallbacks = {
    arjan: process.env.NEXT_PUBLIC_WHATSAPP_ARJAN,
    jumeirah: process.env.NEXT_PUBLIC_WHATSAPP_JUMEIRAH,
  };

  return (
    <>
      {isSampleMode ? <SampleDataBanner copy={home.sampleBanner} /> : null}

      <section className="border-b border-border-subtle bg-surface-warm">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-gutter py-16 sm:py-24">
          <nav aria-label={insurancePage.breadcrumbAriaLabel}>
            <ol className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-muted uppercase">
              <li>
                <Link
                  href={SITE_ROUTES.home}
                  className="transition-colors hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                >
                  {insurancePage.breadcrumbHome}
                </Link>
              </li>
              <li aria-hidden="true" className="text-border-strong">
                /
              </li>
              <li aria-current="page" className="text-ink-primary">
                {insurancePage.breadcrumbInsurance}
              </li>
            </ol>
          </nav>

          <div className="flex max-w-3xl flex-col gap-4">
            <p className="text-overflow-safe text-xs font-medium tracking-[0.22em] text-brand-accent uppercase">
              {insurancePage.eyebrow}
            </p>
            <h1 className="text-overflow-safe font-serif text-4xl font-normal leading-[1.08] tracking-tight text-ink-primary sm:text-6xl">
              {insurancePage.heading}
            </h1>
            <p className="text-overflow-safe text-base font-light leading-relaxed text-ink-secondary sm:text-lg">
              {insurancePage.intro}
            </p>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="insurance-directory-heading"
        className="bg-surface-primary"
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-12 px-gutter py-16 sm:gap-14 sm:py-24">
          <ScrollReveal>
            <SectionHeading
              id="insurance-directory-heading"
              eyebrow={insurancePage.directory.eyebrow}
              title={insurancePage.directory.heading}
            />
          </ScrollReveal>

          {hasPartnersError ? (
            <StatePanel
              variant="error"
              headingAs="h3"
              badgeLabel={insurancePage.directory.errorBadge}
              title={insurancePage.directory.errorTitle}
              description={insurancePage.directory.errorDescription}
              fallbackTitle={states.fallbackTitle}
              fallbackDescription={states.fallbackDescription}
            />
          ) : partners.length === 0 ? (
            <StatePanel
              variant="empty"
              headingAs="h3"
              badgeLabel={insurancePage.directory.emptyBadge}
              title={insurancePage.directory.emptyTitle}
              description={insurancePage.directory.emptyDescription}
              fallbackTitle={states.fallbackTitle}
              fallbackDescription={states.fallbackDescription}
            />
          ) : (
            <ScrollReveal delayMs={100}>
              <InsuranceDirectoryClient
                partners={partners}
                copy={insurancePage.directory}
                statesCopy={states}
              />
            </ScrollReveal>
          )}
        </div>
      </section>

      <ScrollReveal delayMs={80}>
        <InsuranceTabbyVerificationSection
          tabbyUrl={settings?.tabbyUrl ?? null}
          branches={branches}
          tabbyCopy={insurancePage.tabby}
          verificationCopy={insurancePage.verification}
          whatsappFallbacks={whatsappFallbacks}
        />
      </ScrollReveal>
    </>
  );
}
