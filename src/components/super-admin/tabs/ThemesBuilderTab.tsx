// src/components/super-admin/tabs/ThemesBuilderTab.tsx
'use client';

import React, { useState } from 'react';
import {
  Palette,
  ExternalLink,
  Store,
  Eye,
  Download,
  X,
  Check,
  Copy,
  Code2,
} from 'lucide-react';
import { THEME_REGISTRY } from '@/data/templates/theme-registry';
import { getStoreDisplayDomain } from '@/lib/tenant/domains';
import { installThemeToStoreAction } from '@/app/actions/platform-admin-actions';

interface ThemesBuilderTabProps {
  stores?: any[];
}

const INJECTION_GUIDELINE_TEXT = `// ============================================================================
// DokanOS — নতুন ব্লক বা থিম ইনজেক্ট করার স্ট্যান্ডার্ড গাইডলাইন
// ============================================================================
1. নতুন ব্লক যুক্ত করতে:
   - ফাইল: src/data/templates/theme-registry.ts
   - SectionBlock ইন্টারফেস অনুযায়ী { id, type, title, status: 'active', settings: {...} } তৈরি করুন।
   - ক্যানভাস ও লাইভ স্টোরফ্রন্টে রেন্ডার করতে BlockRenderer / LiveCanvas-এ ওই type-এর কেস যোগ করুন।
   - বাম সাইডবারের ব্লক গ্রুপ লিস্টে ছোট থাম্বনেইল প্রিভিউ কার্ড হিসেবে রেজিস্টার করুন।

2. নতুন থিম (যেমন T06) যুক্ত করতে:
   - src/data/templates/theme-registry.ts-এ 'template-06' কী দিয়ে ThemeTemplate অবজেক্ট যোগ করুন।
   - styles-এ অবশ্যই primaryColor ও accentColor (২টি গ্লোবাল কালার) দিন।
   - src/app/globals.css-এ [data-theme="template-06"] CSS টোকেন (--brand, --brand-dark, --brand-accent, --aura-bg) যুক্ত করুন।
   - সব HTML এলিমেন্ট data-editable-key অ্যাট্রিবিউট বা settings প্রপার্টি দিয়ে বাইন্ড করুন যাতে এডিটরে টেক্সট/ইমেজ বদলানো যায়।`;

export default function ThemesBuilderTab({ stores: initialStores = [] }: ThemesBuilderTabProps) {
  const themes = Object.values(THEME_REGISTRY);
  const [stores, setStores] = useState<any[]>(initialStores);

  // প্রিভিউ ও ইনস্টল মোডাল স্টেট
  const [previewThemeId, setPreviewThemeId] = useState<string | null>(null);
  const [installThemeId, setInstallThemeId] = useState<string | null>(null);
  const [targetStoreId, setTargetStoreId] = useState<string>(initialStores[0]?.id || '');
  const [installing, setInstalling] = useState(false);
  const [copiedGuide, setCopiedGuide] = useState(false);

  const previewTheme = previewThemeId ? THEME_REGISTRY[previewThemeId] : null;
  const installTheme = installThemeId ? THEME_REGISTRY[installThemeId] : null;

  const handleInstallTheme = async () => {
    if (!installThemeId || !targetStoreId) return;
    setInstalling(true);
    try {
      const res = await installThemeToStoreAction(targetStoreId, installThemeId);
      if (res.success) {
        setStores((prev) =>
          prev.map((s) => (s.id === targetStoreId ? { ...s, ...res.doc } : s))
        );
        alert(`"${res.themeName}" থিমটি সফলভাবে নির্বাচিত স্টোরে ইনস্টল হয়েছে!`);
        setInstallThemeId(null);
      }
    } catch (err: any) {
      alert(err.message || 'থিম ইনস্টল করতে সমস্যা হয়েছে।');
    }
    setInstalling(false);
  };

  const handleCopyGuide = () => {
    navigator.clipboard.writeText(INJECTION_GUIDELINE_TEXT);
    setCopiedGuide(true);
    setTimeout(() => setCopiedGuide(false), 2000);
  };

  return (
    <div className="space-y-8">
      {/* হেডার */}
      <div className="border-b border-[#ece9f0] pb-4">
        <h2 className="text-lg font-extrabold text-[#42216b] flex items-center gap-2">
          <Palette className="w-5 h-5" />
          <span>Themes &amp; Visual Builder (T01 – T05)</span>
        </h2>
        <p className="text-xs text-[#898493]">
          বিদ্যমান ওয়েবসাইটের থিম দেখুন ও এডিট করুন, অথবা থিম গ্যালারি থেকে প্রিভিউ দেখে নির্দিষ্ট স্টোরে ইনস্টল করুন
        </p>
      </div>

      {/* ১. বিদ্যমান ওয়েবসাইটসমূহ (কোন স্টোর কোন থিমে চলছে ও এডিট বাটন) */}
      <div className="bg-white rounded-2xl border border-[#ece9f0] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-[#42216b] flex items-center gap-2">
            <Store className="w-4 h-4" />
            <span>তৈরিকৃত ওয়েবসাইটসমূহ ({stores.length})</span>
          </h3>
          <span className="text-[11px] text-[#898493]">
            ভেতরে ঢুকে এডিট করতে &ldquo;এডিটর খুলুন&rdquo; বাটনে ক্লিক করুন
          </span>
        </div>

        {stores.length === 0 ? (
          <p className="text-xs text-[#898493]">এখনো কোনো স্টোর তৈরি করা হয়নি।</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {stores.map((s) => {
              const activeTplId = s.themeConfig?.templateId || 'template-01';
              const activeTheme = THEME_REGISTRY[activeTplId];
              return (
                <div
                  key={s.id}
                  className="p-4 rounded-2xl border border-[#ece9f0] bg-[#f7f6f9]/60 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="text-xs font-extrabold text-[#282433] truncate">{s.name}</div>
                    <div className="text-[11px] font-mono text-[#42216b] truncate">
                      {getStoreDisplayDomain(s)}
                    </div>
                    <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-[#ece9f0] text-[#5c5768]">
                      থিম: {activeTheme ? `${activeTheme.code} · ${activeTheme.name}` : activeTplId}
                    </span>
                  </div>

                  <a
                    href={`/ctrl-hq-99/builder/${s.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-[#42216b] hover:bg-[#5b3488] text-[#b8e637] text-[11px] font-extrabold inline-flex items-center gap-1.5 shrink-0 transition"
                  >
                    <span>এডিটর খুলুন</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ২. থিম গ্যালারি — বড় কার্ড, প্রিভিউ ও ইনস্টল */}
      <div className="space-y-4">
        <div>
          <h3 className="text-sm font-extrabold text-[#42216b]">
            মাস্টার থিম গ্যালারি (প্রিভিউ ও স্টোরে ইনস্টল)
          </h3>
          <p className="text-xs text-[#898493]">
            যেকোনো থিম প্রিভিউ করে দেখুন এর ভেতরে কী কী আছে, তারপর পছন্দের ডোমেইনে ইনস্টল করুন
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {themes.map((t) => {
            const heroBlock = t.pages.home?.[0];
            return (
              <div
                key={t.id}
                className="bg-white rounded-2xl border border-[#ece9f0] overflow-hidden shadow-2xs flex flex-col justify-between"
              >
                {/* বড় থিম কার্ড প্রিভিউ এরিয়া */}
                <div
                  data-theme={t.id}
                  className="p-5 border-b border-[#ece9f0] space-y-3"
                  style={{
                    background: `linear-gradient(135deg, ${t.styles.primaryColor}18 0%, ${t.styles.accentColor}22 100%)`,
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-extrabold px-2.5 py-0.5 rounded-full bg-white text-[#282433] border border-[#ece9f0]">
                      {t.code} · {t.category.toUpperCase()}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white shadow-xs"
                        style={{ backgroundColor: t.styles.primaryColor }}
                      />
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white shadow-xs"
                        style={{ backgroundColor: t.styles.accentColor }}
                      />
                    </div>
                  </div>

                  <div
                    className="rounded-xl p-4 text-white space-y-2 shadow-sm"
                    style={{
                      background: `linear-gradient(135deg, ${t.styles.primaryColor} 0%, ${t.styles.accentColor} 100%)`,
                    }}
                  >
                    <div className="text-[10px] uppercase tracking-wider text-white/80 font-bold">
                      {t.name}
                    </div>
                    <div className="text-sm font-black leading-snug line-clamp-2">
                      {heroBlock?.settings?.title || t.name}
                    </div>
                    <p className="text-[11px] text-white/85 line-clamp-1">
                      {heroBlock?.settings?.subtitle || t.description}
                    </p>
                  </div>
                </div>

                {/* কার্ড ইনফো ও প্রিভিউ / ইনস্টল বাটন */}
                <div className="p-4 space-y-3">
                  <div>
                    <div className="text-xs font-extrabold text-[#42216b]">{t.name}</div>
                    <p className="text-[11px] text-[#898493] mt-0.5 leading-relaxed">
                      {t.description}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setPreviewThemeId(t.id)}
                      className="h-9 px-3 rounded-xl border border-[#ece9f0] hover:bg-[#f7f6f9] text-xs font-bold text-[#282433] flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#42216b]" />
                      <span>প্রিভিউ</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setInstallThemeId(t.id);
                        if (!targetStoreId && stores[0]?.id) setTargetStoreId(stores[0].id);
                      }}
                      className="h-9 px-3 rounded-xl bg-[#42216b] hover:bg-[#5b3488] text-[#b8e637] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>ইনস্টল</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ৩. নিচে কপিযোগ্য নতুন ব্লক ও থিম ইনজেকশন গাইডলাইন */}
      <div className="bg-white rounded-2xl border border-[#ece9f0] p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-[#42216b] flex items-center gap-2">
              <Code2 className="w-4 h-4" />
              <span>নতুন ব্লক বা থিম ইনজেক্ট করার গাইডলাইন (Developer Guideline)</span>
            </h3>
            <p className="text-[11px] text-[#898493]">
              নতুন কোনো ব্লক বা থিম কোডে যুক্ত করতে চাইলে নিচের নিয়মাবলি কপি করে অনুসরণ করুন
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyGuide}
            className="h-9 px-4 rounded-xl bg-[#f0ecf6] hover:bg-[#42216b] text-[#42216b] hover:text-[#b8e637] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition"
          >
            {copiedGuide ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedGuide ? 'কপি হয়েছে!' : 'গাইডলাইন কপি করুন'}</span>
          </button>
        </div>

        <pre className="p-4 rounded-xl bg-[#181524] text-[#e2ddf0] text-[11px] font-mono overflow-x-auto leading-relaxed">
          {INJECTION_GUIDELINE_TEXT}
        </pre>
      </div>

      {/* প্রিভিউ মোডাল */}
      {previewTheme && (
        <div className="fixed inset-0 z-50 bg-black/75 flex flex-col">
          <div className="h-14 bg-white border-b border-[#ece9f0] px-6 flex items-center justify-between shrink-0">
            <span className="text-xs font-extrabold text-[#42216b]">
              {previewTheme.code} · {previewTheme.name} — ফুল থিম প্রিভিউ
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setInstallThemeId(previewTheme.id);
                  setPreviewThemeId(null);
                }}
                className="h-9 px-4 rounded-xl bg-[#42216b] text-[#b8e637] text-xs font-extrabold cursor-pointer"
              >
                স্টোরে ইনস্টল করুন
              </button>
              <button
                type="button"
                onClick={() => setPreviewThemeId(null)}
                className="w-9 h-9 rounded-xl border border-[#ece9f0] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            data-theme={previewTheme.id}
            className="flex-1 overflow-y-auto p-6 md:p-10 space-y-6 bg-[#f7f6f9]"
          >
            <div className="max-w-5xl mx-auto space-y-6">
              <div
                className="rounded-3xl p-8 md:p-12 text-white space-y-4 shadow-lg"
                style={{
                  background: `linear-gradient(135deg, ${previewTheme.styles.primaryColor} 0%, ${previewTheme.styles.accentColor} 100%)`,
                }}
              >
                <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-xs font-bold">
                  {previewTheme.code} · {previewTheme.category.toUpperCase()}
                </span>
                <h2 className="text-3xl font-black">
                  {previewTheme.pages.home?.[0]?.settings?.title || previewTheme.name}
                </h2>
                <p className="text-sm text-white/85 max-w-2xl">
                  {previewTheme.pages.home?.[0]?.settings?.subtitle || previewTheme.description}
                </p>
                <span className="inline-block px-6 py-2.5 rounded-full bg-white text-[#282433] text-xs font-extrabold">
                  {previewTheme.pages.home?.[0]?.settings?.button_text || 'এখনই কিনুন'}
                </span>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-[#ece9f0]">
                <h3 className="text-sm font-black text-[#282433] mb-4">
                  এই থিমে থাকা স্যাম্পল প্রোডাক্ট ও পেজ লেআউট
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[1, 2, 3, 4].map((n) => (
                    <div key={n} className="rounded-2xl border border-[#ece9f0] p-3 space-y-2">
                      <div
                        className="h-28 rounded-xl flex items-center justify-center text-xs font-bold"
                        style={{
                          backgroundColor: `${previewTheme.styles.primaryColor}12`,
                          color: previewTheme.styles.primaryColor,
                        }}
                      >
                        Product #{n}
                      </div>
                      <div className="text-xs font-bold text-[#282433]">স্যাম্পল প্রোডাক্ট {n}</div>
                      <div className="text-xs font-black" style={{ color: previewTheme.styles.primaryColor }}>
                        ৳ ১,২৫০
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ইনস্টল মোডাল (কোন স্টোরে/ডোমেইনে ইনস্টল হবে) */}
      {installTheme && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#ece9f0] pb-3">
              <h3 className="text-sm font-extrabold text-[#42216b]">
                থিম ইনস্টল করুন: {installTheme.code} · {installTheme.name}
              </h3>
              <button
                type="button"
                onClick={() => setInstallThemeId(null)}
                className="p-1 text-[#898493] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {stores.length === 0 ? (
              <p className="text-xs text-[#898493]">
                আগে কমপক্ষে ১টি স্টোর তৈরি করুন, তারপর সেখানে থিম ইনস্টল করতে পারবেন।
              </p>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-bold text-[#282433] mb-1.5">
                    কোন ওয়েবসাইট / ডোমেইনে ইনস্টল করবেন?
                  </label>
                  <select
                    value={targetStoreId}
                    onChange={(e) => setTargetStoreId(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-bold outline-none"
                  >
                    {stores.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({getStoreDisplayDomain(s)})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setInstallThemeId(null)}
                    className="h-9 px-4 rounded-xl border border-[#ece9f0] text-xs font-bold cursor-pointer"
                  >
                    বাতিল
                  </button>
                  <button
                    type="button"
                    disabled={installing || !targetStoreId}
                    onClick={handleInstallTheme}
                    className="h-9 px-5 rounded-xl bg-[#42216b] text-[#b8e637] text-xs font-extrabold cursor-pointer disabled:opacity-40"
                  >
                    {installing ? 'ইনস্টল হচ্ছে...' : 'ইনস্টল নিশ্চিত করুন'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}