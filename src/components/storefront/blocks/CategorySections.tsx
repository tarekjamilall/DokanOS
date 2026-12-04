// src/components/storefront/blocks/CategorySections.tsx
'use client';

import React from 'react';
import { ChevronRight, ArrowRight } from 'lucide-react';
import { Editable, ElementKind } from '@/components/builder/Editable';
import { BlockRenderProps } from './types';

const DEFAULT_T1_CATS = [
  { name: 'Supima Tees', count: '32 Items', img: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=300&q=80' },
  { name: "Men's Panjabi", count: '24 Items', img: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=300&q=80' },
  { name: 'Sneakers', count: '19 Items', img: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=300&q=80' },
  { name: 'Wallets', count: '15 Items', img: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=300&q=80' },
  { name: 'Watches', count: '12 Items', img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80' },
  { name: 'Grooming', count: '09 Items', img: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=300&q=80' },
];

const DEFAULT_T2_CATS = [
  { name: 'Cotton Panjabi', count: '28 Designs', img: 'https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?auto=format&fit=crop&w=600&q=85' },
  { name: 'Embroidery & Silk', count: '19 Designs', img: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=600&q=85' },
  { name: 'Waistcoat & Koti', count: '14 Designs', img: 'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?auto=format&fit=crop&w=600&q=85' },
  { name: 'Arabian Attar & Oud', count: '22 Items', img: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=600&q=85' },
];

const DEFAULT_T3_CATS = [
  { name: 'Hijab & Abaya Sets', count: '38', img: 'https://images.unsplash.com/photo-1589156280159-27698a70f29e?auto=format&fit=crop&w=200&q=80' },
  { name: 'Jamdani & Muslin Saree', count: '34', img: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=200&q=80' },
  { name: 'Luxury Three-Piece', count: '42', img: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=200&q=80' },
  { name: 'Silk & Chiffon Scarves', count: '29', img: 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=200&q=80' },
  { name: 'Embroidered Lawn', count: '26', img: 'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=200&q=80' },
];

const DEFAULT_T5_CATS = [
  { name: 'Skincare', count: '120+ Items', img: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=400&q=85' },
  { name: 'Hair Care', count: '85+ Items', img: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=400&q=85' },
  { name: 'Attar & Mist', count: '95+ Items', img: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=400&q=85' },
  { name: 'Body Care', count: '70+ Items', img: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=400&q=85' },
  { name: 'Grooming Kits', count: '60+ Items', img: 'https://images.unsplash.com/photo-1556228769-25f924200020?auto=format&fit=crop&w=400&q=85' },
  { name: 'Beauty Tools', count: '45+ Items', img: 'https://images.unsplash.com/photo-1600857544200-b2f666a9a2ec?auto=format&fit=crop&w=400&q=85' },
];

export default function CategorySections({
  block,
  isEditorMode = false,
  selectedElKey,
  onSelectElement,
  onNavigatePage,
  categories,
}: BlockRenderProps) {
  const s = block.settings || {};
  const variant = block.variant || 'circle-swipe';

  const handleSelect = (elKey: string, label: string, kind: ElementKind) => {
    onSelectElement?.(block.id, elKey, label, kind);
  };
  const isSel = (elKey: string) => selectedElKey === `${block.id}:${elKey}`;

  /* T01: Circular Swipe Ring */
  if (variant === 'circle-swipe') {
    const items = categories && categories.length > 0
      ? categories.map((c: any, idx: number) => ({
          name: c.name,
          count: 'Collection',
          img: c.image || DEFAULT_T1_CATS[idx % DEFAULT_T1_CATS.length].img,
        }))
      : DEFAULT_T1_CATS;

    return (
      <section data-block="category_grid" className="sec-pad px-4 sm:px-8 max-w-7xl mx-auto w-full space-y-4">
        <div className="flex items-center justify-between">
          <Editable elKey="title" label="Section Title" kind="text" isEditorMode={isEditorMode} isSelected={isSel('title')} onSelect={handleSelect}>
            <h2 className="sec-title text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900">
              {s.title || 'Shop Collections'}
            </h2>
          </Editable>
          <Editable elKey="view_all_text" label="View All Link" kind="button" isEditorMode={isEditorMode} isSelected={isSel('view_all_text')} onSelect={handleSelect}>
            <button
              type="button"
              onClick={() => !isEditorMode && onNavigatePage?.('shop')}
              className="text-xs sm:text-sm font-bold flex items-center gap-1 text-brand hover:underline"
            >
              <span>{s.view_all_text || 'View All'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </Editable>
        </div>

        <div className="flex flex-nowrap overflow-x-auto no-scrollbar gap-5 pb-1">
          {items.map((c: any, idx: number) => (
            <button
              key={idx}
              type="button"
              onClick={() => !isEditorMode && onNavigatePage?.('category')}
              className="w-[104px] sm:w-[118px] shrink-0 flex flex-col items-center text-center group transition"
            >
              <div className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-full p-[3px] btn-grad-buy shadow-md">
                <div className="w-full h-full rounded-full overflow-hidden bg-white p-[3px]">
                  <img src={c.img} alt={c.name} className="w-full h-full object-cover rounded-full group-hover:scale-105 transition duration-500" />
                </div>
              </div>
              <span className="font-extrabold text-xs sm:text-sm block leading-tight text-slate-900 mt-3 group-hover:text-brand transition">
                {c.name}
              </span>
              <span className="text-[11px] sm:text-xs mt-0.5 text-brand font-bold">{c.count}</span>
            </button>
          ))}
        </div>
      </section>
    );
  }

  /* T02: 4-Column Portrait Tiles */
  if (variant === 'portrait-tiles') {
    return (
      <section data-block="category_grid" data-variant="portrait-tiles" className="sec-pad px-4 sm:px-8 max-w-7xl mx-auto w-full space-y-3.5">
        <div className="flex items-center justify-between">
          <Editable elKey="title" label="Section Title" kind="text" isEditorMode={isEditorMode} isSelected={isSel('title')} onSelect={handleSelect}>
            <h2 className="sec-title text-lg sm:text-2xl lg:text-3xl font-extrabold text-slate-900">
              {s.title || 'Shop Collections'}
            </h2>
          </Editable>
          <button type="button" onClick={() => !isEditorMode && onNavigatePage?.('shop')} className="text-xs sm:text-sm font-bold text-rose-700 hover:underline flex items-center gap-1">
            {s.view_all_text || 'View All'} <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {DEFAULT_T2_CATS.map((c, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => !isEditorMode && onNavigatePage?.('category')}
              className="group relative rounded-2xl overflow-hidden aspect-[4/5] shadow-md border-2 border-rose-200/80 block bg-rose-950 text-left"
            >
              <img src={c.img} alt={c.name} className="w-full h-full object-cover object-top group-hover:scale-105 transition duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#4c0519]/95 via-[#4c0519]/30 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 text-white">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 block">{c.count}</span>
                <h3 className="font-extrabold text-sm sm:text-base leading-tight">{c.name}</h3>
              </div>
            </button>
          ))}
        </div>
      </section>
    );
  }

  /* T03: Capsule Pill Strip */
  if (variant === 'capsule-pill-strip') {
    return (
      <section data-block="category_grid" data-variant="capsule-pill-strip" className="sec-pad px-4 sm:px-8 max-w-7xl mx-auto w-full space-y-2.5">
        <div className="flex items-center justify-between">
          <Editable elKey="title" label="Section Title" kind="text" isEditorMode={isEditorMode} isSelected={isSel('title')} onSelect={handleSelect}>
            <h2 className="sec-title text-lg sm:text-2xl font-extrabold text-slate-900">
              {s.title || 'Browse by Category'}
            </h2>
          </Editable>
          <span className="text-[11px] font-bold text-fuchsia-800 flex items-center gap-1">
            Swipe <ArrowRight className="w-3 h-3" />
          </span>
        </div>

        <div className="flex flex-nowrap items-center gap-2 sm:gap-3 overflow-x-auto no-scrollbar pb-1">
          {DEFAULT_T3_CATS.map((c, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => !isEditorMode && onNavigatePage?.('category')}
              className="glass-card rounded-full pl-2 pr-4 py-1.5 flex items-center gap-2.5 shrink-0 border border-fuchsia-200/80 hover:border-fuchsia-400 transition group"
            >
              <img src={c.img} alt={c.name} className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover shrink-0 border border-fuchsia-200" />
              <span className="font-bold text-xs text-slate-900 whitespace-nowrap group-hover:text-fuchsia-800">{c.name}</span>
              <span className="px-2 py-0.5 rounded-full bg-fuchsia-50 text-fuchsia-800 text-[10px] font-extrabold">{c.count}</span>
            </button>
          ))}
        </div>
      </section>
    );
  }

  /* T04: Gold SVG Medallion Circles */
  if (variant === 'gold-medallion-circles') {
    const medallions = [
      {
        name: 'Necklaces',
        svg: (
          <svg viewBox="0 0 64 64" className="w-9 h-9 sm:w-11 sm:h-11 text-[#9a6b26]" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M16 14C16 28 24 38 32 38C40 38 48 28 48 14" strokeLinecap="round" />
            <circle cx="32" cy="44" r="5.5" />
          </svg>
        ),
      },
      {
        name: 'Rings',
        svg: (
          <svg viewBox="0 0 64 64" className="w-9 h-9 sm:w-11 sm:h-11 text-[#9a6b26]" fill="none" stroke="currentColor" strokeWidth="1.6">
            <circle cx="32" cy="36" r="14" />
            <polygon points="32,12 39,18 35,23 29,23 25,18" />
          </svg>
        ),
      },
      {
        name: 'Bracelets',
        svg: (
          <svg viewBox="0 0 64 64" className="w-9 h-9 sm:w-11 sm:h-11 text-[#9a6b26]" fill="none" stroke="currentColor" strokeWidth="1.6">
            <ellipse cx="32" cy="33" rx="18" ry="11" />
            <circle cx="32" cy="42" r="2.2" fill="currentColor" />
          </svg>
        ),
      },
      {
        name: 'Earrings',
        svg: (
          <svg viewBox="0 0 64 64" className="w-9 h-9 sm:w-11 sm:h-11 text-[#9a6b26]" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M23 16V22M41 16V22" strokeLinecap="round" />
            <path d="M23 27L17 38L23 47L29 38L23 27Z" />
            <path d="M41 27L35 38L41 47L47 38L41 27Z" />
          </svg>
        ),
      },
      {
        name: 'Gift Boxes',
        svg: (
          <svg viewBox="0 0 64 64" className="w-9 h-9 sm:w-11 sm:h-11 text-[#9a6b26]" fill="none" stroke="currentColor" strokeWidth="1.6">
            <rect x="15" y="26" width="34" height="24" rx="2" />
            <rect x="13" y="20" width="38" height="6" rx="1.5" />
            <line x1="32" y1="20" x2="32" y2="50" />
          </svg>
        ),
      },
    ];

    return (
      <section data-block="category_grid" data-variant="gold-medallion-circles" className="sec-pad px-4 sm:px-8 max-w-6xl mx-auto w-full space-y-5 sm:space-y-7 text-center">
        <Editable elKey="title" label="Section Title" kind="text" isEditorMode={isEditorMode} isSelected={isSel('title')} onSelect={handleSelect}>
          <h2 className="font-editorial-serif text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#23120b]">
            {s.title || 'Browse by Category'}
          </h2>
        </Editable>

        <div className="t4-cat-row grid grid-cols-3 sm:grid-cols-5 gap-4 sm:gap-6 justify-items-center">
          {medallions.map((m, idx) => (
            <button key={idx} type="button" onClick={() => !isEditorMode && onNavigatePage?.('category')} className="group flex flex-col items-center gap-2.5">
              <div className="t4-cat-badge w-20 h-20 sm:w-24 sm:h-24 rounded-full p-1 border border-[#cfa656]/70 bg-white shadow-sm group-hover:scale-105 transition duration-300 flex items-center justify-center">
                <div className="w-full h-full rounded-full border border-[#e6d5b8] bg-[#fbf7f0] flex items-center justify-center">
                  {m.svg}
                </div>
              </div>
              <span className="font-editorial-serif text-xs sm:text-sm font-semibold text-[#23120b] group-hover:text-[#9a6b26] transition">
                {m.name}
              </span>
            </button>
          ))}
        </div>
      </section>
    );
  }

  /* T05: 6-Column Lavender Studio Tiles */
  return (
    <section id="t5-categories" data-block="category_grid" data-variant="lavender-studio-tiles" className="sec-pad px-4 sm:px-8 max-w-7xl mx-auto w-full space-y-3.5">
      <div className="flex items-center justify-between">
        <Editable elKey="title" label="Section Title" kind="text" isEditorMode={isEditorMode} isSelected={isSel('title')} onSelect={handleSelect}>
          <h2 className="sec-title text-lg sm:text-2xl lg:text-3xl font-extrabold text-[#1e1633]">
            {s.title || 'Shop by Category'}
          </h2>
        </Editable>
        <button type="button" onClick={() => !isEditorMode && onNavigatePage?.('shop')} className="text-xs sm:text-sm font-bold text-[#4c1d95] hover:underline flex items-center gap-1">
          View All <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="t5-cat-grid grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {DEFAULT_T5_CATS.map((c, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => !isEditorMode && onNavigatePage?.('category')}
            className="group rounded-2xl bg-[#efeaf8] hover:bg-[#e5dcf5] border border-purple-200/70 p-2.5 text-center transition block"
          >
            <div className="aspect-square rounded-xl overflow-hidden bg-white mb-2">
              <img src={c.img} alt={c.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
            </div>
            <h3 className="text-xs sm:text-sm font-extrabold text-[#1e1633] truncate">{c.name}</h3>
            <span className="text-[10px] sm:text-[11px] font-medium text-slate-600 block mt-0.5">{c.count}</span>
          </button>
        ))}
      </div>
    </section>
  );
}