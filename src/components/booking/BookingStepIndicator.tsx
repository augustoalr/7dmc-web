import type { Dictionary } from '@/i18n';
import type { BookingStep } from './booking.helpers';

export interface BookingStepIndicatorProps {
  readonly currentStep: BookingStep;
  readonly canVisitStep2: boolean;
  readonly canVisitStep3: boolean;
  readonly onSelectStep: (step: BookingStep) => void;
  readonly copy: Dictionary['bookingPage']['steps'];
}

export function BookingStepIndicator({
  currentStep,
  canVisitStep2,
  canVisitStep3,
  onSelectStep,
  copy,
}: BookingStepIndicatorProps) {
  const steps: ReadonlyArray<{
    readonly step: BookingStep;
    readonly number: string;
    readonly label: string;
    readonly enabled: boolean;
  }> = [
    {
      step: 1,
      number: copy.branchNumber,
      label: copy.branchLabel,
      enabled: true,
    },
    {
      step: 2,
      number: copy.careNumber,
      label: copy.careLabel,
      enabled: canVisitStep2,
    },
    {
      step: 3,
      number: copy.scheduleNumber,
      label: copy.scheduleLabel,
      enabled: canVisitStep2 && canVisitStep3,
    },
  ];

  return (
    <nav aria-label={copy.navAriaLabel} className="border-b border-border-subtle">
      <ol className="grid grid-cols-1 gap-2 pb-4 sm:grid-cols-3 sm:gap-6 sm:pb-0">
        {steps.map((item) => {
          const isCurrent = currentStep === item.step;
          const isCompleted = currentStep > item.step && item.enabled;

          return (
            <li key={item.step} className="min-w-0">
              <button
                type="button"
                disabled={!item.enabled}
                aria-current={isCurrent ? 'step' : undefined}
                onClick={() => onSelectStep(item.step)}
                className={`flex min-h-11 w-full items-center gap-3 border-b-2 pb-3 text-start transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent disabled:cursor-not-allowed disabled:opacity-45 ${
                  isCurrent
                    ? 'border-brand-primary text-ink-primary'
                    : isCompleted
                      ? 'border-border-strong text-ink-secondary hover:border-brand-accent hover:text-ink-primary'
                      : 'border-transparent text-ink-muted'
                }`}
              >
                <span className="font-serif text-lg font-normal text-brand-accent">
                  {item.number}
                </span>
                <span className="text-overflow-safe text-xs font-medium tracking-[0.16em] uppercase">
                  {item.label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
