import Link from 'next/link';
import { formatBranchNames } from '@/components/home/home.helpers';
import { formatCopyTemplate } from '@/components/locations/locations.helpers';
import { ArrowRightIcon } from '@/components/ui/Icons';
import type { Dictionary } from '@/i18n';
import type { Post } from '@/lib/cms';
import { getBlogPostHref } from '@/lib/navigation';
import { formatBlogCategoryName, formatPostPublishedDate } from './blog.helpers';
import { BlogCoverMedia } from './BlogCoverMedia';

export interface BlogPostCardProps {
  readonly post: Post;
  readonly cardCopy: Dictionary['blogPage']['card'];
  readonly coverFallbackCopy: Dictionary['blogPage']['coverFallback'];
  readonly headingAs?: 'h2' | 'h3';
}

export function BlogPostCard({
  post,
  cardCopy,
  coverFallbackCopy,
  headingAs = 'h3',
}: BlogPostCardProps) {
  const HeadingTag = headingAs;
  const postHref = getBlogPostHref(post.slug);
  const categoryLabel =
    formatBlogCategoryName(post.category) || cardCopy.uncategorizedLabel;
  const readTimeText = formatCopyTemplate(cardCopy.readTimeTemplate, {
    minutes: Math.max(1, Math.round(post.readTimeMinutes || 1)),
  });
  const formattedDate = formatPostPublishedDate(post.publishedAt);
  const branchSummary = formatBranchNames(
    post.branches,
    cardCopy.allBranchesLabel,
  );

  return (
    <article className="group flex min-w-0 flex-col gap-5 border-b border-border-subtle pb-8">
      <Link
        href={postHref}
        aria-label={post.title}
        className="block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
      >
        <BlogCoverMedia
          coverImage={post.coverImage}
          fallbackAlt={post.title}
          categoryLabel={categoryLabel}
          fallbackEyebrow={coverFallbackCopy.eyebrow}
          fallbackSubtitle={coverFallbackCopy.subtitle}
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
          aspectClassName="aspect-[16/10]"
          hoverZoom
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
          <span className="text-overflow-safe font-medium tracking-[0.18em] text-brand-accent uppercase">
            {categoryLabel}
          </span>

          <span aria-hidden="true" className="text-border-strong">
            |
          </span>

          <span className="font-normal tracking-[0.12em] text-ink-muted uppercase">
            {readTimeText}
          </span>
        </div>

        <HeadingTag className="text-overflow-safe font-serif text-2xl font-normal leading-snug text-ink-primary">
          <Link
            href={postHref}
            className="transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
          >
            {post.title}
          </Link>
        </HeadingTag>

        {post.excerpt.trim() ? (
          <p className="text-overflow-safe line-clamp-3 text-sm font-light leading-relaxed text-ink-secondary">
            {post.excerpt}
          </p>
        ) : null}

        <div className="mt-auto flex flex-col gap-3 pt-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-light text-ink-muted">
            {formattedDate ? (
              <time dateTime={post.publishedAt}>{formattedDate}</time>
            ) : null}

            {formattedDate && branchSummary ? (
              <span aria-hidden="true" className="text-border-strong">
                ·
              </span>
            ) : null}

            {branchSummary ? (
              <span className="text-overflow-safe">{branchSummary}</span>
            ) : null}
          </div>

          <Link
            href={postHref}
            className="inline-flex min-h-10 w-fit items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
          >
            <span>{cardCopy.readArticleCta}</span>
            <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </article>
  );
}
