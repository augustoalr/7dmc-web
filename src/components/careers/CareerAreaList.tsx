import type { CareerAreaItemCopy } from '@/i18n';

export interface CareerAreaListProps {
  readonly items: readonly CareerAreaItemCopy[];
}

export function CareerAreaList({ items }: CareerAreaListProps) {
  return (
    <ol className="divide-y divide-border-subtle border-y border-border-subtle">
      {items.map((area) => (
        <li
          key={area.id}
          className="grid grid-cols-1 gap-4 py-8 sm:py-10 md:grid-cols-12 md:items-baseline md:gap-8"
        >
          <div className="flex items-baseline gap-4 md:col-span-5">
            <span className="shrink-0 text-xs font-medium tracking-[0.18em] text-brand-accent">
              {area.index}
            </span>
            <h3 className="text-overflow-safe font-serif text-2xl font-normal leading-snug text-ink-primary sm:text-3xl">
              {area.title}
            </h3>
          </div>

          <div className="flex min-w-0 flex-col gap-2.5 md:col-span-7">
            <p className="text-overflow-safe text-sm font-light leading-relaxed text-ink-secondary sm:text-base">
              {area.description}
            </p>
            <p className="text-overflow-safe text-xs font-medium tracking-[0.14em] text-ink-muted uppercase">
              {area.requirementNote}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
