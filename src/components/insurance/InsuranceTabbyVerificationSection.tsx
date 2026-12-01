import Image from 'next/image';
import Link from 'next/link';
import { ArrowRightIcon, ExternalLinkIcon } from '@/components/ui/Icons';
import type { Dictionary } from '@/i18n';
import { sanitizeHttpsUrl, type Branch } from '@/lib/cms';
import {
  buildTelHref,
  buildWhatsAppUrl,
  resolveBranchWhatsAppPhone,
  type WhatsAppEnvFallbacks,
} from '@/lib/contact/links';
import { BRAND_ASSETS } from '@/lib/media/assets';
import { getLocationHref, SITE_ROUTES } from '@/lib/navigation';

export interface InsuranceTabbyVerificationSectionProps {
  readonly tabbyUrl: string | null;
  readonly branches: readonly Branch[];
  readonly tabbyCopy: Dictionary['insurancePage']['tabby'];
  readonly verificationCopy: Dictionary['insurancePage']['verification'];
  readonly whatsappFallbacks?: WhatsAppEnvFallbacks;
}

export function InsuranceTabbyVerificationSection({
  tabbyUrl,
  branches,
  tabbyCopy,
  verificationCopy,
  whatsappFallbacks,
}: InsuranceTabbyVerificationSectionProps) {
  const safeTabbyUrl = sanitizeHttpsUrl(tabbyUrl);

  return (
    <section
      aria-labelledby="insurance-tabby-heading"
      className="border-t border-border-subtle bg-surface-secondary"
    >
      <div className="mx-auto max-w-6xl px-gutter py-16 sm:py-24">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-0">
          <div className="flex min-w-0 flex-col justify-between gap-8 lg:col-span-5 lg:pe-12">
            <div className="flex flex-col gap-5">
              <p className="text-xs font-medium tracking-[0.2em] text-brand-accent uppercase">
                {tabbyCopy.eyebrow}
              </p>

              <Image
                src={BRAND_ASSETS.tabbyCharcoal}
                alt={tabbyCopy.logoAlt}
                width={96}
                height={38}
                className="h-8 w-auto object-contain object-left"
              />

              <h2
                id="insurance-tabby-heading"
                className="text-overflow-safe font-serif text-3xl font-normal leading-tight text-ink-primary sm:text-4xl"
              >
                {tabbyCopy.heading}
              </h2>

              <p className="text-overflow-safe text-sm font-light leading-relaxed text-ink-secondary sm:text-base">
                {tabbyCopy.description}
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
                  <span>{tabbyCopy.cta}</span>
                  <ExternalLinkIcon className="h-3.5 w-3.5 shrink-0" />
                </a>
              </div>
            ) : null}
          </div>

          <div className="flex min-w-0 flex-col gap-8 border-t border-border-subtle pt-12 lg:col-span-7 lg:border-s lg:border-t-0 lg:ps-12 lg:pt-0">
            <div className="flex flex-col gap-3">
              <p className="text-xs font-medium tracking-[0.2em] text-brand-accent uppercase">
                {verificationCopy.eyebrow}
              </p>
              <h2 className="text-overflow-safe font-serif text-3xl font-normal leading-tight text-ink-primary sm:text-4xl">
                {verificationCopy.heading}
              </h2>
              <p className="text-overflow-safe text-sm font-light leading-relaxed text-ink-secondary sm:text-base">
                {verificationCopy.description}
              </p>
            </div>

            {branches.length === 0 ? (
              <div className="flex flex-col gap-4 border-t border-border-subtle pt-6">
                <p className="text-overflow-safe text-sm font-light text-ink-muted">
                  {verificationCopy.branchesUnavailable}
                </p>
                <div>
                  <Link
                    href={SITE_ROUTES.locations}
                    className="inline-flex min-h-11 items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
                  >
                    <span>{verificationCopy.exploreLocationsCta}</span>
                    <ArrowRightIcon className="h-3.5 w-3.5 shrink-0" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-border-subtle border-y border-border-subtle">
                {branches.map((branch) => {
                  const primaryPhone = branch.phones[0] ?? null;
                  const telHref = buildTelHref(primaryPhone);
                  const whatsAppPhone = resolveBranchWhatsAppPhone(
                    branch,
                    whatsappFallbacks,
                  );
                  const whatsAppHref = buildWhatsAppUrl({
                    phone: whatsAppPhone,
                    branchName: branch.name,
                    message: verificationCopy.whatsappMessageTemplate,
                  });

                  return (
                    <div
                      key={branch.id}
                      className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 flex-col gap-1">
                        <Link
                          href={getLocationHref(branch.slug)}
                          className="text-overflow-safe w-fit font-serif text-2xl font-normal text-ink-primary transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                        >
                          {branch.name}
                        </Link>
                        {primaryPhone && telHref ? (
                          <a
                            href={telHref}
                            className="w-fit text-sm font-light text-ink-secondary underline-offset-4 transition-colors hover:text-ink-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                          >
                            {verificationCopy.callCta}: {primaryPhone}
                          </a>
                        ) : null}
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-3">
                        {whatsAppHref ? (
                          <a
                            href={whatsAppHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-11 items-center justify-center rounded-pill bg-brand-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                          >
                            {verificationCopy.whatsappCta}
                          </a>
                        ) : (
                          <span
                            aria-disabled="true"
                            className="inline-flex min-h-11 cursor-not-allowed items-center justify-center rounded-pill border border-border-subtle bg-surface-muted px-6 py-2.5 text-xs font-medium tracking-[0.14em] text-ink-muted uppercase"
                          >
                            {verificationCopy.whatsappUnavailable}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
