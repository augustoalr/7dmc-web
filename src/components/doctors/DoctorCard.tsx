import Image from 'next/image';
import Link from 'next/link';
import {
  computeHotspotObjectPosition,
  formatBranchNames,
  getDoctorInitials,
} from '@/components/home/home.helpers';
import { ArrowRightIcon } from '@/components/ui/Icons';
import type { Doctor } from '@/lib/cms';
import { getDoctorHref } from '@/lib/navigation';

export interface DoctorCardProps {
  readonly doctor: Doctor;
  readonly portraitAltPrefix: string;
  readonly showBranches?: boolean;
  readonly availableAtFallback?: string;
  readonly showLanguages?: boolean;
  readonly viewProfileLabel?: string;
  readonly headingAs?: 'h2' | 'h3';
}

export function DoctorCard({
  doctor,
  portraitAltPrefix,
  showBranches = false,
  availableAtFallback = '',
  showLanguages = false,
  viewProfileLabel,
  headingAs = 'h3',
}: DoctorCardProps) {
  const HeadingTag = headingAs;
  const doctorHref = getDoctorHref(doctor.slug);
  const photoUrl = doctor.photo?.url ?? null;
  const initials = getDoctorInitials(doctor.name);
  const branchSummary = showBranches
    ? formatBranchNames(doctor.branches, availableAtFallback)
    : '';

  return (
    <article className="group flex min-w-0 flex-col gap-4">
      <Link
        href={doctorHref}
        aria-label={doctor.name}
        className="relative block aspect-[4/5] w-full overflow-hidden border-b border-border-subtle bg-surface-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
      >
        {photoUrl ? (
          <Image
            src={photoUrl}
            alt={doctor.photo?.alt || `${portraitAltPrefix} ${doctor.name}`}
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
      </Link>

      <div className="flex min-w-0 flex-col gap-1.5">
        <HeadingTag className="text-overflow-safe font-serif text-2xl font-normal leading-snug text-ink-primary">
          <Link
            href={doctorHref}
            className="transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
          >
            {doctor.name}
          </Link>
        </HeadingTag>

        <p className="text-overflow-safe text-xs font-normal tracking-[0.14em] text-ink-muted uppercase">
          {doctor.role}
        </p>

        {showBranches && branchSummary ? (
          <p className="text-overflow-safe pt-0.5 text-xs font-medium tracking-[0.12em] text-brand-accent uppercase">
            {branchSummary}
          </p>
        ) : null}

        {showLanguages && doctor.languages.length > 0 ? (
          <p className="text-overflow-safe text-xs font-light text-ink-secondary">
            {doctor.languages.join(' · ')}
          </p>
        ) : null}

        {viewProfileLabel ? (
          <div className="pt-1.5">
            <Link
              href={doctorHref}
              className="inline-flex min-h-10 items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
            >
              <span>{viewProfileLabel}</span>
              <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        ) : null}
      </div>
    </article>
  );
}
