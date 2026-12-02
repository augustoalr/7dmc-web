'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  formatPrimaryHours,
  resolveActiveBranch,
} from '@/components/home/home.helpers';
import { formatCopyTemplate } from '@/components/locations/locations.helpers';
import type { Dictionary } from '@/i18n';
import type { Branch, DoctorRef } from '@/lib/cms';
import type { WhatsAppEnvFallbacks } from '@/lib/contact/links';
import { buildBookingIntentHref } from '@/lib/navigation';
import { buildBlogArticleWhatsAppUrl } from './blog.helpers';

export interface BlogArticleBookingCtaProps {
  readonly postTitle: string;
  readonly author: DoctorRef | null;
  readonly branches: readonly Branch[];
  readonly hoursFallback: string;
  readonly copy: Dictionary['blogPage']['detail'];
  readonly whatsappFallbacks?: WhatsAppEnvFallbacks;
}

export function BlogArticleBookingCta({
  postTitle,
  author,
  branches,
  hoursFallback,
  copy,
  whatsappFallbacks,
}: BlogArticleBookingCtaProps) {
  const initialBranch = resolveActiveBranch(branches);
  const [selectedBranchSlug, setSelectedBranchSlug] = useState<string>(
    initialBranch?.slug ?? '',
  );

  const activeBranch = resolveActiveBranch(branches, selectedBranchSlug);
  const bookingHref = buildBookingIntentHref({
    doctor: author?.slug,
    branch: activeBranch?.slug,
  });

  const whatsAppHref = activeBranch
    ? buildBlogArticleWhatsAppUrl({
        branch: activeBranch,
        postTitle,
        authorName: author?.name,
        messageWithAuthorTemplate: copy.whatsappMessageWithAuthorTemplate,
        messageDefaultTemplate: copy.whatsappMessageDefaultTemplate,
        fallbacks: whatsappFallbacks,
      })
    : null;

  const heading = author?.name.trim()
    ? formatCopyTemplate(copy.bookingHeadingWithDoctorTemplate, {
        doctor: author.name.trim(),
      })
    : copy.bookingHeadingDefault;

  const bookLabel = author?.name.trim()
    ? formatCopyTemplate(copy.bookWithDoctorTemplate, {
        doctor: author.name.trim(),
      })
    : copy.bookAppointmentCta;

  return (
    <section
      aria-labelledby="blog-article-booking-heading"
      className="flex flex-col gap-6 border border-border-subtle bg-surface-warm p-7 sm:p-10"
    >
      <div className="flex flex-col gap-2">
        <p className="text-xs font-medium tracking-[0.2em] text-brand-accent uppercase">
          {copy.bookingEyebrow}
        </p>
        <h2
          id="blog-article-booking-heading"
          className="text-overflow-safe font-serif text-2xl font-normal text-ink-primary sm:text-3xl"
        >
          {heading}
        </h2>
        <p className="text-overflow-safe text-sm font-light leading-relaxed text-ink-secondary">
          {copy.bookingDescription}
        </p>
      </div>

      {branches.length > 0 ? (
        <div className="flex flex-col gap-3">
          <p className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase">
            {copy.selectBranchLabel}
          </p>

          <div
            role="group"
            aria-label={copy.selectBranchAriaLabel}
            className="flex flex-wrap items-center gap-2.5"
          >
            {branches.map((branch) => {
              const isSelected = activeBranch?.slug === branch.slug;

              return (
                <button
                  key={branch.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedBranchSlug(branch.slug)}
                  className={`inline-flex min-h-11 items-center justify-center rounded-pill border px-5 py-2 text-xs font-medium tracking-[0.16em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent ${
                    isSelected
                      ? 'border-brand-primary bg-brand-primary text-ink-inverse'
                      : 'border-border-strong bg-surface-primary text-ink-primary hover:border-brand-primary'
                  }`}
                >
                  {branch.name}
                </button>
              );
            })}
          </div>

          {activeBranch ? (
            <p className="text-overflow-safe text-xs font-light leading-relaxed text-ink-secondary">
              {activeBranch.address} ·{' '}
              {formatPrimaryHours(activeBranch.hours, hoursFallback)}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <Link
          href={bookingHref}
          className="inline-flex min-h-12 items-center justify-center rounded-pill bg-brand-primary px-7 py-3 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
        >
          {bookLabel}
        </Link>

        {whatsAppHref ? (
          <a
            href={whatsAppHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center justify-center rounded-pill border border-brand-primary/35 bg-surface-primary px-7 py-3 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:border-brand-primary hover:bg-brand-primary hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
          >
            {copy.whatsappCta}
          </a>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex min-h-12 cursor-not-allowed items-center justify-center rounded-pill border border-border-subtle bg-surface-muted px-7 py-3 text-xs font-medium tracking-[0.16em] text-ink-muted uppercase"
          >
            {copy.whatsappUnavailable}
          </span>
        )}
      </div>
    </section>
  );
}
