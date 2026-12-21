import type { Metadata } from 'next';
import Image from 'next/image';
import { redirect } from 'next/navigation';
import { PreviewAccessForm } from '@/components/preview/PreviewAccessForm';
import { DEFAULT_LOCALE, getDictionary } from '@/i18n';
import { BRAND_ASSETS } from '@/lib/media/assets';
import {
  isPreviewAccessEnabled,
  sanitizePreviewRedirectPath,
} from '@/lib/preview/access.server';

export const dynamic = 'force-dynamic';

const defaultCopy = getDictionary(DEFAULT_LOCALE);

export const metadata: Metadata = {
  title: defaultCopy.previewAccess.metadata.title,
  description: defaultCopy.previewAccess.metadata.description,
  robots: {
    index: false,
    follow: false,
  },
};

export interface PreviewAccessPageProps {
  readonly searchParams?: Promise<{
    readonly next?: string | string[];
  }>;
}

export default async function PreviewAccessPage({
  searchParams,
}: PreviewAccessPageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const rawNext = Array.isArray(resolvedSearchParams.next)
    ? resolvedSearchParams.next[0]
    : resolvedSearchParams.next;
  const safeNext = sanitizePreviewRedirectPath(rawNext);

  if (!isPreviewAccessEnabled()) {
    redirect(safeNext);
  }

  const copy = getDictionary(DEFAULT_LOCALE);
  const { previewAccess } = copy;

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface-warm px-gutter py-16">
      <section className="w-full max-w-md rounded-card border border-border-subtle bg-surface-primary p-card-lg shadow-elevated">
        <div className="flex flex-col gap-8 text-center">
          <div className="flex justify-center border-b border-border-subtle pb-6">
            <Image
              src={BRAND_ASSETS.logoHorizontal}
              alt={previewAccess.logoAlt}
              width={184}
              height={44}
              priority
              unoptimized
              className="h-10 w-auto object-contain"
            />
          </div>

          <div className="flex flex-col gap-3">
            <p className="text-xs font-medium tracking-[0.22em] text-brand-accent uppercase">
              {previewAccess.eyebrow}
            </p>
            <h1 className="text-overflow-safe font-serif text-3xl font-normal leading-tight tracking-tight text-ink-primary sm:text-4xl">
              {previewAccess.heading}
            </h1>
            <p className="text-overflow-safe text-sm font-light leading-relaxed text-ink-secondary">
              {previewAccess.description}
            </p>
          </div>

          <PreviewAccessForm nextPath={safeNext} copy={previewAccess} />

          <p className="text-overflow-safe border-t border-border-subtle pt-5 text-xs leading-relaxed text-ink-muted">
            {previewAccess.confidentialityNote}
          </p>
        </div>
      </section>
    </main>
  );
}
