// src/app/(frontend)/[domain]/StorefrontClient.tsx
'use client';

import React, { useState, useEffect } from 'react';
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
import { CartItem } from '@/components/storefront/pages/types';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';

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
  products = [],
  categories = [],
  activeCategory: initialCategory = '',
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

  const pageCopy: Record<string, Record<string, string>> = themeConfig?.pageCopy || {};

  const [activePage, setActivePage] = useState<PageKey>('home');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [miniCartOpen, setMiniCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(products?.at(0) || null);
  const [activeCategory, setActiveCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const cartStorageKey = `dokanos_cart_${domain || 'default'}`;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(cartStorageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setCart(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, [cartStorageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(cartStorageKey, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart, cartStorageKey]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2200);
  };

  const handleAddToCart = (product: {
    id: string;
    title: string;
    price: number;
    image?: string;
    quantity?: number;
    variantLabel?: string;
  }) => {
    const qtyToAdd = Math.max(1, Number(product.quantity) || 1);
    const itemKey = product.variantLabel
      ? `${product.id}__${product.variantLabel}`
      : product.id;

    setCart((prev) => {
      const existing = prev.find((i) => i.id === itemKey);
      if (existing) {
        return prev.map((i) =>
          i.id === itemKey ? { ...i, quantity: i.quantity + qtyToAdd } : i
        );
      }
      return [
        ...prev,
        {
          id: itemKey,
          title: product.variantLabel
            ? `${product.title} (${product.variantLabel})`
            : product.title,
          price: Number(product.price) || 0,
          quantity: qtyToAdd,
          image:
            product.image ||
            'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=300&q=80',
          variantLabel: product.variantLabel,
        },
      ];
    });
    setMiniCartOpen(true);
    showToast(`${product.title} added to cart`);
  };

  const handleBuyNow = (product: {
    id: string;
    title: string;
    price: number;
    image?: string;
    quantity?: number;
    variantLabel?: string;
  }) => {
    handleAddToCart(product);
    setMiniCartOpen(false);
    handleNavigatePage('checkout');
  };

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
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const renderHomeBlock = (block: SectionBlock) => {
    const commonProps = {
      block,
      isEditorMode: false,
      selectedElKey: null,
      products,
      categories,
      onNavigatePage: handleNavigatePage,
      onAddToCart: handleAddToCart,
      onBuyNow: handleBuyNow,
      onSelectProduct: (prod: any) => setSelectedProduct(prod),
      onSelectCategory: (catName: string) => {
        setActiveCategory(catName);
        handleNavigatePage('category');
      },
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
      className="min-h-screen aura-canvas bg-[#f8fafc] text-slate-900 font-sans flex flex-col justify-between relative"
    >
      {toastMsg && (
        <div className="fixed bottom-20 lg:bottom-6 right-6 z-50 px-4 py-2.5 rounded-full bg-slate-900 text-white text-xs font-bold shadow-xl">
          ✓ {toastMsg}
        </div>
      )}

      <div>
        <StoreHeader
          storeName={storeName || domain.toUpperCase()}
          brandLogo={tenant?.brandLogo || ''}
          showAnnouncement={tenant?.showAnnouncement === true}
          announcementText={tenant?.announcementText || ''}
          headerLinks={tenant?.headerLinks}
          showTrackOrder={tenant?.showTrackOrder !== false}
          cartCount={totalCartCount}
          isEditorMode={false}
          onNavigatePage={handleNavigatePage}
          onOpenCart={() => setMiniCartOpen(true)}
          onSearchSubmit={(q) => setSearchQuery(q)}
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
              domain={domain}
              storeName={storeName || domain.toUpperCase()}
              products={products}
              categories={categories}
              selectedProduct={selectedProduct}
              onSelectProduct={(prod) => setSelectedProduct(prod)}
              activeCategory={activeCategory}
              onSelectCategory={(cat) => setActiveCategory(cat)}
              cart={cart}
              searchQuery={searchQuery}
              onAddToCart={handleAddToCart}
              onBuyNow={handleBuyNow}
              onUpdateCartQty={handleUpdateCartQty}
              onRemoveFromCart={handleRemoveFromCart}
              onClearCart={() => setCart([])}
            />
          </main>
        )}
      </div>

      <StoreFooter
        storeName={storeName || domain.toUpperCase()}
        showTrackOrder={tenant?.showTrackOrder !== false}
        onNavigatePage={handleNavigatePage}
      />

      {/* Floating Mini-Cart Slide-Over Drawer */}
      {miniCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMiniCartOpen(false)}
          />
          <aside className="relative w-full max-w-sm bg-white h-full shadow-2xl flex flex-col justify-between z-10">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2 font-extrabold text-sm text-slate-900">
                <ShoppingBag className="w-4 h-4 text-brand" />
                <span>Shopping Cart ({totalCartCount})</span>
              </div>
              <button
                type="button"
                onClick={() => setMiniCartOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {cart.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="text-xs font-bold text-slate-500">Your cart is empty.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setMiniCartOpen(false);
                      handleNavigatePage('shop');
                    }}
                    className="btn-grad-buy px-5 py-2 rounded-full text-white text-xs font-bold cursor-pointer"
                  >
                    Browse Products
                  </button>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3 p-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/70"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-16 h-16 rounded-xl object-cover shrink-0 bg-white"
                    />
                    <div className="flex-1 min-w-0 space-y-1">
                      <h4 className="text-xs font-extrabold text-slate-900 line-clamp-1">
                        {item.title}
                      </h4>
                      <div className="text-xs font-black text-brand">
                        ৳ {(item.price * item.quantity).toLocaleString()}
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <div className="flex items-center border border-slate-300 rounded-lg bg-white">
                          <button
                            type="button"
                            onClick={() => handleUpdateCartQty(item.id, -1)}
                            className="p-1 text-slate-600 hover:text-slate-900 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2 text-[11px] font-bold">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => handleUpdateCartQty(item.id, 1)}
                            className="p-1 text-slate-600 hover:text-slate-900 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveFromCart(item.id)}
                          className="p-1 text-rose-500 hover:bg-rose-50 rounded cursor-pointer ml-auto"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-4 border-t border-slate-200 bg-slate-50 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                  <span>Subtotal</span>
                  <span className="text-base font-black text-slate-900">
                    ৳ {cartSubtotal.toLocaleString()}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMiniCartOpen(false);
                      handleNavigatePage('cart');
                    }}
                    className="h-10 rounded-full border border-slate-300 bg-white text-xs font-bold text-slate-800 hover:bg-slate-100 cursor-pointer"
                  >
                    View Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMiniCartOpen(false);
                      handleNavigatePage('checkout');
                    }}
                    className="h-10 rounded-full btn-grad-buy text-white text-xs font-extrabold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <span>Checkout</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}