import Link from 'next/link';
import { DoctorCard } from '@/components/doctors/DoctorCard';
import { formatCopyTemplate } from '@/components/locations/locations.helpers';
import { ArrowRightIcon } from '@/components/ui/Icons';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatePanel } from '@/components/ui/StatePanel';
import type { Dictionary } from '@/i18n';
import type { Doctor } from '@/lib/cms';
import { SITE_ROUTES } from '@/lib/navigation';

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
  const visibleDoctors = doctors.slice(0, 6);
  const meetAllLabel =
    doctors.length > 0
      ? formatCopyTemplate(copy.meetAllTemplate, { count: doctors.length })
      : copy.meetAllCta;

  return (
    <section
      id="doctors"
      aria-labelledby="doctors-heading"
      className="scroll-mt-24 bg-surface-primary"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-gutter py-20 sm:gap-16 sm:py-28">
        <SectionHeading
          id="doctors-heading"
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
        ) : visibleDoctors.length === 0 ? (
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
            <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {visibleDoctors.map((doctor) => (
                <DoctorCard
                  key={doctor.id}
                  doctor={doctor}
                  portraitAltPrefix={copy.portraitAltPrefix}
                />
              ))}
            </div>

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
