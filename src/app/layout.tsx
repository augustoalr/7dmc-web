import type { Metadata } from 'next';
import { Cormorant_Garamond, Montserrat } from 'next/font/google';
import type { ReactNode } from 'react';
import { DEFAULT_LOCALE, getDictionary, getDirection } from '@/i18n';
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

export const metadata: Metadata = {
  title: defaultDictionary.metadata.title,
  description: defaultDictionary.metadata.description,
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
