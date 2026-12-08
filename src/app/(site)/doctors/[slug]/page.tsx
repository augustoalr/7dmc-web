import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DoctorBookingCta } from '@/components/doctors/DoctorBookingCta';
import { DoctorCard } from '@/components/doctors/DoctorCard';
import { DoctorExpertiseSection } from '@/components/doctors/DoctorExpertiseSection';
import {
  resolveDoctorBranches,
  selectRelatedColleagues,
  splitDoctorBiographyParagraphs,
} from '@/components/doctors/doctors.helpers';
import {
  computeHotspotObjectPosition,
  getDoctorInitials,
  hasSampleSource,
} from '@/components/home/home.helpers';
import { SampleDataBanner } from '@/components/home/SampleDataBanner';
import { formatCopyTemplate } from '@/components/locations/locations.helpers';
import { ArrowRightIcon } from '@/components/ui/Icons';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatePanel } from '@/components/ui/StatePanel';
import { DEFAULT_LOCALE, getDictionary } from '@/i18n';
import { getBranches, getDoctorBySlug, getDoctors } from '@/lib/cms';
import type { WhatsAppEnvFallbacks } from '@/lib/contact/links';
import {
  getLocationHref,
  getServiceHref,
  SITE_ROUTES,
} from '@/lib/navigation';

export interface DoctorDetailPageProps {
  readonly params: Promise<{ readonly slug: string }>;
}

export async function generateMetadata({
  params,
}: DoctorDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const copy = getDictionary(DEFAULT_LOCALE);

  try {
    const doctorResult = await getDoctorBySlug(slug);
    const doctor = doctorResult.data;

    if (!doctor || doctor.active === false) {
      return {
        title: copy.doctorsPage.metadata.title,
        description: copy.doctorsPage.metadata.description,
      };
    }

    const firstParagraph = splitDoctorBiographyParagraphs(doctor.bio)[0]
      ?.replace(/\s+/g, ' ')
      .trim();

    const description =
      firstParagraph ||
      formatCopyTemplate(
        copy.doctorsPage.metadata.detailDescriptionFallbackTemplate,
        {
          doctor: doctor.name,
          role: doctor.role,
        },
      );

    return {
      title: formatCopyTemplate(copy.doctorsPage.metadata.detailTitleTemplate, {
        doctor: doctor.name,
        role: doctor.role,
      }),
      description,
    };
  } catch {
    return {
      title: copy.doctorsPage.metadata.title,
      description: copy.doctorsPage.metadata.description,
    };
  }
}

export default async function DoctorDetailPage({
  params,
}: DoctorDetailPageProps) {
  const { slug } = await params;
  const copy = getDictionary(DEFAULT_LOCALE);
  const { doctorsPage, home, states } = copy;
  const { detail } = doctorsPage;

  const [doctorSettled, branchesSettled, allDoctorsSettled] =
    await Promise.allSettled([
      getDoctorBySlug(slug),
      getBranches(),
      getDoctors(),
    ]);

  if (doctorSettled.status === 'rejected') {
    return (
      <section className="bg-surface-primary">
        <div className="mx-auto flex max-w-4xl flex-col gap-8 px-gutter py-20 sm:py-28">
          <StatePanel
            variant="error"
            headingAs="h2"
            badgeLabel={detail.doctorErrorBadge}
            title={detail.doctorErrorTitle}
            description={detail.doctorErrorDescription}
            fallbackTitle={states.fallbackTitle}
            fallbackDescription={states.fallbackDescription}
            action={
              <Link
                href={SITE_ROUTES.doctors}
                className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-brand-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-brand-primary uppercase transition-colors hover:bg-brand-primary hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
              >
                <span>{detail.allDoctorsCta}</span>
                <ArrowRightIcon className="h-3.5 w-3.5 shrink-0" />
              </Link>
            }
          />
        </div>
      </section>
    );
  }

  const doctor = doctorSettled.value.data;
  if (!doctor || doctor.active === false) {
    notFound();
  }

  const allBranches =
    branchesSettled.status === 'fulfilled' ? branchesSettled.value.data : [];
  const allDoctors =
    allDoctorsSettled.status === 'fulfilled'
      ? allDoctorsSettled.value.data
      : [];

  const isSampleMode = hasSampleSource([
    doctorSettled.value.source,
    branchesSettled.status === 'fulfilled'
      ? branchesSettled.value.source
      : null,
    allDoctorsSettled.status === 'fulfilled'
      ? allDoctorsSettled.value.source
      : null,
  ]);

  const doctorBranches = resolveDoctorBranches(doctor, allBranches);
  const relatedColleagues = selectRelatedColleagues(allDoctors, doctor, 3);
  const primaryService = doctor.specialties[0];
  const photoUrl = doctor.photo?.url ?? null;
  const initials = getDoctorInitials(doctor.name);
  const biography = doctor.bio.trim() || detail.biographyFallback;
  const biographyParagraphs = splitDoctorBiographyParagraphs(biography);
  const areasOfExpertise = doctor.areasOfExpertise ?? [];

  const hasMetadataGrid =
    doctor.specialties.length > 0 ||
    doctorBranches.length > 0 ||
    doctor.branches.length > 0 ||
    doctor.languages.length > 0;

  const whatsappFallbacks: WhatsAppEnvFallbacks = {
    arjan: process.env.NEXT_PUBLIC_WHATSAPP_ARJAN,
    jumeirah: process.env.NEXT_PUBLIC_WHATSAPP_JUMEIRAH,
  };

  return (
    <>
      {isSampleMode ? <SampleDataBanner copy={home.sampleBanner} /> : null}

      <section className="bg-surface-primary">
        <div className="mx-auto flex max-w-6xl flex-col gap-10 px-gutter py-16 sm:gap-12 sm:py-24">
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
              <li>
                <Link
                  href={SITE_ROUTES.doctors}
                  className="transition-colors hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                >
                  {doctorsPage.breadcrumbDoctors}
                </Link>
              </li>
              <li aria-hidden="true" className="text-border-strong">
                /
              </li>
              <li aria-current="page" className="text-ink-primary">
                {doctor.name}
              </li>
            </ol>
          </nav>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
            <div className="lg:col-span-5">
              <div className="relative aspect-[4/5] w-full overflow-hidden border-b border-border-subtle bg-surface-warm">
                {photoUrl ? (
                  <Image
                    src={photoUrl}
                    alt={
                      doctor.photo?.alt ||
                      `${home.doctors.portraitAltPrefix} ${doctor.name}`
                    }
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover object-top"
                    style={{
                      objectPosition: computeHotspotObjectPosition(
                        doctor.photo?.hotspot,
                        '50% 10%',
                      ),
                    }}
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="flex h-full w-full items-center justify-center bg-surface-warm font-serif text-5xl font-normal tracking-tight text-ink-primary"
                  >
                    {initials}
                  </div>
                )}
              </div>
            </div>

            <div className="flex min-w-0 flex-col gap-8 lg:col-span-7">
              <div className="flex flex-col gap-3">
                <p className="text-overflow-safe text-xs font-medium tracking-[0.22em] text-brand-accent uppercase">
                  {doctor.role}
                </p>
                <h1 className="text-overflow-safe font-serif text-4xl font-normal leading-[1.08] tracking-tight text-ink-primary sm:text-5xl lg:text-6xl">
                  {doctor.name}
                </h1>
              </div>

              {hasMetadataGrid ? (
                <dl className="grid grid-cols-1 gap-6 border-y border-border-subtle py-6 sm:grid-cols-3">
                  {doctor.specialties.length > 0 ? (
                    <div className="flex min-w-0 flex-col gap-2">
                      <dt className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase">
                        {detail.specialtiesLabel}
                      </dt>
                      <dd className="flex flex-col gap-1.5 text-sm font-normal text-ink-primary">
                        {doctor.specialties.map((specialty) => (
                          <Link
                            key={specialty.id}
                            href={getServiceHref(specialty.slug)}
                            className="text-overflow-safe w-fit underline-offset-4 transition-colors hover:text-brand-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                          >
                            {specialty.title}
                          </Link>
                        ))}
                      </dd>
                    </div>
                  ) : null}

                  {doctorBranches.length > 0 ? (
                    <div className="flex min-w-0 flex-col gap-2">
                      <dt className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase">
                        {detail.branchesLabel}
                      </dt>
                      <dd className="flex flex-col gap-1.5 text-sm font-normal text-ink-primary">
                        {doctorBranches.map((branch) => (
                          <Link
                            key={branch.id}
                            href={getLocationHref(branch.slug)}
                            className="text-overflow-safe w-fit underline-offset-4 transition-colors hover:text-brand-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                          >
                            {branch.name}
                          </Link>
                        ))}
                      </dd>
                    </div>
                  ) : doctor.branches.length > 0 ? (
                    <div className="flex min-w-0 flex-col gap-2">
                      <dt className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase">
                        {detail.branchesLabel}
                      </dt>
                      <dd className="flex flex-col gap-1.5 text-sm font-normal text-ink-primary">
                        {doctor.branches.map((branchRef) => (
                          <Link
                            key={branchRef.id}
                            href={getLocationHref(branchRef.slug)}
                            className="text-overflow-safe w-fit underline-offset-4 transition-colors hover:text-brand-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                          >
                            {branchRef.name}
                          </Link>
                        ))}
                      </dd>
                    </div>
                  ) : null}

                  {doctor.languages.length > 0 ? (
                    <div className="flex min-w-0 flex-col gap-2">
                      <dt className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase">
                        {detail.languagesLabel}
                      </dt>
                      <dd className="text-overflow-safe text-sm font-light leading-relaxed text-ink-secondary">
                        {doctor.languages.join(' · ')}
                      </dd>
                    </div>
                  ) : null}
                </dl>
              ) : null}

              <div className="flex flex-col gap-3">
                <p className="text-xs font-medium tracking-[0.2em] text-ink-muted uppercase">
                  {detail.biographyEyebrow}
                </p>
                <div className="flex flex-col gap-4">
                  {biographyParagraphs.map((paragraph, index) => (
                    <p
                      key={`${doctor.slug}-bio-${index}`}
                      className="text-overflow-safe text-base font-light leading-relaxed text-ink-secondary sm:text-lg"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>

              {areasOfExpertise.length > 0 ? (
                <DoctorExpertiseSection
                  areasOfExpertise={areasOfExpertise}
                  heading={detail.expertiseEyebrow}
                  singularCountTemplate={detail.expertiseSingularCountTemplate}
                  pluralCountTemplate={detail.expertiseCountTemplate}
                />
              ) : null}

              <DoctorBookingCta
                doctorSlug={doctor.slug}
                doctorName={doctor.name}
                primaryServiceSlug={primaryService?.slug}
                branches={doctorBranches}
                hoursFallback={home.hero.hoursFallback}
                copy={detail}
                whatsappFallbacks={whatsappFallbacks}
              />

              {relatedColleagues.length === 0 ? (
                <div className="border-t border-border-subtle pt-6">
                  <Link
                    href={SITE_ROUTES.doctors}
                    className="group inline-flex min-h-10 items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-muted uppercase transition-colors hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
                  >
                    <span>{detail.allDoctorsCta}</span>
                    <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {relatedColleagues.length > 0 ? (
        <section
          aria-labelledby="related-colleagues-heading"
          className="border-t border-border-subtle bg-surface-secondary"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-12 px-gutter py-16 sm:gap-14 sm:py-24">
            <SectionHeading
              id="related-colleagues-heading"
              eyebrow={detail.colleaguesEyebrow}
              title={detail.colleaguesHeading}
            />

            <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {relatedColleagues.map((colleague) => (
                <DoctorCard
                  key={colleague.id}
                  doctor={colleague}
                  portraitAltPrefix={home.doctors.portraitAltPrefix}
                  showLanguages
                  viewProfileLabel={detail.viewProfileCta}
                />
              ))}
            </div>

            <div className="border-t border-border-subtle pt-8">
              <Link
                href={SITE_ROUTES.doctors}
                className="group inline-flex min-h-11 items-center gap-2.5 text-xs font-medium tracking-[0.18em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
              >
                <span>{detail.allDoctorsCta}</span>
                <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
