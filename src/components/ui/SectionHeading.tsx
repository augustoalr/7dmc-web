import type { ReactNode } from 'react';

export interface SectionHeadingProps {
  readonly id: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly description?: string;
  readonly accessory?: ReactNode;
  readonly tone?: 'default' | 'inverse';
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  accessory,
  tone = 'default',
}: SectionHeadingProps) {
  const isInverse = tone === 'inverse';

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex min-w-0 max-w-2xl flex-col gap-2">
        <p
          className={`text-overflow-safe text-xs font-semibold tracking-widest uppercase ${
            isInverse ? 'text-ink-inverse-muted' : 'text-brand-accent'
          }`}
        >
          {eyebrow}
        </p>
        <h2
          id={id}
          className={`text-overflow-safe font-serif text-2xl font-semibold leading-tight tracking-tight sm:text-3xl ${
            isInverse ? 'text-ink-inverse' : 'text-brand-primary'
          }`}
        >
          {title}
        </h2>
        {description ? (
          <p
            className={`text-overflow-safe text-sm leading-relaxed sm:text-base ${
              isInverse ? 'text-ink-inverse-muted' : 'text-ink-secondary'
            }`}
          >
            {description}
          </p>
        ) : null}
      </div>

      {accessory ? (
        <div className="shrink-0 sm:pb-1">{accessory}</div>
      ) : null}
    </div>
  );
}
