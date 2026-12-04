// src/components/storefront/blocks/TrustBadgeSections.tsx
'use client';

import React from 'react';
import { Truck, ShieldCheck, RefreshCw, Headphones, Sparkles } from 'lucide-react';
import { Editable, ElementKind } from '@/components/builder/Editable';
import { BlockRenderProps } from './types';

export default function TrustBadgeSections({
  block,
  isEditorMode = false,
  selectedElKey,
  onSelectElement,
}: BlockRenderProps) {
  const s = block.settings || {};
  const variant = block.variant || 'trust-4-glass';

  const handleSelect = (elKey: string, label: string, kind: ElementKind) => {
    onSelectElement?.(block.id, elKey, label, kind);
  };
  const isSel = (elKey: string) => selectedElKey === `${block.id}:${elKey}`;

  /* T04: Espresso Gold Contrast Band */
  if (variant === 'espresso-gold-contrast-band') {
    const items = [
      { key: '1', title: s.item1_title || 'In-House Artistry', desc: s.item1_desc || '18K anti-tarnish finish' },
      { key: '2', title: s.item2_title || 'Bespoke Engraving', desc: s.item2_desc || 'Custom name & wish card' },
      { key: '3', title: s.item3_title || 'Open-Box COD', desc: s.item3_desc || 'Inspect before paying' },
      { key: '4', title: s.item4_title || 'Complimentary Box', desc: s.item4_desc || 'Velvet ribbon packaging' },
    ];

    return (
      <section data-block="trust_badges" data-variant="espresso-gold-contrast-band" className="w-full t4-espresso-strip py-6 sm:py-8 px-4 sm:px-8">
        <div className="t4-trust-grid max-w-6xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 text-center text-[#f5e6c8]">
          {items.map((item) => (
            <div key={item.key} className="space-y-1">
              <Editable elKey={`item${item.key}_title`} label={`Trust Title ${item.key}`} kind="text" isEditorMode={isEditorMode} isSelected={isSel(`item${item.key}_title`)} onSelect={handleSelect}>
                <strong className="font-editorial-serif text-sm sm:text-base font-semibold text-[#e6c47a] block">
                  {item.title}
                </strong>
              </Editable>
              <Editable elKey={`item${item.key}_desc`} label={`Trust Desc ${item.key}`} kind="text" isEditorMode={isEditorMode} isSelected={isSel(`item${item.key}_desc`)} onSelect={handleSelect}>
                <span className="text-[11px] sm:text-xs text-[#e6d5b8]/85 block">{item.desc}</span>
              </Editable>
            </div>
          ))}
        </div>
      </section>
    );
  }

  /* T05: 5-Pillar Care Guarantee Bar */
  if (variant === 'docked-care-pillars') {
    const items = [
      { key: '1', title: s.item1_title || 'Lab Tested', desc: s.item1_desc || 'Safe for all skin types' },
      { key: '2', title: s.item2_title || 'Natural Actives', desc: s.item2_desc || 'Pure botanical blends' },
      { key: '3', title: s.item3_title || 'Open-Box COD', desc: s.item3_desc || 'Check before paying' },
      { key: '4', title: s.item4_title || 'Secure Pay', desc: s.item4_desc || 'COD, bKash & Cards' },
      { key: '5', title: s.item5_title || '7-Day Returns', desc: s.item5_desc || 'Hassle-free exchange' },
    ];

    return (
      <section data-block="trust_badges" data-variant="docked-care-pillars" className="sec-pad px-4 sm:px-8 max-w-7xl mx-auto w-full">
        <div className="t5-pillar-grid bg-white/90 border border-purple-200/80 rounded-2xl p-4 sm:p-5 grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 shadow-xs">
          {items.map((item) => (
            <div key={item.key} className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-purple-100 text-[#4c1d95] flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <Editable elKey={`item${item.key}_title`} label={`Pillar ${item.key}`} kind="text" isEditorMode={isEditorMode} isSelected={isSel(`item${item.key}_title`)} onSelect={handleSelect}>
                  <strong className="text-xs font-extrabold text-[#1e1633] block truncate">{item.title}</strong>
                </Editable>
                <Editable elKey={`item${item.key}_desc`} label={`Pillar Desc ${item.key}`} kind="text" isEditorMode={isEditorMode} isSelected={isSel(`item${item.key}_desc`)} onSelect={handleSelect}>
                  <span className="text-[10px] text-slate-600 block truncate">{item.desc}</span>
                </Editable>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  /* T01–T03: 4-Column Glass Trust Grid */
  const trustItems = [
    { key: '1', icon: Truck, title: s.item1_title || 'Cash on Delivery', desc: s.item1_desc || 'Inspect parcel before paying' },
    { key: '2', icon: ShieldCheck, title: s.item2_title || 'Authentic Craft', desc: s.item2_desc || 'Strict multi-point QC check' },
    { key: '3', icon: RefreshCw, title: s.item3_title || '7-Day Exchange', desc: s.item3_desc || 'Easy size replacement' },
    { key: '4', icon: Headphones, title: s.item4_title || 'Live Support', desc: s.item4_desc || '10 AM – 10 PM daily' },
  ];

  return (
    <section data-block="trust_badges" className="sec-pad px-4 sm:px-8 max-w-7xl mx-auto w-full">
      <div className="grid-trust glass-card rounded-2xl sm:rounded-3xl p-5 sm:p-7 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {trustItems.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.key} className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-soft border border-brand text-brand flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <Editable elKey={`item${item.key}_title`} label={`Trust Title ${item.key}`} kind="text" isEditorMode={isEditorMode} isSelected={isSel(`item${item.key}_title`)} onSelect={handleSelect}>
                  <strong className="text-xs sm:text-sm font-extrabold text-slate-900 block">{item.title}</strong>
                </Editable>
                <Editable elKey={`item${item.key}_desc`} label={`Trust Desc ${item.key}`} kind="text" isEditorMode={isEditorMode} isSelected={isSel(`item${item.key}_desc`)} onSelect={handleSelect}>
                  <span className="text-[11px] sm:text-xs text-slate-500 block">{item.desc}</span>
                </Editable>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}