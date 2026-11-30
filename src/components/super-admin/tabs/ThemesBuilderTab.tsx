// src/components/super-admin/tabs/ThemesBuilderTab.tsx
'use client';

import React, { useState } from 'react';
import { Palette, Layers, ExternalLink, Check, Store } from 'lucide-react';
import { THEME_REGISTRY } from '@/data/templates/theme-registry';
import { getStoreDisplayDomain } from '@/lib/tenant/domains';

interface ThemesBuilderTabProps {
  stores?: any[];
}

export default function ThemesBuilderTab({ stores = [] }: ThemesBuilderTabProps) {
  const themes = Object.values(THEME_REGISTRY);
  const [selectedThemeId, setSelectedThemeId] = useState<string>(themes[0]?.id || 'template-01');
  const activeTheme = THEME_REGISTRY[selectedThemeId] || themes[0];

  return (
    <div className="space-y-6">
      <div className="border-b border-[#ece9f0] pb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-[#42216b] flex items-center gap-2">
            <Palette className="w-5 h-5" />
            <span>Themes & Visual Builder (T01 – T05)</span>
          </h2>
          <p className="text-xs text-[#898493]">
            মাস্টার থিম টেমপ্লেট প্রিভিউ এবং যেকোনো স্টোরের সাইট আলাদা এডিটর উইন্ডোতে কাস্টমাইজ করুন
          </p>
        </div>
      </div>

      {/* ৫টি মাস্টার থিম কার্ড */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {themes.map((t) => {
          const isSelected = t.id === selectedThemeId;
          return (
            <div
              key={t.id}
              onClick={() => setSelectedThemeId(t.id)}
              className={`p-5 rounded-2xl border-2 bg-white transition cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'border-[#42216b] ring-1 ring-[#42216b] shadow-xs'
                  : 'border-[#ece9f0] hover:border-[#42216b]/40'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-4 h-4 rounded-full border border-black/10"
                      style={{ backgroundColor: t.styles.primaryColor }}
                    />
                    <span
                      className="w-3 h-3 rounded-full border border-black/10"
                      style={{ backgroundColor: t.styles.accentColor }}
                    />
                    <span className="text-xs font-extrabold text-[#42216b]">
                      {t.code} · {t.name}
                    </span>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-[#169b62]" />}
                </div>
                <p className="text-xs text-[#898493] leading-relaxed">{t.description}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#ece9f0] flex items-center justify-between text-[11px]">
                <span className="font-mono text-[#898493]">{t.pages.home.length} টি সেকশন ব্লক</span>
                <span className="font-bold uppercase text-[#42216b]">{t.category}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* নির্বাচিত থিমের সেকশন ও লাইভ স্টোর লিস্ট */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* বাম পাশে: নির্বাচিত থিমের সেকশনগুলো */}
        <div className="bg-white rounded-2xl border border-[#ece9f0] p-6 space-y-4">
          <h3 className="text-sm font-extrabold text-[#42216b] flex items-center gap-2">
            <Layers className="w-4 h-4" />
            <span>{activeTheme?.code} · {activeTheme?.name} — ডিফল্ট সেকশনসমূহ</span>
          </h3>
          <div className="space-y-2">
            {activeTheme?.pages.home.map((blk, idx) => (
              <div
                key={blk.id}
                className="p-3 rounded-xl bg-[#f7f6f9] border border-[#ece9f0] flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-mono text-[10px] text-[#898493] mr-2">#{idx + 1}</span>
                  <span className="font-bold text-[#282433]">{blk.title || blk.type}</span>
                </div>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-white border border-[#ece9f0] text-[#42216b]">
                  {blk.type}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ডান পাশে: লাইভ স্টোরগুলোতে আলাদা এডিটর খোলা */}
        <div className="bg-white rounded-2xl border border-[#ece9f0] p-6 space-y-4">
          <h3 className="text-sm font-extrabold text-[#42216b] flex items-center gap-2">
            <Store className="w-4 h-4" />
            <span>স্টোর অনুযায়ী ভিজ্যুয়াল এডিটর খুলুন</span>
          </h3>
          {stores.length === 0 ? (
            <p className="text-xs text-[#898493]">এখনো কোনো স্টোর তৈরি করা হয়নি।</p>
          ) : (
            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {stores.map((s) => (
                <div
                  key={s.id}
                  className="p-3.5 rounded-xl border border-[#ece9f0] hover:bg-[#f7f6f9]/60 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-[#282433] truncate">{s.name}</div>
                    <div className="text-[11px] font-mono text-[#42216b] truncate">
                      {getStoreDisplayDomain(s)}
                    </div>
                  </div>
                  <a
                    href={`/ctrl-hq-99/builder/${s.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-[#42216b] hover:bg-[#5b3488] text-[#b8e637] text-[11px] font-extrabold inline-flex items-center gap-1.5 shrink-0 transition"
                  >
                    <span>এডিটর খুলুন</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}