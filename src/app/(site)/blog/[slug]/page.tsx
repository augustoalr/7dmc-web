import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BlogArticleBookingCta } from '@/components/blog/BlogArticleBookingCta';
import { BlogAuthorCard } from '@/components/blog/BlogAuthorCard';
import { BlogCoverMedia } from '@/components/blog/BlogCoverMedia';
import { BlogPostCard } from '@/components/blog/BlogPostCard';
import {
  buildArticleJsonLd,
  formatBlogCategoryName,
  formatPostPublishedDate,
  resolvePostBranches,
  resolvePostCoverImage,
  resolveSiteUrl,
  selectRelatedPosts,
  serializeJsonLd,
  toAbsoluteSiteAssetUrl,
} from '@/components/blog/blog.helpers';
import {
  formatBranchNames,
  hasSampleSource,
} from '@/components/home/home.helpers';
import { SampleDataBanner } from '@/components/home/SampleDataBanner';
import { formatCopyTemplate } from '@/components/locations/locations.helpers';
import { ArrowRightIcon } from '@/components/ui/Icons';
import { parsePortableTextNodes } from '@/components/ui/richText.helpers';
import { RichTextBlocks } from '@/components/ui/RichTextBlocks';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatePanel } from '@/components/ui/StatePanel';
import { DEFAULT_LOCALE, getDictionary } from '@/i18n';
import {
  getBranches,
  getPostBySlug,
  getPosts,
  getSiteSettings,
} from '@/lib/cms';
import type { WhatsAppEnvFallbacks } from '@/lib/contact/links';
import { getBlogPostHref, SITE_ROUTES } from '@/lib/navigation';

export interface BlogArticlePageProps {
  readonly params: Promise<{ readonly slug: string }>;
}

export async function generateMetadata({
  params,
}: BlogArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const copy = getDictionary(DEFAULT_LOCALE);

  try {
    const postResult = await getPostBySlug(slug);
    const post = postResult.data;

    if (!post) {
      return {
        title: copy.blogPage.metadata.title,
        description: copy.blogPage.metadata.description,
      };
    }

    const title = post.seo?.metaTitle?.trim() || post.title;
    const description =
      post.seo?.metaDescription?.trim() ||
      post.excerpt.trim() ||
      formatCopyTemplate(
        copy.blogPage.metadata.detailDescriptionFallbackTemplate,
        { title: post.title },
      );

    const siteUrl = resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
    const articleUrl = `${siteUrl}${getBlogPostHref(post.slug)}`;
    const resolvedCover = resolvePostCoverImage(post.coverImage, post.title);
    const absoluteCoverUrl = resolvedCover
      ? toAbsoluteSiteAssetUrl(resolvedCover.url, siteUrl)
      : null;
    const validPublishedDate =
      formatPostPublishedDate(post.publishedAt) !== null
        ? post.publishedAt.trim()
        : undefined;

    return {
      title,
      description,
      openGraph: {
        type: 'article',
        title,
        description,
        url: articleUrl,
        ...(validPublishedDate ? { publishedTime: validPublishedDate } : {}),
        ...(absoluteCoverUrl && resolvedCover
          ? {
              images: [
                {
                  url: absoluteCoverUrl,
                  alt: resolvedCover.alt,
                },
              ],
            }
          : {}),
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        ...(absoluteCoverUrl ? { images: [absoluteCoverUrl] } : {}),
      },
    };
  } catch {
    return {
      title: copy.blogPage.metadata.title,
      description: copy.blogPage.metadata.description,
    };
  }
}

export default async function BlogArticlePage({
  params,
}: BlogArticlePageProps) {
  const { slug } = await params;
  const copy = getDictionary(DEFAULT_LOCALE);
  const { blogPage, brand, home, states } = copy;
  const { detail } = blogPage;

  const [postSettled, allPostsSettled, branchesSettled, settingsSettled] =
    await Promise.allSettled([
      getPostBySlug(slug),
      getPosts(),
      getBranches(),
      getSiteSettings(),
    ]);

  if (postSettled.status === 'rejected') {
    return (
      <section className="bg-surface-primary">
        <div className="mx-auto flex max-w-4xl flex-col gap-8 px-gutter py-20 sm:py-28">
          <StatePanel
            variant="error"
            headingAs="h2"
            badgeLabel={detail.postErrorBadge}
            title={detail.postErrorTitle}
            description={detail.postErrorDescription}
            fallbackTitle={states.fallbackTitle}
            fallbackDescription={states.fallbackDescription}
            action={
              <Link
                href={SITE_ROUTES.blog}
                className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-brand-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-brand-primary uppercase transition-colors hover:bg-brand-primary hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
              >
                <span>{detail.backToBlogCta}</span>
                <ArrowRightIcon className="h-3.5 w-3.5 shrink-0" />
              </Link>
            }
          />
        </div>
      </section>
    );
  }

  const post = postSettled.value.data;
  if (!post) {
    notFound();
  }

  const allPosts =
    allPostsSettled.status === 'fulfilled' ? allPostsSettled.value.data : [];
  const allBranches =
    branchesSettled.status === 'fulfilled' ? branchesSettled.value.data : [];
  const settings =
    settingsSettled.status === 'fulfilled' ? settingsSettled.value.data : null;

  const isSampleMode = hasSampleSource([
    postSettled.value.source,
    allPostsSettled.status === 'fulfilled'
      ? allPostsSettled.value.source
      : null,
    branchesSettled.status === 'fulfilled'
      ? branchesSettled.value.source
      : null,
    settingsSettled.status === 'fulfilled'
      ? settingsSettled.value.source
      : null,
  ]);

  const categoryLabel =
    formatBlogCategoryName(post.category) || detail.uncategorizedLabel;
  const readTimeText = formatCopyTemplate(detail.readTimeTemplate, {
    minutes: Math.max(1, Math.round(post.readTimeMinutes || 1)),
  });
  const formattedDate = formatPostPublishedDate(post.publishedAt);
  const postBranches = resolvePostBranches(post, allBranches);
  const branchSummary = formatBranchNames(
    post.branches,
    detail.allBranchesLabel,
  );
  const relatedPosts = selectRelatedPosts(post, allPosts, 3);
  const hasRichBody = parsePortableTextNodes(post.body).length > 0;

  const siteUrl = resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
  const publisherName = settings?.officialName ?? brand.officialName;
  const articleJsonLd = serializeJsonLd(
    buildArticleJsonLd(post, siteUrl, publisherName),
  );

  const whatsappFallbacks: WhatsAppEnvFallbacks = {
    arjan: process.env.NEXT_PUBLIC_WHATSAPP_ARJAN,
    jumeirah: process.env.NEXT_PUBLIC_WHATSAPP_JUMEIRAH,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: articleJsonLd }}
      />

      {isSampleMode ? <SampleDataBanner copy={home.sampleBanner} /> : null}

      <article className="bg-surface-primary">
        <header className="border-b border-border-subtle bg-surface-warm">
          <div className="mx-auto flex max-w-3xl flex-col gap-6 px-gutter py-14 sm:py-20">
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
                <li>
                  <Link
                    href={SITE_ROUTES.blog}
                    className="transition-colors hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                  >
                    {blogPage.breadcrumbBlog}
                  </Link>
                </li>
                <li aria-hidden="true" className="text-border-strong">
                  /
                </li>
                <li
                  aria-current="page"
                  className="text-overflow-safe line-clamp-1 text-ink-primary"
                >
                  {post.title}
                </li>
              </ol>
            </nav>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
              <span className="font-medium tracking-[0.2em] text-brand-accent uppercase">
                {categoryLabel}
              </span>

              <span aria-hidden="true" className="text-border-strong">
                |
              </span>

              <span className="font-normal tracking-[0.14em] text-ink-muted uppercase">
                {readTimeText}
              </span>

              {formattedDate ? (
                <>
                  <span aria-hidden="true" className="text-border-strong">
                    |
                  </span>
                  <time
                    dateTime={post.publishedAt}
                    className="font-normal tracking-[0.12em] text-ink-muted uppercase"
                  >
                    {detail.publishedLabel}: {formattedDate}
                  </time>
                </>
              ) : null}

              {branchSummary ? (
                <>
                  <span aria-hidden="true" className="text-border-strong">
                    |
                  </span>
                  <span className="text-overflow-safe font-normal tracking-[0.12em] text-ink-muted uppercase">
                    {detail.branchesLabel}: {branchSummary}
                  </span>
                </>
              ) : null}
            </div>

            <h1 className="text-overflow-safe font-serif text-4xl font-normal leading-[1.1] tracking-tight text-ink-primary sm:text-5xl">
              {post.title}
            </h1>

            {post.excerpt.trim() ? (
              <p className="text-overflow-safe text-base font-light leading-relaxed text-ink-secondary sm:text-lg">
                {post.excerpt}
              </p>
            ) : null}
          </div>
        </header>

        <div className="mx-auto flex max-w-3xl flex-col gap-12 px-gutter py-12 sm:gap-14 sm:py-16">
          <BlogCoverMedia
            coverImage={post.coverImage}
            fallbackAlt={post.title}
            categoryLabel={categoryLabel}
            fallbackEyebrow={blogPage.coverFallback.eyebrow}
            fallbackSubtitle={blogPage.coverFallback.subtitle}
            sizes="(max-width: 768px) 100vw, 768px"
            aspectClassName="aspect-[16/9]"
            priority
          />

          <div className="min-w-0">
            {hasRichBody ? (
              <RichTextBlocks blocks={post.body} />
            ) : post.excerpt.trim() ? (
              <p className="text-overflow-safe text-base font-light leading-relaxed text-ink-secondary">
                {post.excerpt}
              </p>
            ) : null}
          </div>

          {post.author ? (
            <BlogAuthorCard
              author={post.author}
              eyebrow={detail.authorEyebrow}
              viewProfileLabel={detail.viewDoctorProfileCta}
              portraitAltPrefix={home.doctors.portraitAltPrefix}
            />
          ) : null}

          <BlogArticleBookingCta
            postTitle={post.title}
            author={post.author}
            branches={postBranches}
            hoursFallback={home.hero.hoursFallback}
            copy={detail}
            whatsappFallbacks={whatsappFallbacks}
          />

          {relatedPosts.length === 0 ? (
            <div className="border-t border-border-subtle pt-8">
              <Link
                href={SITE_ROUTES.blog}
                className="group inline-flex min-h-11 items-center gap-2.5 text-xs font-medium tracking-[0.18em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
              >
                <span>{detail.backToBlogCta}</span>
                <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          ) : null}
        </div>
      </article>

      {relatedPosts.length > 0 ? (
        <section
          aria-labelledby="related-articles-heading"
          className="border-t border-border-subtle bg-surface-secondary"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-12 px-gutter py-16 sm:gap-14 sm:py-24">
            <SectionHeading
              id="related-articles-heading"
              eyebrow={detail.relatedEyebrow}
              title={detail.relatedHeading}
            />

            <div className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
              {relatedPosts.map((relatedPost) => (
                <BlogPostCard
                  key={relatedPost.id}
                  post={relatedPost}
                  cardCopy={blogPage.card}
                  coverFallbackCopy={blogPage.coverFallback}
                />
              ))}
            </div>

            <div className="border-t border-border-subtle pt-8">
              <Link
                href={SITE_ROUTES.blog}
                className="group inline-flex min-h-11 items-center gap-2.5 text-xs font-medium tracking-[0.18em] text-ink-primary uppercase transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
              >
                <span>{detail.backToBlogCta}</span>
                <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
