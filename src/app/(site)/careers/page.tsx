import type { Metadata } from 'next';
import Link from 'next/link';
import { CareerAreaList } from '@/components/careers/CareerAreaList';
import {
  formatBranchNames,
  hasSampleSource,
} from '@/components/home/home.helpers';
import { SampleDataBanner } from '@/components/home/SampleDataBanner';
import { MailIcon } from '@/components/ui/Icons';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { DEFAULT_LOCALE, getDictionary } from '@/i18n';
import { getBranches, getSiteSettings } from '@/lib/cms';
import { buildMailtoHref } from '@/lib/contact/links';
import { SITE_ROUTES } from '@/lib/navigation';

const CAREERS_EMAIL = 'info@7dmc.ae';

const defaultCopy = getDictionary(DEFAULT_LOCALE);

export const metadata: Metadata = {
  title: defaultCopy.careersPage.metadata.title,
  description: defaultCopy.careersPage.metadata.description,
};

export default async function CareersPage() {
  const copy = getDictionary(DEFAULT_LOCALE);
  const { careersPage, footer, home } = copy;

  const [branchesSettled, settingsSettled] = await Promise.allSettled([
    getBranches(),
    getSiteSettings(),
  ]);

  const branches =
    branchesSettled.status === 'fulfilled'
      ? branchesSettled.value.data.filter((branch) => branch.active !== false)
      : [];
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

  const clinicsSummary = formatBranchNames(
    branches,
    careersPage.clinicsFallback,
  );
  const licensingSummary =
    settings?.dhaLicense || settings?.mohLicense
      ? `${footer.dhaLabel} · ${footer.mohLabel}`
      : careersPage.licensingFallback;

  const applyMailtoHref = buildMailtoHref({
    email: CAREERS_EMAIL,
    subject: careersPage.apply.emailSubject,
    body: careersPage.apply.emailBody,
  });

  const directEmailHref = buildMailtoHref({
    email: CAREERS_EMAIL,
  });

  return (
    <>
      {isSampleMode ? <SampleDataBanner copy={home.sampleBanner} /> : null}

      <section className="border-b border-border-subtle bg-surface-warm">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-gutter py-16 sm:py-24">
          <nav aria-label={careersPage.breadcrumbAriaLabel}>
            <ol className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-muted uppercase">
              <li>
                <Link
                  href={SITE_ROUTES.home}
                  className="transition-colors hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                >
                  {careersPage.breadcrumbHome}
                </Link>
              </li>
              <li aria-hidden="true" className="text-border-strong">
                /
              </li>
              <li aria-current="page" className="text-ink-primary">
                {careersPage.breadcrumbCareers}
              </li>
            </ol>
          </nav>

          <div className="flex max-w-3xl flex-col gap-4">
            <p className="text-overflow-safe text-xs font-medium tracking-[0.22em] text-brand-accent uppercase">
              {careersPage.eyebrow}
            </p>
            <h1 className="text-overflow-safe font-serif text-4xl font-normal leading-[1.08] tracking-tight text-ink-primary sm:text-6xl">
              {careersPage.heading}
            </h1>
            <p className="text-overflow-safe text-base font-light leading-relaxed text-ink-secondary sm:text-lg">
              {careersPage.intro}
            </p>
          </div>

          <dl className="grid grid-cols-1 gap-6 border-t border-border-subtle pt-8 sm:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-1">
              <dt className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase">
                {careersPage.clinicsLabel}
              </dt>
              <dd className="text-overflow-safe text-sm font-normal text-ink-primary">
                {clinicsSummary}
              </dd>
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <dt className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase">
                {careersPage.licensingLabel}
              </dt>
              <dd className="text-overflow-safe text-sm font-normal text-ink-primary">
                {licensingSummary}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section
        aria-labelledby="careers-areas-heading"
        className="bg-surface-primary"
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-12 px-gutter py-16 sm:gap-16 sm:py-24">
          <ScrollReveal>
            <SectionHeading
              id="careers-areas-heading"
              eyebrow={careersPage.areas.eyebrow}
              title={careersPage.areas.heading}
              description={careersPage.areas.intro}
            />
          </ScrollReveal>

          <ScrollReveal delayMs={100}>
            <CareerAreaList items={careersPage.areas.items} />
          </ScrollReveal>
        </div>
      </section>

      <section
        aria-labelledby="careers-apply-heading"
        className="border-t border-border-subtle bg-surface-warm"
      >
        <ScrollReveal
          delayMs={80}
          className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-gutter py-16 sm:py-24 lg:grid-cols-12 lg:items-start lg:gap-12"
        >
          <div className="flex min-w-0 flex-col gap-6 lg:col-span-7">
            <SectionHeading
              id="careers-apply-heading"
              eyebrow={careersPage.apply.eyebrow}
              title={careersPage.apply.heading}
              description={careersPage.apply.intro}
            />

            <div className="flex flex-col gap-3 border-t border-border-subtle pt-6">
              <h3 className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase">
                {careersPage.apply.checklistHeading}
              </h3>
              <ul className="flex flex-col gap-2.5 text-sm font-light leading-relaxed text-ink-secondary">
                {careersPage.apply.checklistItems.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1 w-1 shrink-0 rounded-pill bg-brand-accent"
                    />
                    <span className="text-overflow-safe">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-6 border-t border-border-subtle pt-8 lg:col-span-5 lg:border-s lg:border-t-0 lg:ps-10 lg:pt-0">
            <div className="flex flex-col gap-1.5">
              <p className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase">
                {careersPage.apply.directEmailLabel}
              </p>
              {directEmailHref ? (
                <a
                  href={directEmailHref}
                  className="text-overflow-safe w-fit font-serif text-2xl font-normal text-ink-primary underline-offset-4 transition-colors hover:text-brand-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent sm:text-3xl"
                >
                  {CAREERS_EMAIL}
                </a>
              ) : (
                <p className="text-overflow-safe font-serif text-2xl font-normal text-ink-primary sm:text-3xl">
                  {CAREERS_EMAIL}
                </p>
              )}
            </div>

            {applyMailtoHref ? (
              <div>
                <a
                  href={applyMailtoHref}
                  className="inline-flex min-h-11 items-center justify-center gap-2.5 rounded-pill bg-brand-primary px-8 py-3 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                >
                  <MailIcon className="h-4 w-4 shrink-0" />
                  <span>{careersPage.apply.sendCvCta}</span>
                </a>
              </div>
            ) : (
              <p className="text-overflow-safe text-sm font-light text-ink-secondary">
                {careersPage.apply.emailFallbackNote}
              </p>
            )}
          </div>
        </ScrollReveal>
      </section>
    </>
  );
}
