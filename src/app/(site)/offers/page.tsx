import type { Metadata } from 'next';
import Link from 'next/link';
import { FinalCtaSection } from '@/components/home/FinalCtaSection';
import { hasSampleSource } from '@/components/home/home.helpers';
import { SampleDataBanner } from '@/components/home/SampleDataBanner';
import { OffersDirectoryClient } from '@/components/offers/OffersDirectoryClient';
import { normalizeBranchFilter } from '@/components/services/services.helpers';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatePanel } from '@/components/ui/StatePanel';
import { DEFAULT_LOCALE, getDictionary } from '@/i18n';
import { getActiveOffers, getBranches } from '@/lib/cms';
import type { WhatsAppEnvFallbacks } from '@/lib/contact/links';
import { SITE_ROUTES } from '@/lib/navigation';

const defaultCopy = getDictionary(DEFAULT_LOCALE);

export const metadata: Metadata = {
  title: defaultCopy.offersPage.metadata.title,
  description: defaultCopy.offersPage.metadata.description,
};

export interface OffersPageProps {
  readonly searchParams?: Promise<{
    readonly branch?: string | string[];
  }>;
}

export default async function OffersPage({ searchParams }: OffersPageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const copy = getDictionary(DEFAULT_LOCALE);
  const { home, offersPage, states } = copy;

  const [offersSettled, branchesSettled] = await Promise.allSettled([
    getActiveOffers(),
    getBranches(),
  ]);

  const offers =
    offersSettled.status === 'fulfilled' ? offersSettled.value.data : [];
  const hasOffersError = offersSettled.status === 'rejected';

  const branches =
    branchesSettled.status === 'fulfilled' ? branchesSettled.value.data : [];

  const isSampleMode = hasSampleSource([
    offersSettled.status === 'fulfilled' ? offersSettled.value.source : null,
    branchesSettled.status === 'fulfilled'
      ? branchesSettled.value.source
      : null,
  ]);

  const initialBranch = normalizeBranchFilter(
    resolvedSearchParams.branch,
    branches,
  );

  const whatsappFallbacks: WhatsAppEnvFallbacks = {
    arjan: process.env.NEXT_PUBLIC_WHATSAPP_ARJAN,
    jumeirah: process.env.NEXT_PUBLIC_WHATSAPP_JUMEIRAH,
  };

  return (
    <>
      {isSampleMode ? <SampleDataBanner copy={home.sampleBanner} /> : null}

      <section className="border-b border-border-subtle bg-surface-warm">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-gutter py-16 sm:py-24">
          <nav aria-label={offersPage.breadcrumbAriaLabel}>
            <ol className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-muted uppercase">
              <li>
                <Link
                  href={SITE_ROUTES.home}
                  className="transition-colors hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                >
                  {offersPage.breadcrumbHome}
                </Link>
              </li>
              <li aria-hidden="true" className="text-border-strong">
                /
              </li>
              <li aria-current="page" className="text-ink-primary">
                {offersPage.breadcrumbOffers}
              </li>
            </ol>
          </nav>

          <div className="flex max-w-3xl flex-col gap-4">
            <p className="text-overflow-safe text-xs font-medium tracking-[0.22em] text-brand-accent uppercase">
              {offersPage.eyebrow}
            </p>
            <h1 className="text-overflow-safe font-serif text-4xl font-normal leading-[1.08] tracking-tight text-ink-primary sm:text-6xl">
              {offersPage.heading}
            </h1>
            <p className="text-overflow-safe text-base font-light leading-relaxed text-ink-secondary sm:text-lg">
              {offersPage.intro}
            </p>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="offers-directory-heading"
        className="bg-surface-primary"
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-12 px-gutter py-16 sm:gap-14 sm:py-24">
          <ScrollReveal>
            <SectionHeading
              id="offers-directory-heading"
              eyebrow={offersPage.directory.eyebrow}
              title={offersPage.directory.heading}
            />
          </ScrollReveal>

          {hasOffersError ? (
            <StatePanel
              variant="error"
              headingAs="h3"
              badgeLabel={offersPage.directory.errorBadge}
              title={offersPage.directory.errorTitle}
              description={offersPage.directory.errorDescription}
              fallbackTitle={states.fallbackTitle}
              fallbackDescription={states.fallbackDescription}
            />
          ) : offers.length === 0 ? (
            <StatePanel
              variant="empty"
              headingAs="h3"
              badgeLabel={offersPage.directory.emptyBadge}
              title={offersPage.directory.emptyTitle}
              description={offersPage.directory.emptyDescription}
              fallbackTitle={states.fallbackTitle}
              fallbackDescription={states.fallbackDescription}
              action={
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href={SITE_ROUTES.services}
                    className="inline-flex min-h-11 items-center justify-center rounded-pill bg-brand-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                  >
                    {offersPage.directory.exploreServicesCta}
                  </Link>
                  <Link
                    href={SITE_ROUTES.locations}
                    className="inline-flex min-h-11 items-center justify-center rounded-pill border border-brand-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-brand-primary uppercase transition-colors hover:bg-brand-primary hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                  >
                    {offersPage.directory.exploreLocationsCta}
                  </Link>
                </div>
              }
            />
          ) : (
            <ScrollReveal delayMs={100}>
              <OffersDirectoryClient
                key={initialBranch}
                offers={offers}
                branches={branches}
                initialBranch={initialBranch}
                copy={offersPage.directory}
                countdownCopy={offersPage.countdown}
                statesCopy={states}
                whatsappFallbacks={whatsappFallbacks}
              />
            </ScrollReveal>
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
