import type { Metadata } from 'next';
import Link from 'next/link';
import { hasSampleSource } from '@/components/home/home.helpers';
import { SampleDataBanner } from '@/components/home/SampleDataBanner';
import { BranchOverviewCard } from '@/components/locations/BranchOverviewCard';
import { ArrowRightIcon } from '@/components/ui/Icons';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { StatePanel } from '@/components/ui/StatePanel';
import { DEFAULT_LOCALE, getDictionary } from '@/i18n';
import { getBranches, getSiteSettings } from '@/lib/cms';
import type { WhatsAppEnvFallbacks } from '@/lib/contact/links';
import { getLocationHref, SITE_ROUTES } from '@/lib/navigation';

const defaultCopy = getDictionary(DEFAULT_LOCALE);

export const metadata: Metadata = {
  title: defaultCopy.locations.metadata.title,
  description: defaultCopy.locations.metadata.description,
};

export default async function LocationsPage() {
  const copy = getDictionary(DEFAULT_LOCALE);
  const { brand, home, locations, states } = copy;

  const [branchesSettled, settingsSettled] = await Promise.allSettled([
    getBranches(),
    getSiteSettings(),
  ]);

  const branches =
    branchesSettled.status === 'fulfilled' ? branchesSettled.value.data : [];
  const hasBranchesError = branchesSettled.status === 'rejected';
  const settings =
    settingsSettled.status === 'fulfilled' ? settingsSettled.value.data : null;

  const isSampleMode = hasSampleSource([
    branchesSettled.status === 'fulfilled'
      ? branchesSettled.value.source
      : null,
    settingsSettled.status === 'fulfilled'
      ? settingsSettled.value.source
      : null,
  ]);

  const officialName = settings?.officialName ?? brand.officialName;
  const whatsappFallbacks: WhatsAppEnvFallbacks = {
    arjan: process.env.NEXT_PUBLIC_WHATSAPP_ARJAN,
    jumeirah: process.env.NEXT_PUBLIC_WHATSAPP_JUMEIRAH,
  };

  return (
    <>
      {isSampleMode ? <SampleDataBanner copy={home.sampleBanner} /> : null}

      <section className="border-b border-border-subtle bg-surface-warm">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-gutter py-16 sm:py-24">
          <nav aria-label={locations.breadcrumbAriaLabel}>
            <ol className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-muted uppercase">
              <li>
                <Link
                  href={SITE_ROUTES.home}
                  className="transition-colors hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                >
                  {locations.breadcrumbHome}
                </Link>
              </li>
              <li aria-hidden="true" className="text-border-strong">
                /
              </li>
              <li aria-current="page" className="text-ink-primary">
                {locations.breadcrumbLocations}
              </li>
            </ol>
          </nav>

          <div className="flex max-w-3xl flex-col gap-4">
            <p className="text-overflow-safe text-xs font-medium tracking-[0.22em] text-brand-accent uppercase">
              {locations.index.eyebrow}
            </p>
            <h1 className="text-overflow-safe font-serif text-4xl font-normal leading-[1.08] tracking-tight text-ink-primary sm:text-6xl">
              {locations.index.heading}
            </h1>
            <p className="text-overflow-safe text-base font-light leading-relaxed text-ink-secondary sm:text-lg">
              {locations.index.intro}
            </p>
          </div>

          {branches.length > 0 ? (
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {branches.map((branch) => (
                <Link
                  key={branch.id}
                  href={getLocationHref(branch.slug)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-brand-primary/35 bg-surface-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:border-brand-primary hover:bg-brand-primary hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                >
                  <span>
                    {locations.index.jumpToPrefix} {branch.name}
                  </span>
                  <ArrowRightIcon className="h-3.5 w-3.5 shrink-0" />
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <section
        aria-label={locations.index.heading}
        className="bg-surface-primary"
      >
        <div className="mx-auto max-w-6xl px-gutter py-8 sm:py-12">
          {hasBranchesError ? (
            <div className="py-8">
              <StatePanel
                variant="error"
                headingAs="h2"
                badgeLabel={home.locations.errorBadge}
                title={home.locations.errorTitle}
                description={home.locations.errorDescription}
                fallbackTitle={states.fallbackTitle}
                fallbackDescription={states.fallbackDescription}
              />
            </div>
          ) : branches.length === 0 ? (
            <div className="py-8">
              <StatePanel
                variant="empty"
                headingAs="h2"
                badgeLabel={home.locations.emptyBadge}
                title={home.locations.emptyTitle}
                description={home.locations.emptyDescription}
                fallbackTitle={states.fallbackTitle}
                fallbackDescription={states.fallbackDescription}
              />
            </div>
          ) : (
            <div className="flex flex-col">
              {branches.map((branch, index) => (
                <ScrollReveal key={branch.id} delayMs={index * 100}>
                  <BranchOverviewCard
                    branch={branch}
                    index={index}
                    officialName={officialName}
                    whatsappMessageTemplate={home.hero.whatsappMessageTemplate}
                    copy={locations}
                    whatsappFallbacks={whatsappFallbacks}
                  />
                </ScrollReveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="border-t border-border-subtle bg-surface-secondary">
        <ScrollReveal
          delayMs={80}
          className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-gutter py-16 sm:py-24 md:flex-row md:items-end"
        >
          <div className="flex max-w-2xl flex-col gap-3">
            <p className="text-xs font-medium tracking-[0.2em] text-brand-accent uppercase">
              {locations.index.insuranceCrossLinkEyebrow}
            </p>
            <h2 className="text-overflow-safe font-serif text-3xl font-normal leading-tight text-ink-primary sm:text-4xl">
              {locations.index.insuranceCrossLinkTitle}
            </h2>
            <p className="text-overflow-safe text-sm font-light leading-relaxed text-ink-secondary sm:text-base">
              {locations.index.insuranceCrossLinkDescription}
            </p>
          </div>

          <Link
            href={SITE_ROUTES.insurance}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-pill border border-brand-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-brand-primary uppercase transition-colors hover:bg-brand-primary hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
          >
            <span>{locations.index.insuranceCrossLinkCta}</span>
            <ArrowRightIcon className="h-3.5 w-3.5 shrink-0" />
          </Link>
        </ScrollReveal>
      </section>
    </>
  );
}
