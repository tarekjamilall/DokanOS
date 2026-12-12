// src/app/(frontend)/layout.tsx
import React from 'react';
import { Poppins, Noto_Sans_Bengali } from 'next/font/google';
import '../globals.css';
import '@/styles/storefront-themes.css';
import { LanguageProvider } from '@/context/LanguageContext';

const poppins = Poppins({
  variable: '--font-poppins',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

const notoSansBengali = Noto_Sans_Bengali({
  variable: '--font-noto-bengali',
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

export const metadata = {
  title: 'E-Commerce SaaS',
  description: 'Multi-tenant E-Commerce SaaS Platform',
};

export default function FrontendLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${poppins.variable} ${notoSansBengali.variable}`}
    >
      <body
        style={{
          fontFamily:
            'var(--font-poppins), var(--font-noto-bengali), sans-serif',
        }}
        className="min-h-screen bg-stone-50 text-stone-900 antialiased"
      >
        <LanguageProvider>
          <div className="min-h-screen flex flex-col justify-between">
            <main className="flex-1">{children}</main>
          </div>
        </LanguageProvider>
      </body>
    </html>
  );
}