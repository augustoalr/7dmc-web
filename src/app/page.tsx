import { BranchCard } from '@/components/ui/BranchCard';
import { StatePanel } from '@/components/ui/StatePanel';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { TokenSwatch } from '@/components/ui/TokenSwatch';
import { DEFAULT_LOCALE, getDictionary } from '@/i18n';
import { getBranches, type Branch, type CmsResult } from '@/lib/cms';

export default async function HomePage() {
  const copy = getDictionary(DEFAULT_LOCALE);
  const { brand, cms, homePreview, states } = copy;

  let branchesResult: CmsResult<readonly Branch[]> | null = null;
  let hasBranchesError = false;

  try {
    branchesResult = await getBranches();
  } catch {
    hasBranchesError = true;
  }

  const isSampleSource = branchesResult?.source === 'sample';

  return (
    <div className="min-h-screen bg-surface-primary text-ink-primary">
      <header className="border-b border-border-subtle bg-surface-primary">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-gutter py-4">
          <div className="min-w-0">
            <p className="text-overflow-safe font-serif text-lg font-semibold tracking-tight text-brand-primary">
              {brand.shortName}
            </p>
            <p className="text-overflow-safe text-xs text-ink-muted">
              {brand.region}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            {isSampleSource ? (
              <StatusBadge label={cms.sampleDataBadge} tone="warning" />
            ) : null}
            <StatusBadge label={homePreview.statusBadge} tone="brand" />
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-12 px-gutter py-section">
        <section className="rounded-card border border-border-subtle bg-surface-secondary p-card shadow-card sm:p-card-lg">
          <div className="flex max-w-2xl flex-col gap-4">
            <StatusBadge
              label={homePreview.localeReadinessLabel}
              tone="info"
            />
            <h1 className="text-overflow-safe font-serif text-3xl font-semibold leading-tight tracking-tight text-brand-primary sm:text-5xl">
              {homePreview.headline}
            </h1>
            <p className="text-overflow-safe text-base leading-relaxed text-ink-secondary sm:text-lg">
              {homePreview.subheadline}
            </p>
            <p className="text-overflow-safe text-xs font-medium text-ink-muted">
              {homePreview.localeReadinessValue}
            </p>
          </div>
        </section>

        <section aria-labelledby="locations-heading" className="flex flex-col gap-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-col gap-2">
              <h2
                id="locations-heading"
                className="font-serif text-2xl font-semibold text-brand-primary"
              >
                {homePreview.locationsHeading}
              </h2>
              <p className="text-sm leading-relaxed text-ink-secondary">
                {homePreview.locationsIntro}
              </p>
            </div>
            {isSampleSource ? (
              <StatusBadge label={cms.sampleDataBadge} tone="warning" />
            ) : null}
          </div>

          {isSampleSource ? (
            <StatePanel
              variant="warning"
              headingAs="h3"
              badgeLabel={cms.sampleDataBadge}
              title={cms.sampleDataTitle}
              description={cms.sampleDataDescription}
              fallbackTitle={states.fallbackTitle}
              fallbackDescription={states.fallbackDescription}
            />
          ) : null}

          {hasBranchesError || !branchesResult ? (
            <StatePanel
              variant="error"
              headingAs="h3"
              badgeLabel={cms.branchesErrorBadge}
              title={cms.branchesErrorTitle}
              description={cms.branchesErrorDescription}
              fallbackTitle={states.fallbackTitle}
              fallbackDescription={states.fallbackDescription}
            />
          ) : branchesResult.data.length === 0 ? (
            <StatePanel
              variant="empty"
              headingAs="h3"
              badgeLabel={cms.branchesEmptyBadge}
              title={cms.branchesEmptyTitle}
              description={cms.branchesEmptyDescription}
              fallbackTitle={states.fallbackTitle}
              fallbackDescription={states.fallbackDescription}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {branchesResult.data.map((branch) => (
                <BranchCard
                  key={branch.id}
                  name={branch.name}
                  cityLabel={brand.region}
                  focus={branch.address}
                />
              ))}
            </div>
          )}
        </section>

        <section aria-labelledby="foundation-heading" className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h2
              id="foundation-heading"
              className="font-serif text-2xl font-semibold text-brand-primary"
            >
              {homePreview.foundationHeading}
            </h2>
            <p className="text-sm leading-relaxed text-ink-secondary">
              {homePreview.foundationIntro}
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="text-xs font-semibold tracking-wider text-ink-muted uppercase">
              {homePreview.paletteHeading}
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {homePreview.swatches.map((swatch) => (
                <TokenSwatch
                  key={swatch.id}
                  id={swatch.id}
                  label={swatch.label}
                  role={swatch.role}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="text-xs font-semibold tracking-wider text-ink-muted uppercase">
              {homePreview.resilienceHeading}
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <StatePanel
                variant="success"
                headingAs="h4"
                badgeLabel={states.ready.badge}
                title={states.ready.title}
                description={states.ready.description}
                fallbackTitle={states.fallbackTitle}
                fallbackDescription={states.fallbackDescription}
              />
              <StatePanel
                variant="loading"
                headingAs="h4"
                badgeLabel={states.loading.badge}
                title={states.loading.title}
                description={states.loading.description}
                fallbackTitle={states.fallbackTitle}
                fallbackDescription={states.fallbackDescription}
              />
              <StatePanel
                variant="empty"
                headingAs="h4"
                badgeLabel={states.empty.badge}
                title={states.empty.title}
                description={states.empty.description}
                fallbackTitle={states.fallbackTitle}
                fallbackDescription={states.fallbackDescription}
              />
              <StatePanel
                variant="error"
                headingAs="h4"
                badgeLabel={states.error.badge}
                title={states.error.title}
                description={states.error.description}
                fallbackTitle={states.fallbackTitle}
                fallbackDescription={states.fallbackDescription}
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border-subtle bg-surface-secondary">
        <div className="mx-auto max-w-5xl px-gutter py-6">
          <p className="text-overflow-safe text-xs leading-relaxed text-ink-muted">
            {homePreview.footerNote}
          </p>
        </div>
      </footer>
    </div>
  );
}
