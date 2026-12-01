import Link from 'next/link';
import { formatPrimaryHours } from '@/components/home/home.helpers';
import {
  ClockIcon,
  ExternalLinkIcon,
  GlobeIcon,
  MapPinIcon,
  PhoneIcon,
  ShieldCheckIcon,
  WhatsAppIcon,
} from '@/components/ui/Icons';
import type { Dictionary } from '@/i18n';
import {
  sanitizeHttpsUrl,
  type Branch,
  type SiteSettings,
} from '@/lib/cms';
import {
  buildGoogleMapsDirectionsUrl,
  buildTelHref,
  buildWhatsAppUrl,
  resolveBranchWhatsAppPhone,
} from '@/lib/contact/links';
import { FOOTER_NAV_ITEMS, SITE_ROUTES } from '@/lib/navigation';

export interface SiteFooterProps {
  readonly settings: SiteSettings | null;
  readonly branches: readonly Branch[];
  readonly copy: Dictionary;
}

export function SiteFooter({ settings, branches, copy }: SiteFooterProps) {
  const { brand, footer, home, navigation } = copy;
  const officialName = settings?.officialName ?? brand.officialName;
  const shortName = settings?.shortName ?? brand.shortName;
  const safeTabbyUrl = sanitizeHttpsUrl(settings?.tabbyUrl);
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
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-gutter py-section">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="flex min-w-0 flex-col gap-4 lg:col-span-4">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-panel border border-border-inverse bg-brand-primary font-serif text-sm font-semibold text-ink-inverse"
              >
                {shortName}
              </span>
              <div className="min-w-0">
                <p className="text-overflow-safe font-serif text-lg font-semibold leading-tight text-ink-inverse">
                  {officialName}
                </p>
                <p className="text-xs text-ink-inverse-muted">{brand.region}</p>
              </div>
            </div>

            <p className="text-overflow-safe text-sm leading-relaxed text-ink-inverse-muted">
              {footer.taglineFallback}
            </p>

            <div className="flex flex-col gap-2 pt-1">
              <p className="text-xs font-semibold tracking-widest text-ink-inverse-muted uppercase">
                {footer.licensesHeading}
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-pill border border-border-inverse bg-brand-primary px-3 py-1 text-xs font-medium text-ink-inverse">
                  <ShieldCheckIcon className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {settings?.dhaLicense
                      ? `${footer.dhaLabel} · ${settings.dhaLicense}`
                      : footer.dhaLabel}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-pill border border-border-inverse bg-brand-primary px-3 py-1 text-xs font-medium text-ink-inverse">
                  <ShieldCheckIcon className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {settings?.mohLicense
                      ? `${footer.mohLabel} · ${settings.mohLicense}`
                      : footer.mohLabel}
                  </span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-4 lg:col-span-5">
            <h2 className="text-xs font-semibold tracking-widest text-ink-inverse-muted uppercase">
              {footer.locationsHeading}
            </h2>

            {branches.length === 0 ? (
              <p className="text-overflow-safe text-sm text-ink-inverse-muted">
                {footer.branchesUnavailable}
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {branches.map((branch) => {
                  const primaryPhone = branch.phones[0] ?? null;
                  const telHref = buildTelHref(primaryPhone);
                  const whatsAppPhone = resolveBranchWhatsAppPhone(branch);
                  const whatsAppHref = buildWhatsAppUrl({
                    phone: whatsAppPhone,
                    branchName: branch.name,
                    message: home.hero.whatsappMessageTemplate,
                  });
                  const mapsHref = buildGoogleMapsDirectionsUrl({
                    latitude: branch.map.latitude,
                    longitude: branch.map.longitude,
                    address: branch.address,
                    branchName: `${officialName} ${branch.name}`,
                  });
                  const hoursSummary = formatPrimaryHours(
                    branch.hours,
                    footer.hoursFallback,
                  );

                  return (
                    <div
                      key={branch.id}
                      className="flex min-w-0 flex-col gap-2.5 rounded-panel border border-border-inverse bg-brand-primary p-4"
                    >
                      <p className="font-serif text-base font-semibold text-ink-inverse">
                        {branch.name}
                      </p>
                      <p className="text-overflow-safe flex items-start gap-2 text-xs leading-relaxed text-ink-inverse-muted">
                        <MapPinIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-inverse" />
                        <span>{branch.address}</span>
                      </p>
                      <p className="text-overflow-safe flex items-start gap-2 text-xs leading-relaxed text-ink-inverse-muted">
                        <ClockIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-inverse" />
                        <span>{hoursSummary}</span>
                      </p>
                      <div className="flex flex-wrap gap-x-4 gap-y-2 pt-1 text-xs font-medium">
                        {telHref && primaryPhone ? (
                          <a
                            href={telHref}
                            className="inline-flex items-center gap-1.5 text-ink-inverse underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-inverse"
                          >
                            <PhoneIcon className="h-3.5 w-3.5 shrink-0" />
                            <span>{primaryPhone}</span>
                          </a>
                        ) : null}
                        {whatsAppHref ? (
                          <a
                            href={whatsAppHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-ink-inverse underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-inverse"
                          >
                            <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
                            <span>{footer.whatsappLabel}</span>
                          </a>
                        ) : null}
                        {mapsHref ? (
                          <a
                            href={mapsHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-ink-inverse-muted underline-offset-4 hover:text-ink-inverse hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-inverse"
                          >
                            <ExternalLinkIcon className="h-3.5 w-3.5 shrink-0" />
                            <span>{footer.directionsLabel}</span>
                          </a>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex min-w-0 flex-col gap-6 lg:col-span-3">
            <div className="flex flex-col gap-3">
              <h2 className="text-xs font-semibold tracking-widest text-ink-inverse-muted uppercase">
                {footer.coverageHeading}
              </h2>
              <p className="text-overflow-safe text-xs leading-relaxed text-ink-inverse-muted">
                {footer.insuranceSummary}
              </p>
              {safeTabbyUrl ? (
                <a
                  href={safeTabbyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-fit items-center gap-1.5 rounded-control border border-border-inverse bg-brand-primary px-3 py-2 text-xs font-semibold text-ink-inverse transition-colors hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-inverse"
                >
                  <span>{footer.tabbyAction}</span>
                  <ExternalLinkIcon className="h-3.5 w-3.5 shrink-0" />
                </a>
              ) : null}
            </div>

            <div className="flex flex-col gap-2">
              <h2 className="text-xs font-semibold tracking-widest text-ink-inverse-muted uppercase">
                {footer.navigationHeading}
              </h2>
              <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium">
                {FOOTER_NAV_ITEMS.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      className="text-ink-inverse-muted underline-offset-4 hover:text-ink-inverse hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-inverse"
                    >
                      {navigation.items[item.id]}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href={SITE_ROUTES.book}
                    className="text-ink-inverse underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-inverse"
                  >
                    {navigation.bookAppointmentCta}
                  </Link>
                </li>
              </ul>
            </div>

            {safeSocialLinks.length > 0 ? (
              <div className="flex flex-col gap-2">
                <h2 className="text-xs font-semibold tracking-widest text-ink-inverse-muted uppercase">
                  {footer.socialHeading}
                </h2>
                <ul className="flex flex-wrap gap-3 text-xs font-medium">
                  {safeSocialLinks.map((social) => (
                    <li key={`${social.platform}-${social.url}`}>
                      <a
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-ink-inverse-muted underline-offset-4 hover:text-ink-inverse hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-inverse"
                      >
                        <span>{footer.socialLabels[social.platform]}</span>
                        <ExternalLinkIcon className="h-3 w-3 shrink-0" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-border-inverse pt-6 text-xs text-ink-inverse-muted sm:flex-row sm:items-center sm:justify-between">
          <p className="text-overflow-safe">
            © {currentYear} {officialName}. {footer.copyrightSuffix}
          </p>
          <p className="inline-flex items-center gap-1.5 font-medium text-ink-inverse-muted">
            <GlobeIcon className="h-3.5 w-3.5 shrink-0 text-ink-inverse" />
            <span>{footer.languageNote}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
