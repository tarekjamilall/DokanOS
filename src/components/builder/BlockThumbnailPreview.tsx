// src/components/builder/BlockThumbnailPreview.tsx
'use client';

import React from 'react';

interface BlockThumbnailPreviewProps {
  type: string;
  title: string;
  description: string;
  hasSelectedBlock?: boolean;
  onAdd: (position?: 'above' | 'below' | 'end') => void;
}

export default function BlockThumbnailPreview({
  type,
  title,
  description,
  hasSelectedBlock = false,
  onAdd,
}: BlockThumbnailPreviewProps) {
  return (
    <div className="w-full text-left group rounded-xl border border-slate-800 bg-slate-950/80 hover:border-indigo-500/80 hover:bg-slate-900 p-2.5 transition-all space-y-2">
      {/* Scaled-Down Real Layout Thumbnail */}
      <div
        onClick={() => onAdd('end')}
        className="w-full h-20 rounded-lg bg-white border border-slate-700 overflow-hidden relative cursor-pointer"
      >
        <div className="origin-top-left scale-[0.28] w-[357%] h-[357%] p-4 pointer-events-none select-none text-slate-900">
          {(type === 'hero_slider' || type === 'hero_banner') && (
            <div className="flex items-center justify-between gap-6 h-full bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl p-6">
              <div className="space-y-3 flex-1">
                <span className="inline-block px-3 py-1 rounded-full bg-indigo-600 text-white text-xs font-bold">
                  NEW COLLECTION
                </span>
                <div className="text-3xl font-black leading-tight text-slate-900">
                  Crafted for Modern Style
                </div>
                <div className="flex gap-2">
                  <span className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold">
                    Shop Now
                  </span>
                  <span className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold">
                    Explore
                  </span>
                </div>
              </div>
              <div className="w-48 h-40 rounded-2xl bg-indigo-200/70 border border-indigo-300 shrink-0" />
            </div>
          )}

          {(type === 'taxonomy_loop' || type === 'category_grid') && (
            <div className="space-y-4">
              <div className="text-xl font-black text-center">Shop by Category</div>
              <div className="flex items-center justify-around gap-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="flex flex-col items-center gap-2">
                    <div className="w-20 h-20 rounded-full bg-slate-200 border-2 border-indigo-300" />
                    <div className="w-16 h-3 rounded bg-slate-300" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {type === 'product_grid' && (
            <div className="space-y-3">
              <div className="text-xl font-black">Best Selling Products</div>
              <div className="grid grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="rounded-xl border border-slate-200 p-2 space-y-2">
                    <div className="w-full h-24 rounded-lg bg-slate-200" />
                    <div className="w-3/4 h-3 rounded bg-slate-300" />
                    <div className="w-full h-6 rounded bg-indigo-600" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {(type === 'flash_sale' || type === 'promo_banner' || type === 'deal_spotlight') && (
            <div className="h-full rounded-2xl bg-gradient-to-r from-indigo-900 to-purple-900 text-white p-6 flex items-center justify-between">
              <div className="space-y-2">
                <span className="text-xs font-bold text-amber-300">FLASH COMBO OFFER</span>
                <div className="text-2xl font-black">Save ৳450 Today</div>
              </div>
              <span className="px-6 py-3 rounded-full bg-amber-400 text-slate-900 font-black text-sm">
                Claim Offer
              </span>
            </div>
          )}

          {type === 'reviews_social' && (
            <div className="grid grid-cols-3 gap-4 h-full items-center">
              {[1, 2, 3].map((i) => (
                <div key={i} className="rounded-xl border border-slate-200 p-4 space-y-2 bg-slate-50">
                  <div className="text-amber-500 font-bold text-sm">★★★★★</div>
                  <div className="w-full h-3 rounded bg-slate-300" />
                  <div className="w-2/3 h-3 rounded bg-slate-200" />
                </div>
              ))}
            </div>
          )}

          {type === 'trust_badges' && (
            <div className="grid grid-cols-4 gap-4 h-full items-center">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="rounded-xl border border-slate-200 p-4 flex flex-col items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-emerald-100" />
                  <div className="w-20 h-3 rounded bg-slate-300" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Block Meta & Insert Controls */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <strong className="text-[11px] font-extrabold text-slate-200 block truncate">
            {title}
          </strong>
          <span className="text-[10px] text-slate-500 block truncate">{description}</span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {hasSelectedBlock ? (
            <>
              <button
                type="button"
                onClick={() => onAdd('above')}
                className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-indigo-600 text-[9px] font-bold text-slate-300 hover:text-white cursor-pointer"
                title="Insert above selected block"
              >
                +Above
              </button>
              <button
                type="button"
                onClick={() => onAdd('below')}
                className="px-1.5 py-0.5 rounded bg-indigo-600 hover:bg-indigo-500 text-[9px] font-bold text-white cursor-pointer"
                title="Insert below selected block"
              >
                +Below
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onAdd('end')}
              className="px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 hover:bg-indigo-600 hover:text-white text-[10px] font-extrabold cursor-pointer transition"
            >
              + Add
            </button>
          )}
        </div>
      </div>
    </div>
  );
}