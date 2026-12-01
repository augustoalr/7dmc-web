import Link from 'next/link';
import { DoctorCard } from '@/components/doctors/DoctorCard';
import { ArrowRightIcon } from '@/components/ui/Icons';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatePanel } from '@/components/ui/StatePanel';
import type { Dictionary } from '@/i18n';
import type { Doctor } from '@/lib/cms';
import { getDoctorsByBranchHref } from '@/lib/navigation';
import { formatCopyTemplate } from './locations.helpers';

const MAX_VISIBLE_BRANCH_DOCTORS = 6;

export interface BranchDoctorsSectionProps {
  readonly branchName: string;
  readonly branchSlug: string;
  readonly doctors: readonly Doctor[];
  readonly hasError: boolean;
  readonly copy: Dictionary['locations']['detail'];
  readonly doctorsCopy: Dictionary['home']['doctors'];
  readonly statesCopy: Dictionary['states'];
}

export function BranchDoctorsSection({
  branchName,
  branchSlug,
  doctors,
  hasError,
  copy,
  doctorsCopy,
  statesCopy,
}: BranchDoctorsSectionProps) {
  const heading = formatCopyTemplate(copy.doctorsHeadingTemplate, {
    branch: branchName,
  });
  const viewAllBranchLabel = formatCopyTemplate(copy.doctorsViewAllTemplate, {
    branch: branchName,
  });
  const visibleDoctors = doctors.slice(0, MAX_VISIBLE_BRANCH_DOCTORS);

  return (
    <section
      aria-labelledby="branch-doctors-heading"
      className="bg-surface-primary"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-gutter py-16 sm:gap-16 sm:py-24">
        <SectionHeading
          id="branch-doctors-heading"
          eyebrow={copy.doctorsEyebrow}
          title={heading}
          description={copy.doctorsIntro}
        />

        {hasError ? (
          <StatePanel
            variant="error"
            headingAs="h3"
            badgeLabel={copy.doctorsErrorBadge}
            title={copy.doctorsErrorTitle}
            description={copy.doctorsErrorDescription}
            fallbackTitle={statesCopy.fallbackTitle}
            fallbackDescription={statesCopy.fallbackDescription}
          />
        ) : visibleDoctors.length === 0 ? (
          <StatePanel
            variant="empty"
            headingAs="h3"
            badgeLabel={copy.doctorsEmptyBadge}
            title={copy.doctorsEmptyTitle}
            description={copy.doctorsEmptyDescription}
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
                  portraitAltPrefix={doctorsCopy.portraitAltPrefix}
                  showLanguages
                />
              ))}
            </div>

            <div className="border-t border-border-subtle pt-8">
              <Link
                href={getDoctorsByBranchHref(branchSlug)}
                className="group inline-flex min-h-11 items-center gap-2.5 text-xs font-medium tracking-[0.18em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
              >
                <span>{viewAllBranchLabel}</span>
                <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
