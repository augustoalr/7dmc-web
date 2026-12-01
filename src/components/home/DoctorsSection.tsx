import Image from 'next/image';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatePanel } from '@/components/ui/StatePanel';
import type { Dictionary } from '@/i18n';
import type { Doctor } from '@/lib/cms';
import {
  computeHotspotObjectPosition,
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
  const visibleDoctors = doctors.slice(0, 6);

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
          <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {visibleDoctors.map((doctor) => {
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
                          `${copy.portraitAltPrefix} ${doctor.name}`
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
