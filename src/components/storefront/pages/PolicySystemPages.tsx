// src/components/storefront/pages/PolicySystemPages.tsx
'use client';

import React from 'react';
import { FileText, AlertTriangle, Wrench, MessageCircle, ArrowLeft } from 'lucide-react';
import { DEFAULT_PAGE_COPY } from '@/data/templates/theme-registry';
import { Editable, ElementKind } from '@/components/builder/Editable';
import { PageRenderProps } from './types';

export default function PolicySystemPages({
  pageKey,
  pageCopy,
  isEditorMode = false,
  selectedElKey,
  onSelectElement,
  onNavigatePage,
}: PageRenderProps) {
  const c = { ...(DEFAULT_PAGE_COPY[pageKey] || {}), ...(pageCopy?.[pageKey] || {}) };

  const handleSelect = (elKey: string, label: string, kind: ElementKind) => {
    onSelectElement?.(pageKey, elKey, label, kind);
  };
  const isSel = (elKey: string) => selectedElKey === `${pageKey}:${elKey}`;

  /* =========================================================================
   * 30. 404 NOT FOUND PAGE
   * ========================================================================= */
  if (pageKey === '404') {
    return (
      <section className="sec-pad px-4 sm:px-8 py-14 sm:py-20 max-w-2xl mx-auto w-full text-center">
        <div className="glass-card rounded-3xl p-8 sm:p-12 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <Editable elKey="code" label="Error Code" kind="text" isEditorMode={isEditorMode} isSelected={isSel('code')} onSelect={handleSelect}>
            <span className="text-xs font-black uppercase tracking-widest text-brand block">
              {c.code || 'Error 404'}
            </span>
          </Editable>
          <Editable elKey="title" label="404 Heading" kind="text" isEditorMode={isEditorMode} isSelected={isSel('title')} onSelect={handleSelect}>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900">{c.title || 'Page Not Found'}</h1>
          </Editable>
          <Editable elKey="subtitle" label="404 Message" kind="text" isEditorMode={isEditorMode} isSelected={isSel('subtitle')} onSelect={handleSelect}>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{c.subtitle}</p>
          </Editable>
          <div className="pt-2">
            <Editable elKey="homeBtn" label="Back Button" kind="button" isEditorMode={isEditorMode} isSelected={isSel('homeBtn')} onSelect={handleSelect}>
              <button
                type="button"
                onClick={() => !isEditorMode && onNavigatePage?.('home')}
                className="btn-grad-buy px-6 py-3 rounded-full text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{c.homeBtn || '← Back to Homepage'}</span>
              </button>
            </Editable>
          </div>
        </div>
      </section>
    );
  }

  /* =========================================================================
   * 31. MAINTENANCE / COMING SOON PAGE
   * ========================================================================= */
  if (pageKey === 'maintenance') {
    return (
      <section className="sec-pad px-4 sm:px-8 py-14 sm:py-20 max-w-2xl mx-auto w-full text-center">
        <div className="glass-dark rounded-3xl p-8 sm:p-12 text-white space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/20 text-amber-300 flex items-center justify-center mx-auto">
            <Wrench className="w-8 h-8" />
          </div>
          <Editable elKey="badge" label="Status Badge" kind="text" isEditorMode={isEditorMode} isSelected={isSel('badge')} onSelect={handleSelect}>
            <span className="inline-block px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-extrabold uppercase tracking-wider">
              {c.badge || 'Scheduled Store Upgrade'}
            </span>
          </Editable>
          <Editable elKey="title" label="Heading" kind="text" isEditorMode={isEditorMode} isSelected={isSel('title')} onSelect={handleSelect}>
            <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">{c.title}</h1>
          </Editable>
          <Editable elKey="subtitle" label="Subtitle" kind="text" isEditorMode={isEditorMode} isSelected={isSel('subtitle')} onSelect={handleSelect}>
            <p className="text-xs sm:text-sm text-indigo-100/85 leading-relaxed">{c.subtitle}</p>
          </Editable>
          <div className="pt-2">
            <Editable elKey="whatsappBtn" label="WhatsApp Button" kind="button" isEditorMode={isEditorMode} isSelected={isSel('whatsappBtn')} onSelect={handleSelect}>
              <button
                type="button"
                className="px-6 py-3 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{c.whatsappBtn || 'Order via WhatsApp'}</span>
              </button>
            </Editable>
          </div>
        </div>
      </section>
    );
  }

  /* =========================================================================
   * 22–29. ALL 8 POLICY PAGES
   * ========================================================================= */
  return (
    <section className="sec-pad px-4 sm:px-8 py-6 sm:py-10 max-w-4xl mx-auto w-full">
      <div className="glass-card rounded-3xl p-6 sm:p-10 space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-200/70">
          <div className="w-10 h-10 rounded-xl bg-brand-soft text-brand flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <Editable elKey="title" label="Policy Heading" kind="text" isEditorMode={isEditorMode} isSelected={isSel('title')} onSelect={handleSelect}>
            <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900">
              {c.title || 'Store Policy'}
            </h1>
          </Editable>
        </div>

        <Editable elKey="body" label="Policy Content" kind="text" isEditorMode={isEditorMode} isSelected={isSel('body')} onSelect={handleSelect}>
          <p className="text-xs sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
            {c.body}
          </p>
        </Editable>
      </div>
    </section>
  );
}