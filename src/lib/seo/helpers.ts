import { sanitizeHttpsUrl } from '@/lib/cms';

const DEFAULT_SITE_URL = 'https://7dmc.ae';

export function resolveSiteUrl(rawSiteUrl?: string | null): string {
  const safeUrl = sanitizeHttpsUrl(rawSiteUrl);
  if (!safeUrl) {
    return DEFAULT_SITE_URL;
  }

  return safeUrl.replace(/\/+$/, '');
}

export function toAbsoluteSiteAssetUrl(url: string, siteUrl: string): string {
  const baseUrl = resolveSiteUrl(siteUrl);
  if (url.startsWith('/')) {
    return `${baseUrl}${url}`;
  }

  return url;
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}
