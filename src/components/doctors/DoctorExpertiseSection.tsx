import { formatCopyTemplate } from '@/components/locations/locations.helpers';

export interface DoctorExpertiseSectionProps {
  readonly areasOfExpertise: readonly string[];
  readonly heading: string;
  readonly singularCountTemplate: string;
  readonly pluralCountTemplate: string;
}

export function DoctorExpertiseSection({
  areasOfExpertise,
  heading,
  singularCountTemplate,
  pluralCountTemplate,
}: DoctorExpertiseSectionProps) {
  const normalizedAreas = areasOfExpertise
    .map((area) => area.trim())
    .filter((area) => area.length > 0);

  if (normalizedAreas.length === 0) {
    return null;
  }

  const countLabel = formatCopyTemplate(
    normalizedAreas.length === 1 ? singularCountTemplate : pluralCountTemplate,
    { count: String(normalizedAreas.length) },
  );

  return (
    <section
      aria-labelledby="doctor-expertise-heading"
      className="flex flex-col gap-4 rounded-panel border border-border-subtle bg-surface-warm/50 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5 border-b border-border-subtle pb-3">
        <h2
          id="doctor-expertise-heading"
          className="font-serif text-2xl font-normal tracking-tight text-ink-primary"
        >
          {heading}
        </h2>
        <p className="text-xs font-medium tracking-[0.16em] text-ink-muted uppercase">
          {countLabel}
        </p>
      </div>

      <ul className="grid grid-cols-1 gap-x-8 gap-y-2.5 sm:grid-cols-2">
        {normalizedAreas.map((area, index) => (
          <li
            key={`${area}-${index}`}
            className="flex min-w-0 items-start gap-2.5"
          >
            <span
              aria-hidden="true"
              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-accent"
            />
            <span className="text-overflow-safe text-sm font-normal leading-snug text-ink-primary">
              {area}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
