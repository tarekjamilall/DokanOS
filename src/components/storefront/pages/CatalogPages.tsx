// src/components/storefront/pages/CatalogPages.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { Search, ShoppingCart, Zap, SlidersHorizontal, Star } from 'lucide-react';
import { DEFAULT_PAGE_COPY } from '@/data/templates/theme-registry';
import { Editable, ElementKind } from '@/components/builder/Editable';
import { PageRenderProps } from './types';

const FALLBACK_CATALOG = [
  {
    id: 'c1',
    title: '240 GSM Heavyweight Supima Tee',
    cat: 'T-Shirts',
    price: 950,
    oldPrice: 1250,
    img: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=85',
  },
  {
    id: 'c2',
    title: 'Resham Collar Cotton Panjabi',
    cat: 'Panjabi',
    price: 1850,
    oldPrice: 2350,
    img: 'https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?auto=format&fit=crop&w=600&q=85',
  },
  {
    id: 'c3',
    title: 'Full-Grain Leather Bifold Wallet',
    cat: 'Wallets',
    price: 1290,
    oldPrice: 1650,
    img: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=600&q=85',
  },
  {
    id: 'c4',
    title: 'Minimalist Court Leather Sneakers',
    cat: 'Sneakers',
    price: 2890,
    oldPrice: 3490,
    img: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=600&q=85',
  },
];

export default function CatalogPages({
  pageKey,
  pageCopy,
  isEditorMode = false,
  selectedElKey,
  onSelectElement,
  onNavigatePage,
  products,
  categories,
  activeCategory,
  onSelectProduct,
  searchQuery = '',
  onAddToCart,
  onBuyNow,
}: PageRenderProps) {
  const c = { ...(DEFAULT_PAGE_COPY[pageKey] || {}), ...(pageCopy?.[pageKey] || {}) };
  const [localQuery, setLocalQuery] = useState(searchQuery);
  const [selectedCat, setSelectedCat] = useState(activeCategory || 'All');

  useEffect(() => {
    if (activeCategory) setSelectedCat(activeCategory);
  }, [activeCategory]);

  useEffect(() => {
    setLocalQuery(searchQuery);
  }, [searchQuery]);

  const handleSelect = (elKey: string, label: string, kind: ElementKind) => {
    onSelectElement?.(pageKey, elKey, label, kind);
  };
  const isSel = (elKey: string) => selectedElKey === `${pageKey}:${elKey}`;

  const items =
    products && products.length > 0
      ? products.map((p: any, i: number) => ({
          ...p,
          id: String(p.id || `cat_${i}`),
          title: p.title || p.name || 'Product',
          cat:
            typeof p.category === 'object'
              ? p.category?.name || 'Featured'
              : p.categoryName || 'Featured',
          price: Number(p.salePrice || p.price || p.pricing?.salePrice || p.pricing?.regularPrice || 950),
          oldPrice: Number(p.regularPrice || p.oldPrice || p.pricing?.regularPrice || 0),
          img:
            p.image ||
            p.thumbnail ||
            (Array.isArray(p.images) ? p.images.at(0)?.image?.url : undefined) ||
            FALLBACK_CATALOG[i % FALLBACK_CATALOG.length].img,
        }))
      : FALLBACK_CATALOG;

  const catFilterList: string[] =
    categories && categories.length > 0
      ? ['All', ...categories.map((ct: any) => ct.name).filter(Boolean)]
      : ['All', ...Array.from(new Set(items.map((x) => x.cat)))];

  const filtered = items.filter((item) => {
    const matchesCat =
      selectedCat === 'All' || item.cat.toLowerCase().includes(selectedCat.toLowerCase());
    const matchesQuery =
      !localQuery.trim() ||
      item.title.toLowerCase().includes(localQuery.toLowerCase()) ||
      item.cat.toLowerCase().includes(localQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  const openDetail = (p: any) => {
    if (isEditorMode) return;
    onSelectProduct?.(p);
    onNavigatePage?.('product');
  };

  return (
    <section className="sec-pad px-4 sm:px-8 py-6 sm:py-10 max-w-7xl mx-auto w-full space-y-6">
      {/* Header Banner */}
      <div className="glass-card rounded-2xl sm:rounded-3xl p-5 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          {pageKey === 'category' && (
            <Editable
              elKey="breadcrumb"
              label="Breadcrumb"
              kind="text"
              isEditorMode={isEditorMode}
              isSelected={isSel('breadcrumb')}
              onSelect={handleSelect}
            >
              <span className="text-[11px] font-bold uppercase tracking-wider text-brand block">
                {c.breadcrumb || 'Home / Category'}
              </span>
            </Editable>
          )}
          {pageKey === 'search' && (
            <Editable
              elKey="badge"
              label="Search Badge"
              kind="text"
              isEditorMode={isEditorMode}
              isSelected={isSel('badge')}
              onSelect={handleSelect}
            >
              <span className="text-[11px] font-bold uppercase tracking-wider text-brand block">
                {c.badge || 'Instant Catalog Search'}
              </span>
            </Editable>
          )}
          <Editable
            elKey="title"
            label="Page Title"
            kind="text"
            isEditorMode={isEditorMode}
            isSelected={isSel('title')}
            onSelect={handleSelect}
          >
            <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900">
              {pageKey === 'search'
                ? `${c.headingPrefix || 'Search Results for'} "${localQuery || 'All'}"`
                : selectedCat !== 'All'
                  ? selectedCat
                  : c.title || 'All Products'}
            </h1>
          </Editable>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              placeholder={c.placeholder || 'Search products...'}
              className="w-full pl-9 pr-4 py-2 rounded-full border border-slate-200 bg-white text-xs sm:text-sm"
            />
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-slate-700 shrink-0">
            <SlidersHorizontal className="w-4 h-4 text-brand" />
            <span>{filtered.length} Items</span>
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {catFilterList.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCat(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
              selectedCat === cat
                ? 'btn-grad-buy text-white shadow-xs'
                : 'bg-white/90 border border-slate-200 text-slate-700 hover:border-brand'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center space-y-2">
          <p className="text-sm font-bold text-slate-700">No matching products found.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCat('All');
              setLocalQuery('');
            }}
            className="text-xs font-bold text-brand underline cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid-products grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {filtered.map((p) => (
            <div
              key={p.id}
              className="glass-card rounded-2xl overflow-hidden flex flex-col justify-between group"
            >
              <div>
                <div
                  onClick={() => openDetail(p)}
                  className="relative aspect-[4/4.2] overflow-hidden bg-slate-100 cursor-pointer"
                >
                  <img
                    src={p.img}
                    alt={p.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                </div>
                <div className="p-3.5 space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-bold text-brand uppercase">
                    <span>{p.cat}</span>
                    <span className="text-amber-500 flex items-center gap-0.5">
                      <Star className="w-3 h-3 fill-amber-400" /> 4.9
                    </span>
                  </div>
                  <h3
                    onClick={() => openDetail(p)}
                    className="font-extrabold text-xs sm:text-sm text-slate-900 line-clamp-2 cursor-pointer hover:text-brand"
                  >
                    {p.title}
                  </h3>
                  <div className="flex items-baseline gap-2">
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
              <div className="px-3.5 pb-3.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    !isEditorMode &&
                    onAddToCart?.({ id: p.id, title: p.title, price: p.price, image: p.img })
                  }
                  className="w-9 h-9 rounded-full bg-brand-soft border border-brand text-brand flex items-center justify-center shrink-0 cursor-pointer"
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
                  className="flex-1 h-9 rounded-full btn-grad-buy text-white font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5" /> Order Now
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}