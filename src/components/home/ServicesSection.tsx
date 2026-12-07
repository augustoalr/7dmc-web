import Image from 'next/image';
import Link from 'next/link';
import { formatCopyTemplate } from '@/components/locations/locations.helpers';
import { ArrowRightIcon } from '@/components/ui/Icons';
import { ParallaxFrame } from '@/components/ui/ParallaxFrame';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatePanel } from '@/components/ui/StatePanel';
import type { Dictionary } from '@/i18n';
import type { Service } from '@/lib/cms';
import { getServiceHref, SITE_ROUTES } from '@/lib/navigation';
import {
  computeHotspotObjectPosition,
  selectFeaturedServices,
} from './home.helpers';

export interface ServicesSectionProps {
  readonly services: readonly Service[];
  readonly hasError: boolean;
  readonly copy: Dictionary['home']['services'];
  readonly statesCopy: Dictionary['states'];
}

export function ServicesSection({
  services,
  hasError,
  copy,
  statesCopy,
}: ServicesSectionProps) {
  const featuredServices = selectFeaturedServices(services, 3);
  const exploreAllLabel =
    services.length > 0
      ? formatCopyTemplate(copy.exploreAllTemplate, { count: services.length })
      : copy.exploreAllCta;

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="scroll-mt-24 bg-surface-secondary"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-gutter py-20 sm:gap-16 sm:py-28">
        <ScrollReveal>
          <SectionHeading
            id="services-heading"
            eyebrow={copy.eyebrow}
            title={copy.heading}
            description={copy.intro}
          />
        </ScrollReveal>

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
          <>
            <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8 lg:gap-10">
              {featuredServices.map((service, index) => {
                const imageUrl = service.mainImage?.url ?? null;
                const serviceHref = getServiceHref(service.slug);

                return (
                  <ScrollReveal
                    key={service.id}
                    as="article"
                    delayMs={index * 100}
                    className="group flex min-w-0 flex-col gap-5"
                  >
                    <Link
                      href={serviceHref}
                      className="relative block aspect-[4/3] w-full overflow-hidden bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
                    >
                      {imageUrl ? (
                        <ParallaxFrame mode="frame" maxOffsetPx={14}>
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
                        </ParallaxFrame>
                      ) : (
                        <div
                          aria-hidden="true"
                          className="flex h-full w-full items-center justify-center bg-surface-warm px-6 text-center text-xs font-medium tracking-[0.2em] text-ink-muted uppercase"
                        >
                          {copy.placeholderCaption}
                        </div>
                      )}
                    </Link>

                    <div className="flex min-w-0 flex-col gap-2.5">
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
                          <span>{copy.exploreServiceCta}</span>
                          <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                        </Link>
                      </div>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>

            <div className="border-t border-border-subtle pt-8">
              <Link
                href={SITE_ROUTES.services}
                className="group inline-flex min-h-11 items-center gap-2.5 text-xs font-medium tracking-[0.18em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
              >
                <span>{exploreAllLabel}</span>
                <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
