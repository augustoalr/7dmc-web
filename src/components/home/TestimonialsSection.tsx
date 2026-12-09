import { ExternalLinkIcon, QuoteIcon, StarIcon } from '@/components/ui/Icons';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import type { Dictionary } from '@/i18n';
import { sanitizeHttpsUrl } from '@/lib/cms';

const FIVE_STAR_INDICES = [1, 2, 3, 4, 5] as const;

export interface TestimonialsSectionProps {
  readonly copy: Dictionary['home']['testimonials'];
}

function FiveStarRow({ ariaLabel }: { readonly ariaLabel: string }) {
  return (
    <div className="inline-flex shrink-0 items-center gap-0.5 text-brand-accent">
      <span className="sr-only">{ariaLabel}</span>
      {FIVE_STAR_INDICES.map((starIndex) => (
        <StarIcon key={starIndex} className="h-3.5 w-3.5 shrink-0" />
      ))}
    </div>
  );
}

export function TestimonialsSection({ copy }: TestimonialsSectionProps) {
  if (copy.items.length === 0) {
    return null;
  }

  const safeGoogleReviewsUrl = sanitizeHttpsUrl(copy.googleReviewsUrl);

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="scroll-mt-24 border-t border-border-subtle bg-surface-warm"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-gutter py-20 sm:gap-14 sm:py-24">
        <ScrollReveal>
          <SectionHeading
            id="testimonials-heading"
            eyebrow={copy.eyebrow}
            title={copy.heading}
            description={copy.intro}
            accessory={
              <div className="inline-flex max-w-full items-center gap-2.5 rounded-pill border border-border-subtle bg-surface-primary px-4 py-2 text-xs font-medium tracking-[0.14em] text-ink-secondary uppercase shadow-subtle">
                <FiveStarRow ariaLabel={copy.fiveStarsAriaLabel} />
                <span className="text-overflow-safe">
                  {copy.verifiedSourceLabel}
                </span>
              </div>
            }
          />
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {copy.items.map((item, index) => (
            <ScrollReveal
              key={item.id}
              delayMs={index * 80}
              className="h-full"
            >
              <article className="flex h-full min-w-0 flex-col justify-between gap-5 rounded-panel border border-border-subtle bg-surface-primary p-6 shadow-subtle sm:p-8">
                <div className="flex min-w-0 flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <FiveStarRow ariaLabel={copy.fiveStarsAriaLabel} />
                    <span className="text-overflow-safe text-xs font-medium tracking-[0.16em] text-brand-accent uppercase">
                      {item.visitContext}
                    </span>
                  </div>

                  <div className="flex min-w-0 flex-col gap-2.5">
                    <QuoteIcon className="h-5 w-5 shrink-0 text-brand-accent/40" />
                    <blockquote className="text-overflow-safe font-serif text-lg font-normal leading-relaxed text-ink-primary sm:text-xl">
                      “{item.quote}”
                    </blockquote>
                  </div>
                </div>

                <footer className="border-t border-border-subtle pt-4">
                  <p className="text-overflow-safe text-sm font-medium text-ink-primary">
                    {item.patientName}
                  </p>
                  <p className="text-overflow-safe mt-0.5 text-xs font-light tracking-[0.12em] text-ink-muted uppercase">
                    {item.branchLabel}
                  </p>
                </footer>
              </article>
            </ScrollReveal>
          ))}
        </div>

        {safeGoogleReviewsUrl ? (
          <div className="pt-2">
            <a
              href={safeGoogleReviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-brand-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-brand-primary uppercase transition-colors hover:bg-brand-primary hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            >
              <span>{copy.readMoreGoogleCta}</span>
              <ExternalLinkIcon className="h-3.5 w-3.5 shrink-0 rtl:-scale-x-100" />
            </a>
          </div>
        ) : null}
      </div>
    </section>
  );
}
