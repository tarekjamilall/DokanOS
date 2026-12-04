// src/components/storefront/blocks/ReviewsSections.tsx
'use client';

import React from 'react';
import { Star, Quote } from 'lucide-react';
import { Editable, ElementKind } from '@/components/builder/Editable';
import { BlockRenderProps } from './types';

const DEFAULT_REVIEWS = [
  {
    name: 'Tanvir Hasan',
    city: 'Dhaka',
    item: 'Supima Crew-Neck Tee',
    quote: 'The 240 GSM fabric feels genuinely heavyweight and breathable even in Dhaka heat. Stitching is export-grade.',
  },
  {
    name: 'Nusrat Jahan',
    city: 'Chattogram',
    item: 'Boutique Jamdani Set',
    quote: 'Open-box COD made me feel completely confident. The color and handloom finish looked even better in person.',
  },
  {
    name: 'Mahmudul Karim',
    city: 'Sylhet',
    item: 'Resham Cotton Panjabi',
    quote: 'Came in a rigid gift box—the collar embroidery and fit were spot on for Eid.',
  },
];

export default function ReviewsSections({
  block,
  isEditorMode = false,
  selectedElKey,
  onSelectElement,
}: BlockRenderProps) {
  const s = block.settings || {};
  const variant = block.variant || 'reviews-swipe';

  const handleSelect = (elKey: string, label: string, kind: ElementKind) => {
    onSelectElement?.(block.id, elKey, label, kind);
  };
  const isSel = (elKey: string) => selectedElKey === `${block.id}:${elKey}`;

  /* T04: 3-Column Editorial Quotes */
  if (variant === 'reviews-editorial-grid') {
    return (
      <section data-block="reviews_social" data-variant="reviews-editorial-grid" className="sec-pad px-4 sm:px-8 max-w-6xl mx-auto w-full space-y-6">
        <Editable elKey="title" label="Section Title" kind="text" isEditorMode={isEditorMode} isSelected={isSel('title')} onSelect={handleSelect}>
          <h2 className="font-editorial-serif text-2xl sm:text-3xl font-semibold text-center text-[#23120b]">
            {s.title || 'Testimonials'}
          </h2>
        </Editable>
        <div className="t4-reviews-grid grid grid-cols-1 md:grid-cols-3 gap-5">
          {DEFAULT_REVIEWS.map((r, i) => (
            <div key={i} className="bg-white/90 border border-[#e6d5b8] rounded-2xl p-6 space-y-3 shadow-xs">
              <Quote className="w-5 h-5 text-[#c59b48]" />
              <p className="text-xs sm:text-sm text-[#4a3219] leading-relaxed italic">“{r.quote}”</p>
              <div className="pt-2 border-t border-[#f0e5d1] flex items-center justify-between text-xs">
                <strong className="font-editorial-serif text-[#23120b]">{r.name}</strong>
                <span className="text-[#9a6b26] font-semibold">{r.city}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  /* T01–T03 & T05: Swipeable Reviews / Stories */
  return (
    <section id="reviews" data-block="reviews_social" data-variant={variant} className="sec-pad px-4 sm:px-8 max-w-7xl mx-auto w-full space-y-4">
      <div className="text-center max-w-xl mx-auto space-y-1">
        <Editable elKey="title" label="Section Title" kind="text" isEditorMode={isEditorMode} isSelected={isSel('title')} onSelect={handleSelect}>
          <h2 className="sec-title text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900">
            {s.title || 'Loved Across Bangladesh'}
          </h2>
        </Editable>
        <Editable elKey="subtitle" label="Section Subtitle" kind="text" isEditorMode={isEditorMode} isSelected={isSel('subtitle')} onSelect={handleSelect}>
          <p className="text-xs sm:text-sm text-slate-600">
            {s.subtitle || 'Real feedback from customers who experienced our craft'}
          </p>
        </Editable>
      </div>

      <div className="reviews-track flex flex-nowrap md:grid md:grid-cols-3 gap-4 overflow-x-auto no-scrollbar pb-1">
        {DEFAULT_REVIEWS.map((r, i) => (
          <div key={i} className="review-card-slide w-[285px] md:w-auto shrink-0 glass-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-0.5 text-amber-400">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} className="w-3.5 h-3.5 fill-amber-400" />
              ))}
            </div>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">“{r.quote}”</p>
            <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between text-xs">
              <div>
                <strong className="text-slate-900 block">{r.name}</strong>
                <span className="text-[11px] text-slate-500">{r.item}</span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                Verified • {r.city}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}