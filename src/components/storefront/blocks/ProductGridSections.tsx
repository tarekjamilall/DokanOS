// src/components/storefront/blocks/ProductGridSections.tsx
'use client';

import React, { useState } from 'react';
import { ShoppingCart, Zap, Star, ArrowRight } from 'lucide-react';
import { Editable, ElementKind } from '@/components/builder/Editable';
import { BlockRenderProps } from './types';

const DEFAULT_PRODUCTS = [
  {
    id: 'p1',
    title: '240 GSM Heavyweight Supima Crew-Neck Tee',
    category: 'T-Shirts',
    price: 950,
    oldPrice: 1250,
    badge: 'New',
    rating: '4.9',
    img: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=85',
  },
  {
    id: 'p2',
    title: 'Resham Collar Embroidered Cotton Panjabi',
    category: 'Panjabi',
    price: 1850,
    oldPrice: 2350,
    badge: 'Bestseller',
    rating: '4.9',
    img: '[suspicious link removed]',
  },
  {
    id: 'p3',
    title: 'Handcrafted Full-Grain Leather Bifold Wallet',
    category: 'Wallets',
    price: 1290,
    oldPrice: 1650,
    badge: '-22%',
    rating: '4.8',
    img: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=600&q=85',
  },
  {
    id: 'p4',
    title: 'Minimalist Court Leather Low-Top Sneakers',
    category: 'Sneakers',
    price: 2890,
    oldPrice: 3490,
    badge: 'Trending',
    rating: '4.9',
    img: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=600&q=85',
  },
];

export default function ProductGridSections({
  block,
  isEditorMode = false,
  selectedElKey,
  onSelectElement,
  onNavigatePage,
  products,
  onAddToCart,
  onBuyNow,
  onSelectProduct,
}: BlockRenderProps) {
  const s = block.settings || {};
  const variant = block.variant || 'aura-card-grid';
  const [activeTab, setActiveTab] = useState<string>('All');

  const handleSelect = (elKey: string, label: string, kind: ElementKind) => {
    onSelectElement?.(block.id, elKey, label, kind);
  };
  const isSel = (elKey: string) => selectedElKey === `${block.id}:${elKey}`;

  const items =
    products && products.length > 0
      ? products.map((p: any, i: number) => ({
          ...p,
          id: String(p.id || `prod_${i}`),
          title: p.title || p.name || 'Store Product',
          category:
            typeof p.category === 'object'
              ? p.category?.name || 'Featured'
              : p.categoryName || 'Featured',
          price: Number(p.salePrice || p.price || 0),
          oldPrice: Number(p.regularPrice || p.oldPrice || 0),
          badge: p.badge || (p.salePrice && p.regularPrice ? 'Sale' : 'New'),
          rating: p.rating || '4.9',
          img:
            p.image ||
            p.thumbnail ||
            (Array.isArray(p.images) ? p.images.at(0)?.image?.url : undefined) ||
            DEFAULT_PRODUCTS[i % DEFAULT_PRODUCTS.length].img,
        }))
      : DEFAULT_PRODUCTS;

  const dynamicCats = Array.from(new Set(items.map((x) => x.category))).slice(0, 5);
  const tabs = ['All', ...dynamicCats];
  const filteredItems =
    activeTab === 'All'
      ? items
      : items.filter((item) => item.category.toLowerCase() === activeTab.toLowerCase());

  const openProductDetail = (prod: any) => {
    if (isEditorMode) return;
    onSelectProduct?.(prod);
    onNavigatePage?.('product');
  };

  if (variant === 'borderless-editorial-grid') {
    return (
      <section
        id="t4-collections"
        data-block="product_grid"
        data-variant="borderless-editorial-grid"
        className="sec-pad px-4 sm:px-8 max-w-7xl mx-auto w-full space-y-5"
      >
        <div className="text-center space-y-1.5">
          <Editable
            elKey="badge_text"
            label="Section Eyebrow"
            kind="text"
            isEditorMode={isEditorMode}
            isSelected={isSel('badge_text')}
            onSelect={handleSelect}
          >
            <span className="text-[10px] sm:text-xs font-extrabold uppercase tracking-[0.2em] text-[#9a6b26] block">
              {s.badge_text || "THE ATELIER'S BEST"}
            </span>
          </Editable>
          <Editable
            elKey="title"
            label="Section Title"
            kind="text"
            isEditorMode={isEditorMode}
            isSelected={isSel('title')}
            onSelect={handleSelect}
          >
            <h2 className="font-editorial-serif text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#23120b]">
              {s.title || 'Handpicked For You'}
            </h2>
          </Editable>
        </div>

        <div className="grid-products grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {items.slice(0, Number(s.limit) || 8).map((p) => (
            <div key={p.id} className="group flex flex-col">
              <div
                onClick={() => openProductDetail(p)}
                className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-[#f5ede0] border border-[#e6d5b8] cursor-pointer"
              >
                <img
                  src={p.img}
                  alt={p.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#23120b]/85 text-[#f5e6c8] text-[9px] font-bold uppercase tracking-wider">
                  {p.badge}
                </span>
              </div>
              <div className="pt-3 text-center space-y-1">
                <h3
                  onClick={() => openProductDetail(p)}
                  className="font-editorial-serif text-sm sm:text-base font-semibold text-[#23120b] line-clamp-1 cursor-pointer hover:text-[#9a6b26]"
                >
                  {p.title}
                </h3>
                <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-bold">
                  <span className="text-[#9a6b26]">৳ {p.price.toLocaleString()}</span>
                  {p.oldPrice > p.price && (
                    <span className="text-slate-400 line-through text-xs">
                      ৳ {p.oldPrice.toLocaleString()}
                    </span>
                  )}
                </div>
                <div className="pt-1.5 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      !isEditorMode &&
                      onAddToCart?.({ id: p.id, title: p.title, price: p.price, image: p.img })
                    }
                    className="px-4 py-1.5 rounded-full border border-[#9a6b26]/50 text-[#23120b] hover:bg-[#23120b] hover:text-white text-[11px] font-bold transition cursor-pointer"
                  >
                    Add to Bag
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (variant === 'dual-cta-care-grid') {
    return (
      <section
        id="t5-bestsellers"
        data-block="product_grid"
        data-variant="dual-cta-care-grid"
        className="sec-pad px-4 sm:px-8 max-w-7xl mx-auto w-full space-y-4"
      >
        <div className="flex items-center justify-between">
          <Editable
            elKey="title"
            label="Section Title"
            kind="text"
            isEditorMode={isEditorMode}
            isSelected={isSel('title')}
            onSelect={handleSelect}
          >
            <h2 className="sec-title text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#1e1633]">
              {s.title || 'Best Sellers'}
            </h2>
          </Editable>
          <button
            type="button"
            onClick={() => !isEditorMode && onNavigatePage?.('shop')}
            className="text-xs sm:text-sm font-bold text-[#4c1d95] hover:underline flex items-center gap-1 cursor-pointer"
          >
            View All <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid-products grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {items.slice(0, Number(s.limit) || 8).map((p) => (
            <div
              key={p.id}
              className="glass-card rounded-2xl overflow-hidden flex flex-col justify-between border border-purple-200/70 group"
            >
              <div>
                <div
                  onClick={() => openProductDetail(p)}
                  className="relative aspect-[4/4.3] overflow-hidden bg-purple-50 cursor-pointer"
                >
                  <img
                    src={p.img}
                    alt={p.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#4c1d95] text-white text-[9px] font-extrabold uppercase">
                    {p.badge}
                  </span>
                </div>
                <div className="card-body p-3 sm:p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-bold text-purple-700">
                    <span>{p.category}</span>
                    <span className="flex items-center gap-0.5 text-amber-500">
                      <Star className="w-3 h-3 fill-amber-400" /> {p.rating}
                    </span>
                  </div>
                  <h3
                    onClick={() => openProductDetail(p)}
                    className="font-extrabold text-xs sm:text-sm text-[#1e1633] line-clamp-2 leading-snug cursor-pointer hover:text-[#4c1d95]"
                  >
                    {p.title}
                  </h3>
                  <div className="flex items-baseline gap-2 pt-0.5">
                    <span className="text-sm sm:text-base font-black text-[#4c1d95]">
                      ৳ {p.price.toLocaleString()}
                    </span>
                    {p.oldPrice > p.price && (
                      <span className="text-[11px] text-slate-400 line-through">
                        ৳ {p.oldPrice.toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="card-actions px-3 pb-3 sm:px-4 sm:pb-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    !isEditorMode &&
                    onAddToCart?.({ id: p.id, title: p.title, price: p.price, image: p.img })
                  }
                  className="cart-icon-btn w-9 h-9 rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 text-[#4c1d95] flex items-center justify-center shrink-0 transition cursor-pointer"
                  title="Add to Cart"
                >
                  <ShoppingCart className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    !isEditorMode &&
                    (onBuyNow
                      ? onBuyNow({ id: p.id, title: p.title, price: p.price, image: p.img })
                      : onNavigatePage?.('checkout'))
                  }
                  className="buy-now-btn flex-1 h-9 rounded-xl btn-grad-buy text-white font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5" /> Buy Now
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  const showFilterTabs = variant === 'tabbed-showcase' || variant === 'boutique-filter-grid';

  return (
    <section
      id={s.mode === 'new' ? 'new-arrivals' : 'all-products'}
      data-block="product_grid"
      data-variant={variant}
      className="sec-pad px-4 sm:px-8 max-w-7xl mx-auto w-full space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Editable
          elKey="title"
          label="Section Title"
          kind="text"
          isEditorMode={isEditorMode}
          isSelected={isSel('title')}
          onSelect={handleSelect}
        >
          <h2 className="sec-title text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900">
            {s.title || 'New Arrivals'}
          </h2>
        </Editable>

        {showFilterTabs ? (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {tabs.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  activeTab === tab
                    ? 'btn-grad-buy text-white shadow-xs'
                    : 'bg-white/90 border border-slate-200 text-slate-700 hover:border-brand'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        ) : (
          <Editable
            elKey="view_all_text"
            label="View All Link"
            kind="button"
            isEditorMode={isEditorMode}
            isSelected={isSel('view_all_text')}
            onSelect={handleSelect}
          >
            <button
              type="button"
              onClick={() => !isEditorMode && onNavigatePage?.('shop')}
              className="text-xs sm:text-sm font-bold text-brand hover:underline cursor-pointer"
            >
              {s.view_all_text || 'Explore All →'}
            </button>
          </Editable>
        )}
      </div>

      <div
        id={s.mode === 'new' ? 'grid-new-arrivals' : undefined}
        className="grid-products grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5"
      >
        {(filteredItems.length > 0 ? filteredItems : items)
          .slice(0, Number(s.limit) || 8)
          .map((p) => (
            <div
              key={p.id}
              className="glass-card rounded-2xl overflow-hidden flex flex-col justify-between group hover:shadow-lg transition"
            >
              <div>
                <div
                  onClick={() => openProductDetail(p)}
                  className="relative aspect-[4/4.2] overflow-hidden bg-slate-100 cursor-pointer"
                >
                  <img
                    src={p.img}
                    alt={p.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full btn-grad-buy text-white text-[10px] font-extrabold uppercase">
                    {p.badge}
                  </span>
                </div>
                <div className="card-body p-3.5 sm:p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-bold text-brand uppercase tracking-wider">
                    <span>{p.category}</span>
                    <span className="text-amber-500 flex items-center gap-0.5">
                      <Star className="w-3 h-3 fill-amber-400" /> {p.rating}
                    </span>
                  </div>
                  <h3
                    onClick={() => openProductDetail(p)}
                    className="font-extrabold text-xs sm:text-sm text-slate-900 line-clamp-2 leading-snug cursor-pointer hover:text-brand"
                  >
                    {p.title}
                  </h3>
                  <div className="flex items-baseline gap-2 pt-0.5">
                    <span className="text-sm sm:text-base font-black text-brand">
                      ৳ {p.price.toLocaleString()}
                    </span>
                    {p.oldPrice > p.price && (
                      <span className="text-[11px] text-slate-400 line-through">
                        ৳ {p.oldPrice.toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="card-actions px-3.5 pb-3.5 sm:px-4 sm:pb-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    !isEditorMode &&
                    onAddToCart?.({ id: p.id, title: p.title, price: p.price, image: p.img })
                  }
                  className="cart-icon-btn w-9 h-9 rounded-full bg-brand-soft border border-brand text-brand flex items-center justify-center shrink-0 hover:opacity-90 transition cursor-pointer"
                  title="Add to Cart"
                >
                  <ShoppingCart className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    !isEditorMode &&
                    (onBuyNow
                      ? onBuyNow({ id: p.id, title: p.title, price: p.price, image: p.img })
                      : onNavigatePage?.('checkout'))
                  }
                  className="buy-now-btn flex-1 h-9 rounded-full btn-grad-buy text-white font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5" /> Order Now
                </button>
              </div>
            </div>
          ))}
      </div>
    </section>
  );
}