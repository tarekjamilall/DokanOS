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
  RefreshCw
} from 'lucide-react';
import { THEME_REGISTRY, SectionBlock } from '@/data/templates/theme-registry';
import { getTenantThemeConfig, saveTenantThemeBlocks } from '@/app/actions/builder-actions';

export default function SiteBuilderPage() {
  const params = useParams();
  const tenantId = params?.tenantId as string;

  const [deviceMode, setDeviceMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [activePage, setActivePage] = useState<'home' | 'shop'>('home');
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [storeName, setStoreName] = useState('DokanOS Store');

  const [blocks, setBlocks] = useState<SectionBlock[]>([]);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);

  // ১. ইনিশিয়াল ডাটা ফেচিং
  useEffect(() => {
    async function loadConfig() {
      setIsLoading(true);
      const res = await getTenantThemeConfig(tenantId);
      if (res.success && res.themeConfig?.pages?.home) {
        setBlocks(res.themeConfig.pages.home);
        if (res.tenantName) setStoreName(res.tenantName);
      } else {
        // ফলব্যাক হিসেবে ডিফল্ট ফ্যাশন থিম
        setBlocks(THEME_REGISTRY['fashion-elite'].pages.home);
      }
      setIsLoading(false);
    }
    if (tenantId) loadConfig();
  }, [tenantId]);

  const selectedBlock = blocks.find((b) => b.id === selectedBlockId);

  // ব্লক অন/অফ টগল
  const handleToggleBlock = (blockId: string) => {
    setBlocks((prev) =>
      prev.map((b) => (b.id === blockId ? { ...b, status: b.status === 'active' ? 'inactive' : 'active' } : b))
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

  // প্রপার্টি এডিট
  const handleUpdateSetting = (key: string, val: any) => {
    if (!selectedBlockId) return;
    setBlocks((prev) =>
      prev.map((b) => (b.id === selectedBlockId ? { ...b, settings: { ...b.settings, [key]: val } } : b))
    );
  };

  // ডাটাবেসে সেভ ও পাবলিশ
  const handleSaveAndPublish = async () => {
    setIsSaving(true);
    const res = await saveTenantThemeBlocks({
      tenantId,
      pageKey: activePage,
      blocks,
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
            <span className="text-[10px] font-mono text-[#898493] block mt-0.5">Site Builder (Live DB Sync)</span>
          </div>
        </div>

        {/* রেসপনসিভ ভিউপোর্ট সুইচিং */}
        <div className="flex items-center bg-[#f0ecf6]/80 p-1 rounded-xl border border-[#ece9f0]">
          <button
            type="button"
            onClick={() => setDeviceMode('desktop')}
            className={`w-9 h-7 rounded-lg flex items-center justify-center transition cursor-pointer ${
              deviceMode === 'desktop' ? 'bg-[#42216b] text-[#b8e637] shadow-xs' : 'text-[#898493] hover:text-[#282433]'
            }`}
            title="ডেস্কটপ ভিউ (100%)"
          >
            <Monitor className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setDeviceMode('tablet')}
            className={`w-9 h-7 rounded-lg flex items-center justify-center transition cursor-pointer ${
              deviceMode === 'tablet' ? 'bg-[#42216b] text-[#b8e637] shadow-xs' : 'text-[#898493] hover:text-[#282433]'
            }`}
            title="ট্যাবলেট ভিউ (768px)"
          >
            <Tablet className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setDeviceMode('mobile')}
            className={`w-9 h-7 rounded-lg flex items-center justify-center transition cursor-pointer ${
              deviceMode === 'mobile' ? 'bg-[#42216b] text-[#b8e637] shadow-xs' : 'text-[#898493] hover:text-[#282433]'
            }`}
            title="মোবাইল ভিউ (375px)"
          >
            <Smartphone className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* সেভ ও পাবলিশ বাটন */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isSaving}
            onClick={handleSaveAndPublish}
            className={`h-9 px-4 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition shadow-xs disabled:opacity-50 ${
              isSaved ? 'bg-[#169b62] text-white' : 'bg-[#42216b] text-[#b8e637] hover:bg-[#5b3488]'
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
        
        {/* বামপাশ: ব্লকস লেয়ার ট্রি */}
        <aside className="w-72 bg-white border-r border-[#ece9f0] flex flex-col justify-between shrink-0 select-none z-20">
          <div className="p-4 border-b border-[#ece9f0] flex items-center justify-between">
            <span className="text-xs font-extrabold text-[#42216b] flex items-center gap-1.5 uppercase">
              <Layers className="w-4 h-4 text-[#42216b]" />
              <span>পেজ সেকশন ব্লকস</span>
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
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-md bg-[#f0ecf6] text-[#42216b] flex items-center justify-center font-mono text-[10px] font-bold">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-bold text-[#282433] capitalize">
                      {block.type.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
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
                      {isActive ? <Eye className="w-3.5 h-3.5 text-[#169b62]" /> : <EyeOff className="w-3.5 h-3.5 text-[#898493]" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* মাঝখান: লাইভ ক্যানভাস */}
        <main className="flex-1 bg-[#12101a] overflow-y-auto p-6 flex justify-center items-start">
          <div
            className={`transition-all duration-300 bg-[#FDFCF8] min-h-full rounded-2xl shadow-2xl overflow-hidden font-['Noto_Sans_Bengali',sans-serif] ${
              deviceMode === 'desktop'
                ? 'w-full max-w-6xl'
                : deviceMode === 'tablet'
                ? 'w-[768px]'
                : 'w-[375px]'
            }`}
          >
            <div className="divide-y divide-gray-100">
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
                    {/* সোর্সের হিরো স্লাইডার ব্লক সিমুলেশন */}
                    {block.type === 'hero_slider' && (
                      <div className="bg-[#42216b] text-white p-8 rounded-2xl text-center space-y-2">
                        <span className="text-[10px] font-mono text-[#b8e637] uppercase tracking-wider block">
                          হিরো ব্যানার স্লাইডার ({block.settings.desktop_size || 'medium'})
                        </span>
                        <h2 className="text-xl font-black">
                          {block.settings.slides?.[0]?.title || block.settings.title || 'এক্সক্লুসিভ উইন্টার কালেকশন'}
                        </h2>
                        <p className="text-xs text-white/80">
                          {block.settings.slides?.[0]?.subtitle || 'সেরা মানের জ্যাকেট ও সোয়েটার'}
                        </p>
                      </div>
                    )}

                    {/* সোর্সের ট্যাক্সোনমি সার্কেল লুপ ব্লক */}
                    {block.type === 'taxonomy_loop' && (
                      <div className="space-y-3">
                        <h3 className="text-sm font-black text-[#8A1538]">
                          {block.settings.title || 'জনপ্রিয় ক্যাটাগরি'}
                        </h3>
                        <div className="flex gap-4 overflow-x-auto pb-2">
                          {['পাঞ্জাবি', 'শাড়ি', 'জ্যাকেট', 'ঘড়ি', 'জুতা'].map((c, i) => (
                            <div key={i} className="flex flex-col items-center gap-1.5 shrink-0">
                              <div className="w-16 h-16 rounded-full bg-white border border-gray-200 flex items-center justify-center font-bold text-xs text-[#42216b] shadow-2xs">
                                {c.slice(0, 1)}
                              </div>
                              <span className="text-[11px] font-bold text-slate-700">{c}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* সোর্সের প্রোডাক্ট গ্রিড ও লোড মোর ব্লক */}
                    {block.type === 'product_grid' && (
                      <div className="space-y-4">
                        <h3 className="text-sm font-black text-slate-800">
                          {block.settings.title || 'নতুন ট্রেন্ডিং কালেকশন'}
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          {[1, 2, 3, 4].map((item) => (
                            <div key={item} className="p-3 bg-white rounded-xl border border-gray-100 shadow-2xs space-y-2">
                              <div className="w-full h-24 bg-gray-100 rounded-lg flex items-center justify-center text-[10px] text-gray-400">
                                Product Image
                              </div>
                              <div className="text-xs font-bold text-slate-800 line-clamp-1">প্রিমিয়াম পণ্য #{item}</div>
                              <div className="text-xs font-black text-[#42216b]">৳ ১,২৯০</div>
                            </div>
                          ))}
                        </div>
                        {block.settings.show_load_more && (
                          <div className="text-center pt-2">
                            <span className="inline-block text-[11px] font-black text-[#8A1538] border border-[#8A1538]/20 px-4 py-1.5 rounded-lg bg-white">
                              আরও পণ্য দেখুন
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {block.type === 'trust_badges' && (
                      <div className="grid grid-cols-3 gap-3 text-center py-2">
                        <div className="p-2 bg-white rounded-xl border border-gray-100 text-[11px] font-bold text-slate-700">
                          🚚 দ্রুত ডেলিভারি
                        </div>
                        <div className="p-2 bg-white rounded-xl border border-gray-100 text-[11px] font-bold text-slate-700">
                          💵 ক্যাশ অন ডেলিভারি
                        </div>
                        <div className="p-2 bg-white rounded-xl border border-gray-100 text-[11px] font-bold text-slate-700">
                          🔄 ৭ দিনে রিটার্ন
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </main>

        {/* ডানপাশ: ব্লক প্রপার্টি ইন্সপেক্টর */}
        <aside className="w-80 bg-white border-l border-[#ece9f0] p-5 shrink-0 z-20 overflow-y-auto select-none">
          <div className="flex items-center gap-2 pb-3 border-b border-[#ece9f0] mb-4">
            <Sliders className="w-4 h-4 text-[#42216b]" />
            <span className="text-xs font-extrabold text-[#42216b] uppercase">ব্লক প্রপার্টি ইন্সপেক্টর</span>
          </div>

          {!selectedBlock ? (
            <div className="py-16 text-center text-xs text-[#898493] space-y-2">
              <Sparkles className="w-6 h-6 text-[#898493]/40 mx-auto" />
              <p>ক্যানভাসের যেকোনো ব্লকে ক্লিক করুন প্রপার্টি ও কনটেন্ট এডিট করার জন্য।</p>
            </div>
          ) : (
            <div className="space-y-4 text-xs font-semibold">
              <div className="p-3 rounded-xl bg-[#f7f6f9] border border-[#ece9f0]">
                <div className="text-[10px] text-[#898493] uppercase font-bold">ব্লক টাইপ</div>
                <div className="font-extrabold text-[#42216b]">{selectedBlock.type}</div>
              </div>

              {selectedBlock.settings.title !== undefined && (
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
                <div>
                  <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">
                    ডেস্কটপ ব্যানার সাইজ
                  </label>
                  <select
                    value={selectedBlock.settings.desktop_size || 'medium'}
                    onChange={(e) => handleUpdateSetting('desktop_size', e.target.value)}
                    className="w-full h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold text-xs outline-none"
                  >
                    <option value="small">Small (350px)</option>
                    <option value="medium">Medium (500px)</option>
                    <option value="large">Large (650px)</option>
                  </select>
                </div>
              )}

              {selectedBlock.type === 'product_grid' && (
                <div>
                  <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">
                    গ্রিড কলাম সংখ্যা
                  </label>
                  <select
                    value={selectedBlock.settings.columns || 4}
                    onChange={(e) => handleUpdateSetting('columns', Number(e.target.value))}
                    className="w-full h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold text-xs outline-none"
                  >
                    <option value={2}>২ কলাম</option>
                    <option value={3}>৩ কলাম</option>
                    <option value={4}>৪ কলাম</option>
                  </select>
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}