// src/components/super-admin/ThemePageBuilderEngine.tsx
'use client';

import React, { useState } from 'react';
import { 
  Palette, 
  Layers, 
  Eye, 
  EyeOff, 
  ArrowUp, 
  ArrowDown, 
  Save, 
  Sparkles, 
  Check, 
  Layout, 
  Monitor, 
  Smartphone,
  RotateCcw
} from 'lucide-react';

interface BlockItem {
  id: string;
  name: string;
  type: string;
  enabled: boolean;
  desc: string;
}

interface PageConfig {
  [key: string]: BlockItem[];
}

const defaultPageBlocks: PageConfig = {
  home: [
    { id: 'blk-hero', name: 'হিরো প্রমোশনাল স্লাইডার', type: 'hero_slider', enabled: true, desc: 'ফুল-উইডথ ব্যানার ও কল-টু-অ্যাকশন বাটন' },
    { id: 'blk-cats', name: 'ক্যাটাগরি গ্রিড ও সার্কেল ভিউ', type: 'categories', enabled: true, desc: 'আইকন ও ইমেজসহ ক্যাটাগরি ব্রাউজার' },
    { id: 'blk-flash', name: 'ফ্ল্যাশ সেল ও কাউন্টডাউন টাইমার', type: 'flash_sale', enabled: true, desc: 'সীমিত সময়ের অফার ও ডিসকাউন্ট ব্যাজ' },
    { id: 'blk-prods', name: 'ফিচার্ড প্রডাক্ট ক্যাটালগ', type: 'products_grid', enabled: true, desc: 'গ্রিড লেআউটে কার্ট বাটনের সাথে প্রডাক্ট ডিসপ্লে' },
    { id: 'blk-trust', name: 'ট্রাস্ট ব্যাজ ও সার্ভিস পলিসি', type: 'trust_badges', enabled: true, desc: 'ক্যাশ অন ডেলিভারি, ৭ দিনের রিটার্ন গ্যারান্টি' },
    { id: 'blk-banner', name: 'কাস্টম প্রমো ব্যানার', type: 'custom_banner', enabled: false, desc: 'মিডল সেকশন অফার ব্যানার' },
  ],
  shop: [
    { id: 'blk-shop-header', name: 'শপ হেডার ও ফিল্টার বার', type: 'shop_filter', enabled: true, desc: 'প্রাইস রেঞ্জ, ক্যাটাগরি ও সর্টিং টুলবার' },
    { id: 'blk-shop-grid', name: 'মেইন প্রডাক্ট ক্যাটালগ গ্রিড', type: 'shop_products', enabled: true, desc: 'পেজিনেশনসহ ইনফিনিট স্ক্রল গ্রিড' },
    { id: 'blk-shop-sidebar', name: 'ক্যাটাগরি সাইডবার প্যানেল', type: 'shop_sidebar', enabled: true, desc: 'বামপাশের ব্র্যান্ড ও সাইজ ফিল্টারিং' },
  ],
  landing: [
    { id: 'blk-land-hero', name: 'সিঙ্গেল প্রডাক্ট হিরো শোকেস', type: 'landing_hero', enabled: true, desc: 'ভিডিও ও হাই-রেজুলেশন ইমেজ গ্যালারি' },
    { id: 'blk-land-checkout', name: '১-পেজ এক্সপ্রেস অর্ডার ফর্ম', type: 'express_checkout', enabled: true, desc: 'নাম, মোবাইল ও এড্রেস দিয়ে সরাসরি অর্ডার' },
    { id: 'blk-land-reviews', name: 'কাস্টমার টেস্টমোনিয়াল ও ভিডিও রিভিউ', type: 'reviews_block', enabled: true, desc: 'প্রমাণিত ক্রেতাদের মতামত ও স্টার রেটিং' },
  ]
};

export default function ThemePageBuilderEngine() {
  const [activeTheme, setActiveTheme] = useState('thm-fashion');
  const [selectedPage, setSelectedPage] = useState<'home' | 'shop' | 'landing'>('home');
  const [pageBlocks, setPageBlocks] = useState<PageConfig>(defaultPageBlocks);
  const [isSaved, setIsSaved] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');

  // নির্দিষ্ট ব্লকের দৃশ্যমানতা (Enable/Disable) টগল
  const toggleBlock = (blockId: string) => {
    setPageBlocks(prev => ({
      ...prev,
      [selectedPage]: prev[selectedPage].map(b => 
        b.id === blockId ? { ...b, enabled: !b.enabled } : b
      )
    }));
    setIsSaved(false);
  };

  // ব্লকের ক্রম পরিবর্তন (Up/Down)
  const moveBlock = (index: number, direction: 'up' | 'down') => {
    const currentList = [...pageBlocks[selectedPage]];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= currentList.length) return;

    const temp = currentList[index];
    currentList[index] = currentList[targetIndex];
    currentList[targetIndex] = temp;

    setPageBlocks(prev => ({
      ...prev,
      [selectedPage]: currentList
    }));
    setIsSaved(false);
  };

  // কনফিগারেশন সেভ সিমুলেটর
  const handleSaveConfig = () => {
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const currentList = pageBlocks[selectedPage];

  return (
    <div className="space-y-6">
      
      {/* ১. থিম ও পেজ সিলেক্টর বার */}
      <div className="bg-white border border-[#ece9f0] rounded-2xl p-6 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* থিম ড্রপডাউন */}
          <div>
            <label className="block text-[11px] font-extrabold text-[#898493] uppercase tracking-wider mb-2">
              অ্যাক্টিভ ফ্রন্টএন্ড থিম প্রিসেট
            </label>
            <div className="flex items-center gap-2">
              {[
                { id: 'thm-fashion', name: 'Modern Fashion' },
                { id: 'thm-gadgets', name: 'Gadget Pulse' },
                { id: 'thm-grocery', name: 'Organic Grocery' },
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setActiveTheme(t.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTheme === t.id
                      ? 'bg-[#42216b] text-[#b8e637]'
                      : 'bg-[#f7f6f9] text-[#898493] hover:text-[#282433] border border-[#ece9f0]'
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          {/* পেজ চয়েস ট্যাব */}
          <div>
            <label className="block text-[11px] font-extrabold text-[#898493] uppercase tracking-wider mb-2">
              কনফিগারেশন পেজ নির্বাচন করুন
            </label>
            <div className="flex bg-[#f7f6f9] p-1 rounded-xl border border-[#ece9f0]">
              {[
                { id: 'home', label: 'হোমপেজ (/)' },
                { id: 'shop', label: 'শপ পেজ (/shop)' },
                { id: 'landing', label: 'ল্যান্ডিং ফানেল (/landing)' },
              ].map(p => (
                <button
                  key={p.id}
                  onClick={() => setSelectedPage(p.id as any)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                    selectedPage === p.id
                      ? 'bg-white text-[#42216b] shadow-xs'
                      : 'text-[#898493] hover:text-[#282433]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* সেভ অ্যাকশন বাটন */}
          <div className="flex items-end">
            <button
              onClick={handleSaveConfig}
              className={`h-11 px-5 rounded-xl text-xs font-extrabold flex items-center gap-2 transition cursor-pointer ${
                isSaved 
                  ? 'bg-[#169b62] text-white' 
                  : 'bg-[#42216b] hover:bg-[#5b3488] text-[#b8e637] shadow-xs'
              }`}
            >
              {isSaved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              <span>{isSaved ? 'কনফিগারেশন সংরক্ষিত!' : 'সেভ ও পাবলিশ'}</span>
            </button>
          </div>

        </div>
      </div>

      {/* ২. পেজ ব্লক ম্যানেজার ও লাইভ প্রিভিউ প্যানেল */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* ব্লক কনফিগারেশন প্যানেল (বামপাশে - ৭ কলাম) */}
        <div className="lg:col-span-7 bg-white border border-[#ece9f0] rounded-2xl p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-[#ece9f0]">
            <div>
              <h2 className="text-sm font-extrabold text-[#42216b]">
                {selectedPage === 'home' && 'হোমপেজের ব্লক সমূহ'}
                {selectedPage === 'shop' && 'শপ ক্যাটালগের ব্লক সমূহ'}
                {selectedPage === 'landing' && '১-পেজ ল্যান্ডিং ফানেল ব্লক'}
              </h2>
              <p className="text-[11px] text-[#898493] mt-0.5">
                ব্লক অন/অফ করুন বা ক্রমানুসারে সাজান
              </p>
            </div>
            <span className="text-[11px] font-mono font-bold text-[#42216b] bg-[#f0ecf6] px-2.5 py-1 rounded-lg">
              {currentList.filter(b => b.enabled).length} / {currentList.length} Active Blocks
            </span>
          </div>

          {/* ব্লকের তালিকা */}
          <div className="space-y-2.5">
            {currentList.map((block, idx) => (
              <div
                key={block.id}
                className={`flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                  block.enabled
                    ? 'bg-white border-[#ece9f0] shadow-2xs'
                    : 'bg-[#f7f6f9]/60 border-dashed border-[#ece9f0] opacity-60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono text-xs font-extrabold ${
                    block.enabled ? 'bg-[#f0ecf6] text-[#42216b]' : 'bg-[#ece9f0] text-[#898493]'
                  }`}>
                    {idx + 1}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#282433] flex items-center gap-2">
                      <span>{block.name}</span>
                      <span className="text-[10px] font-mono text-[#898493]">({block.type})</span>
                    </div>
                    <div className="text-[11px] text-[#898493] mt-0.5">{block.desc}</div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {/* আপ বাটন */}
                  <button
                    onClick={() => moveBlock(idx, 'up')}
                    disabled={idx === 0}
                    className="w-7 h-7 rounded-lg border border-[#ece9f0] flex items-center justify-center text-[#898493] hover:text-[#42216b] hover:bg-[#f7f6f9] disabled:opacity-20 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>

                  {/* ডাউন বাটন */}
                  <button
                    onClick={() => moveBlock(idx, 'down')}
                    disabled={idx === currentList.length - 1}
                    className="w-7 h-7 rounded-lg border border-[#ece9f0] flex items-center justify-center text-[#898493] hover:text-[#42216b] hover:bg-[#f7f6f9] disabled:opacity-20 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>

                  {/* অন/অফ টগল বাটন */}
                  <button
                    onClick={() => toggleBlock(block.id)}
                    className={`ml-2 px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 transition cursor-pointer ${
                      block.enabled
                        ? 'bg-[#169b62]/10 text-[#169b62] border border-[#169b62]/20'
                        : 'bg-[#898493]/10 text-[#898493] border border-[#ece9f0]'
                    }`}
                  >
                    {block.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    <span>{block.enabled ? 'সক্রিয়' : 'লুকানো'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* লাইভ ওয়্যারফ্রেম প্রাকদর্শন (ডানপাশে - ৫ কলাম) */}
        <div className="lg:col-span-5 bg-white border border-[#ece9f0] rounded-2xl p-6 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-[#ece9f0] mb-4">
              <span className="text-xs font-extrabold text-[#42216b] flex items-center gap-1.5">
                <Layout className="w-4 h-4" />
                <span>ওয়্যারফ্রেম প্রিভিউ</span>
              </span>
              <div className="flex items-center gap-1 bg-[#f7f6f9] p-1 rounded-lg border border-[#ece9f0]">
                <button
                  onClick={() => setPreviewDevice('desktop')}
                  className={`p-1 rounded cursor-pointer ${previewDevice === 'desktop' ? 'bg-white text-[#42216b] shadow-2xs' : 'text-[#898493]'}`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setPreviewDevice('mobile')}
                  className={`p-1 rounded cursor-pointer ${previewDevice === 'mobile' ? 'bg-white text-[#42216b] shadow-2xs' : 'text-[#898493]'}`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* সিমুলেটেড স্ক্রিন ফ্রেম */}
            <div className={`mx-auto border-2 border-[#ece9f0] rounded-2xl p-3 bg-[#f7f6f9] transition-all space-y-2 ${
              previewDevice === 'mobile' ? 'max-w-[240px]' : 'w-full'
            }`}>
              <div className="h-5 bg-white rounded border border-[#ece9f0] flex items-center px-2 text-[9px] text-[#898493] font-mono">
                Storefront Preview
              </div>

              {currentList.filter(b => b.enabled).map((b) => (
                <div
                  key={b.id}
                  className="p-3 bg-white rounded-xl border border-[#ece9f0] shadow-2xs flex flex-col items-center justify-center text-center"
                >
                  <span className="text-[10px] font-extrabold text-[#42216b]">{b.name}</span>
                  <span className="text-[9px] text-[#898493] font-mono mt-0.5">{b.type}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#ece9f0] text-center">
            <span className="text-[11px] text-[#898493]">
              💡 পরিবর্তনের সাথে সাথে মার্চেন্ট স্টোরফ্রন্ট স্বয়ংক্রিয়ভাবে আপডেট হবে।
            </span>
          </div>
        </div>

      </div>

    </div>
  );
}