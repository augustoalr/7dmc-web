import {
  ClockIcon,
  ExternalLinkIcon,
  MapPinIcon,
  PhoneIcon,
  WhatsAppIcon,
} from '@/components/ui/Icons';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatePanel } from '@/components/ui/StatePanel';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { Dictionary } from '@/i18n';
import type { Branch } from '@/lib/cms';
import {
  buildGoogleMapsDirectionsUrl,
  buildTelHref,
  buildWhatsAppUrl,
  resolveBranchWhatsAppPhone,
  type WhatsAppEnvFallbacks,
} from '@/lib/contact/links';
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
      className="scroll-mt-24 border-b border-border-subtle bg-surface-primary"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-gutter py-section lg:py-section-lg">
        <SectionHeading
          id="locations-heading"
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
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {branches.map((branch) => {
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

              return (
                <article
                  key={branch.id}
                  className="flex min-w-0 flex-col justify-between gap-6 rounded-card border border-border-subtle bg-surface-secondary p-card shadow-card sm:p-card-lg"
                >
                  <div className="flex min-w-0 flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-overflow-safe font-serif text-2xl font-semibold text-brand-primary">
                        {branch.name}
                      </h3>
                      <StatusBadge label={copy.openDailyBadge} tone="neutral" />
                    </div>

                    <dl className="flex flex-col gap-3 text-sm">
                      <div className="flex min-w-0 items-start gap-3">
                        <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-accent" />
                        <div className="min-w-0">
                          <dt className="text-xs font-semibold tracking-wider text-ink-muted uppercase">
                            {copy.addressLabel}
                          </dt>
                          <dd className="text-overflow-safe mt-0.5 leading-relaxed text-ink-secondary">
                            {branch.address}
                          </dd>
                        </div>
                      </div>

                      <div className="flex min-w-0 items-start gap-3">
                        <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-accent" />
                        <div className="min-w-0">
                          <dt className="text-xs font-semibold tracking-wider text-ink-muted uppercase">
                            {copy.hoursLabel}
                          </dt>
                          <dd className="text-overflow-safe mt-0.5 text-ink-secondary">
                            {hoursSummary}
                          </dd>
                        </div>
                      </div>

                      {primaryPhone && telHref ? (
                        <div className="flex min-w-0 items-start gap-3">
                          <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-accent" />
                          <div className="min-w-0">
                            <dt className="text-xs font-semibold tracking-wider text-ink-muted uppercase">
                              {copy.phoneLabel}
                            </dt>
                            <dd className="mt-0.5">
                              <a
                                href={telHref}
                                className="font-semibold text-brand-primary underline-offset-4 hover:text-brand-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                              >
                                {primaryPhone}
                              </a>
                            </dd>
                          </div>
                        </div>
                      ) : null}
                    </dl>
                  </div>

                  <div className="flex flex-wrap gap-2.5 border-t border-border-subtle pt-4">
                    {whatsAppHref ? (
                      <a
                        href={whatsAppHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-control bg-brand-primary px-4 py-2 text-sm font-semibold text-ink-inverse shadow-subtle transition-colors hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                      >
                        <WhatsAppIcon className="h-4 w-4 shrink-0" />
                        <span>{copy.whatsappCta}</span>
                      </a>
                    ) : (
                      <span
                        aria-disabled="true"
                        className="inline-flex min-h-11 flex-1 cursor-not-allowed items-center justify-center gap-2 rounded-control border border-border-subtle bg-surface-muted px-4 py-2 text-sm font-semibold text-ink-muted"
                      >
                        <WhatsAppIcon className="h-4 w-4 shrink-0" />
                        <span>{copy.whatsappUnavailable}</span>
                      </span>
                    )}

                    {telHref ? (
                      <a
                        href={telHref}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-border-strong bg-surface-primary px-4 py-2 text-sm font-semibold text-brand-primary transition-colors hover:border-brand-primary hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                      >
                        <PhoneIcon className="h-4 w-4 shrink-0" />
                        <span>{copy.callCta}</span>
                      </a>
                    ) : null}

                    {directionsHref ? (
                      <a
                        href={directionsHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-control border border-border-subtle bg-surface-primary px-3.5 py-2 text-sm font-medium text-ink-secondary transition-colors hover:border-border-strong hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                      >
                        <span>{copy.directionsCta}</span>
                        <ExternalLinkIcon className="h-3.5 w-3.5 shrink-0" />
                      </a>
                    ) : null}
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
