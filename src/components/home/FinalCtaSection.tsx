import Link from 'next/link';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import type { Dictionary } from '@/i18n';
import type { Branch } from '@/lib/cms';
import {
  buildWhatsAppUrl,
  resolveBranchWhatsAppPhone,
  type WhatsAppEnvFallbacks,
} from '@/lib/contact/links';
import { buildBookingIntentHref, SITE_ROUTES } from '@/lib/navigation';
import { resolveActiveBranch } from './home.helpers';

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
  const defaultBranch = resolveActiveBranch(branches);
  const whatsAppHref = defaultBranch
    ? buildWhatsAppUrl({
        phone: resolveBranchWhatsAppPhone(defaultBranch, whatsappFallbacks),
        branchName: defaultBranch.name,
        message: whatsappMessageTemplate,
      })
    : null;

  return (
    <section
      id="book-cta"
      aria-labelledby="final-cta-heading"
      className="scroll-mt-24 bg-brand-primary text-ink-inverse"
    >
      <ScrollReveal
        delayMs={80}
        className="mx-auto flex max-w-4xl flex-col items-center gap-8 px-gutter py-24 text-center sm:py-32"
      >
        <p className="text-overflow-safe text-xs font-medium tracking-[0.22em] text-ink-inverse-muted uppercase">
          {copy.eyebrow}
        </p>

        <h2
          id="final-cta-heading"
          className="text-overflow-safe font-serif text-4xl font-normal leading-[1.1] tracking-tight text-ink-inverse sm:text-5xl lg:text-6xl"
        >
          {copy.heading}
        </h2>

        <p className="text-overflow-safe max-w-xl text-sm font-light leading-relaxed text-ink-inverse-muted sm:text-base">
          {copy.description}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href={
              branches.length === 1 && defaultBranch
                ? buildBookingIntentHref({ branch: defaultBranch.slug })
                : SITE_ROUTES.book
            }
            className="inline-flex min-h-12 items-center justify-center rounded-pill bg-surface-primary px-8 py-3 text-xs font-medium tracking-[0.16em] text-brand-primary uppercase transition-colors hover:bg-surface-warm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-inverse"
          >
            {copy.bookCta}
          </Link>

          {whatsAppHref ? (
            <a
              href={whatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center rounded-pill border border-ink-inverse/40 px-8 py-3 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:border-ink-inverse hover:bg-ink-inverse hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-inverse"
            >
              {copy.whatsappCta}
            </a>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex min-h-12 cursor-not-allowed items-center justify-center rounded-pill border border-border-inverse px-8 py-3 text-xs font-medium tracking-[0.16em] text-ink-inverse-muted uppercase"
            >
              {copy.whatsappUnavailable}
            </span>
          )}
        </div>
      </ScrollReveal>
    </section>
  );
}
