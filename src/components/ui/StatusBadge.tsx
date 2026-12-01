import type { StatusBadgeTone } from './statePanel.helpers';

export interface StatusBadgeProps {
  readonly label: string;
  readonly tone?: StatusBadgeTone;
}

const BADGE_TONE_CLASSES: Readonly<Record<StatusBadgeTone, string>> = {
  neutral: 'bg-surface-muted text-ink-secondary border-border-subtle',
  brand: 'bg-brand-primary text-ink-inverse border-brand-primary',
  info: 'bg-status-info-surface text-status-info border-status-info-border',
  success:
    'bg-status-success-surface text-status-success border-status-success-border',
  warning:
    'bg-status-warning-surface text-status-warning border-status-warning-border',
  danger:
    'bg-status-danger-surface text-status-danger border-status-danger-border',
};

export function StatusBadge({ label, tone = 'neutral' }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex max-w-full items-center truncate rounded-pill border px-3 py-1 text-xs font-semibold tracking-wide ${BADGE_TONE_CLASSES[tone]}`}
    >
      {label}
    </span>
  );
}
