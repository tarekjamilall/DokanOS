// src/components/super-admin/tabs/ThemesBuilderTab.tsx
'use client';

import React, { useState } from 'react';
import { 
  Palette, 
  Layers, 
  Eye, 
  EyeOff, 
  ArrowUp, 
  ArrowDown, 
  Settings2, 
  Plus, 
  Download, 
  Upload, 
  Save, 
  Check, 
  Sliders, 
  Monitor, 
  Sparkles,
  X
} from 'lucide-react';

// প্রাথমিক মাস্টার থিম ডেটাবেস
const INITIAL_THEMES = [
  {
    id: 'thm-fashion',
    name: 'Modern Fashion Store',
    category: 'fashion',
    description: 'পোশাক, জুতা ও লাইফস্টাইল ব্র্যান্ডের জন্য ডায়নামিক ক্যাটাগরি ও লুকবুক গ্রিড',
    globalStyles: {
      primaryColor: '#42216b',
      accentColor: '#b8e637',
      backgroundColor: '#ffffff',
      borderRadius: '16px',
      fontFamily: 'Inter, sans-serif'
    },
    pages: {
      home: [
        { 
          id: 'blk-hero', 
          type: 'hero_slider', 
          name: 'হিরো প্রমোশনাল স্লাইডার', 
          enabled: true, 
          props: { title: 'নতুন সিজন কালেকশন', showButton: true, buttonText: 'এখনই কিনুন', height: '520px', bgColor: '#42216b' } 
        },
        { 
          id: 'blk-cats', 
          type: 'category_grid', 
          name: 'ক্যাটাগরি সার্কেল শোকেস', 
          enabled: true, 
          props: { columns: 4, showImage: true, title: 'জনপ্রিয় ক্যাটাগরি' } 
        },
        { 
          id: 'blk-flash', 
          type: 'flash_sale', 
          name: 'ফ্ল্যাশ ডিল ও কাউন্টডাউন', 
          enabled: true, 
          props: { durationHours: 24, badgeText: '৫০% ছাড়', badgeColor: '#d84a56' } 
        },
        { 
          id: 'blk-prods', 
          type: 'products_grid', 
          name: 'ফিচার্ড প্রডাক্ট ক্যাটালগ', 
          enabled: true, 
          props: { limit: 8, showCartBtn: true, showPriceTag: true } 
        },
        { 
          id: 'blk-trust', 
          type: 'trust_badges', 
          name: 'ক্যাশ অন ডেলিভারি ও পলিসি ব্যাজ', 
          enabled: true, 
          props: { showCod: true, showReturn: true, showSupport: true } 
        }
      ],
      shop: [
        { 
          id: 'blk-shop-header', 
          type: 'shop_toolbar', 
          name: 'শপ ফিল্টার ও সর্টিং বার', 
          enabled: true, 
          props: { showPriceFilter: true, showSearch: true } 
        },
        { 
          id: 'blk-shop-grid', 
          type: 'catalog_grid', 
          name: 'মেইন প্রডাক্ট ক্যাটালগ', 
          enabled: true, 
          props: { columns: 4, paginationType: 'infinite_scroll' } 
        }
      ],
      landing: [
        { 
          id: 'blk-land-hero', 
          type: 'landing_hero', 
          name: '১-প্রোডাক্ট হাই-কনভার্সন হিরো', 
          enabled: true, 
          props: { title: 'প্রিমিয়াম ওয়াটারপ্রুফ ঘড়ি', videoUrl: '', showPriceBadge: true } 
        },
        { 
          id: 'blk-land-order', 
          type: 'express_checkout', 
          name: '১-পেজ এক্সপ্রেস অর্ডার ফর্ম', 
          enabled: true, 
          props: { requirePhone: true, requireAddress: true, defaultCod: true } 
        }
      ]
    }
  },
  {
    id: 'thm-luxury-dark',
    name: 'Black Friday & Tech Dark',
    category: 'electronics',
    description: 'গ্যাজেট ও ড্রপশিপিং ফানেলের জন্য প্রিমিয়াম ডার্ক থিম',
    globalStyles: {
      primaryColor: '#b8e637',
      accentColor: '#169b62',
      backgroundColor: '#0d0b12',
      borderRadius: '12px',
      fontFamily: 'Roboto, sans-serif'
    },
    pages: {
      home: [
        { 
          id: 'blk-dark-hero', 
          type: 'hero_slider', 
          name: 'ডার্ক গ্লো হিরো ব্যানার', 
          enabled: true, 
          props: { title: 'নেক্সট-জেন ওয়্যারলেস ইয়ারবাডস', showButton: true, buttonText: 'অর্ডার করুন', height: '600px', bgColor: '#181524' } 
        },
        { 
          id: 'blk-dark-prods', 
          type: 'products_grid', 
          name: 'গ্যাজেট শোকেস গ্রিড', 
          enabled: true, 
          props: { limit: 6, showCartBtn: true, showPriceTag: true } 
        }
      ],
      shop: [],
      landing: []
    }
  }
];

export default function ThemesBuilderTab() {
  const [themes, setThemes] = useState(INITIAL_THEMES);
  const [activeThemeId, setActiveThemeId] = useState('thm-fashion');
  const [activePage, setActivePage] = useState<'home' | 'shop' | 'landing'>('home');
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [jsonModalOpen, setJsonModalOpen] = useState(false);
  const [jsonInput, setJsonInput] = useState('');

  // বর্তমান সক্রিয় থিম
  const currentTheme = themes.find((t) => t.id === activeThemeId) || themes[0];
  const currentBlocks = currentTheme.pages[activePage] || [];
  const selectedBlock = currentBlocks.find((b) => b.id === selectedBlockId);

  // ব্লক অন/অফ টগল
  const handleToggleBlock = (blockId: string) => {
    setThemes((prev) =>
      prev.map((t) => {
        if (t.id !== activeThemeId) return t;
        return {
          ...t,
          pages: {
            ...t.pages,
            [activePage]: t.pages[activePage].map((b) =>
              b.id === blockId ? { ...b, enabled: !b.enabled } : b
            ),
          },
        };
      })
    );
  };

  // ব্লক ক্রম পরিবর্তন (Up/Down)
  const handleMoveBlock = (index: number, direction: 'up' | 'down') => {
    const list = [...currentBlocks];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return;

    const temp = list[index];
    list[index] = list[targetIdx];
    list[targetIdx] = temp;

    setThemes((prev) =>
      prev.map((t) => {
        if (t.id !== activeThemeId) return t;
        return {
          ...t,
          pages: {
            ...t.pages,
            [activePage]: list,
          },
        };
      })
    );
  };

  // ব্লকের প্রপার্টি আপডেট (Props Inspector)
  const handleUpdateBlockProp = (propKey: string, value: any) => {
    if (!selectedBlockId) return;
    setThemes((prev) =>
      prev.map((t) => {
        if (t.id !== activeThemeId) return t;
        return {
          ...t,
          pages: {
            ...t.pages,
            [activePage]: t.pages[activePage].map((b) =>
              b.id === selectedBlockId
                ? { ...b, props: { ...b.props, [propKey]: value } }
                : b
            ),
          },
        };
      })
    );
  };

  // JSON এক্সপোর্ট
  const handleExportThemeJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(currentTheme, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `${currentTheme.id}-template.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // JSON ইমপোর্ট
  const handleImportThemeJSON = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      if (!parsed.id || !parsed.name || !parsed.pages) {
        alert('ভুল JSON ফরম্যাট! প্রয়োজনীয় থিম অবজেক্ট মিসিং।');
        return;
      }
      setThemes((prev) => [...prev.filter((t) => t.id !== parsed.id), parsed]);
      setActiveThemeId(parsed.id);
      setJsonModalOpen(false);
      setJsonInput('');
      alert('নতুন থিম সফলভাবে ইমপোর্ট হয়েছে!');
    } catch (e) {
      alert('অবৈধ JSON সিনট্যাক্স। দয়া করে কোডটি পুনরায় চেক করুন।');
    }
  };

  return (
    <div className="space-y-6">
      {/* শীর্ষ হেডার ও গ্লোবাল কন্ট্রোলস */}
      <div className="flex flex-wrap items-center justify-between border-b border-[#ece9f0] pb-4 gap-4">
        <div>
          <h2 className="text-lg font-extrabold text-[#42216b] flex items-center gap-2">
            <Palette className="w-5 h-5 text-[#42216b]" />
            <span>Themes & Visual Page Builder</span>
          </h2>
          <p className="text-xs text-[#898493]">
            মাল্টি-টেন্যান্ট সাইট ফ্রেমওয়ার্ক, JSON থিম স্কিমা এবং সেকশন ব্লক কাস্টমাইজার
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* JSON ইমপোর্ট বাটন */}
          <button
            onClick={() => setJsonModalOpen(true)}
            className="h-9 px-3 rounded-xl border border-[#ece9f0] bg-white hover:bg-[#f7f6f9] text-xs font-bold text-[#282433] flex items-center gap-1.5 transition cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[#898493]" />
            <span>Import JSON</span>
          </button>

          {/* JSON এক্সপোর্ট বাটন */}
          <button
            onClick={handleExportThemeJSON}
            className="h-9 px-3 rounded-xl border border-[#ece9f0] bg-white hover:bg-[#f7f6f9] text-xs font-bold text-[#282433] flex items-center gap-1.5 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#898493]" />
            <span>Export Schema</span>
          </button>

          {/* সেভ চেঞ্জেস বাটন */}
          <button
            onClick={() => {
              setIsSaved(true);
              setTimeout(() => setIsSaved(false), 2200);
            }}
            className={`h-9 px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition shadow-xs ${
              isSaved ? 'bg-[#169b62] text-white' : 'bg-[#42216b] text-[#b8e637] hover:bg-[#5b3488]'
            }`}
          >
            {isSaved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            <span>{isSaved ? 'সংরক্ষিত!' : 'সেভ ও সিনক্রোনাইজ'}</span>
          </button>
        </div>
      </div>

      {/* থিম সিলেক্টর কার্ড রো */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {themes.map((t) => {
          const isSelected = t.id === activeThemeId;
          return (
            <div
              key={t.id}
              onClick={() => {
                setActiveThemeId(t.id);
                setSelectedBlockId(null);
              }}
              className={`p-4 rounded-2xl border-2 transition cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'border-[#42216b] bg-white shadow-xs'
                  : 'border-[#ece9f0] bg-white/70 hover:border-[#42216b]/40'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#42216b]">{t.name}</span>
                  {isSelected && (
                    <span className="w-2 h-2 rounded-full bg-[#169b62] animate-pulse"></span>
                  )}
                </div>
                <p className="text-[11px] text-[#898493] mt-1 line-clamp-2">{t.description}</p>
              </div>

              <div className="flex items-center justify-between pt-3 mt-3 border-t border-[#ece9f0] text-[10px] font-mono text-[#898493]">
                <span>Palette: {t.globalStyles?.primaryColor}</span>
                <span className="font-bold text-[#42216b]">
                  {Object.keys(t.pages || {}).length} Pages Active
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* পেজ সুইচিং কন্ট্রোল */}
      <div className="flex items-center justify-between bg-white p-3 rounded-2xl border border-[#ece9f0] shadow-2xs">
        <div className="flex items-center gap-2">
          <Monitor className="w-4 h-4 text-[#42216b] ml-1" />
          <span className="text-xs font-bold text-[#282433]">পেজ টেমপ্লেট নির্বাচন:</span>
        </div>

        <div className="flex bg-[#f0ecf6]/70 p-1 rounded-xl border border-[#ece9f0]">
          {(['home', 'shop', 'landing'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                setActivePage(p);
                setSelectedBlockId(null);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer capitalize ${
                activePage === p
                  ? 'bg-[#42216b] text-[#b8e637] shadow-xs'
                  : 'text-[#898493] hover:text-[#282433]'
              }`}
            >
              {p === 'home' ? 'Homepage (/)' : p === 'shop' ? 'Shop Catalog (/shop)' : '1-Product Landing'}
            </button>
          ))}
        </div>
      </div>

      {/* মূল এডিটর: বামে ব্লক স্ট্রাকচার + ডানে প্রপার্টি ইন্সপেক্টর */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* বামপাশ: ব্লক সেকশনস লিস্ট (৮ কলাম) */}
        <div className="lg:col-span-8 bg-white border border-[#ece9f0] rounded-2xl p-6 shadow-2xs space-y-3">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-sm font-extrabold text-[#42216b] uppercase">
                {activePage} পেজের সেকশন ব্লক সমূহ
              </h3>
              <p className="text-[11px] text-[#898493]">
                ব্লকের ক্রম পরিবর্তন করুন অথবা ক্লিক করে প্রপার্টি কাস্টমাইজ করুন
              </p>
            </div>
            <span className="text-xs font-mono text-[#898493] bg-[#f7f6f9] px-2.5 py-1 rounded-lg border border-[#ece9f0]">
              {currentBlocks.length} Blocks
            </span>
          </div>

          {currentBlocks.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#898493]">
              এই পেজে এখনও কোনো ব্লক যুক্ত করা হয়নি।
            </div>
          ) : (
            currentBlocks.map((block, idx) => {
              const isSelected = block.id === selectedBlockId;
              return (
                <div
                  key={block.id}
                  onClick={() => setSelectedBlockId(block.id)}
                  className={`flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#42216b] bg-[#f0ecf6]/40 shadow-xs ring-1 ring-[#42216b]'
                      : block.enabled
                      ? 'bg-white border-[#ece9f0] hover:border-[#42216b]/40 shadow-2xs'
                      : 'bg-[#f7f6f9]/60 border-dashed border-[#ece9f0] opacity-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-[#f0ecf6] text-[#42216b] flex items-center justify-center font-mono text-xs font-bold">
                      {idx + 1}
                    </span>
                    <div>
                      <div className="text-xs font-bold text-[#282433] flex items-center gap-1.5">
                        <span>{block.name}</span>
                        <span className="text-[10px] text-[#898493] font-mono bg-[#f7f6f9] px-1.5 py-0.2 rounded border border-[#ece9f0]">
                          {block.type}
                        </span>
                      </div>
                      <div className="text-[10px] text-[#898493] font-mono mt-0.5">
                        ID: {block.id}
                      </div>
                    </div>
                  </div>

                  {/* রি-অর্ডার ও অন/অফ বাটনস */}
                  <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveBlock(idx, 'up')}
                      className="w-7 h-7 rounded-lg border border-[#ece9f0] flex items-center justify-center text-[#898493] hover:text-[#42216b] hover:bg-white disabled:opacity-20 cursor-pointer"
                      title="উপরে নিন"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === currentBlocks.length - 1}
                      onClick={() => handleMoveBlock(idx, 'down')}
                      className="w-7 h-7 rounded-lg border border-[#ece9f0] flex items-center justify-center text-[#898493] hover:text-[#42216b] hover:bg-white disabled:opacity-20 cursor-pointer"
                      title="নিচে নামান"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleBlock(block.id)}
                      className={`ml-1 px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer transition ${
                        block.enabled
                          ? 'bg-[#169b62]/10 text-[#169b62] hover:bg-[#169b62]/20'
                          : 'bg-[#898493]/10 text-[#898493] hover:bg-[#898493]/20'
                      }`}
                    >
                      {block.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{block.enabled ? 'সক্রিয়' : 'লুকানো'}</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* ডানপাশ: প্রপার্টি ইন্সপেক্টর ড্রয়ার (৪ কলাম) */}
        <div className="lg:col-span-4 bg-white border border-[#ece9f0] rounded-2xl p-6 shadow-2xs space-y-4 sticky top-24">
          <div className="flex items-center justify-between pb-3 border-b border-[#ece9f0]">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#42216b]" />
              <h3 className="text-xs font-extrabold text-[#42216b] uppercase">
                ব্লক প্রপার্টি ইন্সপেক্টর
              </h3>
            </div>
            {selectedBlock && (
              <span className="text-[10px] font-mono bg-[#f0ecf6] text-[#42216b] px-2 py-0.5 rounded font-bold">
                {selectedBlock.type}
              </span>
            )}
          </div>

          {!selectedBlock ? (
            <div className="py-12 text-center text-xs text-[#898493] space-y-2">
              <Sparkles className="w-6 h-6 text-[#898493]/40 mx-auto" />
              <p>বামপাশের যেকোনো সেকশন ব্লকে ক্লিক করে তার অভ্যন্তরীণ স্টাইল ও উপাদান নিয়ন্ত্রণ করুন।</p>
            </div>
          ) : (
            <div className="space-y-4 text-xs font-semibold">
              <div className="p-3 rounded-xl bg-[#f7f6f9] border border-[#ece9f0] space-y-1">
                <div className="text-[11px] text-[#898493]">ব্লক নাম: <span className="font-bold text-[#282433]">{selectedBlock.name}</span></div>
                <div className="text-[11px] text-[#898493]">ব্লক আইডি: <span className="font-mono text-[#42216b]">{selectedBlock.id}</span></div>
              </div>

              {/* ডাইনামিক প্রপস ফিল্ডসমূহ */}
              <div className="space-y-3">
                {selectedBlock.props?.title !== undefined && (
                  <div>
                    <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">
                      সেকশন টাইটেল (Title)
                    </label>
                    <input
                      type="text"
                      value={selectedBlock.props.title}
                      onChange={(e) => handleUpdateBlockProp('title', e.target.value)}
                      className="w-full h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold text-xs outline-none focus:bg-white focus:border-[#42216b]"
                    />
                  </div>
                )}

                {selectedBlock.props?.buttonText !== undefined && (
                  <div>
                    <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">
                      বাটন টেক্সট (Button Label)
                    </label>
                    <input
                      type="text"
                      value={selectedBlock.props.buttonText}
                      onChange={(e) => handleUpdateBlockProp('buttonText', e.target.value)}
                      className="w-full h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold text-xs outline-none focus:bg-white focus:border-[#42216b]"
                    />
                  </div>
                )}

                {selectedBlock.props?.height !== undefined && (
                  <div>
                    <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">
                      হাইট / উচ্চতা (CSS Height)
                    </label>
                    <input
                      type="text"
                      value={selectedBlock.props.height}
                      onChange={(e) => handleUpdateBlockProp('height', e.target.value)}
                      className="w-full h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-mono font-bold text-xs outline-none focus:bg-white focus:border-[#42216b]"
                    />
                  </div>
                )}

                {selectedBlock.props?.bgColor !== undefined && (
                  <div>
                    <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">
                      ব্যাকগ্রাউন্ড কালার
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={selectedBlock.props.bgColor}
                        onChange={(e) => handleUpdateBlockProp('bgColor', e.target.value)}
                        className="w-8 h-8 rounded-lg cursor-pointer border border-[#ece9f0]"
                      />
                      <input
                        type="text"
                        value={selectedBlock.props.bgColor}
                        onChange={(e) => handleUpdateBlockProp('bgColor', e.target.value)}
                        className="flex-1 h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-mono font-bold text-xs outline-none"
                      />
                    </div>
                  </div>
                )}

                {/* টগল প্রপস (Show/Hide Buttons) */}
                {selectedBlock.props?.showButton !== undefined && (
                  <div className="flex items-center justify-between p-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9]/50">
                    <span className="text-[11px] font-bold">অ্যাকশন বাটন প্রদর্শন</span>
                    <input
                      type="checkbox"
                      checked={selectedBlock.props.showButton}
                      onChange={(e) => handleUpdateBlockProp('showButton', e.target.checked)}
                      className="w-4 h-4 accent-[#42216b] cursor-pointer"
                    />
                  </div>
                )}

                {selectedBlock.props?.showCartBtn !== undefined && (
                  <div className="flex items-center justify-between p-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9]/50">
                    <span className="text-[11px] font-bold">কার্ট বাটন শো করুন</span>
                    <input
                      type="checkbox"
                      checked={selectedBlock.props.showCartBtn}
                      onChange={(e) => handleUpdateBlockProp('showCartBtn', e.target.checked)}
                      className="w-4 h-4 accent-[#42216b] cursor-pointer"
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* JSON Import Modal */}
      {jsonModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#282433]/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-xl p-6 border border-[#ece9f0] shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-[#ece9f0]">
              <div className="flex items-center gap-2">
                <Upload className="w-4 h-4 text-[#42216b]" />
                <h3 className="text-sm font-extrabold text-[#42216b]">নতুন থিম স্কিমা (JSON) ইনজেক্ট করুন</h3>
              </div>
              <button onClick={() => setJsonModalOpen(false)} className="p-1 rounded-lg hover:bg-[#f7f6f9] text-[#898493] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">
                থিম JSON কোড পেস্ট করুন
              </label>
              <textarea
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                placeholder='{ "id": "thm-custom", "name": "My New Theme", "pages": { ... } }'
                rows={9}
                className="w-full p-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-mono text-[11px] outline-none focus:bg-white focus:border-[#42216b]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setJsonModalOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-[#ece9f0] text-xs font-bold text-[#898493] hover:bg-[#f7f6f9] cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={handleImportThemeJSON}
                className="px-5 py-2.5 rounded-xl bg-[#42216b] hover:bg-[#5b3488] text-[#b8e637] text-xs font-extrabold cursor-pointer"
              >
                থিম ইমপোর্ট করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}