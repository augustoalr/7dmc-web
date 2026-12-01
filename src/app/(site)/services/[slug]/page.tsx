import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  computeHotspotObjectPosition,
  formatBranchNames,
  formatPrimaryHours,
  getDoctorInitials,
  hasSampleSource,
} from '@/components/home/home.helpers';
import { SampleDataBanner } from '@/components/home/SampleDataBanner';
import { formatCopyTemplate } from '@/components/locations/locations.helpers';
import { ServiceBookingCta } from '@/components/services/ServiceBookingCta';
import { ServiceFaqAccordion } from '@/components/services/ServiceFaqAccordion';
import {
  filterDoctorsByService,
  resolveServiceBranches,
  selectRelatedServices,
} from '@/components/services/services.helpers';
import { ArrowRightIcon } from '@/components/ui/Icons';
import { parsePortableTextNodes } from '@/components/ui/richText.helpers';
import { RichTextBlocks } from '@/components/ui/RichTextBlocks';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatePanel } from '@/components/ui/StatePanel';
import { DEFAULT_LOCALE, getDictionary } from '@/i18n';
import {
  getBranches,
  getDoctors,
  getServiceBySlug,
  getServices,
} from '@/lib/cms';
import type { WhatsAppEnvFallbacks } from '@/lib/contact/links';
import {
  getLocationHref,
  getServiceHref,
  SITE_ROUTES,
} from '@/lib/navigation';

export interface ServiceDetailPageProps {
  readonly params: Promise<{ readonly slug: string }>;
}

export async function generateMetadata({
  params,
}: ServiceDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const copy = getDictionary(DEFAULT_LOCALE);

  try {
    const serviceResult = await getServiceBySlug(slug);
    const service = serviceResult.data;

    if (!service) {
      return {
        title: copy.servicesPage.metadata.title,
        description: copy.servicesPage.metadata.description,
      };
    }

    const description =
      service.summary.trim() ||
      formatCopyTemplate(
        copy.servicesPage.metadata.detailDescriptionFallbackTemplate,
        { service: service.title },
      );

    return {
      title: formatCopyTemplate(copy.servicesPage.metadata.detailTitleTemplate, {
        service: service.title,
      }),
      description,
    };
  } catch {
    return {
      title: copy.servicesPage.metadata.title,
      description: copy.servicesPage.metadata.description,
    };
  }
}

export default async function ServiceDetailPage({
  params,
}: ServiceDetailPageProps) {
  const { slug } = await params;
  const copy = getDictionary(DEFAULT_LOCALE);
  const { home, servicesPage, states } = copy;
  const { detail } = servicesPage;

  const [serviceSettled, branchesSettled, doctorsSettled, allServicesSettled] =
    await Promise.allSettled([
      getServiceBySlug(slug),
      getBranches(),
      getDoctors(),
      getServices(),
    ]);

  if (serviceSettled.status === 'rejected') {
    return (
      <section className="bg-surface-primary">
        <div className="mx-auto flex max-w-4xl flex-col gap-8 px-gutter py-20 sm:py-28">
          <StatePanel
            variant="error"
            headingAs="h2"
            badgeLabel={detail.serviceErrorBadge}
            title={detail.serviceErrorTitle}
            description={detail.serviceErrorDescription}
            fallbackTitle={states.fallbackTitle}
            fallbackDescription={states.fallbackDescription}
            action={
              <Link
                href={SITE_ROUTES.services}
                className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-brand-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-brand-primary uppercase transition-colors hover:bg-brand-primary hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
              >
                <span>{detail.allSpecialtiesCta}</span>
                <ArrowRightIcon className="h-3.5 w-3.5 shrink-0" />
              </Link>
            }
          />
        </div>
      </section>
    );
  }

  const service = serviceSettled.value.data;
  if (!service) {
    notFound();
  }

  const allBranches =
    branchesSettled.status === 'fulfilled' ? branchesSettled.value.data : [];
  const allDoctors =
    doctorsSettled.status === 'fulfilled' ? doctorsSettled.value.data : [];
  const hasDoctorsError = doctorsSettled.status === 'rejected';
  const allServices =
    allServicesSettled.status === 'fulfilled'
      ? allServicesSettled.value.data
      : [];

  const isSampleMode = hasSampleSource([
    serviceSettled.value.source,
    branchesSettled.status === 'fulfilled'
      ? branchesSettled.value.source
      : null,
    doctorsSettled.status === 'fulfilled' ? doctorsSettled.value.source : null,
    allServicesSettled.status === 'fulfilled'
      ? allServicesSettled.value.source
      : null,
  ]);

  const serviceBranches = resolveServiceBranches(service, allBranches);
  const relatedDoctors = filterDoctorsByService(allDoctors, service.slug);
  const relatedServices = selectRelatedServices(
    allServices,
    service.slug,
    service.category,
    3,
  );
  const richTextNodes = parsePortableTextNodes(service.description);
  const hasRichDescription = richTextNodes.length > 0;
  const heroImageUrl = service.mainImage?.url ?? null;
  const categoryLabel = home.services.categoryLabels[service.category];
  const branchSummary = formatBranchNames(
    service.branches,
    servicesPage.index.availableAtFallback,
  );

  const whatsappFallbacks: WhatsAppEnvFallbacks = {
    arjan: process.env.NEXT_PUBLIC_WHATSAPP_ARJAN,
    jumeirah: process.env.NEXT_PUBLIC_WHATSAPP_JUMEIRAH,
  };

  return (
    <>
      {isSampleMode ? <SampleDataBanner copy={home.sampleBanner} /> : null}

      <section className="border-b border-border-subtle bg-surface-warm">
        <div className="mx-auto flex max-w-6xl flex-col gap-10 px-gutter py-16 sm:py-24">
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
              <li>
                <Link
                  href={SITE_ROUTES.services}
                  className="transition-colors hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                >
                  {servicesPage.breadcrumbServices}
                </Link>
              </li>
              <li aria-hidden="true" className="text-border-strong">
                /
              </li>
              <li aria-current="page" className="text-ink-primary">
                {service.title}
              </li>
            </ol>
          </nav>

          <div
            className={
              heroImageUrl
                ? 'grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12'
                : 'flex max-w-3xl flex-col gap-6'
            }
          >
            <div
              className={`flex min-w-0 flex-col gap-5 ${
                heroImageUrl ? 'lg:col-span-6' : ''
              }`}
            >
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium tracking-[0.2em] uppercase">
                <span className="text-brand-accent">{categoryLabel}</span>
                <span aria-hidden="true" className="text-border-strong">
                  ·
                </span>
                <span className="text-ink-muted">{branchSummary}</span>
              </div>

              <h1 className="text-overflow-safe font-serif text-4xl font-normal leading-[1.08] tracking-tight text-ink-primary sm:text-6xl">
                {service.title}
              </h1>

              <p className="text-overflow-safe text-base font-light leading-relaxed text-ink-secondary sm:text-lg">
                {service.summary}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#service-booking-cta-heading"
                  className="inline-flex min-h-11 items-center justify-center rounded-pill bg-brand-primary px-7 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                >
                  {detail.bookAppointmentCta}
                </a>

                <Link
                  href={SITE_ROUTES.services}
                  className="inline-flex min-h-11 items-center justify-center rounded-pill border border-brand-primary/35 bg-surface-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:border-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                >
                  {detail.allSpecialtiesCta}
                </Link>
              </div>
            </div>

            {heroImageUrl ? (
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-muted lg:col-span-6">
                <Image
                  src={heroImageUrl}
                  alt={service.mainImage?.alt || service.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                  style={{
                    objectPosition: computeHotspotObjectPosition(
                      service.mainImage?.hotspot,
                    ),
                  }}
                />
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {hasRichDescription ? (
        <section
          aria-labelledby="service-overview-heading"
          className="bg-surface-primary"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-gutter py-16 sm:py-24 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <SectionHeading
                id="service-overview-heading"
                eyebrow={detail.overviewEyebrow}
                title={detail.overviewHeading}
              />
            </div>

            <div className="min-w-0 lg:col-span-8">
              <RichTextBlocks blocks={service.description} />
            </div>
          </div>
        </section>
      ) : null}

      {service.treatments.length > 0 ? (
        <section
          aria-labelledby="service-treatments-heading"
          className="border-t border-border-subtle bg-surface-secondary"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-12 px-gutter py-16 sm:gap-14 sm:py-24">
            <SectionHeading
              id="service-treatments-heading"
              eyebrow={detail.treatmentsEyebrow}
              title={detail.treatmentsHeading}
              description={detail.treatmentsIntro}
            />

            <ol className="grid grid-cols-1 border-t border-border-subtle md:grid-cols-2 md:gap-x-12">
              {service.treatments.map((treatment, index) => (
                <li
                  key={`${treatment}-${index}`}
                  className="flex min-w-0 items-baseline gap-4 border-b border-border-subtle py-5"
                >
                  <span
                    aria-hidden="true"
                    className="shrink-0 text-xs font-medium tracking-[0.16em] text-brand-accent"
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="text-overflow-safe font-serif text-xl font-normal leading-snug text-ink-primary sm:text-2xl">
                    {treatment}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {service.faqs.length > 0 ? (
        <section
          aria-labelledby="service-faqs-heading"
          className="border-t border-border-subtle bg-surface-primary"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-12 px-gutter py-16 sm:gap-14 sm:py-24">
            <SectionHeading
              id="service-faqs-heading"
              eyebrow={detail.faqsEyebrow}
              title={detail.faqsHeading}
              description={detail.faqsIntro}
            />

            <ServiceFaqAccordion faqs={service.faqs} />
          </div>
        </section>
      ) : null}

      <section
        aria-labelledby="service-branches-heading"
        className="border-t border-border-subtle bg-surface-secondary"
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-10 px-gutter py-16 sm:gap-12 sm:py-24">
          <SectionHeading
            id="service-branches-heading"
            eyebrow={detail.branchesEyebrow}
            title={detail.branchesHeading}
            description={detail.branchesIntro}
          />

          {serviceBranches.length > 0 ? (
            <ul className="divide-y divide-border-subtle border-y border-border-subtle">
              {serviceBranches.map((branch) => (
                <li
                  key={branch.id}
                  className="flex flex-col items-start justify-between gap-4 py-6 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 flex-col gap-1">
                    <h3 className="text-overflow-safe font-serif text-2xl font-normal text-ink-primary sm:text-3xl">
                      {branch.name}
                    </h3>
                    <p className="text-overflow-safe text-sm font-light text-ink-secondary">
                      {branch.address}
                    </p>
                    <p className="text-overflow-safe text-xs font-normal tracking-[0.12em] text-ink-muted uppercase">
                      {formatPrimaryHours(branch.hours, home.hero.hoursFallback)}
                    </p>
                  </div>

                  <Link
                    href={getLocationHref(branch.slug)}
                    className="group inline-flex min-h-11 shrink-0 items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
                  >
                    <span>{detail.viewClinicCta}</span>
                    <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : service.branches.length > 0 ? (
            <ul className="divide-y divide-border-subtle border-y border-border-subtle">
              {service.branches.map((branchRef) => (
                <li
                  key={branchRef.id}
                  className="flex items-center justify-between gap-4 py-5"
                >
                  <span className="text-overflow-safe font-serif text-2xl font-normal text-ink-primary">
                    {branchRef.name}
                  </span>
                  <Link
                    href={getLocationHref(branchRef.slug)}
                    className="group inline-flex min-h-11 shrink-0 items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
                  >
                    <span>{detail.viewClinicCta}</span>
                    <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-overflow-safe text-sm font-light text-ink-secondary">
              {detail.branchesEmptyNote}
            </p>
          )}
        </div>
      </section>

      <section
        aria-labelledby="service-doctors-heading"
        className="border-t border-border-subtle bg-surface-primary"
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-12 px-gutter py-16 sm:gap-16 sm:py-24">
          <SectionHeading
            id="service-doctors-heading"
            eyebrow={detail.doctorsEyebrow}
            title={detail.doctorsHeading}
            description={detail.doctorsIntro}
          />

          {hasDoctorsError ? (
            <StatePanel
              variant="error"
              headingAs="h3"
              badgeLabel={detail.doctorsErrorBadge}
              title={detail.doctorsErrorTitle}
              description={detail.doctorsErrorDescription}
              fallbackTitle={states.fallbackTitle}
              fallbackDescription={states.fallbackDescription}
            />
          ) : relatedDoctors.length === 0 ? (
            <StatePanel
              variant="empty"
              headingAs="h3"
              badgeLabel={detail.doctorsEmptyBadge}
              title={detail.doctorsEmptyTitle}
              description={detail.doctorsEmptyDescription}
              fallbackTitle={states.fallbackTitle}
              fallbackDescription={states.fallbackDescription}
            />
          ) : (
            <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {relatedDoctors.map((doctor) => {
                const photoUrl = doctor.photo?.url ?? null;
                const initials = getDoctorInitials(doctor.name);

                return (
                  <article
                    key={doctor.id}
                    className="group flex min-w-0 flex-col gap-4"
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden border-b border-border-subtle bg-surface-primary">
                      {photoUrl ? (
                        <Image
                          src={photoUrl}
                          alt={
                            doctor.photo?.alt ||
                            `${home.doctors.portraitAltPrefix} ${doctor.name}`
                          }
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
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
                          className="flex h-full w-full items-center justify-center bg-surface-warm font-serif text-4xl font-normal tracking-tight text-ink-primary"
                        >
                          {initials}
                        </div>
                      )}
                    </div>

                    <div className="flex min-w-0 flex-col gap-1">
                      <h3 className="text-overflow-safe font-serif text-2xl font-normal leading-snug text-ink-primary">
                        {doctor.name}
                      </h3>
                      <p className="text-overflow-safe text-xs font-normal tracking-[0.14em] text-ink-muted uppercase">
                        {doctor.role}
                      </p>
                      {doctor.languages.length > 0 ? (
                        <p className="text-overflow-safe pt-0.5 text-xs font-light text-ink-secondary">
                          {doctor.languages.join(' · ')}
                        </p>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <ServiceBookingCta
        serviceSlug={service.slug}
        serviceTitle={service.title}
        branches={serviceBranches}
        hoursFallback={home.hero.hoursFallback}
        copy={detail}
        whatsappFallbacks={whatsappFallbacks}
      />

      {relatedServices.length > 0 ? (
        <section
          aria-labelledby="related-services-heading"
          className="border-t border-border-subtle bg-surface-secondary"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-8 px-gutter py-16 sm:py-20">
            <SectionHeading
              id="related-services-heading"
              eyebrow={detail.relatedEyebrow}
              title={detail.relatedHeading}
            />

            <ul className="divide-y divide-border-subtle border-y border-border-subtle">
              {relatedServices.map((related) => (
                <li
                  key={related.id}
                  className="flex flex-col items-start justify-between gap-4 py-6 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 flex-col gap-1">
                    <p className="text-xs font-medium tracking-[0.16em] text-brand-accent uppercase">
                      {home.services.categoryLabels[related.category]}
                    </p>
                    <h3 className="text-overflow-safe font-serif text-2xl font-normal text-ink-primary">
                      {related.title}
                    </h3>
                    <p className="text-overflow-safe text-sm font-light text-ink-secondary">
                      {related.summary}
                    </p>
                  </div>

                  <Link
                    href={getServiceHref(related.slug)}
                    className="group inline-flex min-h-11 shrink-0 items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
                  >
                    <span>{servicesPage.index.viewSpecialtyCta}</span>
                    <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>

            <div>
              <Link
                href={SITE_ROUTES.services}
                className="group inline-flex min-h-10 items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-muted uppercase transition-colors hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
              >
                <span>{detail.allSpecialtiesCta}</span>
                <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
