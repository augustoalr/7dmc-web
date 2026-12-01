import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FinalCtaSection } from '@/components/home/FinalCtaSection';
import { hasSampleSource } from '@/components/home/home.helpers';
import { SampleDataBanner } from '@/components/home/SampleDataBanner';
import { BranchDoctorsSection } from '@/components/locations/BranchDoctorsSection';
import { BranchSpecialtiesSection } from '@/components/locations/BranchSpecialtiesSection';
import { DeferredMapEmbed } from '@/components/locations/DeferredMapEmbed';
import {
  filterDoctorsByBranch,
  filterServicesByBranch,
  findBranchBySlug,
  formatCopyTemplate,
  getOtherBranches,
  normalizeBranchHours,
} from '@/components/locations/locations.helpers';
import { ArrowRightIcon, ExternalLinkIcon } from '@/components/ui/Icons';
import { StatePanel } from '@/components/ui/StatePanel';
import { DEFAULT_LOCALE, getDictionary } from '@/i18n';
import {
  getBranches,
  getDoctors,
  getServices,
  getSiteSettings,
} from '@/lib/cms';
import {
  buildGoogleMapsDirectionsUrl,
  buildTelHref,
  buildWhatsAppUrl,
  resolveBranchWhatsAppPhone,
  type WhatsAppEnvFallbacks,
} from '@/lib/contact/links';
import { getLocationHref, SITE_ROUTES } from '@/lib/navigation';

export interface LocationDetailPageProps {
  readonly params: Promise<{ readonly slug: string }>;
}

export async function generateMetadata({
  params,
}: LocationDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const copy = getDictionary(DEFAULT_LOCALE);

  try {
    const branchesResult = await getBranches();
    const branch = findBranchBySlug(branchesResult.data, slug);

    if (!branch) {
      return {
        title: copy.locations.metadata.title,
        description: copy.locations.metadata.description,
      };
    }

    return {
      title: formatCopyTemplate(copy.locations.metadata.branchTitleTemplate, {
        branch: branch.name,
      }),
      description: formatCopyTemplate(
        copy.locations.metadata.branchDescriptionTemplate,
        {
          branch: branch.name,
        },
      ),
    };
  } catch {
    return {
      title: copy.locations.metadata.title,
      description: copy.locations.metadata.description,
    };
  }
}

export default async function LocationDetailPage({
  params,
}: LocationDetailPageProps) {
  const { slug } = await params;
  const copy = getDictionary(DEFAULT_LOCALE);
  const { brand, home, locations, states } = copy;

  const [branchesSettled, servicesSettled, doctorsSettled, settingsSettled] =
    await Promise.allSettled([
      getBranches(),
      getServices(),
      getDoctors(),
      getSiteSettings(),
    ]);

  const hasBranchesError = branchesSettled.status === 'rejected';
  const branches =
    branchesSettled.status === 'fulfilled' ? branchesSettled.value.data : [];

  if (hasBranchesError) {
    return (
      <section className="bg-surface-primary">
        <div className="mx-auto flex max-w-4xl flex-col gap-8 px-gutter py-20 sm:py-28">
          <StatePanel
            variant="error"
            headingAs="h2"
            badgeLabel={locations.detail.branchErrorBadge}
            title={locations.detail.branchErrorTitle}
            description={locations.detail.branchErrorDescription}
            fallbackTitle={states.fallbackTitle}
            fallbackDescription={states.fallbackDescription}
            action={
              <Link
                href={SITE_ROUTES.locations}
                className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-brand-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-brand-primary uppercase transition-colors hover:bg-brand-primary hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
              >
                <span>{locations.detail.allLocationsCta}</span>
                <ArrowRightIcon className="h-3.5 w-3.5 shrink-0" />
              </Link>
            }
          />
        </div>
      </section>
    );
  }

  const branch = findBranchBySlug(branches, slug);
  if (!branch) {
    notFound();
  }

  const services =
    servicesSettled.status === 'fulfilled' ? servicesSettled.value.data : [];
  const hasServicesError = servicesSettled.status === 'rejected';

  const doctors =
    doctorsSettled.status === 'fulfilled' ? doctorsSettled.value.data : [];
  const hasDoctorsError = doctorsSettled.status === 'rejected';

  const settings =
    settingsSettled.status === 'fulfilled' ? settingsSettled.value.data : null;

  const isSampleMode = hasSampleSource([
    branchesSettled.status === 'fulfilled'
      ? branchesSettled.value.source
      : null,
    servicesSettled.status === 'fulfilled'
      ? servicesSettled.value.source
      : null,
    doctorsSettled.status === 'fulfilled' ? doctorsSettled.value.source : null,
    settingsSettled.status === 'fulfilled'
      ? settingsSettled.value.source
      : null,
  ]);

  const officialName = settings?.officialName ?? brand.officialName;
  const whatsappFallbacks: WhatsAppEnvFallbacks = {
    arjan: process.env.NEXT_PUBLIC_WHATSAPP_ARJAN,
    jumeirah: process.env.NEXT_PUBLIC_WHATSAPP_JUMEIRAH,
  };

  const normalizedHours = normalizeBranchHours(branch.hours);
  const whatsAppPhone = resolveBranchWhatsAppPhone(branch, whatsappFallbacks);
  const whatsAppHref = buildWhatsAppUrl({
    phone: whatsAppPhone,
    branchName: branch.name,
    message: home.hero.whatsappMessageTemplate,
  });
  const directionsHref = buildGoogleMapsDirectionsUrl({
    latitude: branch.map.latitude,
    longitude: branch.map.longitude,
    address: branch.address,
    branchName: `${officialName} ${branch.name}`,
  });

  const branchServices = filterServicesByBranch(services, branch.slug);
  const branchDoctors = filterDoctorsByBranch(doctors, branch.slug);
  const otherBranches = getOtherBranches(branches, branch.slug);

  return (
    <>
      {isSampleMode ? <SampleDataBanner copy={home.sampleBanner} /> : null}

      <section className="border-b border-border-subtle bg-surface-warm">
        <div className="mx-auto flex max-w-6xl flex-col gap-10 px-gutter py-16 sm:py-24">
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
              <li>
                <Link
                  href={SITE_ROUTES.locations}
                  className="transition-colors hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                >
                  {locations.breadcrumbLocations}
                </Link>
              </li>
              <li aria-hidden="true" className="text-border-strong">
                /
              </li>
              <li aria-current="page" className="text-ink-primary">
                {branch.name}
              </li>
            </ol>
          </nav>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex min-w-0 flex-col justify-between gap-8 lg:col-span-6">
              <div className="flex min-w-0 flex-col gap-6">
                <div className="flex flex-col gap-3">
                  <p className="text-xs font-medium tracking-[0.22em] text-brand-accent uppercase">
                    {locations.detail.eyebrowPrefix} · {brand.region}
                  </p>
                  <h1 className="text-overflow-safe font-serif text-4xl font-normal leading-[1.08] tracking-tight text-ink-primary sm:text-6xl">
                    {branch.name}
                  </h1>
                </div>

                <dl className="flex flex-col gap-5 border-t border-border-subtle pt-6 text-sm">
                  <div className="flex min-w-0 flex-col gap-1">
                    <dt className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase">
                      {locations.detail.addressLabel}
                    </dt>
                    <dd className="text-overflow-safe font-light leading-relaxed text-ink-secondary">
                      {branch.address}
                    </dd>
                  </div>

                  <div className="flex min-w-0 flex-col gap-1">
                    <dt className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase">
                      {locations.detail.hoursLabel}
                    </dt>
                    <dd className="text-overflow-safe font-light leading-relaxed text-ink-secondary">
                      {normalizedHours.length > 0 ? (
                        <ul className="flex flex-col gap-1">
                          {normalizedHours.map((entry, entryIndex) => (
                            <li
                              key={`${entry.days}-${entry.hours}-${entryIndex}`}
                            >
                              {entry.days && entry.hours
                                ? `${entry.days}: ${entry.hours}`
                                : entry.days || entry.hours}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        locations.detail.hoursFallback
                      )}
                    </dd>
                  </div>

                  <div className="flex min-w-0 flex-col gap-1">
                    <dt className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase">
                      {locations.detail.phonesLabel}
                    </dt>
                    <dd className="flex flex-wrap gap-x-5 gap-y-2">
                      {branch.phones.length > 0 ? (
                        branch.phones.map((phone) => {
                          const telHref = buildTelHref(phone);
                          if (!telHref) {
                            return (
                              <span
                                key={phone}
                                className="font-light text-ink-secondary"
                              >
                                {phone}
                              </span>
                            );
                          }

                          return (
                            <a
                              key={phone}
                              href={telHref}
                              className="font-normal text-ink-primary underline-offset-4 transition-colors hover:text-brand-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                            >
                              {phone}
                            </a>
                          );
                        })
                      ) : (
                        <span className="font-light text-ink-muted">
                          {locations.detail.phoneFallback}
                        </span>
                      )}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {whatsAppHref ? (
                  <a
                    href={whatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center justify-center rounded-pill bg-brand-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                  >
                    {locations.detail.whatsappCta}
                  </a>
                ) : (
                  <span
                    aria-disabled="true"
                    className="inline-flex min-h-11 cursor-not-allowed items-center justify-center rounded-pill border border-border-subtle bg-surface-muted px-6 py-2.5 text-xs font-medium tracking-[0.14em] text-ink-muted uppercase"
                  >
                    {locations.detail.whatsappUnavailable}
                  </span>
                )}

                {directionsHref ? (
                  <a
                    href={directionsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-pill border border-brand-primary/35 bg-surface-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:border-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                  >
                    <span>{locations.detail.directionsCta}</span>
                    <ExternalLinkIcon className="h-3.5 w-3.5 shrink-0" />
                  </a>
                ) : null}
              </div>
            </div>

            <div className="min-w-0 lg:col-span-6 lg:self-center">
              <DeferredMapEmbed
                branchName={branch.name}
                address={branch.address}
                embedUrl={branch.map.embedUrl}
                directionsUrl={directionsHref}
                copy={locations.map}
              />
            </div>
          </div>
        </div>
      </section>

      <BranchSpecialtiesSection
        branchName={branch.name}
        branchSlug={branch.slug}
        services={branchServices}
        hasError={hasServicesError}
        copy={locations.detail}
        servicesCopy={home.services}
        statesCopy={states}
      />

      <BranchDoctorsSection
        branchName={branch.name}
        branchSlug={branch.slug}
        doctors={branchDoctors}
        hasError={hasDoctorsError}
        copy={locations.detail}
        doctorsCopy={home.doctors}
        statesCopy={states}
      />

      {otherBranches.length > 0 ? (
        <section
          aria-labelledby="other-branch-heading"
          className="border-t border-border-subtle bg-surface-secondary"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-8 px-gutter py-16 sm:py-20">
            <div className="flex flex-col gap-2">
              <p className="text-xs font-medium tracking-[0.2em] text-brand-accent uppercase">
                {locations.detail.otherBranchEyebrow}
              </p>
              <h2
                id="other-branch-heading"
                className="text-overflow-safe font-serif text-3xl font-normal text-ink-primary sm:text-4xl"
              >
                {locations.detail.otherBranchHeading}
              </h2>
            </div>

            <div className="divide-y divide-border-subtle border-y border-border-subtle">
              {otherBranches.map((otherBranch) => (
                <div
                  key={otherBranch.id}
                  className="flex flex-col items-start justify-between gap-4 py-6 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 flex-col gap-1">
                    <h3 className="text-overflow-safe font-serif text-2xl font-normal text-ink-primary">
                      {otherBranch.name}
                    </h3>
                    <p className="text-overflow-safe text-sm font-light text-ink-secondary">
                      {otherBranch.address}
                    </p>
                  </div>

                  <Link
                    href={getLocationHref(otherBranch.slug)}
                    className="group inline-flex min-h-11 shrink-0 items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
                  >
                    <span>
                      {formatCopyTemplate(
                        locations.detail.otherBranchCtaTemplate,
                        { branch: otherBranch.name },
                      )}
                    </span>
                    <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </div>
              ))}
            </div>

            <div>
              <Link
                href={SITE_ROUTES.locations}
                className="inline-flex min-h-10 items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-muted uppercase transition-colors hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
              >
                <span>{locations.detail.allLocationsCta}</span>
                <ArrowRightIcon className="h-3.5 w-3.5 shrink-0" />
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      <FinalCtaSection
        branches={[branch]}
        whatsappMessageTemplate={home.hero.whatsappMessageTemplate}
        copy={home.finalCta}
        whatsappFallbacks={whatsappFallbacks}
      />
    </>
  );
}
