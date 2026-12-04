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
  RefreshCw,
  FileText,
} from 'lucide-react';
import {
  THEME_REGISTRY,
  SectionBlock,
  PageKey,
} from '@/data/templates/theme-registry';
import { getTenantThemeConfig, saveTenantThemeBlocks } from '@/app/actions/builder-actions';
import LeftBuilderSidebar, { SelectedElementState } from '@/components/builder/LeftBuilderSidebar';
import { ElementKind } from '@/components/builder/Editable';
import { StoreHeader, StoreFooter } from '@/components/storefront/blocks/StoreHeaderFooter';
import HeroSections from '@/components/storefront/blocks/HeroSections';
import CategorySections from '@/components/storefront/blocks/CategorySections';
import ProductGridSections from '@/components/storefront/blocks/ProductGridSections';
import PromoDealSections from '@/components/storefront/blocks/PromoDealSections';
import ReviewsSections from '@/components/storefront/blocks/ReviewsSections';
import TrustBadgeSections from '@/components/storefront/blocks/TrustBadgeSections';
import PageRenderer from '@/components/storefront/pages/PageRenderer';

const PAGE_LIST: { key: PageKey; label: string }[] = [
  { key: 'home', label: '01. Homepage' },
  { key: 'product', label: '02. Single Product' },
  { key: 'about', label: '03. About Us' },
  { key: 'contact', label: '04. Contact Us' },
  { key: 'shop', label: '05. All Products (Shop)' },
  { key: 'category', label: '06. Category Page' },
  { key: 'subcategory', label: '07. Sub-Category' },
  { key: 'search', label: '08. Search Results' },
  { key: 'cart', label: '09. Shopping Cart' },
  { key: 'checkout', label: '10. Express Checkout' },
  { key: 'thankyou', label: '11. Order Thank You' },
  { key: 'tracking', label: '12. Track Order' },
  { key: 'login', label: '13. Customer Login' },
  { key: 'register', label: '14. Register' },
  { key: 'forgot', label: '15. Forgot Password' },
  { key: 'reset', label: '16. Reset Password' },
  { key: 'account', label: '17. Account Dashboard' },
  { key: 'orders', label: '18. My Orders' },
  { key: 'order-detail', label: '19. Order Details' },
  { key: 'profile', label: '20. Profile & Addresses' },
  { key: 'password', label: '21. Change Password' },
  { key: 'policy-shipping', label: '22. Shipping Policy' },
  { key: 'policy-exchange', label: '23. Exchange Policy' },
  { key: 'policy-refund', label: '24. Refund Policy' },
  { key: 'policy-privacy', label: '25. Privacy Policy' },
  { key: 'policy-terms', label: '26. Terms & Conditions' },
  { key: '404', label: '27. 404 Not Found' },
  { key: 'maintenance', label: '28. Maintenance Mode' },
];

export default function SiteBuilderPage() {
  const params = useParams();
  const tenantId = params?.tenantId as string;

  const [deviceMode, setDeviceMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [activePage, setActivePage] = useState<PageKey>('home');
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [storeName, setStoreName] = useState('Aura Store');

  const [templateId, setTemplateId] = useState<string>('template-01');
  const [primaryColor, setPrimaryColor] = useState<string>('#4f46e5');
  const [accentColor, setAccentColor] = useState<string>('#9333ea');
  const [blocks, setBlocks] = useState<SectionBlock[]>([]);
  const [pageCopy, setPageCopy] = useState<Record<string, Record<string, string>>>({});

  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [selectedElement, setSelectedElement] = useState<SelectedElementState | null>(null);

  useEffect(() => {
    async function loadConfig() {
      setIsLoading(true);
      const fallbackTheme = Object.values(THEME_REGISTRY).at(0);
      try {
        const res = await getTenantThemeConfig(tenantId);

        if (res.success && res.themeConfig) {
          const cfg = res.themeConfig as Record<string, any>;
          if (res.tenantName) setStoreName(res.tenantName);
          if (cfg.templateId && THEME_REGISTRY[cfg.templateId]) {
            setTemplateId(cfg.templateId);
          }
          if (cfg.styles?.primaryColor) setPrimaryColor(cfg.styles.primaryColor);
          if (cfg.styles?.accentColor) setAccentColor(cfg.styles.accentColor);
          if (cfg.pageCopy) setPageCopy(cfg.pageCopy);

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
      } catch (err) {
        if (fallbackTheme) setBlocks(fallbackTheme.pages.home);
      } finally {
        setIsLoading(false);
      }
    }
    if (tenantId) loadConfig();
  }, [tenantId]);

  const handleSelectElement = (scopeId: string, elKey: string, label: string, kind: ElementKind) => {
    setSelectedElement({ scopeId, elKey, label, kind });
    if (activePage === 'home') {
      setSelectedBlockId(scopeId);
    }
  };

  const handleSwitchTemplate = (newTemplateId: string) => {
    const selectedTheme = THEME_REGISTRY[newTemplateId];
    if (!selectedTheme) return;
    setTemplateId(newTemplateId);
    setPrimaryColor(selectedTheme.styles.primaryColor);
    setAccentColor(selectedTheme.styles.accentColor);
    setBlocks(JSON.parse(JSON.stringify(selectedTheme.pages.home)));
    setSelectedBlockId(null);
    setSelectedElement(null);
  };

  const handleAddBlock = (type: SectionBlock['type'], title: string, defaultSettings: Record<string, any>) => {
    const defaultVariant =
      THEME_REGISTRY[templateId]?.pages?.home?.at(0)?.variant ??
      Object.values(THEME_REGISTRY).at(0)!.pages.home.at(0)!.variant;

    const newBlock: SectionBlock = {
      id: `blk_${Date.now()}`,
      type,
      variant: defaultVariant,
      title,
      status: 'active',
      settings: { ...defaultSettings },
    };
    setBlocks((prev) => [...prev, newBlock]);
    setSelectedBlockId(newBlock.id);
    setSelectedElement(null);
  };

  const handleToggleBlock = (blockId: string) => {
    setBlocks((prev) =>
      prev.map((b) =>
        b.id === blockId ? { ...b, status: b.status === 'active' ? 'inactive' : 'active' } : b
      )
    );
  };

  const handleMoveBlock = (index: number, direction: 'up' | 'down') => {
    const list = [...blocks];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const temp = list[index];
    list[index] = list[targetIdx];
    list[targetIdx] = temp;
    setBlocks(list);
  };

  const handleDeleteBlock = (blockId: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== blockId));
    if (selectedBlockId === blockId) setSelectedBlockId(null);
    if (selectedElement?.scopeId === blockId) setSelectedElement(null);
  };

  const handleUpdateBlockSetting = (blockId: string, key: string, value: any) => {
    setBlocks((prev) =>
      prev.map((b) =>
        b.id === blockId ? { ...b, settings: { ...(b.settings || {}), [key]: value } } : b
      )
    );
  };

  const handleUpdatePageCopy = (pageKey: string, elKey: string, value: string) => {
    setPageCopy((prev) => ({
      ...prev,
      [pageKey]: { ...(prev[pageKey] || {}), [elKey]: value },
    }));
  };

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
      pageCopy,
    });
    setIsSaving(false);

    if (res.success) {
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2500);
    } else {
      alert(res.error || 'সেভ করতে ব্যর্থ হয়েছে।');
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
          <span className="text-xs font-bold font-mono">ভিজ্যুয়াল বিল্ডার লোড হচ্ছে...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col font-sans bg-slate-950 text-slate-100">
      <header className="h-14 bg-slate-900 border-b border-slate-800 px-4 flex items-center justify-between shrink-0 z-30 select-none gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/ctrl-hq-99"
            className="w-8 h-8 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition"
            title="সুপার অ্যাডমিনে ফিরে যান"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <span className="text-xs font-extrabold text-white block leading-none">{storeName}</span>
            <span className="text-[10px] font-mono text-indigo-400 block mt-0.5">
              Visual Site Builder
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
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
              {PAGE_LIST.map((p) => (
                <option key={p.key} value={p.key} className="bg-slate-900 text-white">
                  {p.label}
                </option>
              ))}
            </select>
          </div>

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

        <button
          type="button"
          disabled={isSaving}
          onClick={handleSaveAndPublish}
          className={`h-9 px-4 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition shadow-xs disabled:opacity-50 ${
            isSaved
              ? 'bg-emerald-600 text-white'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white'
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
              <span>Save &amp; Publish</span>
            </>
          )}
        </button>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <LeftBuilderSidebar
          activePage={activePage}
          blocks={blocks}
          selectedBlockId={selectedBlockId}
          selectedElement={selectedElement}
          pageCopy={pageCopy}
          templateId={templateId}
          primaryColor={primaryColor}
          accentColor={accentColor}
          onSelectBlock={setSelectedBlockId}
          onClearElement={() => setSelectedElement(null)}
          onAddBlock={handleAddBlock}
          onToggleBlock={handleToggleBlock}
          onMoveBlock={handleMoveBlock}
          onDeleteBlock={handleDeleteBlock}
          onUpdateBlockSetting={handleUpdateBlockSetting}
          onUpdatePageCopy={handleUpdatePageCopy}
          onSwitchTemplate={handleSwitchTemplate}
          onChangeColors={(p, a) => {
            setPrimaryColor(p);
            setAccentColor(a);
          }}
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
            className={`aura-canvas transition-all duration-300 min-h-full rounded-2xl shadow-2xl overflow-hidden flex flex-col justify-between bg-[#f8fafc] text-slate-900 ${
              deviceMode === 'desktop'
                ? 'w-full max-w-6xl'
                : deviceMode === 'tablet'
                ? 'w-[768px]'
                : 'w-[390px]'
            }`}
          >
            <div>
              <StoreHeader
                storeName={storeName}
                cartCount={2}
                isEditorMode={true}
                onNavigatePage={(p) => {
                  setActivePage(p);
                  setSelectedElement(null);
                }}
                onOpenCart={() => setActivePage('cart')}
              />

              {activePage === 'home' ? (
                <div className="space-y-6 sm:space-y-8 py-4 sm:py-6">
                  {blocks.map((block) => {
                    if (block.status !== 'active') return null;
                    const isSelected = block.id === selectedBlockId;
                    return (
                      <div
                        key={block.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedBlockId(block.id);
                        }}
                        className={`relative transition ${
                          isSelected ? 'ring-2 ring-indigo-500 ring-offset-2' : 'hover:ring-1 hover:ring-indigo-300/60'
                        }`}
                      >
                        {renderHomeBlock(block)}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <PageRenderer
                  pageKey={activePage}
                  pageCopy={pageCopy}
                  isEditorMode={true}
                  selectedElKey={selectedElKey}
                  onSelectElement={handleSelectElement}
                  onNavigatePage={(p) => {
                    setActivePage(p);
                    setSelectedElement(null);
                  }}
                  storeName={storeName}
                />
              )}
            </div>

            <StoreFooter
              storeName={storeName}
              onNavigatePage={(p) => {
                setActivePage(p);
                setSelectedElement(null);
              }}
            />
          </div>
        </main>
      </div>
    </div>
  );
}