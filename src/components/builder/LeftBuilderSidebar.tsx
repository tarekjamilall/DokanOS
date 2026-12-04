// src/components/builder/LeftBuilderSidebar.tsx
'use client';

import React, { useState, useEffect } from 'react';
import {
  Layers,
  Sliders,
  Palette,
  Plus,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Trash2,
  ArrowLeft,
  Type,
  Image as ImageIcon,
  MousePointerClick,
} from 'lucide-react';
import {
  THEME_REGISTRY,
  SectionBlock,
  PageKey,
  DEFAULT_PAGE_COPY,
} from '@/data/templates/theme-registry';
import { ElementKind } from './Editable';
import BlockThumbnailPreview from './BlockThumbnailPreview';

export interface SelectedElementState {
  scopeId: string;
  elKey: string;
  label: string;
  kind: ElementKind;
}

interface LeftBuilderSidebarProps {
  activePage: PageKey;
  blocks: SectionBlock[];
  selectedBlockId: string | null;
  selectedElement: SelectedElementState | null;
  pageCopy: Record<string, Record<string, string>>;
  templateId: string;
  primaryColor: string;
  accentColor: string;
  onSelectBlock: (blockId: string | null) => void;
  onClearElement: () => void;
  onAddBlock: (type: SectionBlock['type'], title: string, defaultSettings: Record<string, any>) => void;
  onToggleBlock: (blockId: string) => void;
  onMoveBlock: (index: number, dir: 'up' | 'down') => void;
  onDeleteBlock: (blockId: string) => void;
  onUpdateBlockSetting: (blockId: string, key: string, value: any) => void;
  onUpdatePageCopy: (pageKey: string, elKey: string, value: string) => void;
  onSwitchTemplate: (newTemplateId: string) => void;
  onChangeColors: (primary: string, accent: string) => void;
}

const BLOCK_CATALOG: {
  type: SectionBlock['type'];
  title: string;
  description: string;
  defaultSettings: Record<string, any>;
}[] = [
  {
    type: 'hero_slider',
    title: 'Hero Showcase Banner',
    description: 'Headline, CTA buttons & hero image',
    defaultSettings: {
      badge_text: 'NEW COLLECTION 2026',
      title: 'Crafted for Modern Everyday Style',
      subtitle: 'Premium quality essentials delivered nationwide with Cash on Delivery.',
      button_text: 'Shop New Arrivals',
      secondary_button_text: 'Explore Catalog',
      hero_img: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85',
    },
  },
  {
    type: 'taxonomy_loop',
    title: 'Category Showcase',
    description: 'Circle bubbles or category cards',
    defaultSettings: {
      title: 'Shop by Category',
      shape: 'circle',
      limit: 6,
    },
  },
  {
    type: 'product_grid',
    title: 'Product Grid Showcase',
    description: '4-col product cards with Cart & Buy Now',
    defaultSettings: {
      title: 'Best Selling Products',
      view_all_text: 'Explore All →',
      limit: 8,
    },
  },
  {
    type: 'flash_sale',
    title: 'Flash Combo Deal Banner',
    description: 'Countdown offer & bundle CTA',
    defaultSettings: {
      badge_text: 'Flash Combo Offer',
      title: 'Essential Pack — Save ৳450 Today',
      subtitle: 'Limited stock available at this special bundle price.',
      button_text: 'Claim Bundle — ৳ 2,190',
    },
  },
  {
    type: 'reviews_social',
    title: 'Customer Reviews',
    description: 'Verified buyer testimonials',
    defaultSettings: {
      title: 'Loved Across Bangladesh',
      subtitle: 'Real feedback from customers who experienced our craft',
    },
  },
  {
    type: 'trust_badges',
    title: 'Trust & Delivery Guarantees',
    description: 'Open-Box COD, Exchange & Support',
    defaultSettings: {
      item1_title: 'Cash on Delivery',
      item1_desc: 'Inspect parcel before paying',
      item2_title: 'Authentic Craft',
      item2_desc: 'Strict multi-point QC check',
    },
  },
];

export default function LeftBuilderSidebar({
  activePage,
  blocks,
  selectedBlockId,
  selectedElement,
  pageCopy,
  templateId,
  primaryColor,
  accentColor,
  onSelectBlock,
  onClearElement,
  onAddBlock,
  onToggleBlock,
  onMoveBlock,
  onDeleteBlock,
  onUpdateBlockSetting,
  onUpdatePageCopy,
  onSwitchTemplate,
  onChangeColors,
}: LeftBuilderSidebarProps) {
  const [tab, setTab] = useState<'blocks' | 'inspector' | 'theme'>('blocks');

  useEffect(() => {
    if (selectedElement || selectedBlockId) {
      setTab('inspector');
    }
  }, [selectedElement, selectedBlockId]);

  const activeBlock = blocks.find((b) => b.id === selectedBlockId) || null;

  const getElementValue = (): string => {
    if (!selectedElement) return '';
    if (activePage === 'home') {
      const blk = blocks.find((b) => b.id === selectedElement.scopeId);
      if (!blk) return '';
      if (selectedElement.elKey.startsWith('slide0_') && Array.isArray(blk.settings?.slides)) {
        const subKey = selectedElement.elKey.replace('slide0_', '');
        const firstSlide = blk.settings.slides.at(0) as Record<string, any> | undefined;
        return String(firstSlide?.[subKey] || '');
      }
      return String(blk.settings?.[selectedElement.elKey] || '');
    }
    return (
      pageCopy?.[activePage]?.[selectedElement.elKey] ??
      DEFAULT_PAGE_COPY[activePage]?.[selectedElement.elKey] ??
      ''
    );
  };

  const handleElementValueChange = (val: string) => {
    if (!selectedElement) return;
    if (activePage === 'home') {
      const blk = blocks.find((b) => b.id === selectedElement.scopeId);
      if (!blk) return;
      if (selectedElement.elKey.startsWith('slide0_') && Array.isArray(blk.settings?.slides)) {
        const subKey = selectedElement.elKey.replace('slide0_', '');
        const nextSlides = blk.settings.slides.map((slide: any, index: number) =>
          index === 0 ? { ...(slide || {}), [subKey]: val } : slide
        );
        onUpdateBlockSetting(blk.id, 'slides', nextSlides);
      } else {
        onUpdateBlockSetting(blk.id, selectedElement.elKey, val);
      }
    } else {
      onUpdatePageCopy(activePage, selectedElement.elKey, val);
    }
  };

  return (
    <aside className="w-80 bg-slate-900 border-r border-slate-800 text-slate-200 flex flex-col shrink-0 select-none z-20 h-full overflow-hidden">
      <div className="p-2.5 bg-slate-950 border-b border-slate-800 grid grid-cols-3 gap-1 text-[11px] font-bold shrink-0">
        <button
          type="button"
          onClick={() => setTab('blocks')}
          className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer ${
            tab === 'blocks' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Blocks</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('inspector')}
          className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer ${
            tab === 'inspector' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Edit</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('theme')}
          className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer ${
            tab === 'theme' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Palette className="w-3.5 h-3.5" />
          <span>Theme</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar p-3.5 space-y-5">
        {tab === 'blocks' && (
          <>
            {activePage !== 'home' ? (
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-center space-y-2">
                <MousePointerClick className="w-6 h-6 text-indigo-400 mx-auto" />
                <strong className="text-xs font-extrabold text-white block">
                  Dedicated Page: /{activePage}
                </strong>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  ক্যানভাসের যেকোনো লেখা, বাটন বা হেডিংয়ে ক্লিক করে সরাসরি এডিট করুন।
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    <span>Page Sections ({blocks.length})</span>
                    <span className="text-emerald-400">Live Stack</span>
                  </div>

                  <div className="space-y-1.5">
                    {blocks.map((block, idx) => {
                      const isSel = block.id === selectedBlockId;
                      const isActive = block.status === 'active';
                      return (
                        <div
                          key={block.id}
                          onClick={() => {
                            onClearElement();
                            onSelectBlock(block.id);
                          }}
                          className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition ${
                            isSel
                              ? 'bg-indigo-600/20 border-indigo-500 text-white'
                              : isActive
                              ? 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-200'
                              : 'bg-slate-950/40 border-dashed border-slate-800 opacity-50 text-slate-400'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-5 h-5 rounded bg-slate-800 text-[10px] font-mono font-bold flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <span className="text-xs font-bold truncate capitalize">
                              {block.title || block.type.replace(/_/g, ' ')}
                            </span>
                          </div>

                          <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => onMoveBlock(idx, 'up')}
                              className="p-1 text-slate-400 hover:text-white disabled:opacity-20"
                              title="Move Up"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === blocks.length - 1}
                              onClick={() => onMoveBlock(idx, 'down')}
                              className="p-1 text-slate-400 hover:text-white disabled:opacity-20"
                              title="Move Down"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleBlock(block.id)}
                              className="p-1 text-slate-400 hover:text-white"
                              title={isActive ? 'Hide Block' : 'Show Block'}
                            >
                              {isActive ? (
                                <Eye className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteBlock(block.id)}
                              className="p-1 text-slate-500 hover:text-rose-400"
                              title="Delete Block"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2.5 pt-3 border-t border-slate-800">
                  <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-400">
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add New Section Block</span>
                  </div>
                  <div className="space-y-2">
                    {BLOCK_CATALOG.map((item) => (
                      <BlockThumbnailPreview
                        key={item.type}
                        type={item.type}
                        title={item.title}
                        description={item.description}
                        onAdd={() => onAddBlock(item.type, item.title, item.defaultSettings)}
                      />
                    ))}
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {tab === 'inspector' && (
          <div className="space-y-4">
            {selectedElement ? (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={onClearElement}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 hover:text-emerald-300"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Section</span>
                </button>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold uppercase text-indigo-400 flex items-center gap-1">
                      {selectedElement.kind === 'image' ? (
                        <ImageIcon className="w-3.5 h-3.5" />
                      ) : (
                        <Type className="w-3.5 h-3.5" />
                      )}
                      <span>Editing: {selectedElement.label}</span>
                    </span>
                  </div>

                  {selectedElement.kind === 'image' ? (
                    <div className="space-y-2">
                      {getElementValue() && (
                        <img
                          src={getElementValue()}
                          alt="Preview"
                          className="w-full h-28 object-cover rounded-lg border border-slate-800"
                        />
                      )}
                      <label className="text-[10px] text-slate-400 block">Image URL</label>
                      <input
                        type="text"
                        value={getElementValue()}
                        onChange={(e) => handleElementValueChange(e.target.value)}
                        placeholder="https://..."
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-[11px] font-mono text-white focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-slate-400 block">Content Text</label>
                      <textarea
                        rows={4}
                        value={getElementValue()}
                        onChange={(e) => handleElementValueChange(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              </div>
            ) : activeBlock && activePage === 'home' ? (
              <div className="space-y-3">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                  <span className="text-[10px] font-extrabold uppercase text-indigo-400 block">
                    Selected Section
                  </span>
                  <strong className="text-xs font-extrabold text-white block mt-0.5">
                    {activeBlock.title || activeBlock.type}
                  </strong>
                  <p className="text-[10px] text-slate-400 mt-1">
                    টিপস: সরাসরি ক্যানভাসের লেখা বা ছবির ওপর ক্লিক করলেও সেটি এখান থেকে এডিট হবে।
                  </p>
                </div>

                {Object.entries(activeBlock.settings || {}).map(([key, val]) => {
                  if (typeof val !== 'string' && typeof val !== 'number') return null;
                  return (
                    <div key={key} className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1.5">
                      <label className="text-[10px] font-bold uppercase text-slate-400 block">
                        {key.replace(/_/g, ' ')}
                      </label>
                      <input
                        type={typeof val === 'number' ? 'number' : 'text'}
                        value={val}
                        onChange={(e) =>
                          onUpdateBlockSetting(
                            activeBlock.id,
                            key,
                            typeof val === 'number' ? Number(e.target.value) : e.target.value
                          )
                        }
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-slate-400 space-y-2">
                <MousePointerClick className="w-7 h-7 text-slate-600 mx-auto" />
                <p>ক্যানভাসের যেকোনো লেখা, বাটন, ছবি বা সেকশনে ক্লিক করুন এডিট করার জন্য।</p>
              </div>
            )}
          </div>
        )}

        {tab === 'theme' && (
          <div className="space-y-4">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
              <label className="text-[10px] font-extrabold uppercase text-amber-400 block">
                Master Template (T01 – T05)
              </label>
              <select
                value={templateId}
                onChange={(e) => onSwitchTemplate(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs font-bold text-white"
              >
                {Object.values(THEME_REGISTRY).map((theme) => (
                  <option key={theme.id} value={theme.id}>
                    {theme.code}: {theme.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-3">
              <span className="text-[10px] font-extrabold uppercase text-indigo-400 block">
                Brand Color Palette
              </span>

              <div className="flex items-center justify-between bg-slate-900 p-2.5 rounded-lg">
                <span className="text-xs font-bold text-slate-300">Primary Color</span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-slate-400">{primaryColor}</span>
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => onChangeColors(e.target.value, accentColor)}
                    className="w-7 h-7 bg-transparent border-0 cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between bg-slate-900 p-2.5 rounded-lg">
                <span className="text-xs font-bold text-slate-300">Accent Color</span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-slate-400">{accentColor}</span>
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => onChangeColors(primaryColor, e.target.value)}
                    className="w-7 h-7 bg-transparent border-0 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}