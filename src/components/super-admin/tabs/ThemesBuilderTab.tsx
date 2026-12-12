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
  AlertTriangle,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { THEME_REGISTRY, SectionBlock } from '@/data/templates/theme-registry';
import { getStoreDisplayDomain } from '@/lib/tenant/domains';
import { installThemeToStoreAction } from '@/app/actions/platform-admin-actions';
import { StoreHeader, StoreFooter } from '@/components/storefront/blocks/StoreHeaderFooter';
import HeroSections from '@/components/storefront/blocks/HeroSections';
import CategorySections from '@/components/storefront/blocks/CategorySections';
import ProductGridSections from '@/components/storefront/blocks/ProductGridSections';
import PromoDealSections from '@/components/storefront/blocks/PromoDealSections';
import ReviewsSections from '@/components/storefront/blocks/ReviewsSections';
import TrustBadgeSections from '@/components/storefront/blocks/TrustBadgeSections';

interface ThemesBuilderTabProps {
  stores?: any[];
}

const INJECTION_GUIDELINE_TEXT = `// ============================================================================
// DokanOS — Standard Guideline for Injecting New Blocks or Themes
// ============================================================================
1. Adding a New Section Block:
   - File: src/data/templates/theme-registry.ts
   - Define { id, type, title, status: 'active', settings: {...} } matching SectionBlock.
   - Add a render case for that block type in StorefrontClient & Builder Canvas.
   - Register the block in LeftBuilderSidebar under its appropriate Block Group.

2. Adding a New Master Theme (e.g. T06):
   - Add 'template-06' in src/data/templates/theme-registry.ts as a ThemeTemplate.
   - Provide primaryColor and accentColor inside styles.
   - Add [data-theme="template-06"] CSS tokens in src/styles/storefront-themes.css.
   - Wrap all editable HTML elements with <Editable /> and hiddenElements support.`;

export default function ThemesBuilderTab({ stores: initialStores = [] }: ThemesBuilderTabProps) {
  const themes = Object.values(THEME_REGISTRY);
  const [stores, setStores] = useState<any[]>(initialStores);

  const [previewThemeId, setPreviewThemeId] = useState<string | null>(null);
  const [isFullScreenList, setIsFullScreenList] = useState(false);
  const [installThemeId, setInstallThemeId] = useState<string | null>(null);
  const [targetStoreId, setTargetStoreId] = useState<string>(initialStores[0]?.id || '');
  const [installing, setInstalling] = useState(false);
  const [copiedGuide, setCopiedGuide] = useState(false);
  const [toastMsg, setToastMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const previewTheme = previewThemeId ? THEME_REGISTRY[previewThemeId] : null;
  const installTheme = installThemeId ? THEME_REGISTRY[installThemeId] : null;

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleInstallTheme = async () => {
    if (!installThemeId || !targetStoreId) return;
    setInstalling(true);
    try {
      const res = await installThemeToStoreAction(targetStoreId, installThemeId);
      if (res.success) {
        setStores((prev) =>
          prev.map((s) => (s.id === targetStoreId ? { ...s, ...res.doc } : s))
        );
        showToast(`"${res.themeName}" theme installed successfully!`);
        setInstallThemeId(null);
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to install theme.', 'error');
    }
    setInstalling(false);
  };

  const handleCopyGuide = () => {
    navigator.clipboard.writeText(INJECTION_GUIDELINE_TEXT);
    setCopiedGuide(true);
    setTimeout(() => setCopiedGuide(false), 2000);
  };

  const renderPreviewBlock = (block: SectionBlock) => {
    const commonProps = { block, isEditorMode: false };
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
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {toastMsg && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl shadow-xl text-xs font-bold text-white ${
            toastMsg.type === 'success' ? 'bg-[#42216b]' : 'bg-[#d84a56]'
          }`}
        >
          {toastMsg.text}
        </div>
      )}

      {/* Header */}
      <div className="border-b border-[#ece9f0] pb-4">
        <h2 className="text-lg font-extrabold text-[#42216b] flex items-center gap-2">
          <Palette className="w-5 h-5" />
          <span>Themes &amp; Visual Builder (T01 – T05)</span>
        </h2>
        <p className="text-xs text-[#898493]">
          Preview live 5-theme storefront templates, install themes onto tenant stores, or launch the Visual Site Builder
        </p>
      </div>

      {/* 1. Master Theme Gallery */}
      <div className="space-y-4">
        <div>
          <h3 className="text-sm font-extrabold text-[#42216b]">
            Master Theme Gallery (Live Preview &amp; Store Install)
          </h3>
          <p className="text-xs text-[#898493]">
            Preview each theme&apos;s real homepage blocks before installing it to a target domain
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {themes.map((t) => {
            const heroBlock = t.pages.home?.[0];
            return (
              <div
                key={t.id}
                className="bg-white rounded-2xl border border-[#ece9f0] overflow-hidden shadow-2xs flex flex-col justify-between"
              >
                <div
                  data-theme={t.id}
                  className="p-4 border-b border-[#ece9f0] space-y-3"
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
                    className="rounded-xl p-4 text-white space-y-1.5 shadow-sm"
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
                      <span>Live Preview</span>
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
                      <span>Install</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Compact Scrollable Store Themes List View + Full-Screen Toggle */}
      <div
        className={`bg-white rounded-2xl border border-[#ece9f0] p-5 space-y-3 ${
          isFullScreenList ? 'fixed inset-4 z-50 shadow-2xl flex flex-col' : ''
        }`}
      >
        <div className="flex items-center justify-between gap-2 shrink-0">
          <h3 className="text-sm font-extrabold text-[#42216b] flex items-center gap-2">
            <Store className="w-4 h-4" />
            <span>Active Store Themes ({stores.length})</span>
          </h3>
          <button
            type="button"
            onClick={() => setIsFullScreenList((v) => !v)}
            className="px-3 py-1.5 rounded-xl border border-[#ece9f0] hover:bg-[#f7f6f9] text-[11px] font-bold text-[#42216b] inline-flex items-center gap-1.5 cursor-pointer"
          >
            {isFullScreenList ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Exit Full Screen</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Full Screen</span>
              </>
            )}
          </button>
        </div>

        {stores.length === 0 ? (
          <p className="text-xs text-[#898493]">No tenant stores created yet.</p>
        ) : (
          <div
            className={`divide-y divide-[#ece9f0] border border-[#ece9f0] rounded-xl overflow-y-auto ${
              isFullScreenList ? 'flex-1' : 'max-h-72'
            }`}
          >
            {stores.map((s) => {
              const activeTplId = s.themeConfig?.templateId || 'template-01';
              const activeTheme = THEME_REGISTRY[activeTplId];
              return (
                <div
                  key={s.id}
                  className="px-4 py-3 bg-white hover:bg-[#f7f6f9]/80 flex flex-wrap items-center justify-between gap-3 transition"
                >
                  <div className="min-w-0 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#f0ecf6] text-[#42216b] font-black text-xs flex items-center justify-center shrink-0">
                      {s.name?.charAt(0)?.toUpperCase() || 'S'}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-[#282433] truncate">
                        {s.name}
                      </div>
                      <div className="text-[11px] font-mono text-[#898493] truncate">
                        {getStoreDisplayDomain(s)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#f0ecf6] text-[#42216b]">
                      {activeTheme ? `${activeTheme.code} · ${activeTheme.name}` : activeTplId}
                    </span>
                    <a
                      href={`/ctrl-hq-99/builder/${s.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-[#42216b] hover:bg-[#5b3488] text-[#b8e637] text-[11px] font-extrabold inline-flex items-center gap-1.5 shrink-0 transition"
                    >
                      <span>Open Builder</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Copyable Developer Guideline */}
      <div className="bg-white rounded-2xl border border-[#ece9f0] p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-[#42216b] flex items-center gap-2">
              <Code2 className="w-4 h-4" />
              <span>Developer Guideline: Adding New Blocks or Themes</span>
            </h3>
            <p className="text-[11px] text-[#898493]">
              Copy and follow these conventions when extending the theme registry or block engine
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyGuide}
            className="h-9 px-4 rounded-xl bg-[#f0ecf6] hover:bg-[#42216b] text-[#42216b] hover:text-[#b8e637] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition"
          >
            {copiedGuide ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedGuide ? 'Copied!' : 'Copy Guideline'}</span>
          </button>
        </div>

        <pre className="p-4 rounded-xl bg-[#181524] text-[#e2ddf0] text-[11px] font-mono overflow-x-auto leading-relaxed">
          {INJECTION_GUIDELINE_TEXT}
        </pre>
      </div>

      {/* Real 5-Theme Homepage Live Preview Modal */}
      {previewTheme && (
        <div className="fixed inset-0 z-50 bg-black/80 flex flex-col">
          <div className="h-14 bg-white border-b border-[#ece9f0] px-6 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#f0ecf6] text-[#42216b] text-[10px] font-mono font-extrabold">
                {previewTheme.code}
              </span>
              <span className="text-xs font-extrabold text-[#282433]">
                {previewTheme.name} — Live Homepage Preview
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setInstallThemeId(previewTheme.id);
                  if (!targetStoreId && stores[0]?.id) setTargetStoreId(stores[0].id);
                  setPreviewThemeId(null);
                }}
                className="h-9 px-4 rounded-xl bg-[#42216b] text-[#b8e637] text-xs font-extrabold cursor-pointer"
              >
                Install Theme
              </button>
              <button
                type="button"
                onClick={() => setPreviewThemeId(null)}
                className="w-9 h-9 rounded-xl border border-[#ece9f0] flex items-center justify-center cursor-pointer"
                aria-label="Close Preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            data-theme={previewTheme.id}
            className="flex-1 overflow-y-auto bg-white"
            style={
              {
                '--brand': previewTheme.styles.primaryColor,
                '--brand-accent': previewTheme.styles.accentColor,
              } as React.CSSProperties
            }
          >
            <StoreHeader
              storeName={previewTheme.name}
              cartCount={2}
              onNavigatePage={() => {}}
              onOpenCart={() => {}}
            />
            <main className="space-y-6 pb-12">
              {(previewTheme.pages.home || [])
                .filter((b) => b.status === 'active')
                .map((block) => (
                  <div key={block.id}>{renderPreviewBlock(block)}</div>
                ))}
            </main>
            <StoreFooter storeName={previewTheme.name} onNavigatePage={() => {}} />
          </div>
        </div>
      )}

      {/* Install Theme Modal with Red Overwrite Warning */}
      {installTheme && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-[#ece9f0]">
            <div className="flex items-center justify-between border-b border-[#ece9f0] pb-3">
              <h3 className="text-sm font-extrabold text-[#42216b]">
                Install Theme: {installTheme.code} · {installTheme.name}
              </h3>
              <button
                type="button"
                onClick={() => setInstallThemeId(null)}
                className="p-1 text-[#898493] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-700 font-semibold">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>
                <strong>Warning:</strong> Installing this theme will overwrite the target store&apos;s existing homepage design and may cause layout conflicts with previously customized blocks.
              </span>
            </div>

            {stores.length === 0 ? (
              <p className="text-xs text-[#898493]">
                Please create at least one store before installing a theme.
              </p>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-bold text-[#282433] mb-1.5">
                    Select Target Store / Domain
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
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={installing || !targetStoreId}
                    onClick={handleInstallTheme}
                    className="h-9 px-5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold cursor-pointer disabled:opacity-40"
                  >
                    {installing ? 'Installing...' : 'Confirm & Install'}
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