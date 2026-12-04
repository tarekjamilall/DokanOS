// src/components/builder/BlockThumbnailPreview.tsx
'use client';

import React from 'react';

interface BlockThumbnailPreviewProps {
  type: string;
  title: string;
  description: string;
  onAdd: () => void;
}

export default function BlockThumbnailPreview({
  type,
  title,
  description,
  onAdd,
}: BlockThumbnailPreviewProps) {
  return (
    <button
      type="button"
      onClick={onAdd}
      className="w-full text-left group rounded-xl border border-slate-800 bg-slate-950/80 hover:border-indigo-500/80 hover:bg-slate-900 p-2.5 transition-all space-y-2 cursor-pointer"
    >
      {/* Mini Visual Wireframe Preview */}
      <div className="w-full h-16 rounded-lg bg-slate-900 border border-slate-800/80 p-2 flex flex-col justify-center overflow-hidden group-hover:border-indigo-500/40 transition">
        {(type === 'hero_slider' || type === 'hero_banner') && (
          <div className="flex items-center gap-2 h-full">
            <div className="flex-1 space-y-1">
              <div className="w-8 h-1.5 rounded-full bg-indigo-500/60" />
              <div className="w-full h-2 rounded bg-slate-600" />
              <div className="w-12 h-2.5 rounded-full bg-indigo-500" />
            </div>
            <div className="w-12 h-11 rounded bg-slate-800 border border-slate-700 shrink-0" />
          </div>
        )}

        {(type === 'taxonomy_loop' || type === 'category_grid') && (
          <div className="flex items-center justify-around gap-1.5">
            {[1-4].map((i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <div className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700" />
                <div className="w-5 h-1 rounded bg-slate-700" />
              </div>
            ))}
          </div>
        )}

        {type === 'product_grid' && (
          <div className="grid grid-cols-4 gap-1.5 h-full items-center">
            {[1-4].map((i) => (
              <div key={i} className="h-11 rounded bg-slate-800 border border-slate-700 p-1 flex flex-col justify-between">
                <div className="w-full h-6 rounded-xs bg-slate-700" />
                <div className="w-full h-1.5 rounded-xs bg-indigo-500/70" />
              </div>
            ))}
          </div>
        )}

        {(type === 'flash_sale' || type === 'promo_banner' || type === 'deal_spotlight') && (
          <div className="w-full h-full rounded bg-gradient-to-r from-indigo-950 to-purple-950 border border-indigo-500/30 p-2 flex items-center justify-between">
            <div className="space-y-1">
              <div className="w-16 h-1.5 rounded bg-amber-400/70" />
              <div className="w-24 h-2 rounded bg-white/70" />
            </div>
            <div className="w-10 h-4 rounded-full bg-amber-400" />
          </div>
        )}

        {(type === 'reviews_social' || type === 'testimonials') && (
          <div className="grid grid-cols-3 gap-1.5">
            {[1-3].map((i) => (
              <div key={i} className="h-10 rounded bg-slate-800 border border-slate-700 p-1.5 space-y-1">
                <div className="w-8 h-1 rounded bg-amber-400" />
                <div className="w-full h-1 rounded bg-slate-600" />
                <div className="w-2/3 h-1 rounded bg-slate-600" />
              </div>
            ))}
          </div>
        )}

        {type === 'trust_badges' && (
          <div className="grid grid-cols-4 gap-1.5">
            {[1-4].map((i) => (
              <div key={i} className="h-8 rounded bg-slate-800 border border-slate-700 flex items-center justify-center">
                <div className="w-3.5 h-3.5 rounded-full bg-emerald-500/40" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Block Meta */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <strong className="text-[11px] font-extrabold text-slate-200 group-hover:text-white block truncate">
            {title}
          </strong>
          <span className="text-[10px] text-slate-500 block truncate">{description}</span>
        </div>
        <span className="px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-300 text-[10px] font-extrabold shrink-0 group-hover:bg-indigo-600 group-hover:text-white transition">
          + Add
        </span>
      </div>
    </button>
  );
}