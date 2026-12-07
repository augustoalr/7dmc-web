import Link from 'next/link';
import { formatCopyTemplate } from '@/components/locations/locations.helpers';
import { ArrowRightIcon } from '@/components/ui/Icons';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatePanel } from '@/components/ui/StatePanel';
import type { Dictionary } from '@/i18n';
import type { Doctor } from '@/lib/cms';
import { SITE_ROUTES } from '@/lib/navigation';
import { DoctorsCarouselClient } from './DoctorsCarouselClient';

export interface DoctorsSectionProps {
  readonly doctors: readonly Doctor[];
  readonly hasError: boolean;
  readonly copy: Dictionary['home']['doctors'];
  readonly statesCopy: Dictionary['states'];
}

export function DoctorsSection({
  doctors,
  hasError,
  copy,
  statesCopy,
}: DoctorsSectionProps) {
  const activeDoctors = doctors.filter((doctor) => doctor.active !== false);
  const meetAllLabel =
    activeDoctors.length > 0
      ? formatCopyTemplate(copy.meetAllTemplate, { count: activeDoctors.length })
      : copy.meetAllCta;

  return (
    <section
      id="doctors"
      aria-labelledby="doctors-heading"
      className="scroll-mt-24 bg-surface-primary"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-gutter py-20 sm:gap-16 sm:py-28">
        <ScrollReveal>
          <SectionHeading
            id="doctors-heading"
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
        ) : activeDoctors.length === 0 ? (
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
            <ScrollReveal delayMs={100}>
              <DoctorsCarouselClient
                doctors={activeDoctors}
                portraitAltPrefix={copy.portraitAltPrefix}
                copy={copy}
              />
            </ScrollReveal>

            <div className="border-t border-border-subtle pt-8">
              <Link
                href={SITE_ROUTES.doctors}
                className="group inline-flex min-h-11 items-center gap-2.5 text-xs font-medium tracking-[0.18em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
              >
                <span>{meetAllLabel}</span>
                <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
