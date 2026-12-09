'use client';

import { useId, useState } from 'react';
import { ChevronDownIcon } from '@/components/ui/Icons';
import type { ServiceTreatmentItem } from '@/lib/cms';

export interface ServiceTreatmentsAccordionProps {
  readonly items: readonly ServiceTreatmentItem[];
}

export function ServiceTreatmentsAccordion({
  items,
}: ServiceTreatmentsAccordionProps) {
  const [openIndices, setOpenIndices] = useState<readonly number[]>([]);
  const baseId = useId();

  if (items.length === 0) {
    return null;
  }

  function toggleItem(index: number): void {
    setOpenIndices((previous) =>
      previous.includes(index)
        ? previous.filter((item) => item !== index)
        : [...previous, index],
    );
  }

  return (
    <ol className="divide-y divide-border-subtle border-y border-border-subtle">
      {items.map((item, index) => {
        const numberLabel = String(index + 1).padStart(2, '0');
        const paragraphs = item.description
          .split(/\n{2,}/)
          .map((paragraph) => paragraph.trim())
          .filter(Boolean);

        if (paragraphs.length === 0) {
          return (
            <li key={`${item.title}-${index}`} className="py-1">
              <h3 className="flex min-h-14 w-full items-baseline gap-4 py-4 text-start">
                <span
                  aria-hidden="true"
                  className="shrink-0 text-xs font-medium tracking-[0.16em] text-brand-accent"
                >
                  {numberLabel}
                </span>
                <span className="text-overflow-safe font-serif text-xl font-normal leading-snug text-ink-primary sm:text-2xl">
                  {item.title}
                </span>
              </h3>
            </li>
          );
        }

        const isOpen = openIndices.includes(index);
        const triggerId = `${baseId}-treatment-trigger-${index}`;
        const panelId = `${baseId}-treatment-panel-${index}`;

        return (
          <li key={`${item.title}-${index}`} className="py-1">
            <h3>
              <button
                id={triggerId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggleItem(index)}
                className="flex min-h-14 w-full touch-manipulation items-center justify-between gap-6 py-4 text-start transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
              >
                <span className="flex min-w-0 items-baseline gap-4">
                  <span
                    aria-hidden="true"
                    className="shrink-0 text-xs font-medium tracking-[0.16em] text-brand-accent"
                  >
                    {numberLabel}
                  </span>
                  <span className="text-overflow-safe font-serif text-xl font-normal leading-snug text-ink-primary sm:text-2xl">
                    {item.title}
                  </span>
                </span>
                <ChevronDownIcon
                  className={`h-4 w-4 shrink-0 text-brand-accent transition-transform duration-300 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </h3>

            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              hidden={!isOpen}
              className="pb-6 pe-8 ps-9 sm:ps-10"
            >
              <div className="flex flex-col gap-3">
                {paragraphs.map((paragraph, paragraphIndex) => (
                  <p
                    key={`${item.title}-paragraph-${paragraphIndex}`}
                    className="text-overflow-safe max-w-3xl text-sm font-light leading-relaxed text-ink-secondary sm:text-base"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
