'use client';

import { useState } from 'react';
import { ExternalLinkIcon, MapPinIcon } from '@/components/ui/Icons';
import type { Dictionary } from '@/i18n';
import {
  formatCopyTemplate,
  resolveSafeMapEmbedUrl,
} from './locations.helpers';

export interface DeferredMapEmbedProps {
  readonly branchName: string;
  readonly address: string;
  readonly embedUrl: string | null;
  readonly directionsUrl: string | null;
  readonly copy: Dictionary['locations']['map'];
}

export function DeferredMapEmbed({
  branchName,
  address,
  embedUrl,
  directionsUrl,
  copy,
}: DeferredMapEmbedProps) {
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const safeEmbedUrl = resolveSafeMapEmbedUrl(embedUrl);

  if (isMapLoaded && safeEmbedUrl) {
    const iframeTitle = formatCopyTemplate(copy.iframeTitleTemplate, {
      branch: branchName,
    });

    return (
      <div className="flex min-w-0 flex-col border border-border-subtle bg-surface-warm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-card py-3">
          <div className="flex min-w-0 items-center gap-2 text-xs font-medium tracking-[0.16em] text-brand-accent uppercase">
            <MapPinIcon className="h-3.5 w-3.5 shrink-0" />
            <span className="text-overflow-safe">{branchName}</span>
          </div>

          {directionsUrl ? (
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 items-center gap-1.5 text-xs font-medium tracking-[0.14em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            >
              <span>{copy.openDirectionsCta}</span>
              <ExternalLinkIcon className="h-3.5 w-3.5 shrink-0" />
            </a>
          ) : null}
        </div>

        <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-muted sm:aspect-[16/9]">
          <iframe
            src={safeEmbedUrl}
            title={iframeTitle}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            className="h-full w-full border-0"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-col justify-between gap-6 border border-border-subtle bg-surface-warm p-card sm:p-card-lg">
      <div className="flex min-w-0 flex-col gap-3">
        <p className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.2em] text-brand-accent uppercase">
          <MapPinIcon className="h-3.5 w-3.5 shrink-0" />
          <span>{copy.eyebrow}</span>
        </p>

        <p className="text-overflow-safe font-serif text-xl font-normal leading-snug text-ink-primary sm:text-2xl">
          {branchName}
        </p>

        <p className="text-overflow-safe text-sm font-light leading-relaxed text-ink-secondary">
          {address}
        </p>

        <p className="text-overflow-safe text-xs font-light leading-relaxed text-ink-muted">
          {safeEmbedUrl ? copy.placeholderNote : copy.mapUnavailableNote}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {safeEmbedUrl ? (
          <button
            type="button"
            onClick={() => setIsMapLoaded(true)}
            className="inline-flex min-h-11 items-center justify-center rounded-pill bg-brand-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
          >
            {copy.loadMapCta}
          </button>
        ) : null}

        {directionsUrl ? (
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-pill border border-brand-primary/35 px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:border-brand-primary hover:bg-surface-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
          >
            <span>{copy.openDirectionsCta}</span>
            <ExternalLinkIcon className="h-3.5 w-3.5 shrink-0" />
          </a>
        ) : null}
      </div>
    </div>
  );
}
