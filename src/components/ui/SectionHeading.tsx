import type { ReactNode } from 'react';

export interface SectionHeadingProps {
  readonly id: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly description?: string;
  readonly accessory?: ReactNode;
  readonly tone?: 'default' | 'inverse';
  readonly align?: 'start' | 'center';
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  accessory,
  tone = 'default',
  align = 'start',
}: SectionHeadingProps) {
  const isInverse = tone === 'inverse';
  const isCentered = align === 'center';

  return (
    <div
      className={`flex flex-col gap-4 ${
        isCentered
          ? 'items-center text-center'
          : 'sm:flex-row sm:items-end sm:justify-between'
      }`}
    >
      <div
        className={`flex min-w-0 max-w-2xl flex-col gap-3 ${
          isCentered ? 'items-center' : ''
        }`}
      >
        <p
          className={`text-overflow-safe text-xs font-medium tracking-[0.2em] uppercase ${
            isInverse ? 'text-ink-inverse-muted' : 'text-brand-accent'
          }`}
        >
          {eyebrow}
        </p>
        <h2
          id={id}
          className={`text-overflow-safe font-serif text-3xl font-normal leading-[1.12] tracking-tight sm:text-5xl ${
            isInverse ? 'text-ink-inverse' : 'text-ink-primary'
          }`}
        >
          {title}
        </h2>
        {description ? (
          <p
            className={`text-overflow-safe text-sm font-light leading-relaxed sm:text-base ${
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
