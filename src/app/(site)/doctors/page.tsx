import type { Metadata } from 'next';
import Link from 'next/link';
import { DoctorsDirectoryClient } from '@/components/doctors/DoctorsDirectoryClient';
import {
  extractAvailableDoctorSpecialties,
  normalizeDoctorServiceFilter,
  sortDoctors,
} from '@/components/doctors/doctors.helpers';
import { FinalCtaSection } from '@/components/home/FinalCtaSection';
import { hasSampleSource } from '@/components/home/home.helpers';
import { SampleDataBanner } from '@/components/home/SampleDataBanner';
import {
  normalizeBranchFilter,
  normalizeSearchQuery,
} from '@/components/services/services.helpers';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatePanel } from '@/components/ui/StatePanel';
import { DEFAULT_LOCALE, getDictionary } from '@/i18n';
import { getBranches, getDoctors, getServices } from '@/lib/cms';
import type { WhatsAppEnvFallbacks } from '@/lib/contact/links';
import { SITE_ROUTES } from '@/lib/navigation';

const defaultCopy = getDictionary(DEFAULT_LOCALE);

export const metadata: Metadata = {
  title: defaultCopy.doctorsPage.metadata.title,
  description: defaultCopy.doctorsPage.metadata.description,
};

export interface DoctorsPageProps {
  readonly searchParams?: Promise<{
    readonly branch?: string | string[];
    readonly service?: string | string[];
    readonly q?: string | string[];
  }>;
}

export default async function DoctorsPage({ searchParams }: DoctorsPageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const copy = getDictionary(DEFAULT_LOCALE);
  const { doctorsPage, home, states } = copy;

  const [doctorsSettled, servicesSettled, branchesSettled] =
    await Promise.allSettled([getDoctors(), getServices(), getBranches()]);

  const rawDoctors =
    doctorsSettled.status === 'fulfilled' ? doctorsSettled.value.data : [];
  const doctors = sortDoctors(rawDoctors);
  const hasDoctorsError = doctorsSettled.status === 'rejected';

  const services =
    servicesSettled.status === 'fulfilled' ? servicesSettled.value.data : [];
  const branches =
    branchesSettled.status === 'fulfilled' ? branchesSettled.value.data : [];

  const isSampleMode = hasSampleSource([
    doctorsSettled.status === 'fulfilled' ? doctorsSettled.value.source : null,
    servicesSettled.status === 'fulfilled'
      ? servicesSettled.value.source
      : null,
    branchesSettled.status === 'fulfilled'
      ? branchesSettled.value.source
      : null,
  ]);

  const availableSpecialties = extractAvailableDoctorSpecialties(
    doctors,
    services,
  );
  const initialBranch = normalizeBranchFilter(
    resolvedSearchParams.branch,
    branches,
  );
  const initialService = normalizeDoctorServiceFilter(
    resolvedSearchParams.service,
    availableSpecialties,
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
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-gutter py-16 sm:py-24">
          <nav aria-label={doctorsPage.breadcrumbAriaLabel}>
            <ol className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-muted uppercase">
              <li>
                <Link
                  href={SITE_ROUTES.home}
                  className="transition-colors hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                >
                  {doctorsPage.breadcrumbHome}
                </Link>
              </li>
              <li aria-hidden="true" className="text-border-strong">
                /
              </li>
              <li aria-current="page" className="text-ink-primary">
                {doctorsPage.breadcrumbDoctors}
              </li>
            </ol>
          </nav>

          <div className="flex max-w-3xl flex-col gap-4">
            <p className="text-overflow-safe text-xs font-medium tracking-[0.22em] text-brand-accent uppercase">
              {doctorsPage.index.eyebrow}
            </p>
            <h1 className="text-overflow-safe font-serif text-4xl font-normal leading-[1.08] tracking-tight text-ink-primary sm:text-6xl">
              {doctorsPage.index.heading}
            </h1>
            <p className="text-overflow-safe text-base font-light leading-relaxed text-ink-secondary sm:text-lg">
              {doctorsPage.index.intro}
            </p>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="doctors-directory-heading"
        className="bg-surface-primary"
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-12 px-gutter py-16 sm:gap-16 sm:py-24">
          <SectionHeading
            id="doctors-directory-heading"
            eyebrow={doctorsPage.index.directoryEyebrow}
            title={doctorsPage.index.directoryHeading}
          />

          {hasDoctorsError ? (
            <StatePanel
              variant="error"
              headingAs="h3"
              badgeLabel={doctorsPage.index.errorBadge}
              title={doctorsPage.index.errorTitle}
              description={doctorsPage.index.errorDescription}
              fallbackTitle={states.fallbackTitle}
              fallbackDescription={states.fallbackDescription}
            />
          ) : doctors.length === 0 ? (
            <StatePanel
              variant="empty"
              headingAs="h3"
              badgeLabel={doctorsPage.index.emptyBadge}
              title={doctorsPage.index.emptyTitle}
              description={doctorsPage.index.emptyDescription}
              fallbackTitle={states.fallbackTitle}
              fallbackDescription={states.fallbackDescription}
            />
          ) : (
            <DoctorsDirectoryClient
              key={`${initialBranch}:${initialService}:${initialQuery}`}
              doctors={doctors}
              branches={branches}
              availableSpecialties={availableSpecialties}
              initialBranch={initialBranch}
              initialService={initialService}
              initialQuery={initialQuery}
              copy={doctorsPage.index}
              portraitAltPrefix={home.doctors.portraitAltPrefix}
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
