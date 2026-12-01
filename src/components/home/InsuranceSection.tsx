import Image from 'next/image';
import { ExternalLinkIcon, ShieldCheckIcon } from '@/components/ui/Icons';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatePanel } from '@/components/ui/StatePanel';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { Dictionary } from '@/i18n';
import { sanitizeHttpsUrl, type InsurancePartner } from '@/lib/cms';

export interface InsuranceSectionProps {
  readonly partners: readonly InsurancePartner[];
  readonly hasError: boolean;
  readonly tabbyUrl: string | null;
  readonly copy: Dictionary['home']['insurance'];
  readonly statesCopy: Dictionary['states'];
}

export function InsuranceSection({
  partners,
  hasError,
  tabbyUrl,
  copy,
  statesCopy,
}: InsuranceSectionProps) {
  const safeTabbyUrl = sanitizeHttpsUrl(tabbyUrl);

  return (
    <section
      id="insurance"
      aria-labelledby="insurance-heading"
      className="scroll-mt-24 border-b border-border-subtle bg-surface-secondary"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-gutter py-section lg:py-section-lg">
        <SectionHeading
          id="insurance-heading"
          eyebrow={copy.eyebrow}
          title={copy.heading}
          description={copy.intro}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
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
            ) : partners.length === 0 ? (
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
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {partners.map((partner) => {
                  const logoUrl = partner.logo?.url ?? null;

                  return (
                    <article
                      key={partner.id}
                      className="flex min-w-0 items-center gap-4 rounded-panel border border-border-subtle bg-surface-primary p-4 shadow-subtle"
                    >
                      {logoUrl ? (
                        <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-control bg-surface-secondary p-1.5">
                          <Image
                            src={logoUrl}
                            alt={partner.logo?.alt || partner.name}
                            fill
                            sizes="80px"
                            className="object-contain p-1"
                          />
                        </div>
                      ) : (
                        <div
                          aria-hidden="true"
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-control border border-border-subtle bg-surface-warm text-brand-primary"
                        >
                          <ShieldCheckIcon className="h-5 w-5" />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <h3 className="text-overflow-safe font-serif text-base font-semibold leading-snug text-brand-primary">
                          {partner.name}
                        </h3>
                        <p className="text-overflow-safe mt-0.5 text-xs leading-relaxed text-ink-muted">
                          {partner.coverageTier || copy.partnerCoverageFallback}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          <aside className="flex min-w-0 flex-col justify-between gap-5 rounded-card border border-border-subtle bg-surface-primary p-card shadow-card lg:col-span-5 sm:p-card-lg">
            <div className="flex flex-col gap-3">
              <div>
                <StatusBadge label={copy.tabbyBadge} tone="success" />
              </div>
              <h3 className="text-overflow-safe font-serif text-2xl font-semibold leading-snug text-brand-primary">
                {copy.tabbyTitle}
              </h3>
              <p className="text-overflow-safe text-sm leading-relaxed text-ink-secondary">
                {copy.tabbyDescription}
              </p>
            </div>

            {safeTabbyUrl ? (
              <div className="pt-1">
                <a
                  href={safeTabbyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-control border border-border-strong bg-surface-secondary px-4 py-2.5 text-sm font-semibold text-brand-primary transition-colors hover:border-brand-primary hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                >
                  <span>{copy.tabbyCta}</span>
                  <ExternalLinkIcon className="h-4 w-4 shrink-0" />
                </a>
              </div>
            ) : null}
          </aside>
        </div>
      </div>
    </section>
  );
}
