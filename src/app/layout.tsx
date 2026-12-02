import type { Metadata } from 'next';
import { Cormorant_Garamond, Montserrat } from 'next/font/google';
import type { ReactNode } from 'react';
import { DEFAULT_LOCALE, getDictionary, getDirection } from '@/i18n';
import { EDITORIAL_ASSETS } from '@/lib/media/assets';
import { resolveSiteUrl, toAbsoluteSiteAssetUrl } from '@/lib/seo/helpers';
import './globals.css';

const serifFont = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-serif-family',
  display: 'swap',
});

const sansFont = Montserrat({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-sans-family',
  display: 'swap',
});

const defaultDictionary = getDictionary(DEFAULT_LOCALE);
const siteUrl = resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
const defaultOgImageUrl = toAbsoluteSiteAssetUrl(
  EDITORIAL_ASSETS.heroClinic,
  siteUrl,
);

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: defaultDictionary.metadata.title,
  description: defaultDictionary.metadata.description,
  openGraph: {
    type: 'website',
    siteName: defaultDictionary.brand.officialName,
    locale: 'en_AE',
    url: siteUrl,
    title: defaultDictionary.metadata.title,
    description: defaultDictionary.metadata.description,
    images: [
      {
        url: defaultOgImageUrl,
        alt: defaultDictionary.home.hero.imageAlt,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: defaultDictionary.metadata.title,
    description: defaultDictionary.metadata.description,
    images: [defaultOgImageUrl],
  },
};

export interface RootLayoutProps {
  readonly children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  const locale = DEFAULT_LOCALE;
  const direction = getDirection(locale);

  return (
    <html
      lang={locale}
      dir={direction}
      className={`${serifFont.variable} ${sansFont.variable}`}
    >
      <body className="min-h-screen bg-surface-primary font-sans text-ink-primary antialiased">
        {children}
      </body>
    </html>
  );
}
