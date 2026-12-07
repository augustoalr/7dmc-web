import Link from 'next/link';
import { ArrowRightIcon, ExternalLinkIcon } from '@/components/ui/Icons';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatePanel } from '@/components/ui/StatePanel';
import type { Dictionary } from '@/i18n';
import type { Branch } from '@/lib/cms';
import {
  buildGoogleMapsDirectionsUrl,
  buildTelHref,
  buildWhatsAppUrl,
  resolveBranchWhatsAppPhone,
  type WhatsAppEnvFallbacks,
} from '@/lib/contact/links';
import { getLocationHref } from '@/lib/navigation';
import { formatPrimaryHours } from './home.helpers';

export interface LocationsSectionProps {
  readonly branches: readonly Branch[];
  readonly hasError: boolean;
  readonly officialName: string;
  readonly whatsappMessageTemplate: string;
  readonly copy: Dictionary['home']['locations'];
  readonly statesCopy: Dictionary['states'];
  readonly whatsappFallbacks?: WhatsAppEnvFallbacks;
}

export function LocationsSection({
  branches,
  hasError,
  officialName,
  whatsappMessageTemplate,
  copy,
  statesCopy,
  whatsappFallbacks,
}: LocationsSectionProps) {
  return (
    <section
      id="locations"
      aria-labelledby="locations-heading"
      className="scroll-mt-24 bg-surface-secondary"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-gutter py-20 sm:gap-16 sm:py-28">
        <ScrollReveal>
          <SectionHeading
            id="locations-heading"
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
        ) : branches.length === 0 ? (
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
          <div className="grid grid-cols-1 divide-y divide-border-subtle border-y border-border-subtle md:grid-cols-2 md:divide-x md:divide-y-0">
            {branches.map((branch, index) => {
              const primaryPhone = branch.phones[0] ?? null;
              const telHref = buildTelHref(primaryPhone);
              const hoursSummary = formatPrimaryHours(
                branch.hours,
                copy.hoursFallback,
              );
              const whatsAppPhone = resolveBranchWhatsAppPhone(
                branch,
                whatsappFallbacks,
              );
              const whatsAppHref = buildWhatsAppUrl({
                phone: whatsAppPhone,
                branchName: branch.name,
                message: whatsappMessageTemplate,
              });
              const directionsHref = buildGoogleMapsDirectionsUrl({
                latitude: branch.map.latitude,
                longitude: branch.map.longitude,
                address: branch.address,
                branchName: `${officialName} ${branch.name}`,
              });

              const columnPadding =
                index === 0
                  ? 'py-10 md:pe-12 lg:pe-16'
                  : 'py-10 md:ps-12 lg:ps-16';

              return (
                <ScrollReveal
                  key={branch.id}
                  as="article"
                  delayMs={index * 120}
                  className={`flex min-w-0 flex-col justify-between gap-8 ${columnPadding}`}
                >
                  <div className="flex min-w-0 flex-col gap-6">
                    <h3 className="text-overflow-safe font-serif text-3xl font-normal text-ink-primary sm:text-4xl">
                      {branch.name}
                    </h3>

                    <dl className="flex flex-col gap-5 text-sm">
                      <div className="flex min-w-0 flex-col gap-1">
                        <dt className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase">
                          {copy.addressLabel}
                        </dt>
                        <dd className="text-overflow-safe font-light leading-relaxed text-ink-secondary">
                          {branch.address}
                        </dd>
                      </div>

                      <div className="flex min-w-0 flex-col gap-1">
                        <dt className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase">
                          {copy.hoursLabel}
                        </dt>
                        <dd className="text-overflow-safe font-light text-ink-secondary">
                          {hoursSummary}
                        </dd>
                      </div>

                      {primaryPhone && telHref ? (
                        <div className="flex min-w-0 flex-col gap-1">
                          <dt className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase">
                            {copy.phoneLabel}
                          </dt>
                          <dd>
                            <a
                              href={telHref}
                              className="font-normal text-ink-primary underline-offset-4 transition-colors hover:text-brand-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                            >
                              {primaryPhone}
                            </a>
                          </dd>
                        </div>
                      ) : null}
                    </dl>
                  </div>

                  <div className="flex flex-col gap-5 pt-2">
                    <div className="flex flex-wrap items-center gap-3">
                      {whatsAppHref ? (
                        <a
                          href={whatsAppHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center justify-center rounded-pill bg-brand-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                        >
                          {copy.whatsappCta}
                        </a>
                      ) : (
                        <span
                          aria-disabled="true"
                          className="inline-flex min-h-11 cursor-not-allowed items-center justify-center rounded-pill border border-border-subtle bg-surface-muted px-6 py-2.5 text-xs font-medium tracking-[0.14em] text-ink-muted uppercase"
                        >
                          {copy.whatsappUnavailable}
                        </span>
                      )}

                      {directionsHref ? (
                        <a
                          href={directionsHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-pill border border-brand-primary/35 px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:border-brand-primary hover:bg-surface-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                        >
                          <span>{copy.directionsCta}</span>
                          <ExternalLinkIcon className="h-3.5 w-3.5 shrink-0" />
                        </a>
                      ) : null}
                    </div>

                    <div>
                      <Link
                        href={getLocationHref(branch.slug)}
                        className="group inline-flex min-h-10 items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
                      >
                        <span>{copy.exploreBranchCta}</span>
                        <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
