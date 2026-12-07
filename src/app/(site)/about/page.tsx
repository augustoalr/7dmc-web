import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { FinalCtaSection } from '@/components/home/FinalCtaSection';
import {
  formatBranchNames,
  hasSampleSource,
} from '@/components/home/home.helpers';
import { SampleDataBanner } from '@/components/home/SampleDataBanner';
import { ArrowRightIcon } from '@/components/ui/Icons';
import { ParallaxFrame } from '@/components/ui/ParallaxFrame';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { DEFAULT_LOCALE, getDictionary } from '@/i18n';
import {
  getBranches,
  getDoctors,
  getServices,
  getSiteSettings,
} from '@/lib/cms';
import type { WhatsAppEnvFallbacks } from '@/lib/contact/links';
import { EDITORIAL_ASSETS } from '@/lib/media/assets';
import { SITE_ROUTES } from '@/lib/navigation';

const defaultCopy = getDictionary(DEFAULT_LOCALE);

export const metadata: Metadata = {
  title: defaultCopy.aboutPage.metadata.title,
  description: defaultCopy.aboutPage.metadata.description,
  alternates: {
    canonical: SITE_ROUTES.about,
  },
};

export default async function AboutPage() {
  const copy = getDictionary(DEFAULT_LOCALE);
  const { aboutPage, footer, home } = copy;

  const [settingsSettled, branchesSettled, servicesSettled, doctorsSettled] =
    await Promise.allSettled([
      getSiteSettings(),
      getBranches(),
      getServices(),
      getDoctors(),
    ]);

  const settings =
    settingsSettled.status === 'fulfilled' ? settingsSettled.value.data : null;
  const branches =
    branchesSettled.status === 'fulfilled'
      ? branchesSettled.value.data.filter((branch) => branch.active !== false)
      : [];
  const services =
    servicesSettled.status === 'fulfilled' ? servicesSettled.value.data : [];
  const doctors =
    doctorsSettled.status === 'fulfilled'
      ? doctorsSettled.value.data.filter((doctor) => doctor.active !== false)
      : [];

  const isSampleMode = hasSampleSource([
    settingsSettled.status === 'fulfilled'
      ? settingsSettled.value.source
      : null,
    branchesSettled.status === 'fulfilled'
      ? branchesSettled.value.source
      : null,
    servicesSettled.status === 'fulfilled'
      ? servicesSettled.value.source
      : null,
    doctorsSettled.status === 'fulfilled' ? doctorsSettled.value.source : null,
  ]);

  const branchNamesSummary = formatBranchNames(
    branches,
    aboutPage.snapshot.branchesFallback,
  );

  const licenseEntries: string[] = [];
  if (settings?.dhaLicense) {
    licenseEntries.push(`${footer.dhaLabel} (${settings.dhaLicense})`);
  }
  if (settings?.mohLicense) {
    licenseEntries.push(`${footer.mohLabel} (${settings.mohLicense})`);
  }
  const licensingDetail =
    licenseEntries.length > 0
      ? licenseEntries.join(' · ')
      : aboutPage.snapshot.licensingFallback;

  const whatsappFallbacks: WhatsAppEnvFallbacks = {
    arjan: process.env.NEXT_PUBLIC_WHATSAPP_ARJAN,
    jumeirah: process.env.NEXT_PUBLIC_WHATSAPP_JUMEIRAH,
  };

  return (
    <>
      {isSampleMode ? <SampleDataBanner copy={home.sampleBanner} /> : null}

      <section className="border-b border-border-subtle bg-surface-warm">
        <div className="mx-auto flex max-w-6xl flex-col gap-10 px-gutter py-16 sm:gap-14 sm:py-24">
          <nav aria-label={aboutPage.breadcrumbAriaLabel}>
            <ol className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-muted uppercase">
              <li>
                <Link
                  href={SITE_ROUTES.home}
                  className="transition-colors hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                >
                  {aboutPage.breadcrumbHome}
                </Link>
              </li>
              <li aria-hidden="true" className="text-border-strong">
                /
              </li>
              <li aria-current="page" className="text-ink-primary">
                {aboutPage.breadcrumbAbout}
              </li>
            </ol>
          </nav>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="flex min-w-0 flex-col gap-6 lg:col-span-7">
              <p className="text-overflow-safe text-xs font-medium tracking-[0.22em] text-brand-accent uppercase">
                {aboutPage.hero.eyebrow}
              </p>
              <h1 className="text-overflow-safe font-serif text-4xl font-normal leading-[1.06] tracking-tight text-ink-primary sm:text-6xl">
                {aboutPage.hero.heading}
              </h1>
              <p className="text-overflow-safe text-base font-light leading-relaxed text-ink-secondary sm:text-lg">
                {aboutPage.hero.story}
              </p>
            </div>

            <div className="flex min-w-0 flex-col gap-4 lg:col-span-5">
              <div className="relative aspect-[4/3] w-full overflow-hidden border border-border-subtle bg-surface-muted">
                <ParallaxFrame mode="frame" maxOffsetPx={16}>
                  <Image
                    src={EDITORIAL_ASSETS.heroClinic}
                    alt={aboutPage.hero.imageAlt}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover"
                  />
                </ParallaxFrame>
              </div>

              <div className="flex flex-col gap-1 border-t border-border-subtle pt-4">
                <p className="text-xs font-medium tracking-[0.2em] text-brand-accent uppercase">
                  {aboutPage.hero.purposeLabel}
                </p>
                <p className="text-overflow-safe font-serif text-xl font-normal italic text-ink-primary sm:text-2xl">
                  “{aboutPage.hero.purposeQuote}”
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="about-values-heading"
        className="bg-surface-primary"
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-12 px-gutter py-20 sm:gap-16 sm:py-28">
          <ScrollReveal>
            <SectionHeading
              id="about-values-heading"
              eyebrow={aboutPage.values.eyebrow}
              title={aboutPage.values.heading}
              description={aboutPage.values.intro}
            />
          </ScrollReveal>

          <ol className="divide-y divide-border-subtle border-y border-border-subtle">
            {aboutPage.values.items.map((value, index) => (
              <li key={value.id} className="py-8 sm:py-10">
                <ScrollReveal delayMs={index * 100} yOffset="sm">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-baseline md:gap-8">
                    <div className="flex items-baseline gap-4 md:col-span-5">
                      <span className="text-xs font-medium tracking-[0.22em] text-brand-accent uppercase tabular-nums">
                        {value.index}
                      </span>
                      <h3 className="text-overflow-safe font-serif text-3xl font-normal leading-snug text-ink-primary sm:text-4xl">
                        {value.title}
                      </h3>
                    </div>

                    <p className="text-overflow-safe text-sm font-light leading-relaxed text-ink-secondary sm:text-base md:col-span-7">
                      {value.description}
                    </p>
                  </div>
                </ScrollReveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        aria-labelledby="about-vision-mission-heading"
        className="border-y border-border-subtle bg-surface-warm"
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-12 px-gutter py-20 sm:gap-16 sm:py-28">
          <ScrollReveal>
            <SectionHeading
              id="about-vision-mission-heading"
              eyebrow={aboutPage.visionMission.eyebrow}
              title={aboutPage.visionMission.heading}
            />
          </ScrollReveal>

          <div className="grid grid-cols-1 divide-y divide-border-subtle border-y border-border-subtle md:grid-cols-2 md:divide-x md:divide-y-0">
            <ScrollReveal
              as="article"
              delayMs={0}
              className="flex min-w-0 flex-col gap-4 py-10 md:pe-12 lg:pe-16"
            >
              <p className="text-xs font-medium tracking-[0.22em] text-brand-accent uppercase">
                {aboutPage.visionMission.visionLabel}
              </p>
              <p className="text-overflow-safe font-serif text-2xl font-normal leading-relaxed text-ink-primary sm:text-3xl">
                {aboutPage.visionMission.visionText}
              </p>
            </ScrollReveal>

            <ScrollReveal
              as="article"
              delayMs={120}
              className="flex min-w-0 flex-col gap-4 py-10 md:ps-12 lg:ps-16"
            >
              <p className="text-xs font-medium tracking-[0.22em] text-brand-accent uppercase">
                {aboutPage.visionMission.missionLabel}
              </p>
              <p className="text-overflow-safe font-serif text-2xl font-normal leading-relaxed text-ink-primary sm:text-3xl">
                {aboutPage.visionMission.missionText}
              </p>
            </ScrollReveal>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="about-snapshot-heading"
        className="bg-surface-primary"
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-12 px-gutter py-20 sm:gap-16 sm:py-28">
          <ScrollReveal>
            <SectionHeading
              id="about-snapshot-heading"
              eyebrow={aboutPage.snapshot.eyebrow}
              title={aboutPage.snapshot.heading}
              description={aboutPage.snapshot.intro}
            />
          </ScrollReveal>

          <ScrollReveal delayMs={100}>
            <dl className="grid grid-cols-1 divide-y divide-border-subtle border-y border-border-subtle sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
              <div className="flex min-w-0 flex-col gap-2 py-8 sm:border-b sm:border-border-subtle sm:pe-8 lg:border-b-0">
                <dt className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase">
                  {aboutPage.snapshot.branchesLabel}
                </dt>
                <dd className="font-serif text-5xl font-normal leading-none text-ink-primary tabular-nums">
                  {branches.length > 0 ? branches.length : 2}
                </dd>
                <dd className="text-overflow-safe pt-1 text-xs font-light text-ink-secondary">
                  {branchNamesSummary}
                </dd>
              </div>

              <div className="flex min-w-0 flex-col gap-2 py-8 sm:border-b sm:border-border-subtle sm:ps-8 lg:border-b-0 lg:px-8">
                <dt className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase">
                  {aboutPage.snapshot.specialtiesLabel}
                </dt>
                <dd className="font-serif text-5xl font-normal leading-none text-ink-primary tabular-nums">
                  {services.length}
                </dd>
                <dd className="text-overflow-safe pt-1 text-xs font-light text-ink-secondary">
                  {aboutPage.snapshot.specialtiesNote}
                </dd>
              </div>

              <div className="flex min-w-0 flex-col gap-2 py-8 sm:pe-8 lg:px-8">
                <dt className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase">
                  {aboutPage.snapshot.doctorsLabel}
                </dt>
                <dd className="font-serif text-5xl font-normal leading-none text-ink-primary tabular-nums">
                  {doctors.length}
                </dd>
                <dd className="text-overflow-safe pt-1 text-xs font-light text-ink-secondary">
                  {aboutPage.snapshot.doctorsNote}
                </dd>
              </div>

              <div className="flex min-w-0 flex-col gap-2 py-8 sm:ps-8">
                <dt className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase">
                  {aboutPage.snapshot.licensingLabel}
                </dt>
                <dd className="font-serif text-3xl font-normal leading-snug text-ink-primary">
                  {aboutPage.snapshot.licensingBadge}
                </dd>
                <dd className="text-overflow-safe pt-1 text-xs font-light text-ink-secondary">
                  {licensingDetail}
                </dd>
              </div>
            </dl>
          </ScrollReveal>

          <ScrollReveal delayMs={160}>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={SITE_ROUTES.book}
                className="inline-flex min-h-11 items-center justify-center rounded-pill bg-brand-primary px-7 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
              >
                {aboutPage.snapshot.bookAppointmentCta}
              </Link>

              <Link
                href={SITE_ROUTES.services}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-pill border border-brand-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-brand-primary uppercase transition-colors hover:bg-brand-primary hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
              >
                <span>{aboutPage.snapshot.exploreServicesCta}</span>
                <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 rtl:rotate-180" />
              </Link>

              <Link
                href={SITE_ROUTES.doctors}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-pill border border-brand-primary/35 px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:border-brand-primary hover:bg-surface-warm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
              >
                <span>{aboutPage.snapshot.meetDoctorsCta}</span>
                <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 rtl:rotate-180" />
              </Link>
            </div>
          </ScrollReveal>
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
