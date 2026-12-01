import Link from 'next/link';
import { ArrowRightIcon, ExternalLinkIcon } from '@/components/ui/Icons';
import type { Dictionary } from '@/i18n';
import type { Branch } from '@/lib/cms';
import {
  buildGoogleMapsDirectionsUrl,
  buildTelHref,
  buildWhatsAppUrl,
  resolveBranchWhatsAppPhone,
  type WhatsAppEnvFallbacks,
} from '@/lib/contact/links';
import { getLocationHref } from '@/lib/navigation';
import { DeferredMapEmbed } from './DeferredMapEmbed';
import { normalizeBranchHours } from './locations.helpers';

export interface BranchOverviewCardProps {
  readonly branch: Branch;
  readonly index: number;
  readonly officialName: string;
  readonly whatsappMessageTemplate: string;
  readonly copy: Dictionary['locations'];
  readonly whatsappFallbacks?: WhatsAppEnvFallbacks;
}

export function BranchOverviewCard({
  branch,
  index,
  officialName,
  whatsappMessageTemplate,
  copy,
  whatsappFallbacks,
}: BranchOverviewCardProps) {
  const normalizedHours = normalizeBranchHours(branch.hours);
  const whatsAppPhone = resolveBranchWhatsAppPhone(branch, whatsappFallbacks);
  const whatsAppHref = buildWhatsAppUrl({
    phone: whatsAppPhone,
    branchName: branch.name,
    message: whatsappMessageTemplate,
  });
  const directionsHref = buildGoogleMapsDirectionsUrl({
    latitude: branch.map.latitude,
    longitude: branch.map.longitude,
    address: branch.address,
    branchName: `${officialName} ${branch.name}`,
  });
  const branchHref = getLocationHref(branch.slug);
  const indexLabel = String(index + 1).padStart(2, '0');

  return (
    <article
      id={branch.slug}
      className="grid scroll-mt-24 grid-cols-1 gap-10 border-t border-border-subtle py-14 sm:py-20 lg:grid-cols-12 lg:gap-12"
    >
      <div className="flex min-w-0 flex-col justify-between gap-8 lg:col-span-6">
        <div className="flex min-w-0 flex-col gap-6">
          <div className="flex flex-col gap-2">
            <p className="text-xs font-medium tracking-[0.2em] text-brand-accent uppercase">
              {indexLabel} — {copy.detail.eyebrowPrefix}
            </p>
            <h2 className="text-overflow-safe font-serif text-4xl font-normal leading-tight text-ink-primary sm:text-5xl">
              {branch.name}
            </h2>
          </div>

          <dl className="flex flex-col gap-5 text-sm">
            <div className="flex min-w-0 flex-col gap-1">
              <dt className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase">
                {copy.detail.addressLabel}
              </dt>
              <dd className="text-overflow-safe font-light leading-relaxed text-ink-secondary">
                {branch.address}
              </dd>
            </div>

            <div className="flex min-w-0 flex-col gap-1">
              <dt className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase">
                {copy.detail.hoursLabel}
              </dt>
              <dd className="text-overflow-safe font-light leading-relaxed text-ink-secondary">
                {normalizedHours.length > 0 ? (
                  <ul className="flex flex-col gap-1">
                    {normalizedHours.map((entry, entryIndex) => (
                      <li key={`${entry.days}-${entry.hours}-${entryIndex}`}>
                        {entry.days && entry.hours
                          ? `${entry.days}: ${entry.hours}`
                          : entry.days || entry.hours}
                      </li>
                    ))}
                  </ul>
                ) : (
                  copy.detail.hoursFallback
                )}
              </dd>
            </div>

            <div className="flex min-w-0 flex-col gap-1">
              <dt className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase">
                {copy.detail.phonesLabel}
              </dt>
              <dd className="flex flex-wrap gap-x-5 gap-y-2">
                {branch.phones.length > 0 ? (
                  branch.phones.map((phone) => {
                    const telHref = buildTelHref(phone);
                    if (!telHref) {
                      return (
                        <span key={phone} className="font-light text-ink-secondary">
                          {phone}
                        </span>
                      );
                    }

                    return (
                      <a
                        key={phone}
                        href={telHref}
                        className="font-normal text-ink-primary underline-offset-4 transition-colors hover:text-brand-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                      >
                        {phone}
                      </a>
                    );
                  })
                ) : (
                  <span className="font-light text-ink-muted">
                    {copy.detail.phoneFallback}
                  </span>
                )}
              </dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-col gap-5 pt-2">
          <div className="flex flex-wrap items-center gap-3">
            {whatsAppHref ? (
              <a
                href={whatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center rounded-pill bg-brand-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
              >
                {copy.detail.whatsappCta}
              </a>
            ) : (
              <span
                aria-disabled="true"
                className="inline-flex min-h-11 cursor-not-allowed items-center justify-center rounded-pill border border-border-subtle bg-surface-muted px-6 py-2.5 text-xs font-medium tracking-[0.14em] text-ink-muted uppercase"
              >
                {copy.detail.whatsappUnavailable}
              </span>
            )}

            {directionsHref ? (
              <a
                href={directionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-pill border border-brand-primary/35 px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:border-brand-primary hover:bg-surface-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
              >
                <span>{copy.detail.directionsCta}</span>
                <ExternalLinkIcon className="h-3.5 w-3.5 shrink-0" />
              </a>
            ) : null}
          </div>

          <div>
            <Link
              href={branchHref}
              className="group inline-flex min-h-10 items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
            >
              <span>{copy.index.exploreBranchCta}</span>
              <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>

      <div className="min-w-0 lg:col-span-6 lg:self-center">
        <DeferredMapEmbed
          branchName={branch.name}
          address={branch.address}
          embedUrl={branch.map.embedUrl}
          directionsUrl={directionsHref}
          copy={copy.map}
        />
      </div>
    </article>
  );
}
