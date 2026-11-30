// src/components/storefront/BlockRenderer.tsx
'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

type SectionBlock = {
  id: string;
  type: string;
  title?: string;
  enabled?: boolean;
  status?: 'active' | 'inactive';
  bgColor?: string;
  textColor?: string;
  paddingY?: string;
  elements?: any[];
  settings?: Record<string, any>;
};

type BlockRendererProps = {
  blocks?: SectionBlock[];
  domain: string;
  storeName?: string;
  products?: any[];
  categories?: any[];
  activeCategory?: string;
  primaryColor?: string;
};

export default function BlockRenderer({
  blocks = [],
  domain,
  storeName = 'DokanStore',
  products = [],
  categories = [],
  activeCategory = 'all',
  primaryColor = '#8A1538',
}: BlockRendererProps) {
  const router = useRouter();

  const activeBlocks = blocks.filter((b) =>
    b.enabled !== undefined ? b.enabled : b.status === 'active'
  );

  const handleBuyNow = (productId: string) => {
    router.push(`/${domain}/checkout?product=${productId}&qty=1`);
  };

  const getProductImageUrl = (product: any) => {
    if (Array.isArray(product?.images) && product.images.length > 0) {
      const first = product.images[0];
      if (typeof first === 'string') return first;
      if (first?.url) return first.url;
      if (typeof first?.image === 'string') return first.image;
      if (first?.image?.url) return first.image.url;
    }
    return product?.featuredImage || product?.image || '';
  };

  if (!activeBlocks || activeBlocks.length === 0) {
    return null;
  }

  return (
    <div className="space-y-12 font-sans">
      {activeBlocks.map((block) => {
        const customBg = block.bgColor || undefined;
        const customColor = block.textColor || undefined;
        const paddingClass = block.paddingY || 'py-8';
        const settings = block.settings || {};

        switch (block.type) {
          /* -------------------------------------------------------------
           * 1. HERO SLIDER / HERO BANNER (T01-T05 & Legacy)
           * ------------------------------------------------------------- */
          case 'hero_slider':
          case 'hero-banner': {
            const firstSlide =
              Array.isArray(settings.slides) && settings.slides.length > 0
                ? settings.slides[0]
                : null;
            const heading =
              settings.title ||
              firstSlide?.title ||
              `${storeName} — সেরা দামে ১০০% অরিজিনাল পণ্য`;
            const subheading =
              settings.subtitle ||
              firstSlide?.subtitle ||
              'সারা বাংলাদেশে ক্যাশ অন ডেলিভারি সুবিধায় দ্রুততম সময়ে আপনার পছন্দের পণ্য বুঝে নিন।';
            const buttonText =
              settings.button_text || firstSlide?.button_text || '🛍️ কালেকশন দেখুন';
            const ctaLink = settings.link || firstSlide?.link || '#products';
            const heroImage =
              settings.desktop_img ||
              firstSlide?.desktop_img ||
              'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80';

            return (
              <section
                key={block.id}
                style={{ backgroundColor: customBg }}
                className={`w-full rounded-3xl ${paddingClass} transition-all`}
              >
                <div
                  style={{ background: 'var(--glass-dark-bg, #0f172a)' }}
                  className="text-white rounded-3xl p-6 sm:p-10 relative overflow-hidden shadow-xl border border-white/10"
                >
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                    <div className="md:col-span-7 space-y-4 text-center md:text-left">
                      <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-white/90 text-xs px-3.5 py-1.5 rounded-full font-bold">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                        <span>{storeName} এক্সক্লুসিভ কালেকশন</span>
                      </div>

                      <h1 className="text-2xl sm:text-4xl font-black leading-tight tracking-tight">
                        {heading}
                      </h1>
                      <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-lg">
                        {subheading}
                      </p>
                      <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-2">
                        <Link
                          href={
                            ctaLink.startsWith('/')
                              ? `/${domain}${ctaLink === '/' ? '' : ctaLink}`
                              : ctaLink
                          }
                          style={{ background: `var(--btn-grad, ${primaryColor})` }}
                          className="px-6 py-3 rounded-xl font-extrabold text-xs text-white shadow-lg transition hover:opacity-90"
                        >
                          {buttonText}
                        </Link>
                      </div>
                    </div>

                    <div className="md:col-span-5 flex justify-center">
                      <div className="w-full max-w-xs bg-black/25 p-3 rounded-2xl border border-white/15 shadow-2xl">
                        <div className="h-56 rounded-xl bg-stone-800 overflow-hidden relative">
                          <img
                            src={heroImage}
                            alt={heading}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          /* -------------------------------------------------------------
           * 2. TAXONOMY / CATEGORY SHOWCASE (T01-T05 & Legacy)
           * ------------------------------------------------------------- */
          case 'taxonomy_loop':
          case 'category-showcase': {
            const sectionTitle = settings.title || '📂 ক্যাটাগরি অনুযায়ী প্রডাক্ট খুঁজুন';
            const limit = Number(settings.limit) || categories.length || 6;
            const visibleCategories = categories.slice(0, limit);
            const cardRadius = settings.shape === 'circle' ? 'rounded-full' : 'rounded-2xl';

            return (
              <section
                key={block.id}
                style={{ backgroundColor: customBg, color: customColor }}
                className={`space-y-4 rounded-3xl ${paddingClass}`}
              >
                <h2 className="text-sm sm:text-base font-extrabold">{sectionTitle}</h2>
                {visibleCategories.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
                    <Link
                      href={`/${domain}`}
                      className={`p-3.5 ${cardRadius} border text-center transition ${
                        activeCategory === 'all'
                          ? 'bg-stone-900 text-white border-stone-900'
                          : 'bg-white text-stone-800 border-stone-200'
                      }`}
                    >
                      <span className="text-xs font-bold">সব ক্যাটাগরি</span>
                    </Link>
                    {visibleCategories.map((cat: any) => (
                      <Link
                        key={cat.id}
                        href={`/${domain}?category=${cat.slug}`}
                        className={`p-3.5 ${cardRadius} border text-center transition ${
                          activeCategory === cat.slug
                            ? 'bg-stone-900 text-white border-stone-900'
                            : 'bg-white text-stone-800 border-stone-200'
                        }`}
                      >
                        <span className="text-xs font-bold line-clamp-1">{cat.name}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </section>
            );
          }

          /* -------------------------------------------------------------
           * 3. FLASH SALE BANNER (T01-T05)
           * ------------------------------------------------------------- */
          case 'flash_sale':
            return (
              <section key={block.id} className={paddingClass}>
                <div
                  style={{
                    backgroundColor: 'var(--brand-soft, #fff1f2)',
                    borderColor: 'var(--brand-border, #fecdd3)',
                  }}
                  className="border rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4"
                >
                  <div className="space-y-1 text-center sm:text-left">
                    <h2 style={{ color: primaryColor }} className="text-base sm:text-lg font-black">
                      ⚡ {settings.title || 'ফ্ল্যাশ ডিল অফার'}
                    </h2>
                    <p className="text-xs font-bold text-stone-700">
                      {settings.badge_text || '৫০% পর্যন্ত ছাড় সীমিত সময়ের জন্য!'}
                    </p>
                  </div>
                  <div
                    style={{ background: `var(--btn-grad, ${primaryColor})` }}
                    className="px-4 py-2 rounded-xl text-white text-xs font-extrabold font-mono"
                  >
                    {settings.duration_hours || 24} ঘণ্টা বাকি
                  </div>
                </div>
              </section>
            );

          /* -------------------------------------------------------------
           * 4. PRODUCT DISPLAY GRID (T01-T05 & Legacy)
           * ------------------------------------------------------------- */
          case 'product_grid':
          case 'product-grid': {
            const sectionTitle =
              settings.title || `🛍️ আমাদের প্রডাক্ট কালেকশন (${products.length})`;
            const limit = Number(settings.limit) || products.length || 12;
            const visibleProducts = products.slice(0, limit);
            const gridColsClass =
              Number(settings.columns) === 3
                ? 'grid-cols-2 sm:grid-cols-3'
                : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4';

            return (
              <section
                key={block.id}
                id="products"
                style={{ backgroundColor: customBg, color: customColor }}
                className={`space-y-4 rounded-3xl ${paddingClass}`}
              >
                <h2 className="text-sm sm:text-base font-extrabold">{sectionTitle}</h2>
                {visibleProducts.length === 0 ? (
                  <div className="bg-white p-8 rounded-2xl border border-stone-200 text-center">
                    <p className="text-xs font-bold text-stone-600">কোনো প্রডাক্ট পাওয়া যায়নি</p>
                  </div>
                ) : (
                  <div className={`grid ${gridColsClass} gap-4`}>
                    {visibleProducts.map((product: any) => {
                      const imgUrl = getProductImageUrl(product);
                      const displayPrice = product.salePrice || product.price || 0;

                      return (
                        <div
                          key={product.id}
                          className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-2xs p-3 space-y-3 flex flex-col justify-between"
                        >
                          <div className="space-y-2">
                            <div className="h-44 rounded-xl bg-stone-100 overflow-hidden relative border border-stone-100">
                              {imgUrl ? (
                                <img
                                  src={imgUrl}
                                  alt={product.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-stone-400 font-mono text-xs">
                                  No Image
                                </div>
                              )}
                            </div>
                            <h3 className="text-xs font-bold text-stone-900 line-clamp-2">
                              {product.title}
                            </h3>
                            <div className="flex items-baseline gap-2">
                              <span style={{ color: primaryColor }} className="text-sm font-black">
                                ৳ {displayPrice}
                              </span>
                              {product.salePrice && product.price > product.salePrice && (
                                <span className="text-[11px] text-stone-400 line-through">
                                  ৳ {product.price}
                                </span>
                              )}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleBuyNow(product.id)}
                            style={{ background: `var(--btn-grad, ${primaryColor})` }}
                            className="w-full py-2.5 text-white font-extrabold text-xs rounded-xl shadow-2xs transition hover:opacity-90 cursor-pointer"
                          >
                            অর্ডার করুন
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          }

          /* -------------------------------------------------------------
           * 5. TRUST BADGES (T01-T05)
           * ------------------------------------------------------------- */
          case 'trust_badges':
            return (
              <section key={block.id} className={paddingClass}>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
                  {settings.show_cod !== false && (
                    <div className="p-4 bg-white rounded-2xl border border-stone-200 text-xs font-extrabold text-stone-800 shadow-2xs">
                      💵 ক্যাশ অন ডেলিভারি সুবিধা
                    </div>
                  )}
                  {settings.show_return !== false && (
                    <div className="p-4 bg-white rounded-2xl border border-stone-200 text-xs font-extrabold text-stone-800 shadow-2xs">
                      🔄 ৭ দিনের সহজ রিটার্ন পলিসি
                    </div>
                  )}
                  {settings.show_support !== false && (
                    <div className="p-4 bg-white rounded-2xl border border-stone-200 text-xs font-extrabold text-stone-800 shadow-2xs">
                      🚚 সারা বাংলাদেশে দ্রুত ডেলিভারি
                    </div>
                  )}
                </div>
              </section>
            );

          /* -------------------------------------------------------------
           * 6. FLEXIBLE BLANK SECTION ENGINE (Legacy)
           * ------------------------------------------------------------- */
          case 'blank-section':
            return (
              <section
                key={block.id}
                style={{ backgroundColor: customBg, color: customColor }}
                className={`w-full rounded-3xl p-6 sm:p-10 border border-stone-200/80 shadow-2xs space-y-6 ${paddingClass}`}
              >
                {(block.elements || []).map((el: any) => {
                  const alignClass =
                    el.alignment === 'left'
                      ? 'text-left'
                      : el.alignment === 'right'
                      ? 'text-right'
                      : 'text-center';

                  if (el.type === 'heading') {
                    return (
                      <h2
                        key={el.id}
                        style={{ color: el.textColor || customColor }}
                        className={`font-black text-xl sm:text-3xl ${alignClass}`}
                      >
                        {el.content}
                      </h2>
                    );
                  }

                  if (el.type === 'text') {
                    return (
                      <p
                        key={el.id}
                        style={{ color: el.textColor || customColor }}
                        className={`text-xs sm:text-sm leading-relaxed max-w-3xl mx-auto ${alignClass}`}
                      >
                        {el.content}
                      </p>
                    );
                  }

                  if (el.type === 'image') {
                    return (
                      <div key={el.id} className={`flex justify-center ${alignClass}`}>
                        <img
                          src={el.content}
                          alt="Custom Section"
                          className="max-w-full h-auto rounded-2xl shadow-md"
                        />
                      </div>
                    );
                  }

                  if (el.type === 'button') {
                    return (
                      <div key={el.id} className={`flex justify-center ${alignClass}`}>
                        <Link
                          href={el.url || '/#products'}
                          style={{
                            backgroundColor: el.btnBg || primaryColor,
                            color: el.btnTextColor || '#ffffff',
                          }}
                          className="px-6 py-3 rounded-xl font-extrabold text-xs shadow-md transition hover:opacity-90"
                        >
                          {el.content}
                        </Link>
                      </div>
                    );
                  }

                  if (el.type === 'video') {
                    return (
                      <div
                        key={el.id}
                        className="max-w-2xl mx-auto aspect-video rounded-2xl overflow-hidden shadow-lg border border-stone-200"
                      >
                        <iframe
                          src={el.content}
                          className="w-full h-full"
                          allowFullScreen
                          title="Video Embed"
                        ></iframe>
                      </div>
                    );
                  }

                  return null;
                })}
              </section>
            );

          default:
            return null;
        }
      })}
    </div>
  );
}