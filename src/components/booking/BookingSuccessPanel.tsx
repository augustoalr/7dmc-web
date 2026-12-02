import type { Dictionary } from '@/i18n';

export interface BookingSuccessPanelProps {
  readonly referenceId: string;
  readonly branchName: string;
  readonly whatsAppUrl: string | null;
  readonly onReset: () => void;
  readonly copy: Dictionary['bookingPage']['feedback'];
}

export function BookingSuccessPanel({
  referenceId,
  branchName,
  whatsAppUrl,
  onReset,
  copy,
}: BookingSuccessPanelProps) {
  return (
    <section
      role="status"
      aria-live="polite"
      className="flex min-w-0 flex-col gap-6 border border-status-success-border bg-status-success-surface p-8 sm:p-10"
    >
      <div className="flex flex-col gap-3">
        <p className="text-xs font-medium tracking-[0.2em] text-status-success uppercase">
          {copy.successBadge} · {branchName}
        </p>
        <h2 className="text-overflow-safe font-serif text-3xl font-normal leading-tight text-ink-primary sm:text-4xl">
          {copy.successHeading}
        </h2>
        <p className="text-overflow-safe max-w-xl text-sm font-light leading-relaxed text-ink-secondary sm:text-base">
          {copy.successDescription}
        </p>
      </div>

      <div className="flex flex-col gap-1 border-y border-status-success-border py-4">
        <span className="text-xs font-medium tracking-[0.18em] text-status-success uppercase">
          {copy.referenceLabel}
        </span>
        <span className="text-overflow-safe font-mono text-base font-semibold tracking-wider text-ink-primary">
          {referenceId}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        {whatsAppUrl ? (
          <a
            href={whatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center rounded-pill bg-brand-primary px-7 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
          >
            {copy.successWhatsAppCta}
          </a>
        ) : null}

        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-11 items-center justify-center rounded-pill border border-brand-primary px-7 py-2.5 text-xs font-medium tracking-[0.16em] text-brand-primary uppercase transition-colors hover:bg-brand-primary hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
        >
          {copy.bookAnotherCta}
        </button>
      </div>
    </section>
  );
}
