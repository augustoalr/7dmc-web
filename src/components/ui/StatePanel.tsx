import type { ReactNode } from 'react';
import { StatusBadge } from './StatusBadge';
import {
  resolveStatePanelConfig,
  type StatePanelVariant,
} from './statePanel.helpers';

export type StatePanelHeadingTag = 'h2' | 'h3' | 'h4';

export interface StatePanelProps {
  readonly variant: StatePanelVariant;
  readonly title?: string;
  readonly description?: string;
  readonly badgeLabel?: string;
  readonly fallbackTitle: string;
  readonly fallbackDescription: string;
  readonly headingAs?: StatePanelHeadingTag;
  readonly action?: ReactNode;
}

export function StatePanel({
  variant,
  title,
  description,
  badgeLabel,
  fallbackTitle,
  fallbackDescription,
  headingAs = 'h3',
  action,
}: StatePanelProps) {
  const HeadingTag = headingAs;
  const config = resolveStatePanelConfig({
    variant,
    title,
    description,
    fallbackTitle,
    fallbackDescription,
  });

  return (
    <section
      role={config.role}
      aria-live={config.ariaLive}
      aria-busy={config.ariaBusy}
      className={`min-w-0 overflow-hidden rounded-panel border p-card shadow-subtle ${config.containerClassName}`}
    >
      <div className="flex min-w-0 flex-col gap-3">
        {badgeLabel ? (
          <div className="flex min-w-0 items-center">
            <StatusBadge label={badgeLabel} tone={config.badgeTone} />
          </div>
        ) : null}

        <HeadingTag
          className={`text-overflow-safe font-serif text-lg font-semibold leading-snug ${config.titleClassName}`}
        >
          {config.displayTitle}
        </HeadingTag>

        <p
          className={`text-overflow-safe text-sm leading-relaxed ${config.descriptionClassName}`}
        >
          {config.displayDescription}
        </p>

        {config.showSkeleton ? (
          <div aria-hidden="true" className="flex flex-col gap-2 pt-1">
            <div className="h-3 w-3/4 animate-pulse rounded-control bg-surface-muted" />
            <div className="h-3 w-1/2 animate-pulse rounded-control bg-surface-muted" />
          </div>
        ) : null}

        {action ? <div className="pt-1">{action}</div> : null}
      </div>
    </section>
  );
}
