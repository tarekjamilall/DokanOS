// src/components/storefront/blocks/HeroSections.tsx
'use client';

import React from 'react';
import { ArrowRight, Sparkles, CheckCircle2, Gem, LayoutGrid, ShieldCheck, Users, Star, Headphones } from 'lucide-react';
import { Editable, ElementKind } from '@/components/builder/Editable';
import { BlockRenderProps } from './types';

export default function HeroSections({
  block,
  isEditorMode = false,
  selectedElKey,
  onSelectElement,
  onNavigatePage,
}: BlockRenderProps) {
  const s = block.settings || {};
  const variant = block.variant || 'glass-aura-split';

  const handleSelect = (elKey: string, label: string, kind: ElementKind) => {
    onSelectElement?.(block.id, elKey, label, kind);
  };

  const isSel = (elKey: string) => selectedElKey === `${block.id}:${elKey}`;

  /* =========================================================================
   * T01: GLASS AURA SPLIT HERO
   * ========================================================================= */
  if (variant === 'glass-aura-split') {
    return (
      <section data-block="hero_banner" data-variant="glass-aura-split" className="sec-pad px-4 sm:px-8 pt-3 sm:pt-6 max-w-7xl mx-auto w-full">
        <div className="hero-box glass-card bg-dot-grid rounded-2xl sm:rounded-3xl p-5 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center grid-split relative overflow-hidden">
          <div className="w-72 h-72 rounded-full bg-pink-300/35 blur-3xl absolute -top-16 -left-16 pointer-events-none" />
          <div className="w-72 h-72 rounded-full bg-indigo-300/35 blur-3xl absolute -bottom-16 -right-16 pointer-events-none" />

          {/* Copy Column */}
          <div className="hero-copy-col lg:col-span-6 space-y-4 sm:space-y-5 order-2 lg:order-1 relative z-10 text-center lg:text-left flex flex-col items-center lg:items-start">
            <Editable elKey="badge_text" label="Top Badge" kind="text" isEditorMode={isEditorMode} isSelected={isSel('badge_text')} onSelect={handleSelect}>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 border border-indigo-200/80 text-[11px] sm:text-xs font-semibold text-slate-800 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-indigo-600" />
                <span>{s.badge_text || 'Spring / Summer 2026'}</span>
                <span className="text-indigo-600 font-bold">{s.badge_action || 'Explore →'}</span>
              </div>
            </Editable>

            <Editable elKey="title" label="Hero Heading" kind="text" isEditorMode={isEditorMode} isSelected={isSel('title')} onSelect={handleSelect}>
              <h1 className="hero-title text-2xl sm:text-4xl lg:text-[50px] font-extrabold tracking-tight leading-[1.15] text-slate-900">
                {s.title || 'Crafted for Modern Everyday Style'}
              </h1>
            </Editable>

            <Editable elKey="subtitle" label="Hero Paragraph" kind="text" isEditorMode={isEditorMode} isSelected={isSel('subtitle')} onSelect={handleSelect}>
              <p className="text-xs sm:text-base leading-relaxed text-slate-600 max-w-lg mx-auto lg:mx-0">
                {s.subtitle || 'Heavyweight Supima cotton tees, tailored menswear, handcrafted leather goods, and minimalist footwear engineered for lasting comfort.'}
              </p>
            </Editable>

            <div className="hero-btn-group flex flex-row flex-nowrap items-center justify-center lg:justify-start gap-2.5 pt-1">
              <Editable elKey="button_text" label="Primary Button" kind="button" isEditorMode={isEditorMode} isSelected={isSel('button_text')} onSelect={handleSelect}>
                <a
                  href={isEditorMode ? undefined : s.button_link || '#new-arrivals'}
                  onClick={(e) => isEditorMode && e.preventDefault()}
                  className="btn-grad-buy px-5 py-2.5 sm:px-6 sm:py-3 rounded-full text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <span>{s.button_text || 'Shop New Arrivals'}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </a>
              </Editable>

              <Editable elKey="secondary_btn_text" label="Secondary Button" kind="button" isEditorMode={isEditorMode} isSelected={isSel('secondary_btn_text')} onSelect={handleSelect}>
                <a
                  href={isEditorMode ? undefined : s.secondary_btn_link || '#all-products'}
                  onClick={(e) => isEditorMode && e.preventDefault()}
                  className="px-5 py-2.5 sm:px-6 sm:py-3 rounded-full bg-white/95 hover:bg-white border border-indigo-200/80 text-indigo-950 font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-4 h-4 text-purple-600 shrink-0" />
                  <span>{s.secondary_btn_text || 'Signature Series'}</span>
                </a>
              </Editable>
            </div>

            <Editable elKey="social_proof_text" label="Social Proof" kind="text" isEditorMode={isEditorMode} isSelected={isSel('social_proof_text')} onSelect={handleSelect}>
              <div className="hero-social-proof pt-2 flex items-center justify-center lg:justify-start gap-3 text-left">
                <div className="flex -space-x-2 shrink-0">
                  <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80" alt="Buyer" className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 border-white object-cover" />
                  <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80" alt="Buyer" className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 border-white object-cover" />
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 border-white btn-grad-buy text-white text-[9px] font-bold flex items-center justify-center">
                    18K+
                  </div>
                </div>
                <div>
                  <div className="text-amber-500 text-[11px] font-bold">
                    ★★★★★ <span className="text-slate-800">{s.rating_text || '4.9/5'}</span>
                  </div>
                  <p className="text-[11px] text-slate-500">{s.social_proof_text || '18,500+ happy customers across BD'}</p>
                </div>
              </div>
            </Editable>
          </div>

          {/* Hero Media Card + Overlay Price Card */}
          <div className="hero-media-col lg:col-span-6 order-1 lg:order-2 relative z-10">
            <div className="relative rounded-2xl overflow-hidden aspect-[16/11] sm:aspect-[4/3] shadow-lg border-2 sm:border-4 border-white/85 bg-slate-100">
              <Editable elKey="hero_img" label="Hero Image" kind="image" isEditorMode={isEditorMode} isSelected={isSel('hero_img')} onSelect={handleSelect} className="w-full h-full">
                <img
                  src={s.hero_img || 'https://res.cloudinary.com/dw6tdjbzb/image/upload/v1795932427/Smiling_Man_Among_Indoor_Plants_vg8twj.png'}
                  alt="Hero Showcase"
                  className="w-full h-full object-cover"
                />
              </Editable>

              <div className="absolute bottom-2.5 left-2.5 right-2.5 bg-white/92 backdrop-blur-md p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl flex items-center justify-between gap-2 border border-white shadow-md z-20">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-indigo-50 border border-indigo-200/70 flex items-center justify-center shrink-0 text-indigo-600 font-black text-xs">
                    ★
                  </div>
                  <div className="truncate">
                    <Editable elKey="card_tag" label="Card Tag" kind="text" isEditorMode={isEditorMode} isSelected={isSel('card_tag')} onSelect={handleSelect}>
                      <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-indigo-600 block">
                        {s.card_tag || "Editor's Pick • 240 GSM"}
                      </span>
                    </Editable>
                    <Editable elKey="card_title" label="Card Title" kind="text" isEditorMode={isEditorMode} isSelected={isSel('card_title')} onSelect={handleSelect}>
                      <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                        {s.card_title || 'Organic Supima Crew-Neck Tee'}
                      </p>
                    </Editable>
                  </div>
                </div>
                <Editable elKey="card_price" label="Card Price" kind="button" isEditorMode={isEditorMode} isSelected={isSel('card_price')} onSelect={handleSelect}>
                  <button
                    type="button"
                    onClick={() => !isEditorMode && onNavigatePage?.('product')}
                    className="btn-grad-buy px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-white font-bold text-[11px] sm:text-xs shrink-0"
                  >
                    {s.card_price || '৳ 890'}
                  </button>
                </Editable>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  /* =========================================================================
   * T02: CRIMSON & GOLD EDITORIAL SPLIT HERO
   * ========================================================================= */
  if (variant === 'crimson-gold-editorial') {
    return (
      <section data-block="hero_banner" data-variant="crimson-gold-editorial" className="sec-pad px-4 sm:px-8 pt-3 sm:pt-6 max-w-7xl mx-auto w-full">
        <div className="hero-box glass-card rounded-2xl sm:rounded-3xl p-4 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-center grid-split relative overflow-hidden border border-rose-200/80">
          <div className="w-64 h-64 rounded-full bg-rose-300/25 blur-3xl absolute -top-16 -left-16 pointer-events-none" />
          <div className="w-64 h-64 rounded-full bg-amber-300/25 blur-3xl absolute -bottom-16 -right-16 pointer-events-none" />

          <div className="hero-copy-col lg:col-span-6 space-y-3.5 sm:space-y-4 order-2 lg:order-1 relative z-10 text-center lg:text-left flex flex-col items-center lg:items-start min-w-0">
            <Editable elKey="badge_text" label="Top Badge" kind="text" isEditorMode={isEditorMode} isSelected={isSel('badge_text')} onSelect={handleSelect}>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-800 text-[11px] sm:text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>{s.badge_text || 'Artisan Festive & Jummah Edition'}</span>
              </div>
            </Editable>

            <Editable elKey="title" label="Hero Heading" kind="text" isEditorMode={isEditorMode} isSelected={isSel('title')} onSelect={handleSelect}>
              <h1 className="hero-title text-2xl sm:text-4xl lg:text-[48px] font-extrabold tracking-tight leading-[1.16] text-slate-900">
                {s.title || 'Regal Elegance in Handcrafted Panjabi'}
              </h1>
            </Editable>

            <Editable elKey="subtitle" label="Hero Subtitle" kind="text" isEditorMode={isEditorMode} isSelected={isSel('subtitle')} onSelect={handleSelect}>
              <p className="text-xs sm:text-base leading-relaxed text-slate-600 max-w-lg mx-auto lg:mx-0">
                {s.subtitle || 'Fine combed cotton, resham collar embroidery, tailored waistcoats, and pure Arabian attar—crafted for timeless comfort.'}
              </p>
            </Editable>

            <div className="hero-btn-group flex flex-row flex-nowrap items-center justify-center lg:justify-start gap-2 pt-1 w-full">
              <Editable elKey="button_text" label="Primary Button" kind="button" isEditorMode={isEditorMode} isSelected={isSel('button_text')} onSelect={handleSelect}>
                <a
                  href={isEditorMode ? undefined : s.button_link || '#t2-collections'}
                  onClick={(e) => isEditorMode && e.preventDefault()}
                  className="btn-grad-buy px-4 py-2.5 sm:px-6 sm:py-3 rounded-full text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <span>{s.button_text || 'Shop Panjabi'}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </a>
              </Editable>
              <Editable elKey="secondary_btn_text" label="Secondary Button" kind="button" isEditorMode={isEditorMode} isSelected={isSel('secondary_btn_text')} onSelect={handleSelect}>
                <a
                  href={isEditorMode ? undefined : s.secondary_btn_link || '#t2-craft-story'}
                  onClick={(e) => isEditorMode && e.preventDefault()}
                  className="px-4 py-2.5 sm:px-6 sm:py-3 rounded-full bg-white hover:bg-rose-50/60 border border-rose-200 text-rose-950 font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition whitespace-nowrap"
                >
                  <span>{s.secondary_btn_text || 'Festive Series'}</span>
                </a>
              </Editable>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-x-4 gap-y-1 text-[11px] font-bold text-slate-600">
              <span className="flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-rose-600" /> 100% Combed Cotton</span>
              <span className="flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-amber-600" /> Open-Box COD</span>
            </div>
          </div>

          <div className="hero-media-col lg:col-span-6 order-1 lg:order-2 relative z-10 w-full min-w-0">
            <div className="relative rounded-xl sm:rounded-2xl overflow-hidden aspect-[16/11] sm:aspect-[4/3] shadow-md border-2 border-white bg-rose-950">
              <Editable elKey="hero_img" label="Hero Image" kind="image" isEditorMode={isEditorMode} isSelected={isSel('hero_img')} onSelect={handleSelect} className="w-full h-full">
                <img
                  src={s.hero_img || 'https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?auto=format&fit=crop&w=900&q=85'}
                  alt="Embroidered Cotton Panjabi"
                  className="w-full h-full object-cover object-top"
                />
              </Editable>

              <div className="absolute bottom-2.5 left-2.5 right-2.5 bg-white/95 backdrop-blur-md p-2.5 sm:p-3.5 rounded-xl flex items-center justify-between gap-2 border border-rose-100 shadow-sm z-20">
                <div className="min-w-0 text-left">
                  <Editable elKey="card_tag" label="Card Tag" kind="text" isEditorMode={isEditorMode} isSelected={isSel('card_tag')} onSelect={handleSelect}>
                    <span className="text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider text-rose-700 block">
                      {s.card_tag || 'Signature Festive'}
                    </span>
                  </Editable>
                  <Editable elKey="card_title" label="Card Title" kind="text" isEditorMode={isEditorMode} isSelected={isSel('card_title')} onSelect={handleSelect}>
                    <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                      {s.card_title || 'Resham Collar Cotton Panjabi'}
                    </p>
                  </Editable>
                </div>
                <Editable elKey="card_price" label="Card Price" kind="button" isEditorMode={isEditorMode} isSelected={isSel('card_price')} onSelect={handleSelect}>
                  <button
                    type="button"
                    onClick={() => !isEditorMode && onNavigatePage?.('product')}
                    className="btn-grad-buy px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-white font-bold text-[11px] sm:text-xs shrink-0"
                  >
                    {s.card_price || '৳ 1,850'}
                  </button>
                </Editable>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  /* =========================================================================
   * T03: BOUTIQUE BENTO MOSAIC HERO
   * ========================================================================= */
  if (variant === 'boutique-bento-mosaic') {
    return (
      <section data-block="hero_banner" data-variant="boutique-bento-mosaic" className="sec-pad px-4 sm:px-8 pt-3 sm:pt-6 max-w-7xl mx-auto w-full space-y-5 sm:space-y-7">
        <div className="text-center max-w-3xl mx-auto space-y-3 sm:space-y-4 flex flex-col items-center">
          <Editable elKey="badge_text" label="Top Badge" kind="text" isEditorMode={isEditorMode} isSelected={isSel('badge_text')} onSelect={handleSelect}>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-fuchsia-50 border border-fuchsia-200 text-fuchsia-900 text-[11px] sm:text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-pink-600 shrink-0" />
              <span>{s.badge_text || 'HANDLOOM SAREE, BOUTIQUE & MODEST WEAR'}</span>
            </span>
          </Editable>

          <Editable elKey="title" label="Hero Heading" kind="text" isEditorMode={isEditorMode} isSelected={isSel('title')} onSelect={handleSelect}>
            <h1 className="hero-title text-2xl sm:text-4xl lg:text-[48px] font-extrabold tracking-tight leading-[1.15] text-slate-900">
              {s.title || 'Grace Woven in Every Timeless Drape'}
            </h1>
          </Editable>

          <Editable elKey="subtitle" label="Hero Subtitle" kind="text" isEditorMode={isEditorMode} isSelected={isSel('subtitle')} onSelect={handleSelect}>
            <p className="text-xs sm:text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
              {s.subtitle || 'Authentic Tangail & Jamdani sarees, embroidered boutique three-pieces, and flowing Dubai cherry abayas crafted for effortless elegance.'}
            </p>
          </Editable>

          <div className="hero-btn-group flex flex-row flex-nowrap items-center justify-center gap-2.5 pt-1 w-full">
            <Editable elKey="button_text" label="Primary Button" kind="button" isEditorMode={isEditorMode} isSelected={isSel('button_text')} onSelect={handleSelect}>
              <a
                href={isEditorMode ? undefined : '#t3-collections'}
                onClick={(e) => isEditorMode && e.preventDefault()}
                className="btn-grad-buy px-5 py-2.5 sm:px-7 sm:py-3 rounded-full text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <span>{s.button_text || 'Shop Boutique'}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </a>
            </Editable>
            <Editable elKey="secondary_btn_text" label="Secondary Button" kind="button" isEditorMode={isEditorMode} isSelected={isSel('secondary_btn_text')} onSelect={handleSelect}>
              <button
                type="button"
                onClick={() => !isEditorMode && onNavigatePage?.('shop')}
                className="px-5 py-2.5 sm:px-6 sm:py-3 rounded-full bg-white hover:bg-fuchsia-50/70 border border-fuchsia-200 text-fuchsia-950 font-bold text-xs sm:text-sm whitespace-nowrap transition"
              >
                {s.secondary_btn_text || 'Abaya & Hijab'}
              </button>
            </Editable>
          </div>
        </div>

        <div className="t3-bento-grid grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
          <div className="t3-bento-main lg:col-span-7 relative rounded-2xl sm:rounded-3xl overflow-hidden aspect-[16/10] lg:aspect-auto lg:min-h-[390px] shadow-md border-2 border-white group bg-fuchsia-950">
            <Editable elKey="hero_img" label="Main Lookbook Image" kind="image" isEditorMode={isEditorMode} isSelected={isSel('hero_img')} onSelect={handleSelect} className="w-full h-full">
              <img
                src={s.hero_img || 'https://images.unsplash.com/photo-1589156280159-27698a70f29e?auto=format&fit=crop&w=1000&q=85'}
                alt="Modest Hijab & Luxury Boutique"
                className="w-full h-full object-cover object-top"
              />
            </Editable>
            <div className="absolute inset-0 bg-gradient-to-t from-[#4a044e]/90 via-[#4a044e]/25 to-transparent pointer-events-none" />
            <div className="absolute bottom-3 left-3 right-3 sm:bottom-5 sm:left-5 sm:right-5 flex items-end justify-between gap-2 text-white z-20">
              <div className="min-w-0">
                <Editable elKey="card_tag" label="Lookbook Tag" kind="text" isEditorMode={isEditorMode} isSelected={isSel('card_tag')} onSelect={handleSelect}>
                  <span className="px-2.5 py-0.5 rounded-full bg-pink-600/90 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider inline-block mb-1">
                    {s.card_tag || 'Modest & Festive Edition'}
                  </span>
                </Editable>
                <Editable elKey="card_title" label="Lookbook Title" kind="text" isEditorMode={isEditorMode} isSelected={isSel('card_title')} onSelect={handleSelect}>
                  <h3 className="text-sm sm:text-xl font-extrabold leading-tight truncate">
                    {s.card_title || 'Graceful Hijab, Abaya & Boutique'}
                  </h3>
                </Editable>
              </div>
              <Editable elKey="card_price" label="Price Pill" kind="text" isEditorMode={isEditorMode} isSelected={isSel('card_price')} onSelect={handleSelect}>
                <span className="px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-white text-fuchsia-950 font-extrabold text-[11px] sm:text-xs shrink-0 shadow">
                  {s.card_price || 'From ৳1,450'}
                </span>
              </Editable>
            </div>
          </div>

          <div className="t3-bento-sub-wrap lg:col-span-5 flex flex-col gap-4 sm:gap-5">
            <div onClick={() => !isEditorMode && onNavigatePage?.('category')} className="t3-bento-sub relative rounded-2xl overflow-hidden aspect-[16/9] lg:flex-1 shadow-sm border-2 border-white group cursor-pointer bg-rose-950">
              <img src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=700&q=85" alt="Jamdani Saree" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
              <div className="absolute bottom-2.5 left-3 right-3 text-white">
                <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-pink-300 block">Handloom Weave</span>
                <strong className="text-xs sm:text-base font-extrabold leading-tight block truncate">Artisan Jamdani &amp; Saree</strong>
              </div>
            </div>
            <div onClick={() => !isEditorMode && onNavigatePage?.('category')} className="t3-bento-sub relative rounded-2xl overflow-hidden aspect-[16/9] lg:flex-1 shadow-sm border-2 border-white group cursor-pointer bg-purple-950">
              <img src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=700&q=85" alt="Boutique Three-Piece" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
              <div className="absolute bottom-2.5 left-3 right-3 text-white">
                <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-fuchsia-300 block">Embroidered Lawn &amp; Silk</span>
                <strong className="text-xs sm:text-base font-extrabold leading-tight block truncate">Luxury Boutique Three-Piece</strong>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  /* =========================================================================
   * T04: AURA GILD — CHAMPAGNE SILK CENTERED HERO
   * ========================================================================= */
  if (variant === 'aura-gild-custom-imaged') {
    return (
      <section data-block="hero_banner" data-variant="aura-gild-custom-imaged" className="w-full relative overflow-hidden">
        <div
          className="t4-hero-canvas relative pt-12 sm:pt-20 lg:pt-24 pb-44 sm:pb-52 lg:pb-64 px-4 sm:px-8 border-b border-[#d4b886]/60 overflow-hidden flex flex-col justify-start items-center"
          style={s.hero_img ? { backgroundImage: `url('${s.hero_img}')` } : undefined}
        >
          <div className="max-w-4xl mx-auto text-center relative z-10 flex flex-col items-center">
            <Editable elKey="badge_text" label="Top Badge" kind="text" isEditorMode={isEditorMode} isSelected={isSel('badge_text')} onSelect={handleSelect}>
              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-50/75 backdrop-blur-xs border border-amber-300/80 text-[#23120b] text-[10px] sm:text-xs font-bold shadow-2xs">
                <Gem className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                <span>{s.badge_text || 'EXQUISITE 18K GOLD-PLATED JEWELRY'}</span>
              </span>
            </Editable>

            <Editable elKey="title" label="Hero Heading" kind="text" isEditorMode={isEditorMode} isSelected={isSel('title')} onSelect={handleSelect}>
              <h1 className="t4-hero-title font-editorial-serif text-3xl sm:text-5xl lg:text-[62px] font-semibold tracking-tight text-[#23120b] leading-[1.1] mt-3">
                {s.title || 'Discover Your Sparkle'}
              </h1>
            </Editable>

            <Editable elKey="subtitle" label="Hero Subtitle" kind="text" isEditorMode={isEditorMode} isSelected={isSel('subtitle')} onSelect={handleSelect}>
              <p className="t4-hero-p font-editorial-serif text-xs sm:text-lg lg:text-xl text-[#4a3219] mt-2 sm:mt-3 tracking-wide max-w-lg">
                {s.subtitle || 'Handcrafted Luxury & Bespoke Treasures'}
              </p>
            </Editable>

            <div className="hero-btn-group flex flex-row flex-nowrap items-center justify-center gap-2.5 sm:gap-3.5 mt-5 sm:mt-6 w-full">
              <Editable elKey="button_text" label="Primary Button" kind="button" isEditorMode={isEditorMode} isSelected={isSel('button_text')} onSelect={handleSelect}>
                <a
                  href={isEditorMode ? undefined : '#t4-collections'}
                  onClick={(e) => isEditorMode && e.preventDefault()}
                  className="px-5 py-2.5 sm:px-7 sm:py-3 rounded-full bg-gradient-to-r from-[#8c6223] via-[#b8893b] to-[#cfa656] text-white font-semibold text-xs sm:text-sm shadow-md hover:brightness-105 transition whitespace-nowrap"
                >
                  {s.button_text || 'Shop the Collection'}
                </a>
              </Editable>
              <Editable elKey="secondary_btn_text" label="Secondary Button" kind="button" isEditorMode={isEditorMode} isSelected={isSel('secondary_btn_text')} onSelect={handleSelect}>
                <button
                  type="button"
                  onClick={() => !isEditorMode && onNavigatePage?.('shop')}
                  className="px-5 py-2.5 sm:px-7 sm:py-3 rounded-full bg-[#faf6ef]/90 hover:bg-white border border-[#9a6b26]/50 text-[#23120b] font-semibold text-xs sm:text-sm transition whitespace-nowrap"
                >
                  {s.secondary_btn_text || 'Explore Custom Gifts'}
                </button>
              </Editable>
            </div>
          </div>
        </div>
      </section>
    );
  }

  /* =========================================================================
   * T05: VELOURA CARE — STUDIO STAGE HERO
   * ========================================================================= */
  return (
    <section
      data-block="hero_banner"
      data-variant="veloura-studio-stage"
      className="t5-hero-banner relative w-full border-b border-purple-900/10 overflow-hidden"
      style={s.hero_img ? { backgroundImage: `url('${s.hero_img}')` } : undefined}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-6 pb-64 sm:pt-9 sm:pb-72 md:py-14 lg:py-20 relative z-10">
        <div className="t5-hero-inner max-w-xl text-center md:text-left flex flex-col items-center md:items-start space-y-3 sm:space-y-4">
          <Editable elKey="badge_text" label="Top Badge" kind="text" isEditorMode={isEditorMode} isSelected={isSel('badge_text')} onSelect={handleSelect}>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 border border-purple-200 text-[#3b1764] text-[10px] sm:text-xs font-extrabold uppercase tracking-wider shadow-xs">
              <span>{s.badge_text || 'VELOURA BEAUTY & ATTAR CARE'}</span>
            </span>
          </Editable>

          <Editable elKey="title" label="Hero Heading" kind="text" isEditorMode={isEditorMode} isSelected={isSel('title')} onSelect={handleSelect}>
            <h1 className="t5-hero-title hero-title text-3xl sm:text-4xl lg:text-[52px] font-extrabold text-white md:text-[#1e1633] leading-[1.08] tracking-tight drop-shadow-sm md:drop-shadow-none">
              {s.title || 'Beauty that Inspires Confidence'}
            </h1>
          </Editable>

          <Editable elKey="subtitle" label="Hero Subtitle" kind="text" isEditorMode={isEditorMode} isSelected={isSel('subtitle')} onSelect={handleSelect}>
            <p className="t5-hero-sub text-xs sm:text-base text-purple-100 md:text-[#2d2347] max-w-md leading-relaxed font-medium">
              {s.subtitle || 'Premium natural skincare, herbal hair care & authentic alcohol-free attars—crafted for healthy, radiant skin every day.'}
            </p>
          </Editable>

          <div className="hero-btn-group flex flex-row flex-nowrap items-center justify-center md:justify-start gap-2.5 pt-0.5 w-full">
            <Editable elKey="button_text" label="Primary Button" kind="button" isEditorMode={isEditorMode} isSelected={isSel('button_text')} onSelect={handleSelect}>
              <a
                href={isEditorMode ? undefined : '#t5-bestsellers'}
                onClick={(e) => isEditorMode && e.preventDefault()}
                className="btn-grad-buy px-5 py-2.5 sm:px-7 sm:py-3 rounded-xl text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap transition"
              >
                <span>{s.button_text || 'Shop Now'}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </a>
            </Editable>
            <Editable elKey="secondary_btn_text" label="Secondary Button" kind="button" isEditorMode={isEditorMode} isSelected={isSel('secondary_btn_text')} onSelect={handleSelect}>
              <a
                href={isEditorMode ? undefined : '#t5-categories'}
                onClick={(e) => isEditorMode && e.preventDefault()}
                className="px-4 py-2.5 sm:px-6 sm:py-3 rounded-xl bg-white hover:bg-purple-50 border border-purple-200 text-[#281046] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap transition shadow-xs"
              >
                <span>{s.secondary_btn_text || 'Explore Categories'}</span>
                <LayoutGrid className="w-4 h-4 text-[#582493] shrink-0" />
              </a>
            </Editable>
          </div>

          <div className="t5-hero-stats pt-2.5 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 w-full border-t border-white/25 md:border-purple-950/15 text-left">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-amber-200 md:text-[#4c1d95] shrink-0" />
              <div>
                <strong className="text-xs sm:text-sm font-extrabold text-white md:text-[#1e1633] block leading-none">100%</strong>
                <span className="text-[10px] text-purple-100 md:text-[#3b2f59] font-medium">Authentic</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 sm:w-5 sm:h-5 text-amber-200 md:text-[#4c1d95] shrink-0" />
              <div>
                <strong className="text-xs sm:text-sm font-extrabold text-white md:text-[#1e1633] block leading-none">50K+</strong>
                <span className="text-[10px] text-purple-100 md:text-[#3b2f59] font-medium">Customers</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300 md:text-amber-500 shrink-0" />
              <div>
                <strong className="text-xs sm:text-sm font-extrabold text-white md:text-[#1e1633] block leading-none">4.9/5</strong>
                <span className="text-[10px] text-purple-100 md:text-[#3b2f59] font-medium">Avg Rating</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Headphones className="w-4 h-4 sm:w-5 sm:h-5 text-amber-200 md:text-[#4c1d95] shrink-0" />
              <div>
                <strong className="text-xs sm:text-sm font-extrabold text-white md:text-[#1e1633] block leading-none">24/7</strong>
                <span className="text-[10px] text-purple-100 md:text-[#3b2f59] font-medium">Support</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}