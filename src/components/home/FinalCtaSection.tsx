import { ClockIcon, PhoneIcon, WhatsAppIcon } from '@/components/ui/Icons';
import { SectionHeading } from '@/components/ui/SectionHeading';
import type { Dictionary } from '@/i18n';
import type { Branch } from '@/lib/cms';
import {
  buildTelHref,
  buildWhatsAppUrl,
  resolveBranchWhatsAppPhone,
  type WhatsAppEnvFallbacks,
} from '@/lib/contact/links';
import { formatPrimaryHours } from './home.helpers';

export interface FinalCtaSectionProps {
  readonly branches: readonly Branch[];
  readonly whatsappMessageTemplate: string;
  readonly copy: Dictionary['home']['finalCta'];
  readonly whatsappFallbacks?: WhatsAppEnvFallbacks;
}

export function FinalCtaSection({
  branches,
  whatsappMessageTemplate,
  copy,
  whatsappFallbacks,
}: FinalCtaSectionProps) {
  return (
    <section
      id="book-cta"
      aria-labelledby="final-cta-heading"
      className="scroll-mt-24 bg-brand-primary text-ink-inverse"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-gutter py-section lg:py-section-lg">
        <SectionHeading
          id="final-cta-heading"
          eyebrow={copy.eyebrow}
          title={copy.heading}
          description={copy.description}
          tone="inverse"
        />

        {branches.length === 0 ? (
          <p className="text-overflow-safe text-sm text-ink-inverse-muted">
            {copy.fallbackReceptionNote}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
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

              return (
                <div
                  key={branch.id}
                  className="flex min-w-0 flex-col justify-between gap-5 rounded-card border border-border-inverse bg-brand-surface p-card shadow-card"
                >
                  <div className="flex min-w-0 flex-col gap-2">
                    <p className="text-xs font-semibold tracking-widest text-ink-inverse-muted uppercase">
                      {copy.selectBranchLabel}
                    </p>
                    <h3 className="text-overflow-safe font-serif text-2xl font-semibold text-ink-inverse">
                      {branch.name}
                    </h3>
                    <p className="text-overflow-safe flex items-center gap-2 text-xs text-ink-inverse-muted">
                      <ClockIcon className="h-3.5 w-3.5 shrink-0 text-ink-inverse" />
                      <span>{hoursSummary}</span>
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    {whatsAppHref ? (
                      <a
                        href={whatsAppHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-control bg-surface-primary px-4 py-2.5 text-sm font-semibold text-brand-primary transition-colors hover:bg-surface-warm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-inverse"
                      >
                        <WhatsAppIcon className="h-4 w-4 shrink-0" />
                        <span>{copy.whatsappCta}</span>
                      </a>
                    ) : (
                      <span
                        aria-disabled="true"
                        className="inline-flex min-h-11 flex-1 cursor-not-allowed items-center justify-center gap-2 rounded-control border border-border-inverse bg-brand-primary px-4 py-2.5 text-sm font-semibold text-ink-inverse-muted"
                      >
                        <WhatsAppIcon className="h-4 w-4 shrink-0" />
                        <span>{copy.whatsappUnavailable}</span>
                      </span>
                    )}

                    {telHref && primaryPhone ? (
                      <a
                        href={telHref}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-border-inverse bg-brand-primary px-4 py-2.5 text-sm font-semibold text-ink-inverse transition-colors hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-inverse"
                      >
                        <PhoneIcon className="h-4 w-4 shrink-0" />
                        <span>
                          {copy.callCta} {primaryPhone}
                        </span>
                      </a>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
