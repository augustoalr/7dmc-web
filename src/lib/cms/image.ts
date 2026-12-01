import { createImageUrlBuilder } from '@sanity/image-url';
import { getSanityPublicEnv, isSanityConfigured } from '@/sanity/env';
import type { CmsImageCrop, CmsImageHotspot } from './types';

export interface RawSanityImageSource {
  readonly asset?: {
    readonly _ref?: string;
    readonly _id?: string;
    readonly url?: string;
  } | null;
  readonly hotspot?: Partial<CmsImageHotspot> | null;
  readonly crop?: Partial<CmsImageCrop> | null;
  readonly alt?: string | null;
  readonly dimensions?: {
    readonly width?: number | null;
    readonly height?: number | null;
  } | null;
}

export interface BuildImageUrlOptions {
  readonly width?: number;
  readonly height?: number;
  readonly quality?: number;
}

export function buildSanityImageUrl(
  image: RawSanityImageSource | null | undefined,
  options: BuildImageUrlOptions = {},
): string | null {
  if (!isSanityConfigured()) {
    return null;
  }

  const assetRef = image?.asset?._ref?.trim() || image?.asset?._id?.trim();
  if (!image || !assetRef) {
    return null;
  }

  const { projectId, dataset } = getSanityPublicEnv();

  try {
    const builder = createImageUrlBuilder({ projectId, dataset });
    let pipeline = builder.image(image).auto('format');

    if (typeof options.width === 'number' && options.width > 0) {
      pipeline = pipeline.width(Math.round(options.width));
    }

    if (typeof options.height === 'number' && options.height > 0) {
      pipeline = pipeline.height(Math.round(options.height));
    }

    if (
      typeof options.width === 'number' &&
      options.width > 0 &&
      typeof options.height === 'number' &&
      options.height > 0
    ) {
      pipeline = pipeline.fit('crop');
    }

    if (
      typeof options.quality === 'number' &&
      options.quality >= 1 &&
      options.quality <= 100
    ) {
      pipeline = pipeline.quality(Math.round(options.quality));
    }

    const generatedUrl = pipeline.url();
    return generatedUrl.startsWith('https://') ? generatedUrl : null;
  } catch {
    return null;
  }
}
