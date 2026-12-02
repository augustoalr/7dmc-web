export interface WordPressRenderedField {
  readonly rendered?: string;
}

export interface WordPressFeaturedMedia {
  readonly source_url?: string;
  readonly alt_text?: string;
}

export interface WordPressRawCategory {
  readonly id: number;
  readonly name: string;
  readonly slug: string;
  readonly description?: string;
  readonly count?: number;
}

export interface WordPressRawPost {
  readonly id: number;
  readonly slug: string;
  readonly date?: string;
  readonly date_gmt?: string;
  readonly title?: WordPressRenderedField;
  readonly excerpt?: WordPressRenderedField;
  readonly content?: WordPressRenderedField;
  readonly categories?: readonly number[];
  readonly link?: string;
  readonly _embedded?: {
    readonly 'wp:featuredmedia'?: readonly WordPressFeaturedMedia[];
  };
}

export interface WordPressDataset {
  readonly categories: readonly WordPressRawCategory[];
  readonly posts: readonly WordPressRawPost[];
}

export type MigratedBlockStyle = 'normal' | 'h2' | 'h3' | 'h4' | 'blockquote';

export interface MigratedPortableTextSpan {
  readonly _type: 'span';
  readonly _key: string;
  readonly text: string;
  readonly marks: readonly string[];
}

export interface MigratedPortableTextLinkDef {
  readonly _type: 'link';
  readonly _key: string;
  readonly href: string;
}

export interface MigratedPortableTextBlock {
  readonly _type: 'block';
  readonly _key: string;
  readonly style: MigratedBlockStyle;
  readonly listItem?: 'bullet' | 'number';
  readonly level?: number;
  readonly markDefs: readonly MigratedPortableTextLinkDef[];
  readonly children: readonly MigratedPortableTextSpan[];
}

export interface SanitySlugField {
  readonly _type: 'slug';
  readonly current: string;
}

export interface SanityReferenceField {
  readonly _type: 'reference';
  readonly _ref: string;
}

export interface SanityBlogCategoryDocument {
  readonly _id: string;
  readonly _type: 'blogCategory';
  readonly name: string;
  readonly slug: SanitySlugField;
  readonly description: string;
}

export interface DryRunCoverImagePlan {
  readonly mode: 'dry-run';
  readonly sourceUrl: string | null;
  readonly fallbackLocalPath: string;
  readonly alt: string;
}

export interface SanityImageField {
  readonly _type: 'image';
  readonly asset: SanityReferenceField;
  readonly alt: string;
}

export interface SanityPostSeoField {
  readonly metaTitle: string;
  readonly metaDescription: string;
}

export interface MigratedPostDraft {
  readonly _id: string;
  readonly _type: 'post';
  readonly wpId: number;
  readonly originalSlug: string;
  readonly title: string;
  readonly slug: SanitySlugField;
  readonly coverImagePlan: DryRunCoverImagePlan;
  readonly excerpt: string;
  readonly body: readonly MigratedPortableTextBlock[];
  readonly category: SanityReferenceField;
  readonly publishedAt: string;
  readonly readTimeMinutes: number;
  readonly seo: SanityPostSeoField;
}

export interface SanityPostDocument {
  readonly _id: string;
  readonly _type: 'post';
  readonly title: string;
  readonly slug: SanitySlugField;
  readonly coverImage: SanityImageField;
  readonly excerpt: string;
  readonly body: readonly MigratedPortableTextBlock[];
  readonly category: SanityReferenceField;
  readonly publishedAt: string;
  readonly readTimeMinutes: number;
  readonly seo: SanityPostSeoField;
}

export interface ValidationResult {
  readonly ok: boolean;
  readonly errors: readonly string[];
}

export type MigrationMode = 'dry-run' | 'apply' | 'rollback';

export interface MigrationRunSummary {
  readonly mode: MigrationMode;
  readonly source: 'wordpress-api' | 'fixture-file' | 'sanity-dataset';
  readonly categoriesCount: number;
  readonly postsCount: number;
  readonly uploadedAssetsCount: number;
  readonly reusedAssetsCount: number;
  readonly fallbackCoversCount: number;
  readonly deletedPostsCount: number;
  readonly deletedCategoriesCount: number;
  readonly skippedReferencedCategoriesCount: number;
  readonly warnings: readonly string[];
}
