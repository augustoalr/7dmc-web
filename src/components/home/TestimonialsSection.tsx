import { QuoteIcon } from '@/components/ui/Icons';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { Dictionary } from '@/i18n';

export interface TestimonialsSectionProps {
  readonly isSampleMode: boolean;
  readonly copy: Dictionary['home']['testimonials'];
}

export function TestimonialsSection({
  isSampleMode,
  copy,
}: TestimonialsSectionProps) {
  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="scroll-mt-24 border-b border-border-subtle bg-surface-primary"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-gutter py-section lg:py-section-lg">
        <SectionHeading
          id="testimonials-heading"
          eyebrow={copy.eyebrow}
          title={copy.heading}
          description={copy.intro}
          accessory={
            isSampleMode ? (
              <StatusBadge label={copy.illustrativeBadge} tone="warning" />
            ) : undefined
          }
        />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {copy.items.map((item) => (
            <figure
              key={item.id}
              className="flex min-w-0 flex-col justify-between gap-5 rounded-card border border-border-subtle bg-surface-warm p-card shadow-subtle"
            >
              <div className="flex flex-col gap-3">
                <QuoteIcon className="h-5 w-5 text-brand-accent" />
                <blockquote className="text-overflow-safe text-sm leading-relaxed text-ink-primary">
                  “{item.quote}”
                </blockquote>
              </div>

              <figcaption className="border-t border-border-subtle pt-3">
                <p className="text-overflow-safe text-sm font-semibold text-brand-primary">
                  {item.patientName}
                </p>
                <p className="text-overflow-safe mt-0.5 text-xs text-ink-muted">
                  {item.visitContext} · {item.branchLabel}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
