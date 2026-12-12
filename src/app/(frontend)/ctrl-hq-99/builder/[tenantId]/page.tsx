// src/app/(frontend)/ctrl-hq-99/builder/[tenantId]/page.tsx
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Monitor,
  Tablet,
  Smartphone,
  Save,
  Check,
  ArrowLeft,
  RefreshCw,
  FileText,
  Undo2,
  Redo2,
  BookmarkCheck,
} from 'lucide-react';
import {
  THEME_REGISTRY,
  SectionBlock,
  BlockVariant,
  PageKey,
  ALL_31_PAGES_META,
} from '@/data/templates/theme-registry';
import { getTenantThemeConfig, saveTenantThemeBlocks } from '@/app/actions/builder-actions';
import LeftBuilderSidebar, {
  BuilderBrandingState,
  SelectedElementState,
} from '@/components/builder/LeftBuilderSidebar';
import { ElementKind, ElementStyleConfig } from '@/components/builder/Editable';
import { StoreHeader, StoreFooter } from '@/components/storefront/blocks/StoreHeaderFooter';
import HeroSections from '@/components/storefront/blocks/HeroSections';
import CategorySections from '@/components/storefront/blocks/CategorySections';
import ProductGridSections from '@/components/storefront/blocks/ProductGridSections';
import PromoDealSections from '@/components/storefront/blocks/PromoDealSections';
import ReviewsSections from '@/components/storefront/blocks/ReviewsSections';
import TrustBadgeSections from '@/components/storefront/blocks/TrustBadgeSections';
import PageRenderer from '@/components/storefront/pages/PageRenderer';

export default function SiteBuilderPage() {
  const params = useParams();
  const tenantId = params?.tenantId as string;

  const [deviceMode, setDeviceMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [activePage, setActivePage] = useState<PageKey>('home');
  const [isSaving, setIsSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [templateId, setTemplateId] = useState<string>('template-01');
  const [primaryColor, setPrimaryColor] = useState<string>('#4f46e5');
  const [accentColor, setAccentColor] = useState<string>('#9333ea');
  const [blocks, setBlocks] = useState<SectionBlock[]>([]);
  const [pageCopy, setPageCopy] = useState<Record<string, Record<string, string>>>({});
  const [hiddenElements, setHiddenElements] = useState<Record<string, boolean>>({});
  const [elementStyles, setElementStyles] = useState<Record<string, ElementStyleConfig>>({});
  const [branding, setBranding] = useState<BuilderBrandingState>({
    storeName: 'Aura Store',
    brandLogo: '',
    favicon: '',
    showAnnouncement: true,
    announcementText: '',
    headerLinks: [],
    showTrackOrder: true,
  });

  const [realProducts, setRealProducts] = useState<any[]>([]);
  const [realCategories, setRealCategories] = useState<any[]>([]);
  const [mediaItems, setMediaItems] = useState<Array<{ id: string; url: string; alt: string }>>([]);

  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [selectedElement, setSelectedElement] = useState<SelectedElementState | null>(null);

  // Undo / Redo History Stack
  const [history, setHistory] = useState<SectionBlock[][]>([]);
  const [future, setFuture] = useState<SectionBlock[][]>([]);

  const commitBlocks = useCallback((updater: (prev: SectionBlock[]) => SectionBlock[]) => {
    setBlocks((prev) => {
      const next = updater(prev);
      setHistory((h) => [...h.slice(-25), prev]);
      setFuture([]);
      return next;
    });
  }, []);

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setFuture((f) => [blocks, ...f]);
    setBlocks(previous);
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setHistory((h) => [...h, blocks]);
    setBlocks(next);
  };

  useEffect(() => {
    async function loadConfig() {
      setIsLoading(true);
      const fallbackTheme = Object.values(THEME_REGISTRY).at(0);
      try {
        const res: any = await getTenantThemeConfig(tenantId);
        if (res.success) {
          if (res.branding) setBranding(res.branding);
          if (Array.isArray(res.products)) setRealProducts(res.products);
          if (Array.isArray(res.categories)) setRealCategories(res.categories);
          if (Array.isArray(res.mediaItems)) setMediaItems(res.mediaItems);

          const rawCfg = (res.themeConfig as Record<string, any>) || {};
          const cfg = rawCfg.draft ? rawCfg.draft : rawCfg;

          if (cfg.templateId && THEME_REGISTRY[cfg.templateId]) {
            setTemplateId(cfg.templateId);
          }
          if (cfg.styles?.primaryColor) setPrimaryColor(cfg.styles.primaryColor);
          if (cfg.styles?.accentColor) setAccentColor(cfg.styles.accentColor);
          if (cfg.pageCopy) setPageCopy(cfg.pageCopy);
          if (cfg.hiddenElements) setHiddenElements(cfg.hiddenElements);
          if (cfg.elementStyles) setElementStyles(cfg.elementStyles);

          if (cfg.pages?.home && Array.isArray(cfg.pages.home)) {
            setBlocks(cfg.pages.home);
          } else if (fallbackTheme) {
            setBlocks(fallbackTheme.pages.home);
          }
        } else if (fallbackTheme) {
          setTemplateId(fallbackTheme.id);
          setPrimaryColor(fallbackTheme.styles.primaryColor);
          setAccentColor(fallbackTheme.styles.accentColor);
          setBlocks(fallbackTheme.pages.home);
        }
      } catch {
        if (fallbackTheme) setBlocks(fallbackTheme.pages.home);
      } finally {
        setIsLoading(false);
      }
    }
    if (tenantId) loadConfig();
  }, [tenantId]);

  const handleSelectElement = (
    scopeId: string,
    elKey: string,
    label: string,
    kind: ElementKind
  ) => {
    setSelectedElement({ scopeId, elKey, label, kind });
    if (activePage === 'home') {
      setSelectedBlockId(scopeId);
    }
  };

  const handleAddBlock = (
    type: SectionBlock['type'],
    title: string,
    defaultSettings: Record<string, any>,
    position: 'above' | 'below' | 'end' = 'end'
  ) => {
    const defaultVariant =
      THEME_REGISTRY[templateId]?.pages?.home?.at(0)?.variant ??
      Object.values(THEME_REGISTRY).at(0)!.pages.home.at(0)!.variant;

    const newBlock: SectionBlock = {
      id: `blk_${Date.now()}`,
      type,
      variant: defaultVariant,
      title,
      status: 'active',
      settings: JSON.parse(JSON.stringify(defaultSettings)),
    };

    commitBlocks((prev) => {
      if (position === 'end' || !selectedBlockId) return [...prev, newBlock];
      const idx = prev.findIndex((b) => b.id === selectedBlockId);
      if (idx === -1) return [...prev, newBlock];
      const insertAt = position === 'above' ? idx : idx + 1;
      const copy = [...prev];
      copy.splice(insertAt, 0, newBlock);
      return copy;
    });
    setSelectedBlockId(newBlock.id);
    setSelectedElement(null);
  };

  const handleToggleBlock = (blockId: string) => {
    commitBlocks((prev) =>
      prev.map((b) =>
        b.id === blockId ? { ...b, status: b.status === 'active' ? 'inactive' : 'active' } : b
      )
    );
  };

  const handleMoveBlock = (index: number, direction: 'up' | 'down') => {
    commitBlocks((prev) => {
      const list = [...prev];
      const targetIdx = direction === 'up' ? index - 1 : index + 1;
      if (targetIdx < 0 || targetIdx >= list.length) return prev;
      const temp = list[index];
      list[index] = list[targetIdx];
      list[targetIdx] = temp;
      return list;
    });
  };

  const handleDeleteBlock = (blockId: string) => {
    commitBlocks((prev) => prev.filter((b) => b.id !== blockId));
    if (selectedBlockId === blockId) setSelectedBlockId(null);
    if (selectedElement?.scopeId === blockId) setSelectedElement(null);
  };

  const handleUpdateBlockSetting = (blockId: string, key: string, value: any) => {
    commitBlocks((prev) =>
      prev.map((b) =>
        b.id === blockId ? { ...b, settings: { ...(b.settings || {}), [key]: value } } : b
      )
    );
  };

  const handleChangeBlockVariant = (blockId: string, variant: BlockVariant) => {
    commitBlocks((prev) =>
      prev.map((b) => (b.id === blockId ? { ...b, variant } : b))
    );
  };

  const handleSave = async (mode: 'draft' | 'publish') => {
    setIsSaving(true);
    const res = await saveTenantThemeBlocks({
      tenantId,
      pageKey: 'home',
      blocks,
      templateId,
      styles: { primaryColor, accentColor },
      pageCopy,
      hiddenElements,
      elementStyles,
      branding,
      mode,
    });
    setIsSaving(false);

    if (res.success) {
      setSaveNotice(mode === 'draft' ? 'Draft Saved!' : 'Published Live!');
      setTimeout(() => setSaveNotice(null), 2500);
    } else {
      setSaveNotice(res.error || 'Failed to save.');
      setTimeout(() => setSaveNotice(null), 3000);
    }
  };

  const selectedElKey = selectedElement
    ? `${selectedElement.scopeId}:${selectedElement.elKey}`
    : null;

  const renderHomeBlock = (block: SectionBlock) => {
    const commonProps = {
      block,
      isEditorMode: true,
      selectedElKey,
      onSelectElement: handleSelectElement,
      onNavigatePage: (p: PageKey) => {
        setActivePage(p);
        setSelectedElement(null);
      },
    };

    switch (block.type) {
      case 'hero_slider':
      case 'hero_banner':
        return <HeroSections {...commonProps} />;
      case 'taxonomy_loop':
      case 'category_grid':
        return <CategorySections {...commonProps} />;
      case 'product_grid':
        return <ProductGridSections {...commonProps} />;
      case 'flash_sale':
      case 'promo_banner':
      case 'deal_spotlight':
      case 'editorial_showcase':
        return <PromoDealSections {...commonProps} />;
      case 'reviews_social':
        return <ReviewsSections {...commonProps} />;
      case 'trust_badges':
        return <TrustBadgeSections {...commonProps} />;
      default:
        return (
          <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-300 rounded-xl mx-4">
            Unsupported Block: {block.type}
          </div>
        );
    }
  };

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-6 h-6 animate-spin text-indigo-400" />
          <span className="text-xs font-bold font-mono">Loading Visual Site Builder...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col font-sans bg-slate-950 text-slate-100">
      <header className="h-14 bg-slate-900 border-b border-slate-800 px-4 flex items-center justify-between shrink-0 z-30 select-none gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/ctrl-hq-99?tab=themes"
            className="w-8 h-8 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition"
            title="Back to Super Admin"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <span className="text-xs font-extrabold text-white block leading-none">
              {branding.storeName}
            </span>
            <span className="text-[10px] font-mono text-indigo-400 block mt-0.5">
              Visual Site Builder · {realProducts.length} Products Loaded
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* 31-Page Selector */}
          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-xl px-2.5 h-9">
            <FileText className="w-3.5 h-3.5 text-indigo-400" />
            <select
              value={activePage}
              onChange={(e) => {
                setActivePage(e.target.value as PageKey);
                setSelectedElement(null);
              }}
              className="bg-transparent text-xs font-bold text-white outline-none cursor-pointer"
            >
              {ALL_31_PAGES_META.map((p) => (
                <option key={p.key} value={p.key} className="bg-slate-900 text-white">
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          {/* Undo / Redo */}
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 gap-1">
            <button
              type="button"
              disabled={history.length === 0}
              onClick={handleUndo}
              title="Undo"
              className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-300 hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={future.length === 0}
              onClick={handleRedo}
              title="Redo"
              className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-300 hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Device Frame Switcher */}
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 gap-1">
            {(
              [
                { mode: 'desktop', icon: Monitor, title: 'Desktop' },
                { mode: 'tablet', icon: Tablet, title: 'Tablet' },
                { mode: 'mobile', icon: Smartphone, title: 'Mobile' },
              ] as const
            ).map((d) => {
              const Icon = d.icon;
              return (
                <button
                  key={d.mode}
                  type="button"
                  onClick={() => setDeviceMode(d.mode)}
                  title={d.title}
                  className={`w-8 h-7 rounded-lg flex items-center justify-center transition cursor-pointer ${
                    deviceMode === d.mode
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Draft + Publish Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isSaving}
            onClick={() => handleSave('draft')}
            className="h-9 px-3 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <BookmarkCheck className="w-3.5 h-3.5" />
            <span>Save Draft</span>
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={() => handleSave('publish')}
            className={`h-9 px-4 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition shadow-xs disabled:opacity-50 ${
              saveNotice
                ? 'bg-emerald-600 text-white'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white'
            }`}
          >
            {isSaving ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Saving...</span>
              </>
            ) : saveNotice ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>{saveNotice}</span>
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                <span>Publish Live</span>
              </>
            )}
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <LeftBuilderSidebar
          activePage={activePage}
          blocks={blocks}
          selectedBlockId={selectedBlockId}
          selectedElement={selectedElement}
          pageCopy={pageCopy}
          hiddenElements={hiddenElements}
          elementStyles={elementStyles}
          primaryColor={primaryColor}
          accentColor={accentColor}
          branding={branding}
          mediaItems={mediaItems}
          onSelectBlock={setSelectedBlockId}
          onClearElement={() => setSelectedElement(null)}
          onAddBlock={handleAddBlock}
          onToggleBlock={handleToggleBlock}
          onMoveBlock={handleMoveBlock}
          onDeleteBlock={handleDeleteBlock}
          onUpdateBlockSetting={handleUpdateBlockSetting}
          onChangeBlockVariant={handleChangeBlockVariant}
          onUpdatePageCopy={(pageKey, elKey, val) =>
            setPageCopy((prev) => ({
              ...prev,
              [pageKey]: { ...(prev[pageKey] || {}), [elKey]: val },
            }))
          }
          onToggleElementVisibility={(key) =>
            setHiddenElements((prev) => ({ ...prev, [key]: !prev[key] }))
          }
          onUpdateElementStyle={(key, patch) =>
            setElementStyles((prev) => ({
              ...prev,
              [key]: { ...(prev[key] || {}), ...patch },
            }))
          }
          onChangeColors={(p, a) => {
            setPrimaryColor(p);
            setAccentColor(a);
          }}
          onChangeBranding={(patch) => setBranding((prev) => ({ ...prev, ...patch }))}
        />

        <main
          onClick={() => {
            setSelectedBlockId(null);
            setSelectedElement(null);
          }}
          className="flex-1 bg-slate-950 overflow-y-auto p-4 sm:p-6 flex justify-center items-start"
        >
          <div
            data-theme={templateId}
            style={
              {
                '--brand': primaryColor,
                '--brand-accent': accentColor,
              } as React.CSSProperties
            }
            className={`@container bg-white text-slate-900 shadow-2xl transition-all duration-300 overflow-x-hidden relative ${
              deviceMode === 'mobile'
                ? 'w-[390px] min-h-[780px] rounded-[2.2rem] border-[6px] border-slate-800'
                : deviceMode === 'tablet'
                  ? 'w-[768px] min-h-[820px] rounded-2xl border-4 border-slate-800'
                  : 'w-full min-h-full rounded-xl'
            }`}
          >
            <StoreHeader
              storeName={branding.storeName}
              cartCount={2}
              onNavigatePage={(p) => setActivePage(p)}
              onOpenCart={() => {}}
              isEditorMode
            />

            {activePage === 'home' ? (
              <div className="space-y-4 pb-10">
                {blocks
                  .filter((b) => b.status === 'active')
                  .map((block) => (
                    <div
                      key={block.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedBlockId(block.id);
                        setSelectedElement(null);
                      }}
                      className={`relative transition ${
                        selectedBlockId === block.id
                          ? 'ring-2 ring-indigo-500 ring-inset'
                          : 'hover:ring-1 hover:ring-indigo-300'
                      }`}
                    >
                      {renderHomeBlock(block)}
                    </div>
                  ))}
              </div>
            ) : (
              <PageRenderer
                pageKey={activePage}
                storeName={branding.storeName}
                pageCopy={pageCopy}
                isEditorMode
                selectedElKey={selectedElKey}
                onSelectElement={handleSelectElement}
                onNavigatePage={(p) => setActivePage(p)}
              />
            )}

            <StoreFooter
              storeName={branding.storeName}
              onNavigatePage={(p) => setActivePage(p)}
            />
          </div>
        </main>
      </div>
    </div>
  );
}