import Image from 'next/image';
import Link from 'next/link';
import { computeHotspotObjectPosition } from '@/components/home/home.helpers';
import { ArrowRightIcon } from '@/components/ui/Icons';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatePanel } from '@/components/ui/StatePanel';
import type { Dictionary } from '@/i18n';
import type { Service } from '@/lib/cms';
import { SITE_ROUTES } from '@/lib/navigation';
import { formatCopyTemplate } from './locations.helpers';

export interface BranchSpecialtiesSectionProps {
  readonly branchName: string;
  readonly services: readonly Service[];
  readonly hasError: boolean;
  readonly copy: Dictionary['locations']['detail'];
  readonly servicesCopy: Dictionary['home']['services'];
  readonly statesCopy: Dictionary['states'];
}

export function BranchSpecialtiesSection({
  branchName,
  services,
  hasError,
  copy,
  servicesCopy,
  statesCopy,
}: BranchSpecialtiesSectionProps) {
  const heading = formatCopyTemplate(copy.specialtiesHeadingTemplate, {
    branch: branchName,
  });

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
          <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8 lg:gap-10">
            {services.map((service) => {
              const imageUrl = service.mainImage?.url ?? null;

              return (
                <article
                  key={service.id}
                  className="group flex min-w-0 flex-col gap-5"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-muted">
                    {imageUrl ? (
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
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex h-full w-full items-center justify-center bg-surface-warm px-6 text-center text-xs font-medium tracking-[0.2em] text-ink-muted uppercase"
                      >
                        {servicesCopy.placeholderCaption}
                      </div>
                    )}
                  </div>

                  <div className="flex min-w-0 flex-col gap-2.5">
                    <p className="text-xs font-medium tracking-[0.16em] text-brand-accent uppercase">
                      {servicesCopy.categoryLabels[service.category]}
                    </p>

                    <h3 className="text-overflow-safe font-serif text-2xl font-normal leading-snug text-ink-primary sm:text-3xl">
                      {service.title}
                    </h3>

                    <p className="text-overflow-safe text-sm font-light leading-relaxed text-ink-secondary">
                      {service.summary}
                    </p>

                    <div className="pt-1">
                      <Link
                        href={SITE_ROUTES.book}
                        className="inline-flex min-h-10 items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
                      >
                        <span>{servicesCopy.bookCta}</span>
                        <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
