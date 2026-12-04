// src/components/storefront/blocks/PromoDealSections.tsx
'use client';

import React from 'react';
import { Sparkles, ArrowRight, CheckCircle2, Gift } from 'lucide-react';
import { Editable, ElementKind } from '@/components/builder/Editable';
import { BlockRenderProps } from './types';

export default function PromoDealSections({
  block,
  isEditorMode = false,
  selectedElKey,
  onSelectElement,
  onNavigatePage,
}: BlockRenderProps) {
  const s = block.settings || {};
  const variant = block.variant || 'flash-combo-deal';

  const handleSelect = (elKey: string, label: string, kind: ElementKind) => {
    onSelectElement?.(block.id, elKey, label, kind);
  };
  const isSel = (elKey: string) => selectedElKey === `${block.id}:${elKey}`;

  /* =========================================================================
   * T02: HERITAGE PROMISE EDITORIAL SHOWCASE
   * ========================================================================= */
  if (variant === 'heritage-promise') {
    return (
      <section id="t2-craft-story" data-block="editorial_showcase" data-variant="heritage-promise" className="sec-pad px-4 sm:px-8 max-w-7xl mx-auto w-full">
        <div className="glass-dark bg-royal-dot-grid rounded-2xl sm:rounded-3xl p-5 sm:p-8 lg:p-10 text-white grid grid-cols-1 lg:grid-cols-12 gap-6 items-center grid-split">
          <div className="lg:col-span-6 space-y-3 sm:space-y-4">
            <Editable elKey="badge_text" label="Badge" kind="text" isEditorMode={isEditorMode} isSelected={isSel('badge_text')} onSelect={handleSelect}>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/30 text-amber-300 text-[10px] sm:text-xs font-extrabold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" /> {s.badge_text || 'THE ATELIER STANDARD'}
              </span>
            </Editable>

            <Editable elKey="title" label="Heading" kind="text" isEditorMode={isEditorMode} isSelected={isSel('title')} onSelect={handleSelect}>
              <h2 className="text-xl sm:text-3xl font-extrabold leading-tight">
                {s.title || 'Tailored Fit, Color-Lock Dye & Signature Gift Box'}
              </h2>
            </Editable>

            <Editable elKey="subtitle" label="Description" kind="text" isEditorMode={isEditorMode} isSelected={isSel('subtitle')} onSelect={handleSelect}>
              <p className="text-xs sm:text-sm text-rose-100/90 leading-relaxed">
                {s.subtitle || 'Every panjabi and attar bottle arrives in our rigid presentation box—ready to wear or gift to loved ones.'}
              </p>
            </Editable>

            <div className="t2-craft-boxes grid grid-cols-2 gap-3 pt-1">
              <div className="bg-white/10 border border-white/15 rounded-xl p-3">
                <strong className="text-sm font-extrabold text-amber-300 block">100% Pure</strong>
                <span className="text-[11px] text-rose-100">Combed Cotton &amp; Silk</span>
              </div>
              <div className="bg-white/10 border border-white/15 rounded-xl p-3">
                <strong className="text-sm font-extrabold text-amber-300 block">Rigid Gift Box</strong>
                <span className="text-[11px] text-rose-100">Ready for Eid &amp; Weddings</span>
              </div>
            </div>
          </div>

          <div className="t2-craft-media lg:col-span-6 rounded-2xl overflow-hidden aspect-[16/10] border-2 border-amber-300/30 shadow-xl">
            <Editable elKey="hero_img" label="Showcase Image" kind="image" isEditorMode={isEditorMode} isSelected={isSel('hero_img')} onSelect={handleSelect} className="w-full h-full">
              <img
                src={s.hero_img || 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=800&q=85'}
                alt="Atelier Craft"
                className="w-full h-full object-cover"
              />
            </Editable>
          </div>
        </div>
      </section>
    );
  }

  /* =========================================================================
   * T05: PLUM SIGNATURE BUNDLE BANNER
   * ========================================================================= */
  if (variant === 'plum-signature-bundle') {
    return (
      <section id="t5-special" data-block="promo_banner" data-variant="plum-signature-bundle" className="sec-pad px-4 sm:px-8 max-w-7xl mx-auto w-full">
        <div className="t5-offer-grid glass-dark t5-dot-pattern rounded-2xl sm:rounded-3xl p-5 sm:p-8 lg:p-10 text-white grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3">
            <Editable elKey="badge_text" label="Promo Badge" kind="text" isEditorMode={isEditorMode} isSelected={isSel('badge_text')} onSelect={handleSelect}>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-purple-100 text-[10px] sm:text-xs font-extrabold uppercase tracking-wider">
                <Gift className="w-3.5 h-3.5 text-amber-300" /> {s.badge_text || 'SIGNATURE COMBO SETS'}
              </span>
            </Editable>

            <Editable elKey="title" label="Promo Title" kind="text" isEditorMode={isEditorMode} isSelected={isSel('title')} onSelect={handleSelect}>
              <h2 className="text-2xl sm:text-4xl font-black text-amber-200 tracking-tight">
                {s.title || 'UP TO 30% OFF'}
              </h2>
            </Editable>

            <Editable elKey="subtitle" label="Promo Subtitle" kind="text" isEditorMode={isEditorMode} isSelected={isSel('subtitle')} onSelect={handleSelect}>
              <p className="text-sm sm:text-lg font-bold text-white">
                {s.subtitle || 'On Complete Skincare & Attar Gift Bundles'}
              </p>
            </Editable>

            <Editable elKey="description" label="Description" kind="text" isEditorMode={isEditorMode} isSelected={isSel('description')} onSelect={handleSelect}>
              <p className="text-xs sm:text-sm text-purple-100/90 max-w-lg leading-relaxed">
                {s.description || 'Curated daily glow routines and luxury alcohol-free attar boxes—delivered in tamper-proof gift packaging.'}
              </p>
            </Editable>

            <div className="pt-1">
              <Editable elKey="button_text" label="Promo Button" kind="button" isEditorMode={isEditorMode} isSelected={isSel('button_text')} onSelect={handleSelect}>
                <button
                  type="button"
                  onClick={() => !isEditorMode && onNavigatePage?.('shop')}
                  className="px-6 py-2.5 rounded-xl bg-white text-[#281046] font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 shadow-lg hover:bg-purple-50 transition"
                >
                  <span>{s.button_text || 'Shop the Offer'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Editable>
            </div>
          </div>

          <div className="lg:col-span-5 relative rounded-2xl overflow-hidden aspect-[16/10] border border-white/20 shadow-xl">
            <Editable elKey="hero_img" label="Bundle Image" kind="image" isEditorMode={isEditorMode} isSelected={isSel('hero_img')} onSelect={handleSelect} className="w-full h-full">
              <img
                src={s.hero_img || 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=85'}
                alt="Gift Bundle"
                className="w-full h-full object-cover"
              />
            </Editable>
            <Editable elKey="card_tag" label="Tag" kind="text" isEditorMode={isEditorMode} isSelected={isSel('card_tag')} onSelect={handleSelect}>
              <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-[#281046]/90 text-amber-200 text-[10px] font-bold border border-white/20">
                {s.card_tag || 'Limited Gift Edition'}
              </span>
            </Editable>
          </div>
        </div>
      </section>
    );
  }

  /* =========================================================================
   * T01: FLASH COMBO OFFER DEAL SPOTLIGHT
   * ========================================================================= */
  return (
    <section data-block="deal_spotlight" className="sec-pad px-4 sm:px-8 max-w-7xl mx-auto w-full">
      <div className="deal-card glass-dark rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:p-10 text-white relative overflow-hidden">
        <div className="deal-copy-col space-y-3 relative z-10">
          <Editable elKey="badge_text" label="Deal Badge" kind="text" isEditorMode={isEditorMode} isSelected={isSel('badge_text')} onSelect={handleSelect}>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/30 text-amber-300 text-[11px] font-extrabold uppercase tracking-wider">
              ⚡ {s.badge_text || 'Flash Combo Offer'}
            </span>
          </Editable>

          <Editable elKey="title" label="Deal Heading" kind="text" isEditorMode={isEditorMode} isSelected={isSel('title')} onSelect={handleSelect}>
            <h2 className="text-xl sm:text-3xl font-extrabold leading-tight">
              {s.title || 'Essential Pack: 2 Supima Tees + Leather Wallet — Save ৳450'}
            </h2>
          </Editable>

          <Editable elKey="subtitle" label="Deal Subtitle" kind="text" isEditorMode={isEditorMode} isSelected={isSel('subtitle')} onSelect={handleSelect}>
            <p className="text-xs sm:text-sm text-indigo-100/85 max-w-xl">
              {s.subtitle || 'Packaged in a signature gift box. Limited stock available at this bundle price.'}
            </p>
          </Editable>

          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-bold">
            <Editable elKey="claimed_text" label="Claimed Text" kind="text" isEditorMode={isEditorMode} isSelected={isSel('claimed_text')} onSelect={handleSelect}>
              <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-emerald-300 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> {s.claimed_text || '84% Claimed'}
              </span>
            </Editable>
            <Editable elKey="stock_text" label="Stock Warning" kind="text" isEditorMode={isEditorMode} isSelected={isSel('stock_text')} onSelect={handleSelect}>
              <span className="text-amber-300">{s.stock_text || 'Only 7 Bundles Left!'}</span>
            </Editable>
          </div>
        </div>

        <div className="deal-cta-col relative z-10">
          <div className="flex items-center gap-2 text-center">
            {[
              { val: '04', lbl: 'HRS' },
              { val: '38', lbl: 'MIN' },
              { val: '52', lbl: 'SEC' },
            ].map((t) => (
              <div key={t.lbl} className="w-14 py-2 rounded-xl bg-white/10 border border-white/15 backdrop-blur-md">
                <span className="text-lg font-black block leading-none">{t.val}</span>
                <span className="text-[9px] text-indigo-200 font-bold">{t.lbl}</span>
              </div>
            ))}
          </div>

          <Editable elKey="button_text" label="Claim Button" kind="button" isEditorMode={isEditorMode} isSelected={isSel('button_text')} onSelect={handleSelect}>
            <button
              type="button"
              onClick={() => !isEditorMode && onNavigatePage?.('checkout')}
              className="deal-cta-btn btn-grad-buy px-6 py-3 rounded-full text-white font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 shadow-lg"
            >
              <span>{s.button_text || 'Claim Bundle — ৳ 2,190'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </Editable>
        </div>
      </div>
    </section>
  );
}