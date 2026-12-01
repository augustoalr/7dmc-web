'use client';

import { useId, useState } from 'react';
import { ChevronDownIcon } from '@/components/ui/Icons';
import type { ServiceFaq } from '@/lib/cms';

export interface ServiceFaqAccordionProps {
  readonly faqs: readonly ServiceFaq[];
}

export function ServiceFaqAccordion({ faqs }: ServiceFaqAccordionProps) {
  const [openIndices, setOpenIndices] = useState<readonly number[]>([0]);
  const baseId = useId();

  if (faqs.length === 0) {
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
    <div className="divide-y divide-border-subtle border-y border-border-subtle">
      {faqs.map((faq, index) => {
        const isOpen = openIndices.includes(index);
        const triggerId = `${baseId}-faq-trigger-${index}`;
        const panelId = `${baseId}-faq-panel-${index}`;

        return (
          <div key={`${faq.question}-${index}`} className="py-1">
            <h3>
              <button
                id={triggerId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggleItem(index)}
                className="flex min-h-14 w-full items-center justify-between gap-6 py-4 text-start transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
              >
                <span className="text-overflow-safe font-serif text-xl font-normal leading-snug text-ink-primary sm:text-2xl">
                  {faq.question}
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
              className="pb-6 pe-8"
            >
              <p className="text-overflow-safe max-w-3xl text-sm font-light leading-relaxed text-ink-secondary sm:text-base">
                {faq.answer}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
