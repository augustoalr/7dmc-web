import Image from 'next/image';
import {
  computeHotspotObjectPosition,
  getDoctorInitials,
} from '@/components/home/home.helpers';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatePanel } from '@/components/ui/StatePanel';
import type { Dictionary } from '@/i18n';
import type { Doctor } from '@/lib/cms';
import { formatCopyTemplate } from './locations.helpers';

export interface BranchDoctorsSectionProps {
  readonly branchName: string;
  readonly doctors: readonly Doctor[];
  readonly hasError: boolean;
  readonly copy: Dictionary['locations']['detail'];
  readonly doctorsCopy: Dictionary['home']['doctors'];
  readonly statesCopy: Dictionary['states'];
}

export function BranchDoctorsSection({
  branchName,
  doctors,
  hasError,
  copy,
  doctorsCopy,
  statesCopy,
}: BranchDoctorsSectionProps) {
  const heading = formatCopyTemplate(copy.doctorsHeadingTemplate, {
    branch: branchName,
  });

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
        ) : doctors.length === 0 ? (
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
          <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doctor) => {
              const photoUrl = doctor.photo?.url ?? null;
              const initials = getDoctorInitials(doctor.name);

              return (
                <article
                  key={doctor.id}
                  className="group flex min-w-0 flex-col gap-4"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden border-b border-border-subtle bg-surface-primary">
                    {photoUrl ? (
                      <Image
                        src={photoUrl}
                        alt={
                          doctor.photo?.alt ||
                          `${doctorsCopy.portraitAltPrefix} ${doctor.name}`
                        }
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                        style={{
                          objectPosition: computeHotspotObjectPosition(
                            doctor.photo?.hotspot,
                            '50% 10%',
                          ),
                        }}
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex h-full w-full items-center justify-center bg-surface-warm font-serif text-4xl font-normal tracking-tight text-ink-primary"
                      >
                        {initials}
                      </div>
                    )}
                  </div>

                  <div className="flex min-w-0 flex-col gap-1">
                    <h3 className="text-overflow-safe font-serif text-2xl font-normal leading-snug text-ink-primary">
                      {doctor.name}
                    </h3>
                    <p className="text-overflow-safe text-xs font-normal tracking-[0.14em] text-ink-muted uppercase">
                      {doctor.role}
                    </p>
                    {doctor.languages.length > 0 ? (
                      <p className="text-overflow-safe pt-0.5 text-xs font-light text-ink-secondary">
                        {doctor.languages.join(' · ')}
                      </p>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
