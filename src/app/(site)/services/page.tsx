import type { Metadata } from 'next';
import Link from 'next/link';
import { FinalCtaSection } from '@/components/home/FinalCtaSection';
import { hasSampleSource } from '@/components/home/home.helpers';
import { SampleDataBanner } from '@/components/home/SampleDataBanner';
import { ServicesDirectoryClient } from '@/components/services/ServicesDirectoryClient';
import {
  normalizeBranchFilter,
  normalizeCategoryFilter,
  normalizeSearchQuery,
  sortServices,
} from '@/components/services/services.helpers';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatePanel } from '@/components/ui/StatePanel';
import { DEFAULT_LOCALE, getDictionary } from '@/i18n';
import { getBranches, getServices, getSiteSettings } from '@/lib/cms';
import type { WhatsAppEnvFallbacks } from '@/lib/contact/links';
import { SITE_ROUTES } from '@/lib/navigation';

const defaultCopy = getDictionary(DEFAULT_LOCALE);

export const metadata: Metadata = {
  title: defaultCopy.servicesPage.metadata.title,
  description: defaultCopy.servicesPage.metadata.description,
};

export interface ServicesPageProps {
  readonly searchParams?: Promise<{
    readonly category?: string | string[];
    readonly branch?: string | string[];
    readonly q?: string | string[];
  }>;
}

export default async function ServicesPage({ searchParams }: ServicesPageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const copy = getDictionary(DEFAULT_LOCALE);
  const { home, servicesPage, states } = copy;

  const [servicesSettled, branchesSettled, settingsSettled] =
    await Promise.allSettled([
      getServices(),
      getBranches(),
      getSiteSettings(),
    ]);

  const rawServices =
    servicesSettled.status === 'fulfilled' ? servicesSettled.value.data : [];
  const services = sortServices(rawServices);
  const hasServicesError = servicesSettled.status === 'rejected';

  const branches =
    branchesSettled.status === 'fulfilled' ? branchesSettled.value.data : [];

  const isSampleMode = hasSampleSource([
    servicesSettled.status === 'fulfilled'
      ? servicesSettled.value.source
      : null,
    branchesSettled.status === 'fulfilled'
      ? branchesSettled.value.source
      : null,
    settingsSettled.status === 'fulfilled'
      ? settingsSettled.value.source
      : null,
  ]);

  const initialCategory = normalizeCategoryFilter(
    resolvedSearchParams.category,
  );
  const initialBranch = normalizeBranchFilter(
    resolvedSearchParams.branch,
    branches,
  );
  const initialQuery = normalizeSearchQuery(resolvedSearchParams.q);

  const whatsappFallbacks: WhatsAppEnvFallbacks = {
    arjan: process.env.NEXT_PUBLIC_WHATSAPP_ARJAN,
    jumeirah: process.env.NEXT_PUBLIC_WHATSAPP_JUMEIRAH,
  };

  return (
    <>
      {isSampleMode ? <SampleDataBanner copy={home.sampleBanner} /> : null}

      <section className="border-b border-border-subtle bg-surface-warm">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-gutter py-10 sm:gap-5 sm:py-16">
          <nav aria-label={servicesPage.breadcrumbAriaLabel}>
            <ol className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-muted uppercase">
              <li>
                <Link
                  href={SITE_ROUTES.home}
                  className="transition-colors hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                >
                  {servicesPage.breadcrumbHome}
                </Link>
              </li>
              <li aria-hidden="true" className="text-border-strong">
                /
              </li>
              <li aria-current="page" className="text-ink-primary">
                {servicesPage.breadcrumbServices}
              </li>
            </ol>
          </nav>

          <div className="flex max-w-3xl flex-col gap-4">
            <p className="text-overflow-safe text-xs font-medium tracking-[0.22em] text-brand-accent uppercase">
              {servicesPage.index.eyebrow}
            </p>
            <h1 className="text-overflow-safe font-serif text-4xl font-normal leading-[1.08] tracking-tight text-ink-primary sm:text-6xl">
              {servicesPage.index.heading}
            </h1>
            <p className="text-overflow-safe text-base font-light leading-relaxed text-ink-secondary sm:text-lg">
              {servicesPage.index.intro}
            </p>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="services-directory-heading"
        className="bg-surface-primary"
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-gutter py-10 sm:gap-10 sm:py-14">
          <SectionHeading
            id="services-directory-heading"
            eyebrow={servicesPage.index.directoryEyebrow}
            title={servicesPage.index.directoryHeading}
          />

          {hasServicesError ? (
            <StatePanel
              variant="error"
              headingAs="h3"
              badgeLabel={servicesPage.index.errorBadge}
              title={servicesPage.index.errorTitle}
              description={servicesPage.index.errorDescription}
              fallbackTitle={states.fallbackTitle}
              fallbackDescription={states.fallbackDescription}
            />
          ) : services.length === 0 ? (
            <StatePanel
              variant="empty"
              headingAs="h3"
              badgeLabel={servicesPage.index.emptyBadge}
              title={servicesPage.index.emptyTitle}
              description={servicesPage.index.emptyDescription}
              fallbackTitle={states.fallbackTitle}
              fallbackDescription={states.fallbackDescription}
            />
          ) : (
            <ServicesDirectoryClient
              key={`${initialCategory}:${initialBranch}:${initialQuery}`}
              services={services}
              branches={branches}
              initialCategory={initialCategory}
              initialBranch={initialBranch}
              initialQuery={initialQuery}
              copy={servicesPage.index}
              categoryLabels={home.services.categoryLabels}
              statesCopy={states}
            />
          )}
        </div>
      </section>

      <FinalCtaSection
        branches={branches}
        whatsappMessageTemplate={home.hero.whatsappMessageTemplate}
        copy={home.finalCta}
        whatsappFallbacks={whatsappFallbacks}
      />
    </>
  );
}
