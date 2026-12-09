import { SparklesIcon } from '@/components/ui/Icons';
import type { Dictionary } from '@/i18n';

export interface BookingSummaryAsideProps {
  readonly branchName: string | null;
  readonly offerTitle: string | null;
  readonly serviceTitle: string | null;
  readonly doctorName: string | null;
  readonly preferredDate: string;
  readonly timeSlotLabel: string | null;
  readonly whatsAppUrl: string | null;
  readonly copy: Dictionary['bookingPage']['summary'];
}

export function BookingSummaryAside({
  branchName,
  offerTitle,
  serviceTitle,
  doctorName,
  preferredDate,
  timeSlotLabel,
  whatsAppUrl,
  copy,
}: BookingSummaryAsideProps) {
  const scheduleDisplay =
    preferredDate && timeSlotLabel
      ? `${preferredDate} · ${timeSlotLabel}`
      : preferredDate || timeSlotLabel || copy.notSelectedYet;

  return (
    <aside
      aria-label={copy.heading}
      className="flex min-w-0 flex-col gap-8 border-t border-border-subtle pt-10 lg:border-s lg:border-t-0 lg:ps-10 lg:pt-0"
    >
      <div className="flex flex-col gap-2">
        <p className="text-xs font-medium tracking-[0.2em] text-brand-accent uppercase">
          {copy.eyebrow}
        </p>
        <h2 className="font-serif text-2xl font-normal text-ink-primary">
          {copy.heading}
        </h2>
      </div>

      <dl className="flex flex-col divide-y divide-border-subtle border-y border-border-subtle">
        <div className="flex flex-col gap-1 py-4">
          <dt className="text-xs font-medium tracking-[0.16em] text-ink-muted uppercase">
            {copy.branchLabel}
          </dt>
          <dd className="text-overflow-safe text-sm font-medium text-ink-primary">
            {branchName ?? copy.notSelectedYet}
          </dd>
        </div>

        {offerTitle ? (
          <div className="flex flex-col gap-2 py-4">
            <dt className="text-xs font-medium tracking-[0.16em] text-ink-muted uppercase">
              {copy.offerLabel}
            </dt>
            <dd className="min-w-0">
              <span className="inline-flex max-w-full items-center gap-1.5 rounded-control border border-brand-accent/40 bg-brand-primary px-3 py-1.5 text-xs font-medium text-ink-inverse">
                <SparklesIcon className="h-3.5 w-3.5 shrink-0 text-surface-warm" />
                <span className="text-overflow-safe">{offerTitle}</span>
              </span>
            </dd>
          </div>
        ) : null}

        <div className="flex flex-col gap-1 py-4">
          <dt className="text-xs font-medium tracking-[0.16em] text-ink-muted uppercase">
            {copy.specialtyLabel}
          </dt>
          <dd className="text-overflow-safe text-sm text-ink-primary">
            {serviceTitle ?? copy.notSelectedYet}
          </dd>
        </div>

        <div className="flex flex-col gap-1 py-4">
          <dt className="text-xs font-medium tracking-[0.16em] text-ink-muted uppercase">
            {copy.doctorLabel}
          </dt>
          <dd className="text-overflow-safe text-sm text-ink-primary">
            {doctorName ?? copy.anySpecialist}
          </dd>
        </div>

        <div className="flex flex-col gap-1 py-4">
          <dt className="text-xs font-medium tracking-[0.16em] text-ink-muted uppercase">
            {copy.scheduleLabel}
          </dt>
          <dd className="text-overflow-safe text-sm text-ink-primary">
            {scheduleDisplay}
          </dd>
        </div>
      </dl>

      <div className="flex flex-col gap-4 bg-surface-warm p-6">
        <p className="text-overflow-safe text-xs font-medium tracking-[0.14em] text-ink-secondary uppercase">
          {copy.whatsappPrompt}
        </p>

        {whatsAppUrl ? (
          <a
            href={whatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center rounded-pill border border-brand-primary px-6 py-2.5 text-center text-xs font-medium tracking-[0.16em] text-brand-primary uppercase transition-colors hover:bg-brand-primary hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
          >
            {copy.whatsappCta}
          </a>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex min-h-11 cursor-not-allowed items-center justify-center rounded-pill border border-border-subtle bg-surface-muted px-6 py-2.5 text-center text-xs font-medium tracking-[0.14em] text-ink-muted uppercase"
          >
            {copy.whatsappUnavailable}
          </span>
        )}
      </div>
    </aside>
  );
}
