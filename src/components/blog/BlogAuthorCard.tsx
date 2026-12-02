import Image from 'next/image';
import Link from 'next/link';
import {
  computeHotspotObjectPosition,
  getDoctorInitials,
} from '@/components/home/home.helpers';
import { ArrowRightIcon } from '@/components/ui/Icons';
import type { DoctorRef } from '@/lib/cms';
import { getDoctorHref } from '@/lib/navigation';

export interface BlogAuthorCardProps {
  readonly author: DoctorRef;
  readonly eyebrow: string;
  readonly viewProfileLabel: string;
  readonly portraitAltPrefix: string;
}

export function BlogAuthorCard({
  author,
  eyebrow,
  viewProfileLabel,
  portraitAltPrefix,
}: BlogAuthorCardProps) {
  const doctorHref = getDoctorHref(author.slug);
  const photoUrl = author.photo?.url ?? null;
  const initials = getDoctorInitials(author.name);

  return (
    <aside
      aria-labelledby="blog-author-heading"
      className="flex flex-col gap-5 border-y border-border-subtle py-8 sm:flex-row sm:items-center sm:gap-6"
    >
      <Link
        href={doctorHref}
        aria-label={author.name}
        className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border border-border-subtle bg-surface-warm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
      >
        {photoUrl ? (
          <Image
            src={photoUrl}
            alt={author.photo?.alt || `${portraitAltPrefix} ${author.name}`}
            fill
            sizes="80px"
            className="object-cover object-top"
            style={{
              objectPosition: computeHotspotObjectPosition(
                author.photo?.hotspot,
                '50% 10%',
              ),
            }}
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex h-full w-full items-center justify-center bg-surface-warm font-serif text-xl font-normal text-ink-primary"
          >
            {initials}
          </div>
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="text-xs font-medium tracking-[0.2em] text-ink-muted uppercase">
          {eyebrow}
        </p>

        <h2
          id="blog-author-heading"
          className="text-overflow-safe font-serif text-2xl font-normal leading-snug text-ink-primary"
        >
          <Link
            href={doctorHref}
            className="transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
          >
            {author.name}
          </Link>
        </h2>

        {author.role.trim() ? (
          <p className="text-overflow-safe text-xs font-normal tracking-[0.14em] text-ink-muted uppercase">
            {author.role}
          </p>
        ) : null}

        <div className="pt-1.5">
          <Link
            href={doctorHref}
            className="group inline-flex min-h-10 items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
          >
            <span>{viewProfileLabel}</span>
            <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </aside>
  );
}
