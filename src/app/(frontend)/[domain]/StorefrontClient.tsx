// src/app/(frontend)/[domain]/StorefrontClient.tsx
'use client';

import React, { useState } from 'react';
import {
  THEME_REGISTRY,
  SectionBlock,
  PageKey,
} from '@/data/templates/theme-registry';
import { StoreHeader, StoreFooter } from '@/components/storefront/blocks/StoreHeaderFooter';
import HeroSections from '@/components/storefront/blocks/HeroSections';
import CategorySections from '@/components/storefront/blocks/CategorySections';
import ProductGridSections from '@/components/storefront/blocks/ProductGridSections';
import PromoDealSections from '@/components/storefront/blocks/PromoDealSections';
import ReviewsSections from '@/components/storefront/blocks/ReviewsSections';
import TrustBadgeSections from '@/components/storefront/blocks/TrustBadgeSections';
import PageRenderer from '@/components/storefront/pages/PageRenderer';
// import { CartItem } from '@/components/storefront/pages/types';

type CartItem = {
  id: string;
  title: string;
  price: number;
  quantity: number;
  image: string;
};

type Props = {
  domain: string;
  storeName: string;
  tenant?: any;
  products?: any[];
  categories?: any[];
  activeCategory?: string;
};

export default function StorefrontClient({
  domain,
  storeName,
  tenant = {},
}: Props) {
  const themeConfig = (tenant?.themeConfig as Record<string, any>) || {};
  const fallbackTheme = Object.values(THEME_REGISTRY).at(0);

  const activeTemplateId: string =
    themeConfig?.templateId && THEME_REGISTRY[themeConfig.templateId]
      ? themeConfig.templateId
      : fallbackTheme?.id || 'template-01';

  const currentTheme = THEME_REGISTRY[activeTemplateId] || fallbackTheme;

  const primaryColor: string =
    themeConfig?.styles?.primaryColor ||
    tenant?.primaryColor ||
    currentTheme?.styles.primaryColor ||
    '#4f46e5';

  const accentColor: string =
    themeConfig?.styles?.accentColor ||
    currentTheme?.styles.accentColor ||
    '#9333ea';

  const blocks: SectionBlock[] =
    Array.isArray(themeConfig?.pages?.home) && themeConfig.pages.home.length > 0
      ? themeConfig.pages.home
      : currentTheme?.pages.home || [];

  const pageCopy: Record<string, Record<string, string>> =
    themeConfig?.pageCopy || {};

  const [activePage, setActivePage] = useState<PageKey>('home');
  const [cart, setCart] = useState<CartItem[]>([]);

  const handleUpdateCartQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const handleNavigatePage = (page: PageKey) => {
    setActivePage(page);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const renderHomeBlock = (block: SectionBlock) => {
    const commonProps = {
      block,
      isEditorMode: false,
      selectedElKey: null,
      onNavigatePage: handleNavigatePage,
    };

    switch (block.type) {
      case 'hero_slider':
      case 'hero_banner':
        return <HeroSections {...commonProps} />;
      case 'taxonomy_loop':
      case 'category_grid':
        return <CategorySections {...commonProps} />;
      case 'product_grid':
        return <ProductGridSections {...commonProps} />;
      case 'flash_sale':
      case 'promo_banner':
      case 'deal_spotlight':
      case 'editorial_showcase':
        return <PromoDealSections {...commonProps} />;
      case 'reviews_social':
        return <ReviewsSections {...commonProps} />;
      case 'trust_badges':
        return <TrustBadgeSections {...commonProps} />;
      default:
        return null;
    }
  };

  return (
    <div
      data-theme={activeTemplateId}
      style={
        {
          '--brand': primaryColor,
          '--brand-accent': accentColor,
        } as React.CSSProperties
      }
      className="min-h-screen aura-canvas bg-[#f8fafc] text-slate-900 font-sans flex flex-col justify-between"
    >
      <div>
        <StoreHeader
          storeName={storeName || domain.toUpperCase()}
          cartCount={totalCartCount}
          isEditorMode={false}
          onNavigatePage={handleNavigatePage}
          onOpenCart={() => handleNavigatePage('cart')}
        />

        {activePage === 'home' ? (
          <main className="space-y-6 sm:space-y-8 py-4 sm:py-6">
            {blocks.map((block) => {
              if (block.status !== 'active') return null;
              return <div key={block.id}>{renderHomeBlock(block)}</div>;
            })}
          </main>
        ) : (
          <main>
            <PageRenderer
              pageKey={activePage}
              pageCopy={pageCopy}
              isEditorMode={false}
              selectedElKey={null}
              onNavigatePage={handleNavigatePage}
              storeName={storeName || domain.toUpperCase()}
              cart={cart}
              onUpdateCartQty={handleUpdateCartQty}
              onRemoveFromCart={handleRemoveFromCart}
            />
          </main>
        )}
      </div>

      <StoreFooter
        storeName={storeName || domain.toUpperCase()}
        onNavigatePage={handleNavigatePage}
      />
    </div>
  );
}