import Image from 'next/image';
import { GlobeIcon, MapPinIcon } from '@/components/ui/Icons';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatePanel } from '@/components/ui/StatePanel';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { Dictionary } from '@/i18n';
import type { Doctor } from '@/lib/cms';
import {
  computeHotspotObjectPosition,
  formatBranchNames,
  getDoctorInitials,
} from './home.helpers';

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
  const visibleDoctors = doctors.slice(0, 4);

  return (
    <section
      id="doctors"
      aria-labelledby="doctors-heading"
      className="scroll-mt-24 border-b border-border-subtle bg-surface-primary"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-gutter py-section lg:py-section-lg">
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
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {visibleDoctors.map((doctor) => {
              const photoUrl = doctor.photo?.url ?? null;
              const initials = getDoctorInitials(doctor.name);
              const branchNames = formatBranchNames(
                doctor.branches,
                copy.allBranchesLabel,
              );

              return (
                <article
                  key={doctor.id}
                  className="flex min-w-0 flex-col gap-5 rounded-card border border-border-subtle bg-surface-secondary p-card shadow-card sm:flex-row sm:items-start"
                >
                  <div className="shrink-0">
                    {photoUrl ? (
                      <div className="relative h-28 w-28 overflow-hidden rounded-panel border border-border-subtle bg-surface-muted sm:h-32 sm:w-32">
                        <Image
                          src={photoUrl}
                          alt={
                            doctor.photo?.alt ||
                            `${copy.portraitAltPrefix} ${doctor.name}`
                          }
                          fill
                          sizes="128px"
                          className="object-cover"
                          style={{
                            objectPosition: computeHotspotObjectPosition(
                              doctor.photo?.hotspot,
                              '50% 25%',
                            ),
                          }}
                        />
                      </div>
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex h-24 w-24 items-center justify-center rounded-panel border border-border-subtle bg-surface-warm font-serif text-2xl font-semibold tracking-tight text-brand-primary shadow-subtle sm:h-28 sm:w-28"
                      >
                        {initials}
                      </div>
                    )}
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col gap-3">
                    <div className="min-w-0">
                      <h3 className="text-overflow-safe font-serif text-xl font-semibold leading-snug text-brand-primary">
                        {doctor.name}
                      </h3>
                      <p className="text-overflow-safe mt-0.5 text-sm font-medium text-brand-accent">
                        {doctor.role}
                      </p>
                    </div>

                    {doctor.specialties.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {doctor.specialties.map((specialty) => (
                          <StatusBadge
                            key={specialty.id}
                            label={specialty.title}
                            tone="neutral"
                          />
                        ))}
                      </div>
                    ) : null}

                    {doctor.bio ? (
                      <p className="text-overflow-safe text-sm leading-relaxed text-ink-secondary">
                        {doctor.bio}
                      </p>
                    ) : null}

                    <dl className="flex flex-wrap gap-x-5 gap-y-2 border-t border-border-subtle pt-3 text-xs text-ink-muted">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <MapPinIcon className="h-3.5 w-3.5 shrink-0 text-brand-accent" />
                        <dt className="sr-only">{copy.branchesLabel}</dt>
                        <dd className="text-overflow-safe font-medium text-ink-secondary">
                          {branchNames}
                        </dd>
                      </div>

                      {doctor.languages.length > 0 ? (
                        <div className="flex min-w-0 items-center gap-1.5">
                          <GlobeIcon className="h-3.5 w-3.5 shrink-0 text-brand-accent" />
                          <dt className="sr-only">{copy.languagesLabel}</dt>
                          <dd className="text-overflow-safe">
                            {doctor.languages.join(' · ')}
                          </dd>
                        </div>
                      ) : null}
                    </dl>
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
