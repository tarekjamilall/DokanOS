// src/app/(frontend)/ctrl-hq-99/builder/[tenantId]/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Monitor,
  Tablet,
  Smartphone,
  Save,
  Check,
  ArrowLeft,
  Sliders,
  Layers,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Sparkles,
  RefreshCw,
  Palette,
  ExternalLink,
} from 'lucide-react';
import { THEME_REGISTRY, SectionBlock } from '@/data/templates/theme-registry';
import { getTenantThemeConfig, saveTenantThemeBlocks } from '@/app/actions/builder-actions';

export default function SiteBuilderPage() {
  const params = useParams();
  const tenantId = params?.tenantId as string;

  const [deviceMode, setDeviceMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [storeName, setStoreName] = useState('DokanOS Store');
  const [storeSlug, setStoreSlug] = useState('');

  const [templateId, setTemplateId] = useState<string>('template-01');
  const [primaryColor, setPrimaryColor] = useState<string>('#4f46e5');
  const [accentColor, setAccentColor] = useState<string>('#9333ea');
  const [blocks, setBlocks] = useState<SectionBlock[]>([]);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);

  // ১. ইনিশিয়াল ডাটা ফেচিং
  useEffect(() => {
    async function loadConfig() {
      setIsLoading(true);
      const res = await getTenantThemeConfig(tenantId);
      const fallbackTheme = THEME_REGISTRY['template-01'] || Object.values(THEME_REGISTRY)[0];

      if (res.success) {
        if (res.tenantName) setStoreName(res.tenantName);
        if (res.slug) setStoreSlug(res.slug);

        const cfg = (res.themeConfig as Record<string, any>) || null;
        if (cfg) {
          if (cfg.templateId && THEME_REGISTRY[cfg.templateId]) {
            setTemplateId(cfg.templateId);
          }
          if (cfg.styles?.primaryColor) setPrimaryColor(cfg.styles.primaryColor);
          if (cfg.styles?.accentColor) setAccentColor(cfg.styles.accentColor);

          if (cfg.pages?.home && Array.isArray(cfg.pages.home)) {
            setBlocks(cfg.pages.home);
          } else if (fallbackTheme) {
            setBlocks(JSON.parse(JSON.stringify(fallbackTheme.pages.home)));
          }
        } else if (fallbackTheme) {
          setTemplateId(fallbackTheme.id);
          setPrimaryColor(fallbackTheme.styles.primaryColor);
          setAccentColor(fallbackTheme.styles.accentColor);
          setBlocks(JSON.parse(JSON.stringify(fallbackTheme.pages.home)));
        }
      } else if (fallbackTheme) {
        setTemplateId(fallbackTheme.id);
        setPrimaryColor(fallbackTheme.styles.primaryColor);
        setAccentColor(fallbackTheme.styles.accentColor);
        setBlocks(JSON.parse(JSON.stringify(fallbackTheme.pages.home)));
      }
      setIsLoading(false);
    }
    if (tenantId) loadConfig();
  }, [tenantId]);

  const selectedBlock = blocks.find((b) => b.id === selectedBlockId);

  // টেমপ্লেট সুইচার হ্যান্ডলার
  const handleSwitchTemplate = (newTemplateId: string) => {
    const selectedTheme = THEME_REGISTRY[newTemplateId];
    if (!selectedTheme) return;
    setTemplateId(newTemplateId);
    setPrimaryColor(selectedTheme.styles.primaryColor);
    setAccentColor(selectedTheme.styles.accentColor);
    setBlocks(JSON.parse(JSON.stringify(selectedTheme.pages.home)));
    setSelectedBlockId(null);
  };

  // ব্লক অন/অফ টগল
  const handleToggleBlock = (blockId: string) => {
    setBlocks((prev) =>
      prev.map((b) =>
        b.id === blockId ? { ...b, status: b.status === 'active' ? 'inactive' : 'active' } : b
      )
    );
  };

  // ব্লক রি-অর্ডার (Up/Down)
  const handleMoveBlock = (index: number, direction: 'up' | 'down') => {
    const list = [...blocks];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const temp = list[index];
    list[index] = list[targetIdx];
    list[targetIdx] = temp;
    setBlocks(list);
  };

  // Content-Only সেটিংস আপডেট (নতুন ও পুরনো উভয় ফরম্যাট সাপোর্টসহ)
  const handleUpdateSetting = (key: string, val: any) => {
    if (!selectedBlockId) return;
    setBlocks((prev) =>
      prev.map((b) =>
        b.id === selectedBlockId ? { ...b, settings: { ...b.settings, [key]: val } } : b
      )
    );
  };

  // হিরো সেটিংস পড়া (ফ্ল্যাট ও slides[0] উভয় সাপোর্ট)
  const getHeroField = (block: SectionBlock, key: string, fallback = '') => {
    return block.settings?.[key] ?? block.settings?.slides?.[0]?.[key] ?? fallback;
  };

  const handleUpdateHeroField = (key: string, val: string) => {
    if (!selectedBlockId) return;
    setBlocks((prev) =>
      prev.map((b) => {
        if (b.id !== selectedBlockId) return b;
        const nextSettings: Record<string, any> = { ...b.settings, [key]: val };
        if (Array.isArray(b.settings?.slides) && b.settings.slides.length > 0) {
          const updatedSlides = [...b.settings.slides];
          updatedSlides[0] = { ...updatedSlides[0], [key]: val };
          nextSettings.slides = updatedSlides;
        }
        return { ...b, settings: nextSettings };
      })
    );
  };

  // ডাটাবেসে সেভ ও পাবলিশ
  const handleSaveAndPublish = async () => {
    setIsSaving(true);
    const res = await saveTenantThemeBlocks({
      tenantId,
      pageKey: 'home',
      blocks,
      templateId,
      styles: {
        primaryColor,
        accentColor,
      },
    });
    setIsSaving(false);

    if (res.success) {
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2500);
    } else {
      alert(res.error || 'সেভ করতে ব্যর্থ হয়েছে।');
    }
  };

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#12101a] text-white">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-6 h-6 animate-spin text-[#b8e637]" />
          <span className="text-xs font-bold font-mono">থিম আর্কিটেকচার ও ব্লক স্কিমা লোড হচ্ছে...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col font-sans bg-[#181524] text-[#282433]">
      {/* টপ হেডার বার */}
      <header className="h-14 bg-white border-b border-[#ece9f0] px-6 flex items-center justify-between shrink-0 z-30 select-none">
        <div className="flex items-center gap-3">
          <Link
            href="/ctrl-hq-99"
            className="w-8 h-8 rounded-xl border border-[#ece9f0] hover:bg-[#f7f6f9] flex items-center justify-center text-[#898493] hover:text-[#282433] transition"
            title="সুপার অ্যাডমিনে ফিরে যান"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <span className="text-xs font-black text-[#42216b] block leading-none">{storeName}</span>
            <span className="text-[10px] font-mono text-[#898493] block mt-0.5">
              {THEME_REGISTRY[templateId]?.code || 'T01'} · Content-Only Site Builder
            </span>
          </div>
        </div>

        {/* টেমপ্লেট সুইচার ও ডিভাইস মোড */}
        <div className="flex items-center gap-3">
          <select
            value={templateId}
            onChange={(e) => handleSwitchTemplate(e.target.value)}
            className="h-8 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-bold text-[#42216b] outline-none cursor-pointer"
            title="হোমপেজ টেমপ্লেট পরিবর্তন করুন"
          >
            {Object.values(THEME_REGISTRY).map((theme) => (
              <option key={theme.id} value={theme.id}>
                {theme.code} · {theme.name}
              </option>
            ))}
          </select>

          <div className="flex items-center bg-[#f0ecf6]/80 p-1 rounded-xl border border-[#ece9f0]">
            <button
              type="button"
              onClick={() => setDeviceMode('desktop')}
              className={`w-8 h-7 rounded-lg flex items-center justify-center transition cursor-pointer ${
                deviceMode === 'desktop'
                  ? 'bg-[#42216b] text-[#b8e637] shadow-xs'
                  : 'text-[#898493] hover:text-[#282433]'
              }`}
              title="ডেস্কটপ ভিউ"
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setDeviceMode('tablet')}
              className={`w-8 h-7 rounded-lg flex items-center justify-center transition cursor-pointer ${
                deviceMode === 'tablet'
                  ? 'bg-[#42216b] text-[#b8e637] shadow-xs'
                  : 'text-[#898493] hover:text-[#282433]'
              }`}
              title="ট্যাবলেট ভিউ"
            >
              <Tablet className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setDeviceMode('mobile')}
              className={`w-8 h-7 rounded-lg flex items-center justify-center transition cursor-pointer ${
                deviceMode === 'mobile'
                  ? 'bg-[#42216b] text-[#b8e637] shadow-xs'
                  : 'text-[#898493] hover:text-[#282433]'
              }`}
              title="মোবাইল ভিউ"
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* লাইভ স্টোর ও সেভ বাটন */}
        <div className="flex items-center gap-2">
          {storeSlug && (
            <a
              href={`/${storeSlug}`}
              target="_blank"
              rel="noreferrer"
              className="h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] hover:bg-[#ece9f0] text-xs font-bold text-[#42216b] flex items-center gap-1.5 transition"
            >
              <span>লাইভ দেখুন</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}

          <button
            type="button"
            disabled={isSaving}
            onClick={handleSaveAndPublish}
            className={`h-9 px-4 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition shadow-xs disabled:opacity-50 ${
              isSaved
                ? 'bg-[#169b62] text-white'
                : 'bg-[#42216b] text-[#b8e637] hover:bg-[#5b3488]'
            }`}
          >
            {isSaving ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>সেভ হচ্ছে...</span>
              </>
            ) : isSaved ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>পাবলিশ সম্পন্ন!</span>
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                <span>Save & Publish</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* এডিটর ওয়ার্কস্পেস */}
      <div className="flex-1 flex overflow-hidden">
        {/* বামপাশ: ব্র্যান্ড কালার ও ব্লকস লেয়ার ট্রি */}
        <aside className="w-72 bg-white border-r border-[#ece9f0] flex flex-col shrink-0 select-none z-20">
          <div className="p-4 border-b border-[#ece9f0] space-y-3 bg-[#f7f6f9]/60">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#42216b] uppercase">
              <Palette className="w-4 h-4" />
              <span>ব্র্যান্ড কালার</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className="flex items-center gap-2 bg-white p-2 rounded-xl border border-[#ece9f0] cursor-pointer">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="w-6 h-6 rounded cursor-pointer border-0"
                />
                <span className="text-[11px] font-bold">Primary</span>
              </label>
              <label className="flex items-center gap-2 bg-white p-2 rounded-xl border border-[#ece9f0] cursor-pointer">
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="w-6 h-6 rounded cursor-pointer border-0"
                />
                <span className="text-[11px] font-bold">Accent</span>
              </label>
            </div>
          </div>

          <div className="p-4 border-b border-[#ece9f0] flex items-center justify-between">
            <span className="text-xs font-extrabold text-[#42216b] flex items-center gap-1.5 uppercase">
              <Layers className="w-4 h-4 text-[#42216b]" />
              <span>সেকশন ব্লকস</span>
            </span>
            <span className="text-[10px] font-mono text-[#898493] bg-[#f7f6f9] px-2 py-0.5 rounded border border-[#ece9f0]">
              {blocks.length} Blocks
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {blocks.map((block, idx) => {
              const isSelected = block.id === selectedBlockId;
              const isActive = block.status === 'active';
              return (
                <div
                  key={block.id}
                  onClick={() => setSelectedBlockId(block.id)}
                  className={`flex items-center justify-between p-3 rounded-xl border transition cursor-pointer ${
                    isSelected
                      ? 'border-[#42216b] bg-[#f0ecf6]/40 shadow-xs ring-1 ring-[#42216b]'
                      : isActive
                      ? 'bg-white border-[#ece9f0] hover:border-[#42216b]/40'
                      : 'bg-[#f7f6f9] border-dashed border-[#ece9f0] opacity-40'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-5 h-5 rounded-md bg-[#f0ecf6] text-[#42216b] flex items-center justify-center font-mono text-[10px] font-bold shrink-0">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-bold text-[#282433] truncate">
                      {block.title || block.type.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveBlock(idx, 'up')}
                      className="p-1 rounded text-[#898493] hover:text-[#42216b] disabled:opacity-20 cursor-pointer"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === blocks.length - 1}
                      onClick={() => handleMoveBlock(idx, 'down')}
                      className="p-1 rounded text-[#898493] hover:text-[#42216b] disabled:opacity-20 cursor-pointer"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleBlock(block.id)}
                      className="p-1 rounded text-[#898493] hover:text-[#42216b] cursor-pointer"
                    >
                      {isActive ? (
                        <Eye className="w-3.5 h-3.5 text-[#169b62]" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5 text-[#898493]" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* মাঝখান: লাইভ থিম ক্যানভাস (T01-T05 Tokens সহ) */}
        <main className="flex-1 bg-[#12101a] overflow-y-auto p-6 flex justify-center items-start">
          <div
            data-theme={templateId}
            style={
              {
                '--brand': primaryColor,
                '--brand-accent': accentColor,
              } as React.CSSProperties
            }
            className={`transition-all duration-300 aura-canvas min-h-full rounded-2xl shadow-2xl overflow-hidden ${
              deviceMode === 'desktop'
                ? 'w-full max-w-6xl'
                : deviceMode === 'tablet'
                ? 'w-[768px]'
                : 'w-[375px]'
            }`}
          >
            <div className="divide-y divide-black/5">
              {blocks.map((block) => {
                if (block.status !== 'active') return null;

                return (
                  <div
                    key={block.id}
                    onClick={() => setSelectedBlockId(block.id)}
                    className={`relative transition cursor-pointer p-6 hover:ring-2 hover:ring-[#42216b]/50 ${
                      selectedBlockId === block.id ? 'ring-2 ring-[#42216b] bg-[#42216b]/5' : ''
                    }`}
                  >
                    {block.type === 'hero_slider' && (
                      <div
                        style={{ background: 'var(--glass-dark-bg, var(--brand))' }}
                        className="text-white p-8 rounded-3xl text-center space-y-3 shadow-lg"
                      >
                        <span
                          style={{ color: accentColor }}
                          className="text-[10px] font-mono uppercase tracking-wider block font-bold"
                        >
                          {storeName} · হিরো ব্যানার
                        </span>
                        <h2 className="text-2xl font-black">
                          {getHeroField(block, 'title', 'এক্সক্লুসিভ কালেকশন')}
                        </h2>
                        <p className="text-xs text-white/85 max-w-md mx-auto">
                          {getHeroField(block, 'subtitle', 'সেরা মানের পণ্য ও দ্রুত ডেলিভারি')}
                        </p>
                        <div className="pt-2">
                          <span
                            style={{ background: 'var(--btn-grad, var(--brand))' }}
                            className="inline-block px-5 py-2.5 rounded-xl text-xs font-extrabold text-white shadow-md"
                          >
                            {getHeroField(block, 'button_text', 'এখনই কিনুন')}
                          </span>
                        </div>
                      </div>
                    )}

                    {block.type === 'taxonomy_loop' && (
                      <div className="space-y-3">
                        <h3 style={{ color: primaryColor }} className="text-sm font-black">
                          {block.settings?.title || 'জনপ্রিয় ক্যাটাগরি'}
                        </h3>
                        <div className="flex gap-4 overflow-x-auto pb-2">
                          {['পাঞ্জাবি', 'শাড়ি', 'জ্যাকেট', 'ঘড়ি', 'জুতা'].map((c, i) => (
                            <div key={i} className="flex flex-col items-center gap-1.5 shrink-0">
                              <div
                                style={{ color: primaryColor, borderColor: 'var(--brand-border, #e5e7eb)' }}
                                className={`w-16 h-16 bg-white border flex items-center justify-center font-bold text-xs shadow-2xs ${
                                  block.settings?.shape === 'square' ? 'rounded-2xl' : 'rounded-full'
                                }`}
                              >
                                {c.slice(0, 1)}
                              </div>
                              <span className="text-[11px] font-bold text-slate-700">{c}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {block.type === 'flash_sale' && (
                      <div
                        style={{
                          backgroundColor: 'var(--brand-soft, #fff1f2)',
                          borderColor: 'var(--brand-border, #fecdd3)',
                        }}
                        className="p-4 rounded-2xl border flex items-center justify-between"
                      >
                        <div>
                          <h3 style={{ color: primaryColor }} className="text-sm font-black">
                            ⚡ {block.settings?.title || 'ফ্ল্যাশ ডিল অফার'}
                          </h3>
                          <p className="text-xs text-slate-700 font-semibold">
                            {block.settings?.badge_text || 'বিশেষ ছাড়'}
                          </p>
                        </div>
                        <span
                          style={{ backgroundColor: primaryColor }}
                          className="text-xs font-mono font-bold text-white px-3 py-1.5 rounded-xl"
                        >
                          {block.settings?.duration_hours || 24}h
                        </span>
                      </div>
                    )}

                    {block.type === 'product_grid' && (
                      <div className="space-y-4">
                        <h3 className="text-sm font-black text-slate-800">
                          {block.settings?.title || 'নতুন ট্রেন্ডিং কালেকশন'}
                        </h3>
                        <div
                          className={`grid gap-3 ${
                            deviceMode === 'mobile'
                              ? 'grid-cols-2'
                              : Number(block.settings?.columns) === 3
                              ? 'grid-cols-3'
                              : 'grid-cols-2 md:grid-cols-4'
                          }`}
                        >
                          {[1, 2, 3, 4].map((item) => (
                            <div
                              key={item}
                              className="p-3 bg-white rounded-2xl border border-black/5 shadow-2xs space-y-2"
                            >
                              <div className="w-full h-24 bg-slate-100 rounded-xl flex items-center justify-center text-[10px] text-slate-400">
                                Product Image
                              </div>
                              <div className="text-xs font-bold text-slate-800 line-clamp-1">
                                প্রিমিয়াম পণ্য #{item}
                              </div>
                              <div style={{ color: primaryColor }} className="text-xs font-black">
                                ৳ ১,২৯০
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {block.type === 'trust_badges' && (
                      <div className="grid grid-cols-3 gap-3 text-center py-2">
                        {block.settings?.show_cod !== false && (
                          <div className="p-3 bg-white rounded-xl border border-black/5 text-[11px] font-bold text-slate-700">
                            💵 ক্যাশ অন ডেলিভারি
                          </div>
                        )}
                        {block.settings?.show_return !== false && (
                          <div className="p-3 bg-white rounded-xl border border-black/5 text-[11px] font-bold text-slate-700">
                            🔄 ৭ দিনে রিটার্ন
                          </div>
                        )}
                        {block.settings?.show_support !== false && (
                          <div className="p-3 bg-white rounded-xl border border-black/5 text-[11px] font-bold text-slate-700">
                            🚚 দ্রুত ডেলিভারি
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </main>

        {/* ডানপাশ: Content-Only প্রপার্টি ইন্সপেক্টর */}
        <aside className="w-80 bg-white border-l border-[#ece9f0] p-5 shrink-0 z-20 overflow-y-auto select-none">
          <div className="flex items-center gap-2 pb-3 border-b border-[#ece9f0] mb-4">
            <Sliders className="w-4 h-4 text-[#42216b]" />
            <span className="text-xs font-extrabold text-[#42216b] uppercase">
              কনটেন্ট এডিটর
            </span>
          </div>

          {!selectedBlock ? (
            <div className="py-16 text-center text-xs text-[#898493] space-y-2">
              <Sparkles className="w-6 h-6 text-[#898493]/40 mx-auto" />
              <p>ক্যানভাসের যেকোনো ব্লকে ক্লিক করুন লেখা, বাটন, ছবি ও লিংক পরিবর্তন করার জন্য।</p>
            </div>
          ) : (
            <div className="space-y-4 text-xs font-semibold">
              <div className="p-3 rounded-xl bg-[#f7f6f9] border border-[#ece9f0]">
                <div className="text-[10px] text-[#898493] uppercase font-bold">ব্লক টাইপ</div>
                <div className="font-extrabold text-[#42216b]">
                  {selectedBlock.title || selectedBlock.type}
                </div>
              </div>

              {selectedBlock.type !== 'hero_slider' &&
                selectedBlock.settings?.title !== undefined && (
                  <div>
                    <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">
                      সেকশন টাইটেল
                    </label>
                    <input
                      type="text"
                      value={selectedBlock.settings.title}
                      onChange={(e) => handleUpdateSetting('title', e.target.value)}
                      className="w-full h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold text-xs outline-none focus:bg-white focus:border-[#42216b]"
                    />
                  </div>
                )}

              {selectedBlock.type === 'hero_slider' && (
                <>
                  <div>
                    <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">
                      হিরো হেডিং
                    </label>
                    <input
                      type="text"
                      value={getHeroField(selectedBlock, 'title')}
                      onChange={(e) => handleUpdateHeroField('title', e.target.value)}
                      className="w-full h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold text-xs outline-none focus:bg-white focus:border-[#42216b]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">
                      হিরো সাব-হেডিং
                    </label>
                    <input
                      type="text"
                      value={getHeroField(selectedBlock, 'subtitle')}
                      onChange={(e) => handleUpdateHeroField('subtitle', e.target.value)}
                      className="w-full h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold text-xs outline-none focus:bg-white focus:border-[#42216b]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">
                      বাটন টেক্সট
                    </label>
                    <input
                      type="text"
                      value={getHeroField(selectedBlock, 'button_text', 'এখনই কিনুন')}
                      onChange={(e) => handleUpdateHeroField('button_text', e.target.value)}
                      className="w-full h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold text-xs outline-none focus:bg-white focus:border-[#42216b]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">
                      বাটন / ব্যানার লিংক
                    </label>
                    <input
                      type="text"
                      value={getHeroField(selectedBlock, 'link', '/shop')}
                      onChange={(e) => handleUpdateHeroField('link', e.target.value)}
                      className="w-full h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-mono text-xs outline-none focus:bg-white focus:border-[#42216b]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">
                      ব্যানার ইমেজ URL
                    </label>
                    <input
                      type="text"
                      value={getHeroField(selectedBlock, 'desktop_img')}
                      onChange={(e) => handleUpdateHeroField('desktop_img', e.target.value)}
                      placeholder="https://..."
                      className="w-full h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-mono text-xs outline-none focus:bg-white focus:border-[#42216b]"
                    />
                  </div>
                </>
              )}

              {selectedBlock.type === 'taxonomy_loop' && (
                <>
                  <div>
                    <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">
                      ক্যাটাগরি শেপ
                    </label>
                    <select
                      value={selectedBlock.settings?.shape || 'circle'}
                      onChange={(e) => handleUpdateSetting('shape', e.target.value)}
                      className="w-full h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold text-xs outline-none"
                    >
                      <option value="circle">গোল (Circle)</option>
                      <option value="square">চৌকো (Rounded Square)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">
                      ক্যাটাগরি সংখ্যা (Limit)
                    </label>
                    <input
                      type="number"
                      min={2}
                      max={12}
                      value={selectedBlock.settings?.limit || 6}
                      onChange={(e) => handleUpdateSetting('limit', Number(e.target.value))}
                      className="w-full h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold text-xs outline-none"
                    />
                  </div>
                </>
              )}

              {selectedBlock.type === 'flash_sale' && (
                <>
                  <div>
                    <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">
                      ব্যাজ টেক্সট
                    </label>
                    <input
                      type="text"
                      value={selectedBlock.settings?.badge_text || ''}
                      onChange={(e) => handleUpdateSetting('badge_text', e.target.value)}
                      className="w-full h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold text-xs outline-none focus:bg-white focus:border-[#42216b]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">
                      সময়সীমা (ঘণ্টা)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={168}
                      value={selectedBlock.settings?.duration_hours || 24}
                      onChange={(e) => handleUpdateSetting('duration_hours', Number(e.target.value))}
                      className="w-full h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold text-xs outline-none"
                    />
                  </div>
                </>
              )}

              {selectedBlock.type === 'product_grid' && (
                <>
                  <div>
                    <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">
                      সর্বোচ্চ প্রোডাক্ট সংখ্যা
                    </label>
                    <input
                      type="number"
                      min={2}
                      max={24}
                      value={selectedBlock.settings?.limit || 8}
                      onChange={(e) => handleUpdateSetting('limit', Number(e.target.value))}
                      className="w-full h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold text-xs outline-none focus:bg-white focus:border-[#42216b]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">
                      ডেস্কটপ কলাম
                    </label>
                    <select
                      value={selectedBlock.settings?.columns || 4}
                      onChange={(e) => handleUpdateSetting('columns', Number(e.target.value))}
                      className="w-full h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold text-xs outline-none"
                    >
                      <option value={3}>৩ কলাম</option>
                      <option value={4}>৪ কলাম</option>
                    </select>
                  </div>
                </>
              )}

              {selectedBlock.type === 'trust_badges' && (
                <div className="space-y-2.5 pt-1">
                  <label className="flex items-center justify-between p-2.5 rounded-xl bg-[#f7f6f9] border border-[#ece9f0] cursor-pointer">
                    <span>💵 ক্যাশ অন ডেলিভারি</span>
                    <input
                      type="checkbox"
                      checked={selectedBlock.settings?.show_cod !== false}
                      onChange={(e) => handleUpdateSetting('show_cod', e.target.checked)}
                    />
                  </label>
                  <label className="flex items-center justify-between p-2.5 rounded-xl bg-[#f7f6f9] border border-[#ece9f0] cursor-pointer">
                    <span>🔄 ৭ দিনে রিটার্ন পলিসি</span>
                    <input
                      type="checkbox"
                      checked={selectedBlock.settings?.show_return !== false}
                      onChange={(e) => handleUpdateSetting('show_return', e.target.checked)}
                    />
                  </label>
                  <label className="flex items-center justify-between p-2.5 rounded-xl bg-[#f7f6f9] border border-[#ece9f0] cursor-pointer">
                    <span>🚚 দ্রুত ডেলিভারি ব্যাজ</span>
                    <input
                      type="checkbox"
                      checked={selectedBlock.settings?.show_support !== false}
                      onChange={(e) => handleUpdateSetting('show_support', e.target.checked)}
                    />
                  </label>
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}