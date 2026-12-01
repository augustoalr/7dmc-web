import { ShieldCheckIcon } from '@/components/ui/Icons';
import type { Dictionary } from '@/i18n';
import type { Branch } from '@/lib/cms';
import type { WhatsAppEnvFallbacks } from '@/lib/contact/links';
import { HeroBranchSelector } from './HeroBranchSelector';

export interface HeroSectionProps {
  readonly branches: readonly Branch[];
  readonly hasBranchesError: boolean;
  readonly copy: Dictionary['home']['hero'];
  readonly statesCopy: Dictionary['states'];
  readonly whatsappFallbacks?: WhatsAppEnvFallbacks;
}

export function HeroSection({
  branches,
  hasBranchesError,
  copy,
  statesCopy,
  whatsappFallbacks,
}: HeroSectionProps) {
  return (
    <section
      aria-labelledby="hero-heading"
      className="border-b border-border-subtle bg-surface-warm"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-gutter py-10 sm:py-14 lg:grid-cols-12 lg:gap-10 lg:py-20">
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-7">
          <p className="text-overflow-safe text-xs font-semibold tracking-widest text-brand-accent uppercase">
            {copy.eyebrow}
          </p>

          <h1
            id="hero-heading"
            className="text-overflow-safe font-serif text-3xl font-semibold leading-tight tracking-tight text-brand-primary sm:text-5xl"
          >
            {copy.headline}
          </h1>

          <p className="text-overflow-safe max-w-xl text-base leading-relaxed text-ink-secondary sm:text-lg">
            {copy.subheadline}
          </p>

          <ul className="flex flex-wrap gap-2 pt-1">
            {copy.trustSignals.map((signal) => (
              <li
                key={signal}
                className="inline-flex items-center gap-1.5 rounded-pill border border-border-subtle bg-surface-primary px-3 py-1.5 text-xs font-medium text-ink-secondary shadow-subtle"
              >
                <ShieldCheckIcon className="h-3.5 w-3.5 shrink-0 text-brand-accent" />
                <span>{signal}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0 lg:col-span-5">
          <HeroBranchSelector
            branches={branches}
            hasError={hasBranchesError}
            copy={copy}
            statesCopy={statesCopy}
            whatsappFallbacks={whatsappFallbacks}
          />
        </div>
      </div>
    </section>
  );
}
