import Image from 'next/image';
import Link from 'next/link';
import {
  HOME_INSURANCE_PREVIEW_LIMIT,
  selectHomeInsurancePreview,
} from '@/components/insurance/insurance.helpers';
import { formatCopyTemplate } from '@/components/locations/locations.helpers';
import { ArrowRightIcon, ExternalLinkIcon } from '@/components/ui/Icons';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatePanel } from '@/components/ui/StatePanel';
import type { Dictionary } from '@/i18n';
import { sanitizeHttpsUrl, type InsurancePartner } from '@/lib/cms';
import { BRAND_ASSETS } from '@/lib/media/assets';
import { SITE_ROUTES } from '@/lib/navigation';

export interface InsuranceSectionProps {
  readonly partners: readonly InsurancePartner[];
  readonly hasError: boolean;
  readonly tabbyUrl: string | null;
  readonly isSampleMode: boolean;
  readonly copy: Dictionary['home']['insurance'];
  readonly statesCopy: Dictionary['states'];
}

export function InsuranceSection({
  partners,
  hasError,
  tabbyUrl,
  isSampleMode,
  copy,
  statesCopy,
}: InsuranceSectionProps) {
  const safeTabbyUrl = sanitizeHttpsUrl(tabbyUrl);
  const previewPartners = selectHomeInsurancePreview(
    partners,
    HOME_INSURANCE_PREVIEW_LIMIT,
  );
  const hasPartnerLogos = previewPartners.some((partner) =>
    Boolean(partner.logo?.url),
  );
  const totalPartners = partners.filter(
    (partner) => partner.active !== false,
  ).length;
  const viewAllLabel =
    totalPartners > HOME_INSURANCE_PREVIEW_LIMIT
      ? formatCopyTemplate(copy.viewAllWithCountTemplate, {
          count: totalPartners,
        })
      : copy.viewAllCta;

  return (
    <section
      id="insurance"
      aria-labelledby="insurance-heading"
      className="scroll-mt-24 bg-surface-primary"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-gutter py-20 sm:gap-16 sm:py-28">
        <ScrollReveal>
          <SectionHeading
            id="insurance-heading"
            eyebrow={copy.eyebrow}
            title={copy.heading}
            description={copy.intro}
          />
        </ScrollReveal>

        <ScrollReveal delayMs={100}>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="flex min-w-0 flex-col gap-8 lg:col-span-7">
            {hasError ? (
              <StatePanel
                variant="error"
                headingAs="h3"
                badgeLabel={copy.errorBadge}
                title={copy.errorTitle}
                description={copy.errorDescription}
                fallbackTitle={statesCopy.fallbackTitle}
                fallbackDescription={statesCopy.fallbackDescription}
              />
            ) : previewPartners.length === 0 ? (
              <StatePanel
                variant="empty"
                headingAs="h3"
                badgeLabel={copy.emptyBadge}
                title={copy.emptyTitle}
                description={copy.emptyDescription}
                fallbackTitle={statesCopy.fallbackTitle}
                fallbackDescription={statesCopy.fallbackDescription}
              />
            ) : (
              <>
                {!hasPartnerLogos ? (
                  <div className="border-b border-border-subtle pb-6">
                    <Image
                      src={BRAND_ASSETS.insurancePartnersStrip}
                      alt={copy.partnersStripAlt}
                      width={520}
                      height={74}
                      className="h-auto w-full max-w-lg object-contain"
                    />
                  </div>
                ) : null}

                <ul className="grid grid-cols-1 divide-y divide-border-subtle sm:grid-cols-2 sm:gap-x-8 sm:divide-y-0">
                  {previewPartners.map((partner) => {
                    const logoUrl = partner.logo?.url ?? null;

                    return (
                      <li
                        key={partner.id}
                        className="flex min-w-0 items-center gap-4 border-b border-border-subtle py-4"
                      >
                        {logoUrl ? (
                          <div className="relative h-10 w-20 shrink-0">
                            <Image
                              src={logoUrl}
                              alt={partner.logo?.alt || partner.name}
                              fill
                              sizes="80px"
                              className="object-contain object-left"
                            />
                          </div>
                        ) : null}
                        <div className="min-w-0">
                          <p className="text-overflow-safe font-serif text-xl font-normal text-ink-primary">
                            {partner.name}
                          </p>
                          <p className="text-overflow-safe mt-0.5 text-xs font-light text-ink-muted">
                            {partner.coverageTier || copy.partnerCoverageFallback}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <div>
                  <Link
                    href={SITE_ROUTES.insurance}
                    className="group inline-flex min-h-11 items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
                  >
                    <span>{viewAllLabel}</span>
                    <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </div>
              </>
            )}
          </div>

          <aside className="flex min-w-0 flex-col justify-between gap-6 border-t border-border-subtle pt-10 lg:col-span-5 lg:border-s lg:border-t-0 lg:ps-12 lg:pt-0">
            <div className="flex flex-col gap-4">
              <Image
                src={BRAND_ASSETS.tabbyCharcoal}
                alt={copy.tabbyLogoAlt}
                width={84}
                height={33}
                className="h-7 w-auto object-contain object-left"
              />

              <h3 className="text-overflow-safe font-serif text-2xl font-normal leading-snug text-ink-primary sm:text-3xl">
                {copy.tabbyTitle}
              </h3>

              <p className="text-overflow-safe text-sm font-light leading-relaxed text-ink-secondary">
                {copy.tabbyDescription}
              </p>
            </div>

            {safeTabbyUrl ? (
              <div>
                <a
                  href={safeTabbyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-brand-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-brand-primary uppercase transition-colors hover:bg-brand-primary hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                >
                  <span>{copy.tabbyCta}</span>
                  <ExternalLinkIcon className="h-3.5 w-3.5 shrink-0" />
                </a>
              </div>
            ) : null}
          </aside>
          </div>
        </ScrollReveal>

        <ScrollReveal delayMs={120}>
          <figure className="mx-auto flex max-w-3xl flex-col items-center gap-4 border-t border-border-subtle pt-14 text-center">
          <blockquote className="text-overflow-safe font-serif text-2xl font-normal italic leading-snug text-ink-primary sm:text-3xl">
            “{copy.trustQuote}”
          </blockquote>
          <figcaption className="flex flex-col items-center gap-1 text-xs tracking-[0.16em] text-ink-muted uppercase">
            <span>{copy.trustQuoteAuthor}</span>
            {isSampleMode ? (
              <span className="font-light tracking-wide text-brand-accent normal-case">
                {copy.trustQuoteIllustrative}
              </span>
            ) : null}
          </figcaption>
          </figure>
        </ScrollReveal>
      </div>
    </section>
  );
}
