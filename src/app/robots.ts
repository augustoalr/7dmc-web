import type { MetadataRoute } from 'next';
import { isPreviewAccessEnabled } from '@/lib/preview/access.server';
import { resolveSiteUrl } from '@/lib/seo/helpers';

export const dynamic = 'force-dynamic';

export default function robots(): MetadataRoute.Robots {
  if (isPreviewAccessEnabled()) {
    return {
      rules: [
        {
          userAgent: '*',
          disallow: '/',
        },
      ],
    };
  }

  const siteUrl = resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/studio', '/studio/', '/api/'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
