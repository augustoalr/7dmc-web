import Image from 'next/image';
import Link from 'next/link';
import { computeHotspotObjectPosition } from '@/components/home/home.helpers';
import { partitionFeaturedPhotoServices } from '@/components/services/services.helpers';
import { ArrowRightIcon } from '@/components/ui/Icons';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatePanel } from '@/components/ui/StatePanel';
import type { Dictionary } from '@/i18n';
import type { Service } from '@/lib/cms';
import { getServiceHref, getServicesByBranchHref } from '@/lib/navigation';
import { formatCopyTemplate } from './locations.helpers';

export interface BranchSpecialtiesSectionProps {
  readonly branchName: string;
  readonly branchSlug: string;
  readonly services: readonly Service[];
  readonly hasError: boolean;
  readonly copy: Dictionary['locations']['detail'];
  readonly servicesCopy: Dictionary['home']['services'];
  readonly statesCopy: Dictionary['states'];
}

export function BranchSpecialtiesSection({
  branchName,
  branchSlug,
  services,
  hasError,
  copy,
  servicesCopy,
  statesCopy,
}: BranchSpecialtiesSectionProps) {
  const heading = formatCopyTemplate(copy.specialtiesHeadingTemplate, {
    branch: branchName,
  });
  const exploreAllBranchLabel = formatCopyTemplate(
    copy.specialtiesExploreAllTemplate,
    { branch: branchName },
  );

  const { featuredWithPhotos, directoryServices } =
    partitionFeaturedPhotoServices(services, 3);

  return (
    <section
      aria-labelledby="branch-specialties-heading"
      className="bg-surface-secondary"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-gutter py-16 sm:gap-16 sm:py-24">
        <SectionHeading
          id="branch-specialties-heading"
          eyebrow={copy.specialtiesEyebrow}
          title={heading}
          description={copy.specialtiesIntro}
        />

        {hasError ? (
          <StatePanel
            variant="error"
            headingAs="h3"
            badgeLabel={copy.specialtiesErrorBadge}
            title={copy.specialtiesErrorTitle}
            description={copy.specialtiesErrorDescription}
            fallbackTitle={statesCopy.fallbackTitle}
            fallbackDescription={statesCopy.fallbackDescription}
          />
        ) : services.length === 0 ? (
          <StatePanel
            variant="empty"
            headingAs="h3"
            badgeLabel={copy.specialtiesEmptyBadge}
            title={copy.specialtiesEmptyTitle}
            description={copy.specialtiesEmptyDescription}
            fallbackTitle={statesCopy.fallbackTitle}
            fallbackDescription={statesCopy.fallbackDescription}
          />
        ) : (
          <div className="flex flex-col gap-14">
            {featuredWithPhotos.length > 0 ? (
              <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8 lg:gap-10">
                {featuredWithPhotos.map((service) => {
                  const imageUrl = service.mainImage?.url ?? null;
                  const serviceHref = getServiceHref(service.slug);

                  return (
                    <article
                      key={service.id}
                      className="group flex min-w-0 flex-col gap-5"
                    >
                      {imageUrl ? (
                        <Link
                          href={serviceHref}
                          className="relative block aspect-[4/3] w-full overflow-hidden bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
                        >
                          <Image
                            src={imageUrl}
                            alt={service.mainImage?.alt || service.title}
                            fill
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                            style={{
                              objectPosition: computeHotspotObjectPosition(
                                service.mainImage?.hotspot,
                              ),
                            }}
                          />
                        </Link>
                      ) : null}

                      <div className="flex min-w-0 flex-col gap-2.5">
                        <p className="text-xs font-medium tracking-[0.16em] text-brand-accent uppercase">
                          {servicesCopy.categoryLabels[service.category]}
                        </p>

                        <h3 className="text-overflow-safe font-serif text-2xl font-normal leading-snug text-ink-primary sm:text-3xl">
                          <Link
                            href={serviceHref}
                            className="transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
                          >
                            {service.title}
                          </Link>
                        </h3>

                        <p className="text-overflow-safe text-sm font-light leading-relaxed text-ink-secondary">
                          {service.summary}
                        </p>

                        <div className="pt-1">
                          <Link
                            href={serviceHref}
                            className="inline-flex min-h-10 items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
                          >
                            <span>{copy.specialtiesViewServiceCta}</span>
                            <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : null}

            {directoryServices.length > 0 ? (
              <div className="flex flex-col gap-6">
                {featuredWithPhotos.length > 0 ? (
                  <p className="text-xs font-medium tracking-[0.2em] text-brand-accent uppercase">
                    {copy.specialtiesMoreHeading}
                  </p>
                ) : null}

                <ul className="grid grid-cols-1 border-t border-border-subtle sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-3 lg:gap-x-12">
                  {directoryServices.map((service) => {
                    const serviceHref = getServiceHref(service.slug);

                    return (
                      <li
                        key={service.id}
                        className="group flex min-w-0 flex-col justify-between gap-3 border-b border-border-subtle py-6"
                      >
                        <div className="flex min-w-0 flex-col gap-1.5">
                          <p className="text-xs font-medium tracking-[0.16em] text-brand-accent uppercase">
                            {servicesCopy.categoryLabels[service.category]}
                          </p>
                          <h3 className="text-overflow-safe font-serif text-xl font-normal leading-snug text-ink-primary sm:text-2xl">
                            <Link
                              href={serviceHref}
                              className="transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
                            >
                              {service.title}
                            </Link>
                          </h3>
                          <p className="text-overflow-safe text-sm font-light leading-relaxed text-ink-secondary">
                            {service.summary}
                          </p>
                        </div>

                        <div>
                          <Link
                            href={serviceHref}
                            className="inline-flex min-h-10 items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
                          >
                            <span>{copy.specialtiesViewServiceCta}</span>
                            <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                          </Link>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}

            <div className="pt-2">
              <Link
                href={getServicesByBranchHref(branchSlug)}
                className="group inline-flex min-h-11 items-center gap-2.5 text-xs font-medium tracking-[0.18em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
              >
                <span>{exploreAllBranchLabel}</span>
                <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
