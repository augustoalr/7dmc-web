import type { PaletteSwatchId } from '@/i18n';

export interface TokenSwatchProps {
  readonly id: PaletteSwatchId;
  readonly label: string;
  readonly role: string;
}

const SWATCH_CLASS_BY_ID: Readonly<Record<PaletteSwatchId, string>> = {
  surfacePrimary: 'bg-surface-primary border-border-strong',
  surfaceSecondary: 'bg-surface-secondary border-border-subtle',
  inkPrimary: 'bg-ink-primary border-ink-primary',
  brandPrimary: 'bg-brand-primary border-brand-primary',
  brandAccent: 'bg-brand-accent border-brand-accent',
};

export function TokenSwatch({ id, label, role }: TokenSwatchProps) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-panel border border-border-subtle bg-surface-primary p-3 shadow-subtle">
      <span
        aria-hidden="true"
        className={`h-9 w-9 shrink-0 rounded-control border ${SWATCH_CLASS_BY_ID[id]}`}
      />
      <div className="min-w-0">
        <p className="text-overflow-safe text-sm font-semibold text-ink-primary">
          {label}
        </p>
        <p className="text-overflow-safe text-xs text-ink-muted">{role}</p>
      </div>
    </div>
  );
}
