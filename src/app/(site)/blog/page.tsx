import type { Metadata } from 'next';
import Link from 'next/link';
import { BlogDirectoryClient } from '@/components/blog/BlogDirectoryClient';
import {
  normalizeBlogCategoryFilter,
  prepareBlogFilterCategories,
  sortPostsByDateDesc,
} from '@/components/blog/blog.helpers';
import { FinalCtaSection } from '@/components/home/FinalCtaSection';
import { hasSampleSource } from '@/components/home/home.helpers';
import { SampleDataBanner } from '@/components/home/SampleDataBanner';
import {
  normalizeBranchFilter,
  normalizeSearchQuery,
} from '@/components/services/services.helpers';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatePanel } from '@/components/ui/StatePanel';
import { DEFAULT_LOCALE, getDictionary } from '@/i18n';
import { getBlogCategories, getBranches, getPosts } from '@/lib/cms';
import type { WhatsAppEnvFallbacks } from '@/lib/contact/links';
import { SITE_ROUTES } from '@/lib/navigation';

const defaultCopy = getDictionary(DEFAULT_LOCALE);

export const metadata: Metadata = {
  title: defaultCopy.blogPage.metadata.title,
  description: defaultCopy.blogPage.metadata.description,
};

export interface BlogPageProps {
  readonly searchParams?: Promise<{
    readonly category?: string | string[];
    readonly branch?: string | string[];
    readonly q?: string | string[];
  }>;
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const copy = getDictionary(DEFAULT_LOCALE);
  const { blogPage, home, states } = copy;

  const [postsSettled, categoriesSettled, branchesSettled] =
    await Promise.allSettled([
      getPosts(),
      getBlogCategories(),
      getBranches(),
    ]);

  const rawPosts =
    postsSettled.status === 'fulfilled' ? postsSettled.value.data : [];
  const posts = sortPostsByDateDesc(rawPosts);
  const hasPostsError = postsSettled.status === 'rejected';

  const rawCategories =
    categoriesSettled.status === 'fulfilled'
      ? categoriesSettled.value.data
      : [];
  const categories = prepareBlogFilterCategories(rawCategories);
  const branches =
    branchesSettled.status === 'fulfilled' ? branchesSettled.value.data : [];

  const isSampleMode = hasSampleSource([
    postsSettled.status === 'fulfilled' ? postsSettled.value.source : null,
    categoriesSettled.status === 'fulfilled'
      ? categoriesSettled.value.source
      : null,
    branchesSettled.status === 'fulfilled'
      ? branchesSettled.value.source
      : null,
  ]);

  const initialCategory = normalizeBlogCategoryFilter(
    resolvedSearchParams.category,
    categories,
  );
  const initialBranch = normalizeBranchFilter(
    resolvedSearchParams.branch,
    branches,
  );
  const initialQuery = normalizeSearchQuery(resolvedSearchParams.q);

  const whatsappFallbacks: WhatsAppEnvFallbacks = {
    arjan: process.env.NEXT_PUBLIC_WHATSAPP_ARJAN,
    jumeirah: process.env.NEXT_PUBLIC_WHATSAPP_JUMEIRAH,
  };

  return (
    <>
      {isSampleMode ? <SampleDataBanner copy={home.sampleBanner} /> : null}

      <section className="border-b border-border-subtle bg-surface-warm">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-gutter py-16 sm:py-24">
          <nav aria-label={blogPage.breadcrumbAriaLabel}>
            <ol className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-muted uppercase">
              <li>
                <Link
                  href={SITE_ROUTES.home}
                  className="transition-colors hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                >
                  {blogPage.breadcrumbHome}
                </Link>
              </li>
              <li aria-hidden="true" className="text-border-strong">
                /
              </li>
              <li aria-current="page" className="text-ink-primary">
                {blogPage.breadcrumbBlog}
              </li>
            </ol>
          </nav>

          <div className="flex max-w-3xl flex-col gap-4">
            <p className="text-overflow-safe text-xs font-medium tracking-[0.22em] text-brand-accent uppercase">
              {blogPage.index.eyebrow}
            </p>
            <h1 className="text-overflow-safe font-serif text-4xl font-normal leading-[1.08] tracking-tight text-ink-primary sm:text-6xl">
              {blogPage.index.heading}
            </h1>
            <p className="text-overflow-safe text-base font-light leading-relaxed text-ink-secondary sm:text-lg">
              {blogPage.index.intro}
            </p>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="blog-directory-heading"
        className="bg-surface-primary"
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-12 px-gutter py-16 sm:gap-16 sm:py-24">
          <SectionHeading
            id="blog-directory-heading"
            eyebrow={blogPage.index.directoryEyebrow}
            title={blogPage.index.directoryHeading}
          />

          {hasPostsError ? (
            <StatePanel
              variant="error"
              headingAs="h3"
              badgeLabel={blogPage.index.errorBadge}
              title={blogPage.index.errorTitle}
              description={blogPage.index.errorDescription}
              fallbackTitle={states.fallbackTitle}
              fallbackDescription={states.fallbackDescription}
            />
          ) : posts.length === 0 ? (
            <StatePanel
              variant="empty"
              headingAs="h3"
              badgeLabel={blogPage.index.emptyBadge}
              title={blogPage.index.emptyTitle}
              description={blogPage.index.emptyDescription}
              fallbackTitle={states.fallbackTitle}
              fallbackDescription={states.fallbackDescription}
            />
          ) : (
            <BlogDirectoryClient
              key={`${initialCategory}:${initialBranch}:${initialQuery}`}
              posts={posts}
              categories={categories}
              branches={branches}
              initialCategory={initialCategory}
              initialBranch={initialBranch}
              initialQuery={initialQuery}
              copy={blogPage.index}
              cardCopy={blogPage.card}
              coverFallbackCopy={blogPage.coverFallback}
              statesCopy={states}
            />
          )}
        </div>
      </section>

      <FinalCtaSection
        branches={branches}
        whatsappMessageTemplate={home.hero.whatsappMessageTemplate}
        copy={home.finalCta}
        whatsappFallbacks={whatsappFallbacks}
      />
    </>
  );
}
