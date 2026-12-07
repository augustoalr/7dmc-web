import Link from 'next/link';
import { formatBranchNames } from '@/components/home/home.helpers';
import { formatCopyTemplate } from '@/components/locations/locations.helpers';
import { ArrowRightIcon } from '@/components/ui/Icons';
import type { Service } from '@/lib/cms';
import { buildBookingIntentHref, getServiceHref } from '@/lib/navigation';

const MAX_VISIBLE_TREATMENT_CHIPS = 3;

export interface ServiceDirectoryCardProps {
  readonly service: Service;
  readonly categoryLabel: string;
  readonly selectedBranch: string;
  readonly availableAtFallback: string;
  readonly viewSpecialtyCta: string;
  readonly bookSpecialtyCta: string;
  readonly moreTreatmentsTemplate: string;
}

export function ServiceDirectoryCard({
  service,
  categoryLabel,
  selectedBranch,
  availableAtFallback,
  viewSpecialtyCta,
  bookSpecialtyCta,
  moreTreatmentsTemplate,
}: ServiceDirectoryCardProps) {
  const serviceHref = getServiceHref(service.slug);
  const bookingHref = buildBookingIntentHref({
    service: service.slug,
    branch: selectedBranch !== 'all' ? selectedBranch : undefined,
  });
  const branchSummary = formatBranchNames(
    service.branches,
    availableAtFallback,
  );

  const visibleTreatments = service.treatments.slice(
    0,
    MAX_VISIBLE_TREATMENT_CHIPS,
  );
  const remainingTreatmentsCount = Math.max(
    0,
    service.treatments.length - MAX_VISIBLE_TREATMENT_CHIPS,
  );

  return (
    <article className="group flex min-w-0 flex-col justify-between gap-4 rounded-panel border border-border-subtle bg-surface-primary p-5 transition-colors hover:border-border-strong hover:bg-surface-secondary/50 sm:p-6">
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium tracking-[0.16em] uppercase">
          <span className="text-brand-accent">{categoryLabel}</span>
          <span aria-hidden="true" className="text-border-strong">
            ·
          </span>
          <span className="text-overflow-safe text-ink-muted">
            {branchSummary}
          </span>
        </div>

        <h3 className="text-overflow-safe font-serif text-2xl font-normal leading-snug text-ink-primary">
          <Link
            href={serviceHref}
            className="transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
          >
            {service.title}
          </Link>
        </h3>

        <p className="text-overflow-safe line-clamp-2 text-sm font-light leading-relaxed text-ink-secondary">
          {service.summary}
        </p>

        {visibleTreatments.length > 0 ? (
          <ul className="flex flex-wrap gap-1.5 pt-1">
            {visibleTreatments.map((treatment) => (
              <li
                key={treatment}
                className="text-overflow-safe max-w-full rounded-pill border border-border-subtle bg-surface-warm/70 px-2.5 py-1 text-xs font-normal text-ink-secondary"
              >
                {treatment}
              </li>
            ))}
            {remainingTreatmentsCount > 0 ? (
              <li className="rounded-pill border border-border-subtle/80 bg-surface-secondary px-2.5 py-1 text-xs font-medium text-ink-muted">
                {formatCopyTemplate(moreTreatmentsTemplate, {
                  count: remainingTreatmentsCount,
                })}
              </li>
            ) : null}
          </ul>
        ) : null}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border-subtle/70 pt-4">
        <Link
          href={serviceHref}
          className="inline-flex min-h-10 items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
        >
          <span>{viewSpecialtyCta}</span>
          <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180" />
        </Link>

        <Link
          href={bookingHref}
          className="inline-flex min-h-9 shrink-0 items-center justify-center rounded-pill border border-brand-primary/35 px-4 py-1.5 text-xs font-medium tracking-[0.14em] text-brand-primary uppercase transition-colors hover:border-brand-primary hover:bg-brand-primary hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
        >
          {bookSpecialtyCta}
        </Link>
      </div>
    </article>
  );
}
