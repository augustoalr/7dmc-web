import Image from 'next/image';
import { computeHotspotObjectPosition } from '@/components/home/home.helpers';
import type { CmsImage } from '@/lib/cms';
import { resolvePostCoverImage } from './blog.helpers';

export interface BlogCoverMediaProps {
  readonly coverImage: CmsImage | null;
  readonly fallbackAlt: string;
  readonly categoryLabel?: string | null;
  readonly fallbackEyebrow: string;
  readonly fallbackSubtitle: string;
  readonly sizes: string;
  readonly aspectClassName?: string;
  readonly priority?: boolean;
  readonly hoverZoom?: boolean;
}

export function BlogCoverMedia({
  coverImage,
  fallbackAlt,
  categoryLabel,
  fallbackEyebrow,
  fallbackSubtitle,
  sizes,
  aspectClassName = 'aspect-[16/10]',
  priority = false,
  hoverZoom = false,
}: BlogCoverMediaProps) {
  const resolvedCover = resolvePostCoverImage(coverImage, fallbackAlt);
  const editorialHeading = categoryLabel?.trim() || fallbackEyebrow;

  return (
    <div
      className={`relative w-full overflow-hidden border border-border-subtle bg-surface-warm ${aspectClassName}`}
    >
      {resolvedCover ? (
        <Image
          src={resolvedCover.url}
          alt={resolvedCover.alt}
          fill
          priority={priority}
          sizes={sizes}
          className={`object-cover ${
            hoverZoom
              ? 'transition-transform duration-700 ease-out group-hover:scale-105'
              : ''
          }`.trim()}
          style={{
            objectPosition: computeHotspotObjectPosition(
              resolvedCover.hotspot,
              '50% 50%',
            ),
          }}
        />
      ) : (
        <div
          aria-hidden="true"
          className="flex h-full w-full flex-col justify-between bg-surface-warm p-6 sm:p-8"
        >
          <div className="flex items-center justify-between gap-4 border-b border-border-subtle pb-3">
            <span className="text-overflow-safe text-xs font-medium tracking-[0.2em] text-brand-accent uppercase">
              {fallbackEyebrow}
            </span>
            <span className="shrink-0 font-serif text-sm font-normal tracking-[0.14em] text-ink-muted uppercase">
              7DMC
            </span>
          </div>

          <div className="flex flex-col gap-1.5 pt-4">
            <p className="text-overflow-safe font-serif text-2xl font-normal leading-snug text-ink-primary sm:text-3xl">
              {editorialHeading}
            </p>
            <p className="text-overflow-safe text-xs font-light tracking-[0.14em] text-ink-muted uppercase">
              {fallbackSubtitle}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
