import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRightIcon,
  ShieldCheckIcon,
  SparklesIcon,
  StethoscopeIcon,
} from '@/components/ui/Icons';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatePanel } from '@/components/ui/StatePanel';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { Dictionary } from '@/i18n';
import type { Service, ServiceCategory } from '@/lib/cms';
import { SITE_ROUTES } from '@/lib/navigation';
import {
  computeHotspotObjectPosition,
  formatBranchNames,
  selectFeaturedServices,
} from './home.helpers';

export interface ServicesSectionProps {
  readonly services: readonly Service[];
  readonly hasError: boolean;
  readonly copy: Dictionary['home']['services'];
  readonly statesCopy: Dictionary['states'];
}

function renderCategoryIcon(category: ServiceCategory) {
  switch (category) {
    case 'aesthetics':
      return <SparklesIcon className="h-5 w-5 text-brand-primary" />;
    case 'dental':
      return <ShieldCheckIcon className="h-5 w-5 text-brand-primary" />;
    case 'medical':
    default:
      return <StethoscopeIcon className="h-5 w-5 text-brand-primary" />;
  }
}

export function ServicesSection({
  services,
  hasError,
  copy,
  statesCopy,
}: ServicesSectionProps) {
  const featuredServices = selectFeaturedServices(services, 6);

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="scroll-mt-24 border-b border-border-subtle bg-surface-secondary"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-gutter py-section lg:py-section-lg">
        <SectionHeading
          id="services-heading"
          eyebrow={copy.eyebrow}
          title={copy.heading}
          description={copy.intro}
        />

        {hasError ? (
          <StatePanel
            variant="error"
            headingAs="h3"
            badgeLabel={copy.errorBadge}
            title={copy.errorTitle}
            description={copy.errorDescription}
            fallbackTitle={statesCopy.fallbackTitle}
            fallbackDescription={statesCopy.fallbackDescription}
          />
        ) : featuredServices.length === 0 ? (
          <StatePanel
            variant="empty"
            headingAs="h3"
            badgeLabel={copy.emptyBadge}
            title={copy.emptyTitle}
            description={copy.emptyDescription}
            fallbackTitle={statesCopy.fallbackTitle}
            fallbackDescription={statesCopy.fallbackDescription}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredServices.map((service) => {
              const categoryLabel = copy.categoryLabels[service.category];
              const branchLabel = formatBranchNames(
                service.branches,
                copy.allBranchesLabel,
              );
              const visibleTreatments = service.treatments.slice(0, 3);
              const imageUrl = service.mainImage?.url ?? null;

              return (
                <article
                  key={service.id}
                  className="flex min-w-0 flex-col overflow-hidden rounded-card border border-border-subtle bg-surface-primary shadow-card"
                >
                  {imageUrl ? (
                    <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-border-subtle bg-surface-muted">
                      <Image
                        src={imageUrl}
                        alt={service.mainImage?.alt || service.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover"
                        style={{
                          objectPosition: computeHotspotObjectPosition(
                            service.mainImage?.hotspot,
                          ),
                        }}
                      />
                    </div>
                  ) : (
                    <div
                      aria-hidden="true"
                      className="flex items-center justify-between border-b border-border-subtle bg-surface-warm px-card py-4"
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-panel border border-border-subtle bg-surface-primary shadow-subtle">
                        {renderCategoryIcon(service.category)}
                      </span>
                      <span className="text-xs font-medium tracking-wider text-ink-muted uppercase">
                        {copy.placeholderCaption}
                      </span>
                    </div>
                  )}

                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-5 p-card">
                    <div className="flex min-w-0 flex-col gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge label={categoryLabel} tone="info" />
                        {service.featured ? (
                          <StatusBadge
                            label={copy.featuredBadge}
                            tone="neutral"
                          />
                        ) : null}
                      </div>

                      <h3 className="text-overflow-safe font-serif text-xl font-semibold leading-snug text-brand-primary">
                        {service.title}
                      </h3>

                      <p className="text-overflow-safe text-sm leading-relaxed text-ink-secondary">
                        {service.summary}
                      </p>

                      {visibleTreatments.length > 0 ? (
                        <div className="flex flex-col gap-1.5 pt-1">
                          <p className="text-xs font-semibold tracking-wider text-ink-muted uppercase">
                            {copy.treatmentsLabel}
                          </p>
                          <ul className="flex flex-wrap gap-1.5">
                            {visibleTreatments.map((treatment) => (
                              <li
                                key={treatment}
                                className="text-overflow-safe rounded-control border border-border-subtle bg-surface-secondary px-2.5 py-1 text-xs font-medium text-ink-secondary"
                              >
                                {treatment}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </div>

                    <div className="flex flex-col gap-3 border-t border-border-subtle pt-4">
                      <p className="text-overflow-safe text-xs text-ink-muted">
                        <span className="font-semibold text-ink-secondary">
                          {copy.availableAtLabel}:{' '}
                        </span>
                        {branchLabel}
                      </p>

                      <Link
                        href={SITE_ROUTES.book}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-primary transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                      >
                        <span>{copy.bookCta}</span>
                        <ArrowRightIcon className="h-4 w-4 shrink-0" />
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
