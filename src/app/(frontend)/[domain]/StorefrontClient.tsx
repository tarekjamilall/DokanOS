'use client';

import React from 'react';
import Navbar from '@/components/storefront/navigation/Navbar';
import Footer from '@/components/storefront/navigation/Footer';
import BlockRenderer from '@/components/storefront/BlockRenderer';

type Props = {
  domain: string;
  storeName: string;
  tenant?: any;
  products: any[];
  categories?: any[];
  activeCategory?: string;
};

export default function StorefrontClient({
  domain,
  storeName,
  tenant = {},
  products = [],
  categories = [],
  activeCategory = 'all',
}: Props) {
  const themeConfig = (tenant?.themeConfig as Record<string, any>) || {};
  const activeTemplateId =
    themeConfig?.templateId || tenant?.activeTemplate || 'template-01';
  const primaryColor =
    themeConfig?.styles?.primaryColor || tenant?.primaryColor || '#4f46e5';
  const accentColor =
    themeConfig?.styles?.accentColor || '#9333ea';

  // বিল্ডার (themeConfig.pages.home) অথবা পুরনো (homeBlocks) থেকে ব্লক পড়া
  const rawBlocks: any[] =
    themeConfig?.pages?.home || tenant?.homeBlocks || [];

  // উভয় ফরম্যাট (status: 'active' এবং enabled: true) সাপোর্ট করা
  const blocks = rawBlocks.map((b) => ({
    ...b,
    enabled: b.enabled !== undefined ? b.enabled : b.status === 'active',
  }));

  return (
    <div
      data-theme={activeTemplateId}
      style={
        {
          '--brand': primaryColor,
          '--brand-accent': accentColor,
        } as React.CSSProperties
      }
      className="min-h-screen aura-canvas text-stone-800 font-sans flex flex-col justify-between"
    >
      <div>
        {/* 🧭 Dynamic Header / Navbar Component */}
        <Navbar
          domain={domain}
          storeName={storeName}
          brandLogo={tenant?.brandLogo || ''}
          primaryColor={primaryColor}
          headerLayout={tenant?.headerLayout || 'layout-1'}
          showAnnouncement={tenant?.showAnnouncement ?? true}
          announcementText={
            tenant?.announcementText ||
            '🎉 ক্যাশ অন ডেলিভারি (COD) সুবিধা উপলব্ধ | সারা বাংলাদেশে দ্রুত ডেলিভারি'
          }
          announcementBg={tenant?.announcementBg || '#0f172a'}
          announcementTextColor={tenant?.announcementTextColor || '#ffffff'}
          headerLinks={
            tenant?.headerLinks || [
              { label: 'হোম', url: '/' },
              { label: 'সব প্রোডাক্ট', url: '/shop' },
              { label: 'আমাদের কথা', url: '/about-us' },
              { label: 'যোগাযোগ', url: '/contact-us' },
            ]
          }
          showSearchBar={tenant?.showSearchBar ?? true}
          showCartIcon={tenant?.showCartIcon ?? true}
          helplinePhone={tenant?.helplinePhone || tenant?.whatsappNumber || '01700000000'}
          stickyHeader={tenant?.stickyHeader ?? true}
        />

        {/* 🧩 Dynamic Block-Based Page Renderer Engine */}
        <main className="max-w-7xl mx-auto px-4 py-8">
          <BlockRenderer
            blocks={blocks}
            domain={domain}
            storeName={storeName}
            products={products}
            categories={categories}
            activeCategory={activeCategory}
            primaryColor={primaryColor}
          />
        </main>
      </div>

      {/* 📌 Dynamic Footer Component */}
      <Footer
        domain={domain}
        storeName={storeName}
        brandLogo={tenant?.brandLogo || ''}
        primaryColor={primaryColor}
        footerAboutText={
          tenant?.footerAboutText ||
          'আমরা প্রিমিয়াম মানের পণ্য এবং সেরা কাস্টমার সার্ভিস প্রদান করতে প্রতিশ্রুতিবদ্ধ।'
        }
        supportPhone={tenant?.supportPhone || tenant?.helplinePhone || '01700000000'}
        supportEmail={tenant?.supportEmail || 'support@example.com'}
        address={tenant?.address || 'ঢাকা, বাংলাদেশ'}
        copyrightText={tenant?.copyrightText || `© 2026 ${storeName}. All Rights Reserved.`}
        facebookUrl={tenant?.facebookUrl || ''}
        instagramUrl={tenant?.instagramUrl || ''}
        youtubeUrl={tenant?.youtubeUrl || ''}
        showTrustBadges={tenant?.showTrustBadges ?? true}
      />
    </div>
  );
}