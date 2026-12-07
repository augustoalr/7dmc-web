import Image from 'next/image';
import Link from 'next/link';
import { ExternalLinkIcon, GlobeIcon } from '@/components/ui/Icons';
import type { Dictionary } from '@/i18n';
import {
  sanitizeHttpsUrl,
  type Branch,
  type SiteSettings,
} from '@/lib/cms';
import { buildTelHref } from '@/lib/contact/links';
import { BRAND_ASSETS } from '@/lib/media/assets';
import { FOOTER_NAV_ITEMS, SITE_ROUTES } from '@/lib/navigation';

export interface SiteFooterProps {
  readonly settings: SiteSettings | null;
  readonly branches: readonly Branch[];
  readonly copy: Dictionary;
}

export function SiteFooter({ settings, branches, copy }: SiteFooterProps) {
  const { brand, footer, navigation } = copy;
  const officialName = settings?.officialName ?? brand.officialName;
  const safeSocialLinks = (settings?.socialLinks ?? [])
    .map((item) => ({
      platform: item.platform,
      url: sanitizeHttpsUrl(item.url),
    }))
    .filter((item): item is { platform: typeof item.platform; url: string } =>
      Boolean(item.url),
    );

  const currentYear = new Date().getUTCFullYear();

  return (
    <footer className="border-t border-border-inverse bg-brand-surface text-ink-inverse">
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-gutter pt-16 pb-24 md:pb-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="flex min-w-0 flex-col gap-4 md:col-span-4">
            <Link
              href={SITE_ROUTES.home}
              aria-label={navigation.homeAriaLabel}
              className="inline-flex w-fit items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink-inverse"
            >
              <Image
                src={BRAND_ASSETS.logoHorizontal}
                alt={officialName}
                width={150}
                height={47}
                className="h-8 w-auto brightness-0 invert"
              />
            </Link>

            <p className="text-overflow-safe max-w-xs text-xs font-light leading-relaxed text-ink-inverse-muted">
              {footer.taglineFallback}
            </p>
          </div>

          <div className="flex min-w-0 flex-col gap-3 md:col-span-3">
            <h2 className="text-xs font-medium tracking-[0.2em] text-ink-inverse-muted uppercase">
              {footer.navigationHeading}
            </h2>
            <ul className="flex flex-col gap-2 text-xs font-normal">
              {FOOTER_NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    className="text-ink-inverse-muted transition-colors hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-inverse"
                  >
                    {navigation.items[item.id]}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href={SITE_ROUTES.book}
                  className="text-ink-inverse transition-colors hover:text-ink-inverse-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-inverse"
                >
                  {navigation.bookAppointmentCta}
                </Link>
              </li>
            </ul>
          </div>

          <div className="flex min-w-0 flex-col gap-3 md:col-span-3">
            <h2 className="text-xs font-medium tracking-[0.2em] text-ink-inverse-muted uppercase">
              {footer.locationsHeading}
            </h2>

            {branches.length === 0 ? (
              <p className="text-overflow-safe text-xs font-light text-ink-inverse-muted">
                {footer.branchesUnavailable}
              </p>
            ) : (
              <ul className="flex flex-col gap-2 text-xs">
                {branches.map((branch) => {
                  const primaryPhone = branch.phones[0] ?? null;
                  const telHref = buildTelHref(primaryPhone);

                  return (
                    <li key={branch.id} className="text-overflow-safe text-ink-inverse-muted">
                      <span className="font-medium text-ink-inverse">
                        {branch.name}:{' '}
                      </span>
                      {telHref && primaryPhone ? (
                        <a
                          href={telHref}
                          className="underline-offset-4 transition-colors hover:text-ink-inverse hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-inverse"
                        >
                          {primaryPhone}
                        </a>
                      ) : (
                        <span>{brand.region}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}

            <p className="text-overflow-safe pt-2 text-xs font-light text-ink-inverse-muted">
              {settings?.dhaLicense
                ? `${footer.dhaLabel} (${settings.dhaLicense})`
                : footer.dhaLabel}{' '}
              ·{' '}
              {settings?.mohLicense
                ? `${footer.mohLabel} (${settings.mohLicense})`
                : footer.mohLabel}
            </p>
          </div>

          <div className="flex min-w-0 flex-col gap-3 md:col-span-2">
            {safeSocialLinks.length > 0 ? (
              <>
                <h2 className="text-xs font-medium tracking-[0.2em] text-ink-inverse-muted uppercase">
                  {footer.socialHeading}
                </h2>
                <ul className="flex flex-col gap-2 text-xs">
                  {safeSocialLinks.map((social) => (
                    <li key={`${social.platform}-${social.url}`}>
                      <a
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-ink-inverse-muted transition-colors hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-inverse"
                      >
                        <span>{footer.socialLabels[social.platform]}</span>
                        <ExternalLinkIcon className="h-3 w-3 shrink-0" />
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-border-inverse pt-6 text-xs font-light text-ink-inverse-muted sm:flex-row sm:items-center sm:justify-between">
          <p className="text-overflow-safe">
            © {currentYear} {officialName}. {footer.copyrightSuffix}
          </p>
          <p className="inline-flex items-center gap-1.5 text-ink-inverse-muted">
            <GlobeIcon className="h-3.5 w-3.5 shrink-0 text-ink-inverse" />
            <span>{footer.languageNote}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
