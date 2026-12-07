import Image from 'next/image';
import { ParallaxFrame } from '@/components/ui/ParallaxFrame';
import type { Dictionary } from '@/i18n';
import type { Branch } from '@/lib/cms';
import type { WhatsAppEnvFallbacks } from '@/lib/contact/links';
import { EDITORIAL_ASSETS } from '@/lib/media/assets';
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
      className="relative flex min-h-[82vh] items-center overflow-hidden bg-surface-warm sm:min-h-[88vh]"
    >
      <ParallaxFrame mode="background" maxOffsetPx={22}>
        <Image
          src={EDITORIAL_ASSETS.heroClinic}
          alt={copy.imageAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover object-right"
        />
      </ParallaxFrame>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-surface-primary/90 via-surface-primary/70 to-surface-primary/10 sm:from-surface-primary/85 sm:via-surface-primary/55 sm:to-transparent"
      />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-gutter py-16 sm:py-24">
        <div className="flex max-w-xl min-w-0 flex-col gap-6">
          <p className="text-overflow-safe text-xs font-normal tracking-[0.14em] text-ink-secondary sm:text-sm">
            {copy.eyebrow}
          </p>

          <h1
            id="hero-heading"
            className="text-overflow-safe font-serif text-5xl font-normal leading-[1.05] tracking-tight text-ink-primary sm:text-6xl lg:text-7xl"
          >
            {copy.headline}
          </h1>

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
