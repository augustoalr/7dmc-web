import type { MetadataRoute } from 'next';
import { resolveSiteUrl } from '@/lib/seo/helpers';

export default function robots(): MetadataRoute.Robots {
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
