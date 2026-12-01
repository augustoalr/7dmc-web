import { StatusBadge } from './StatusBadge';

export interface BranchCardProps {
  readonly name: string;
  readonly cityLabel: string;
  readonly focus: string;
}

export function BranchCard({ name, cityLabel, focus }: BranchCardProps) {
  return (
    <article className="min-w-0 overflow-hidden rounded-card border border-border-subtle bg-surface-primary p-card shadow-card">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <h3 className="text-overflow-safe font-serif text-xl font-semibold text-brand-primary">
          {name}
        </h3>
        <StatusBadge label={cityLabel} tone="neutral" />
      </div>
      <p className="text-overflow-safe mt-3 text-sm leading-relaxed text-ink-secondary">
        {focus}
      </p>
    </article>
  );
}
