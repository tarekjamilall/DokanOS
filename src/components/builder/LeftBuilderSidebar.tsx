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
  PanelLeftClose,
  PanelLeftOpen,
  X,
  FolderOpen,
} from 'lucide-react';
import {
  BlockVariant,
  SectionBlock,
  PageKey,
  DEFAULT_PAGE_COPY,
} from '@/data/templates/theme-registry';
import { ElementKind, ElementStyleConfig } from './Editable';
import BlockThumbnailPreview from './BlockThumbnailPreview';

export interface SelectedElementState {
  scopeId: string;
  elKey: string;
  label: string;
  kind: ElementKind;
}

export interface BuilderBrandingState {
  storeName: string;
  brandLogo: string;
  favicon: string;
  showAnnouncement: boolean;
  announcementText: string;
  headerLinks: Array<{ label: string; pageKey: string }>;
  showTrackOrder: boolean;
}

interface LeftBuilderSidebarProps {
  activePage: PageKey;
  blocks: SectionBlock[];
  selectedBlockId: string | null;
  selectedElement: SelectedElementState | null;
  pageCopy: Record<string, Record<string, string>>;
  hiddenElements: Record<string, boolean>;
  elementStyles: Record<string, ElementStyleConfig>;
  primaryColor: string;
  accentColor: string;
  branding: BuilderBrandingState;
  mediaItems: Array<{ id: string; url: string; alt: string }>;
  onSelectBlock: (blockId: string | null) => void;
  onClearElement: () => void;
  onAddBlock: (
    type: SectionBlock['type'],
    title: string,
    defaultSettings: Record<string, any>,
    position?: 'above' | 'below' | 'end'
  ) => void;
  onToggleBlock: (blockId: string) => void;
  onMoveBlock: (index: number, dir: 'up' | 'down') => void;
  onDeleteBlock: (blockId: string) => void;
  onUpdateBlockSetting: (blockId: string, key: string, value: any) => void;
  onChangeBlockVariant: (blockId: string, variant: BlockVariant) => void;
  onUpdatePageCopy: (pageKey: string, elKey: string, value: string) => void;
  onToggleElementVisibility: (fullElKey: string) => void;
  onUpdateElementStyle: (fullElKey: string, patch: Partial<ElementStyleConfig>) => void;
  onChangeColors: (primary: string, accent: string) => void;
  onChangeBranding: (patch: Partial<BuilderBrandingState>) => void;
}

const BLOCK_GROUPS: Array<{
  groupName: string;
  items: Array<{
    type: SectionBlock['type'];
    title: string;
    description: string;
    defaultSettings: Record<string, any>;
  }>;
}> = [
  {
    groupName: 'Hero Blocks',
    items: [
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
          hero_img:
            'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85',
          slides: [
            {
              badge_text: 'NEW COLLECTION 2026',
              title: 'Crafted for Modern Everyday Style',
              subtitle: 'Premium quality essentials delivered nationwide.',
              button_text: 'Shop Now',
              hero_img:
                'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85',
            },
          ],
        },
      },
    ],
  },
  {
    groupName: 'Category Blocks',
    items: [
      {
        type: 'taxonomy_loop',
        title: 'Category Showcase',
        description: 'Circle bubbles or category cards',
        defaultSettings: { title: 'Shop by Category', shape: 'circle', limit: 6 },
      },
    ],
  },
  {
    groupName: 'Product Grids',
    items: [
      {
        type: 'product_grid',
        title: 'Product Grid Showcase',
        description: '4-col product cards with Cart & Buy Now',
        defaultSettings: {
          title: 'Best Selling Products',
          view_all_text: 'Explore All →',
          sort_mode: 'latest',
          limit: 8,
        },
      },
    ],
  },
  {
    groupName: 'Promo & Trust',
    items: [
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
          items: [
            { name: 'Tanvir Ahmed', quote: 'Super fast delivery and great fabric!' },
            { name: 'Nusrat Jahan', quote: 'Exactly as shown in the photos.' },
          ],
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
    ],
  },
];

const VARIANT_OPTIONS: Record<string, BlockVariant[]> = {
  hero_slider: [
    'glass-aura-split',
    'crimson-gold-editorial',
    'boutique-bento-mosaic',
    'aura-gild-custom-imaged',
    'veloura-studio-stage',
  ],
  hero_banner: [
    'glass-aura-split',
    'crimson-gold-editorial',
    'boutique-bento-mosaic',
    'aura-gild-custom-imaged',
    'veloura-studio-stage',
  ],
  taxonomy_loop: [
    'circle-swipe',
    'portrait-tiles',
    'capsule-pill-strip',
    'gold-medallion-circles',
    'lavender-studio-tiles',
  ],
  category_grid: [
    'circle-swipe',
    'portrait-tiles',
    'capsule-pill-strip',
    'gold-medallion-circles',
    'lavender-studio-tiles',
  ],
  product_grid: [
    'aura-card-grid',
    'tabbed-showcase',
    'boutique-filter-grid',
    'borderless-editorial-grid',
    'dual-cta-care-grid',
  ],
  trust_badges: [
    'trust-4-glass',
    'espresso-gold-contrast-band',
    'docked-care-pillars',
  ],
};

export default function LeftBuilderSidebar({
  activePage,
  blocks,
  selectedBlockId,
  selectedElement,
  pageCopy,
  hiddenElements,
  elementStyles,
  primaryColor,
  accentColor,
  branding,
  mediaItems,
  onSelectBlock,
  onClearElement,
  onAddBlock,
  onToggleBlock,
  onMoveBlock,
  onDeleteBlock,
  onUpdateBlockSetting,
  onChangeBlockVariant,
  onUpdatePageCopy,
  onToggleElementVisibility,
  onUpdateElementStyle,
  onChangeColors,
  onChangeBranding,
}: LeftBuilderSidebarProps) {
  const [tab, setTab] = useState<'blocks' | 'inspector' | 'theme'>('blocks');
  const [collapsed, setCollapsed] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(320);
  const [mediaPickerTarget, setMediaPickerTarget] = useState<string | null>(null);

  useEffect(() => {
    if (selectedElement || selectedBlockId) {
      setTab('inspector');
      setCollapsed(false);
    }
  }, [selectedElement, selectedBlockId]);

  useEffect(() => {
    if (activePage !== 'home' && tab === 'blocks') {
      setTab('inspector');
    }
  }, [activePage, tab]);

  const startResize = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startW = sidebarWidth;
    const onMove = (ev: MouseEvent) => {
      const next = Math.min(480, Math.max(260, startW + (ev.clientX - startX)));
      setSidebarWidth(next);
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const activeBlock = blocks.find((b) => b.id === selectedBlockId) || null;
  const fullElKey = selectedElement
    ? `${selectedElement.scopeId}:${selectedElement.elKey}`
    : '';
  const currentStyle = fullElKey ? elementStyles[fullElKey] || {} : {};
  const isElHidden = fullElKey ? Boolean(hiddenElements[fullElKey]) : false;

  const getElementValue = (): string => {
    if (!selectedElement) return '';
    if (activePage === 'home') {
      const blk = blocks.find((b) => b.id === selectedElement.scopeId);
      if (!blk) return '';
      if (selectedElement.elKey.startsWith('slide0_') && Array.isArray(blk.settings?.slides)) {
        const subKey = selectedElement.elKey.replace('slide0_', '');
        return String(blk.settings.slides?.[0]?.[subKey] || '');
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

  if (collapsed) {
    return (
      <aside className="w-12 bg-slate-900 border-r border-slate-800 flex flex-col items-center py-3 gap-3 shrink-0 z-20">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="p-2 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-200 cursor-pointer"
          title="Expand Sidebar"
        >
          <PanelLeftOpen className="w-4 h-4" />
        </button>
      </aside>
    );
  }

  return (
    <>
      <aside
        style={{ width: sidebarWidth }}
        className="relative bg-slate-900 border-r border-slate-800 text-slate-200 flex flex-col shrink-0 select-none z-20 h-full overflow-hidden"
      >
        {/* Top Tabs + Collapse */}
        <div className="p-2 bg-slate-950 border-b border-slate-800 flex items-center gap-1.5 shrink-0">
          <div className="flex-1 grid grid-cols-3 gap-1 text-[11px] font-bold">
            {activePage === 'home' && (
              <button
                type="button"
                onClick={() => setTab('blocks')}
                className={`py-2 rounded-lg flex items-center justify-center gap-1 transition cursor-pointer ${
                  tab === 'blocks'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Blocks</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setTab('inspector')}
              className={`py-2 rounded-lg flex items-center justify-center gap-1 transition cursor-pointer ${
                activePage !== 'home' ? 'col-span-2' : ''
              } ${
                tab === 'inspector'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('theme')}
              className={`py-2 rounded-lg flex items-center justify-center gap-1 transition cursor-pointer ${
                tab === 'theme'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              <span>Style</span>
            </button>
          </div>
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            title="Collapse Sidebar"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar p-3.5 space-y-5">
          {/* BLOCKS TAB (Homepage Only) */}
          {tab === 'blocks' && activePage === 'home' && (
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

                        <div
                          className="flex items-center gap-0.5 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => onMoveBlock(idx, 'up')}
                            className="p-1 text-slate-400 hover:text-white disabled:opacity-20 cursor-pointer"
                            title="Move Up"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === blocks.length - 1}
                            onClick={() => onMoveBlock(idx, 'down')}
                            className="p-1 text-slate-400 hover:text-white disabled:opacity-20 cursor-pointer"
                            title="Move Down"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleBlock(block.id)}
                            className="p-1 text-slate-400 hover:text-white cursor-pointer"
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
                            className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer"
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

              {/* Grouped Block Catalog */}
              <div className="space-y-4 pt-3 border-t border-slate-800">
                <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-400">
                  <Plus className="w-3.5 h-3.5" />
                  <span>Block Catalog</span>
                </div>
                {BLOCK_GROUPS.map((grp) => (
                  <div key={grp.groupName} className="space-y-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      {grp.groupName}
                    </span>
                    <div className="space-y-2">
                      {grp.items.map((item) => (
                        <BlockThumbnailPreview
                          key={item.type}
                          type={item.type}
                          title={item.title}
                          description={item.description}
                          hasSelectedBlock={Boolean(selectedBlockId)}
                          onAdd={(pos) =>
                            onAddBlock(item.type, item.title, item.defaultSettings, pos)
                          }
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* INSPECTOR TAB */}
          {tab === 'inspector' && (
            <div className="space-y-4">
              {selectedElement ? (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={onClearElement}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 hover:text-emerald-300 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>

                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-extrabold uppercase text-indigo-400 flex items-center gap-1 truncate">
                        {selectedElement.kind === 'image' ? (
                          <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <Type className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span className="truncate">{selectedElement.label}</span>
                      </span>

                      <button
                        type="button"
                        onClick={() => onToggleElementVisibility(fullElKey)}
                        className={`px-2 py-1 rounded-md text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                          isElHidden
                            ? 'bg-rose-500/20 text-rose-300'
                            : 'bg-emerald-500/20 text-emerald-300'
                        }`}
                      >
                        {isElHidden ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        <span>{isElHidden ? 'Hidden' : 'Visible'}</span>
                      </button>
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
                        <button
                          type="button"
                          onClick={() => setMediaPickerTarget('element')}
                          className="w-full py-2 rounded-lg bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition"
                        >
                          <FolderOpen className="w-3.5 h-3.5" />
                          <span>Choose from Media Library</span>
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        <div>
                          <label className="text-[10px] text-slate-400 block mb-1">
                            Content Text (Supports multi-line / &lt;br&gt;)
                          </label>
                          <textarea
                            rows={3}
                            value={getElementValue()}
                            onChange={(e) => handleElementValueChange(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] text-slate-400 block mb-1">
                              Font Color
                            </label>
                            <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1">
                              <input
                                type="color"
                                value={currentStyle.color || '#0f172a'}
                                onChange={(e) =>
                                  onUpdateElementStyle(fullElKey, { color: e.target.value })
                                }
                                className="w-5 h-5 bg-transparent border-0 cursor-pointer"
                              />
                              <span className="text-[10px] font-mono text-slate-300">
                                {currentStyle.color || 'Auto'}
                              </span>
                            </div>
                          </div>
                          <div>
                            <label className="text-[10px] text-slate-400 block mb-1">
                              Font Size (e.g. 24px)
                            </label>
                            <input
                              type="text"
                              value={currentStyle.fontSize || ''}
                              onChange={(e) =>
                                onUpdateElementStyle(fullElKey, { fontSize: e.target.value })
                              }
                              placeholder="auto"
                              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-[11px] text-white"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-[10px] text-slate-400 block mb-1">
                            Line Height (e.g. 1.4)
                          </label>
                          <input
                            type="text"
                            value={currentStyle.lineHeight || ''}
                            onChange={(e) =>
                              onUpdateElementStyle(fullElKey, { lineHeight: e.target.value })
                            }
                            placeholder="auto"
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-[11px] text-white"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] text-slate-400 block mb-1">
                            Custom CSS
                          </label>
                          <textarea
                            rows={2}
                            value={currentStyle.customCss || ''}
                            onChange={(e) =>
                              onUpdateElementStyle(fullElKey, { customCss: e.target.value })
                            }
                            placeholder="letter-spacing: 0.02em;"
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-[11px] font-mono text-white"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : activeBlock && activePage === 'home' ? (
                <div className="space-y-3">
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
                    <span className="text-[10px] font-extrabold uppercase text-indigo-400 block">
                      Selected Section
                    </span>
                    <strong className="text-xs font-extrabold text-white block">
                      {activeBlock.title || activeBlock.type}
                    </strong>

                    {/* Variant Switcher */}
                    {VARIANT_OPTIONS[activeBlock.type] && (
                      <div className="pt-1">
                        <label className="text-[10px] text-slate-400 block mb-1">
                          Layout Variant
                        </label>
                        <select
                          value={activeBlock.variant}
                          onChange={(e) =>
                            onChangeBlockVariant(activeBlock.id, e.target.value as BlockVariant)
                          }
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white"
                        >
                          {VARIANT_OPTIONS[activeBlock.type].map((v) => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  {/* Multi-Slide Editor for Hero */}
                  {Array.isArray(activeBlock.settings?.slides) && (
                    <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase text-amber-400">
                          Hero Slides ({activeBlock.settings.slides.length})
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const nextSlides = [
                              ...activeBlock.settings.slides,
                              {
                                badge_text: 'NEW ARRIVAL',
                                title: `Slide ${activeBlock.settings.slides.length + 1}`,
                                subtitle: 'Limited edition drop.',
                                button_text: 'Shop Now',
                              },
                            ];
                            onUpdateBlockSetting(activeBlock.id, 'slides', nextSlides);
                          }}
                          className="px-2 py-0.5 rounded bg-indigo-600 text-white text-[10px] font-bold cursor-pointer"
                        >
                          + Add Slide
                        </button>
                      </div>
                      {activeBlock.settings.slides.map((sl: any, sIdx: number) => (
                        <div
                          key={sIdx}
                          className="p-2 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5"
                        >
                          <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
                            <span>Slide {sIdx + 1}</span>
                            {activeBlock.settings.slides.length > 1 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const next = activeBlock.settings.slides.filter(
                                    (_: any, i: number) => i !== sIdx
                                  );
                                  onUpdateBlockSetting(activeBlock.id, 'slides', next);
                                }}
                                className="text-rose-400 cursor-pointer"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                          <input
                            type="text"
                            value={sl.title || ''}
                            onChange={(e) => {
                              const next = activeBlock.settings.slides.map((item: any, i: number) =>
                                i === sIdx ? { ...item, title: e.target.value } : item
                              );
                              onUpdateBlockSetting(activeBlock.id, 'slides', next);
                            }}
                            placeholder="Slide Title"
                            className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Array/List Item Editor (Reviews / Items) */}
                  {Array.isArray(activeBlock.settings?.items) && (
                    <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase text-amber-400">
                          List Items ({activeBlock.settings.items.length})
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const next = [
                              ...activeBlock.settings.items,
                              { name: 'Customer Name', quote: 'Great product quality!' },
                            ];
                            onUpdateBlockSetting(activeBlock.id, 'items', next);
                          }}
                          className="px-2 py-0.5 rounded bg-indigo-600 text-white text-[10px] font-bold cursor-pointer"
                        >
                          + Add Item
                        </button>
                      </div>
                      {activeBlock.settings.items.map((it: any, iIdx: number) => (
                        <div
                          key={iIdx}
                          className="p-2 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5"
                        >
                          <div className="flex justify-between text-[10px] text-slate-400">
                            <span>Item #{iIdx + 1}</span>
                            <button
                              type="button"
                              onClick={() => {
                                const next = activeBlock.settings.items.filter(
                                  (_: any, i: number) => i !== iIdx
                                );
                                onUpdateBlockSetting(activeBlock.id, 'items', next);
                              }}
                              className="text-rose-400 cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                          <input
                            type="text"
                            value={it.name || it.title || ''}
                            onChange={(e) => {
                              const next = activeBlock.settings.items.map((row: any, i: number) =>
                                i === iIdx ? { ...row, name: e.target.value, title: e.target.value } : row
                              );
                              onUpdateBlockSetting(activeBlock.id, 'items', next);
                            }}
                            className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {Object.entries(activeBlock.settings || {}).map(([key, val]) => {
                    if (typeof val !== 'string' && typeof val !== 'number') return null;
                    return (
                      <div
                        key={key}
                        className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1.5"
                      >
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
                  <p>
                    Click any heading, button, image, or card on the canvas to edit text, styling, or visibility.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* STYLE & BRANDING TAB (Master Theme Switcher Removed) */}
          {tab === 'theme' && (
            <div className="space-y-4">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-3">
                <span className="text-[10px] font-extrabold uppercase text-indigo-400 block">
                  Global Brand Colors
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

              {/* Store Identity, Logo, Favicon & Header */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-3">
                <span className="text-[10px] font-extrabold uppercase text-amber-400 block">
                  Identity, Logo &amp; Header
                </span>

                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Site Title</label>
                  <input
                    type="text"
                    value={branding.storeName}
                    onChange={(e) => onChangeBranding({ storeName: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Store Logo URL</label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={branding.brandLogo}
                      onChange={(e) => onChangeBranding({ brandLogo: e.target.value })}
                      placeholder="https://..."
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] font-mono text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setMediaPickerTarget('brandLogo')}
                      className="px-2 rounded-lg bg-slate-800 hover:bg-indigo-600 text-xs cursor-pointer"
                      title="Pick from Media Library"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Favicon URL</label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={branding.favicon}
                      onChange={(e) => onChangeBranding({ favicon: e.target.value })}
                      placeholder="https://..."
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] font-mono text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setMediaPickerTarget('favicon')}
                      className="px-2 rounded-lg bg-slate-800 hover:bg-indigo-600 text-xs cursor-pointer"
                      title="Pick from Media Library"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <label className="flex items-center justify-between text-xs text-slate-300 pt-1 cursor-pointer">
                  <span>Show Announcement Bar</span>
                  <input
                    type="checkbox"
                    checked={branding.showAnnouncement}
                    onChange={(e) => onChangeBranding({ showAnnouncement: e.target.checked })}
                    className="accent-indigo-500"
                  />
                </label>

                {branding.showAnnouncement && (
                  <input
                    type="text"
                    value={branding.announcementText}
                    onChange={(e) => onChangeBranding({ announcementText: e.target.value })}
                    placeholder="Announcement text..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                  />
                )}

                <label className="flex items-center justify-between text-xs text-slate-300 pt-1 cursor-pointer">
                  <span>Enable Track Order Page</span>
                  <input
                    type="checkbox"
                    checked={branding.showTrackOrder}
                    onChange={(e) => onChangeBranding({ showTrackOrder: e.target.checked })}
                    className="accent-indigo-500"
                  />
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Drag Resize Handle */}
        <div
          onMouseDown={startResize}
          className="absolute top-0 right-0 w-1.5 h-full cursor-col-resize hover:bg-indigo-500/60 transition"
          title="Drag to resize sidebar"
        />
      </aside>

      {/* Media Picker Modal */}
      {mediaPickerTarget && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-xs font-extrabold text-white">
                Select Image from Store Media Library (R2)
              </h3>
              <button
                type="button"
                onClick={() => setMediaPickerTarget(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {mediaItems.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">
                No images uploaded to this store&apos;s media library yet.
              </p>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 max-h-80 overflow-y-auto">
                {mediaItems.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      if (mediaPickerTarget === 'element') {
                        handleElementValueChange(m.url);
                      } else if (mediaPickerTarget === 'brandLogo') {
                        onChangeBranding({ brandLogo: m.url });
                      } else if (mediaPickerTarget === 'favicon') {
                        onChangeBranding({ favicon: m.url });
                      }
                      setMediaPickerTarget(null);
                    }}
                    className="group rounded-xl overflow-hidden border border-slate-800 hover:border-indigo-500 bg-slate-950 p-1 cursor-pointer"
                  >
                    <img
                      src={m.url}
                      alt={m.alt}
                      className="w-full h-24 object-cover rounded-lg"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}