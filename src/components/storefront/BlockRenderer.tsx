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
  primaryColor = '#4f46e5',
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
    <div className="space-y-10 font-sans">
      {activeBlocks.map((block) => {
        const customBg = block.bgColor || undefined;
        const customColor = block.textColor || undefined;
        const paddingClass = block.paddingY || 'py-4';
        const settings = block.settings || {};

        switch (block.type) {
          /* -------------------------------------------------------------
           * 1. HERO SLIDER / HERO BANNER (T01–T05 Glass Dark Style)
           * ------------------------------------------------------------- */
          case 'hero_slider':
          case 'hero-banner': {
            const firstSlide =
              Array.isArray(settings.slides) && settings.slides.length > 0
                ? settings.slides[0]
                : null;
            const heading =
              firstSlide?.title || settings.title || `${storeName} — সেরা দামে ১০০% অরিজিনাল পণ্য`;
            const subheading =
              firstSlide?.subtitle ||
              settings.subtitle ||
              'সারা বাংলাদেশে ক্যাশ অন ডেলিভারি সুবিধায় দ্রুততম সময়ে আপনার পছন্দের পণ্য বুঝে নিন।';
            const badgeText = settings.badge_text || `${storeName} এক্সক্লুসিভ কালেকশন`;
            const buttonText = firstSlide?.button_text || settings.button_text || 'এখনই কিনুন';
            const ctaLink = firstSlide?.link || settings.link || '#products';
            const heroImage =
              firstSlide?.desktop_img ||
              'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80';

            return (
              <section
                key={block.id}
                style={{ backgroundColor: customBg }}
                className={`w-full rounded-3xl ${paddingClass} transition-all`}
              >
                <div className="glass-dark text-white rounded-3xl p-6 sm:p-10 relative overflow-hidden shadow-xl">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                    <div className="md:col-span-7 space-y-4 text-center md:text-left">
                      <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-amber-200 text-xs px-3.5 py-1.5 rounded-full font-bold">
                        <span className="w-2 h-2 rounded-full bg-amber-300 animate-pulse" />
                        <span>{badgeText}</span>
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
                          className="btn-grad-buy px-6 py-3 rounded-xl font-extrabold text-xs text-white"
                        >
                          {buttonText}
                        </Link>
                      </div>
                    </div>

                    <div className="md:col-span-5 flex justify-center">
                      <div className="w-full max-w-xs bg-black/25 p-3 rounded-2xl border border-white/15 shadow-2xl">
                        <div className="h-56 rounded-xl bg-black/30 overflow-hidden relative">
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
           * 2. TAXONOMY / CATEGORY SHOWCASE
           * ------------------------------------------------------------- */
          case 'taxonomy_loop':
          case 'category-showcase': {
            const sectionTitle = settings.title || 'জনপ্রিয় ক্যাটাগরি';
            const limit = Number(settings.limit) || categories.length || 6;
            const visibleCategories = categories.slice(0, limit);

            return (
              <section
                key={block.id}
                style={{ backgroundColor: customBg, color: customColor }}
                className={`glass-card rounded-3xl p-5 sm:p-6 space-y-4 ${paddingClass}`}
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-sm sm:text-base font-black text-brand-dark">
                    {sectionTitle}
                  </h2>
                  <Link href={`/${domain}/shop`} className="text-xs font-bold text-brand hover:underline">
                    সব দেখুন →
                  </Link>
                </div>
                {visibleCategories.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
                    <Link
                      href={`/${domain}`}
                      className={`p-3.5 rounded-2xl border text-center transition ${
                        activeCategory === 'all'
                          ? 'glass-dark text-white border-transparent'
                          : 'bg-brand-soft text-brand-dark border-brand'
                      }`}
                    >
                      <span className="text-xs font-bold">সব ক্যাটাগরি</span>
                    </Link>
                    {visibleCategories.map((cat: any) => (
                      <Link
                        key={cat.id}
                        href={`/${domain}?category=${cat.slug}`}
                        className={`p-3.5 rounded-2xl border text-center transition ${
                          activeCategory === cat.slug
                            ? 'glass-dark text-white border-transparent'
                            : 'bg-brand-soft text-brand-dark border-brand hover:opacity-90'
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
           * 3. FLASH SALE BANNER
           * ------------------------------------------------------------- */
          case 'flash_sale':
            return (
              <section key={block.id} className={paddingClass}>
                <div className="glass-dark text-white rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md">
                  <div className="space-y-1 text-center sm:text-left">
                    <span className="inline-block text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-white/15 text-amber-300">
                      {settings.badge_text || 'বিশেষ ছাড়'}
                    </span>
                    <h2 className="text-base sm:text-lg font-black">
                      ⚡ {settings.title || 'ফ্ল্যাশ ডিল অফার'}
                    </h2>
                    {settings.subtitle && (
                      <p className="text-xs text-white/80">{settings.subtitle}</p>
                    )}
                  </div>
                  <div className="btn-grad-buy px-4 py-2 rounded-xl text-white text-xs font-extrabold font-mono">
                    {settings.duration_hours || 24} ঘণ্টা বাকি
                  </div>
                </div>
              </section>
            );

          /* -------------------------------------------------------------
           * 4. PRODUCT DISPLAY GRID
           * ------------------------------------------------------------- */
          case 'product_grid':
          case 'product-grid': {
            const sectionTitle =
              settings.title || `আমাদের প্রডাক্ট কালেকশন (${products.length})`;
            const limit = Number(settings.limit) || products.length || 12;
            const visibleProducts = products.slice(0, limit);

            return (
              <section
                key={block.id}
                id="products"
                style={{ backgroundColor: customBg, color: customColor }}
                className={`glass-card rounded-3xl p-5 sm:p-6 space-y-4 ${paddingClass}`}
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-sm sm:text-base font-black text-brand-dark">
                    {sectionTitle}
                  </h2>
                  <Link href={`/${domain}/shop`} className="text-xs font-bold text-brand hover:underline">
                    সব প্রোডাক্ট →
                  </Link>
                </div>

                {visibleProducts.length === 0 ? (
                  <div className="bg-white/80 p-8 rounded-2xl border border-brand text-center">
                    <p className="text-xs font-bold text-stone-600">কোনো প্রডাক্ট পাওয়া যায়নি</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {visibleProducts.map((product: any) => {
                      const imgUrl = getProductImageUrl(product);
                      const displayPrice = product.salePrice || product.price || 0;

                      return (
                        <div
                          key={product.id}
                          className="bg-white rounded-2xl border border-brand overflow-hidden shadow-2xs p-3 space-y-3 flex flex-col justify-between"
                        >
                          <div className="space-y-2">
                            <Link
                              href={`/${domain}/${product.slug}`}
                              className="block h-44 rounded-xl bg-brand-soft overflow-hidden relative border border-brand"
                            >
                              {imgUrl ? (
                                <img
                                  src={imgUrl}
                                  alt={product.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-brand font-mono text-xs">
                                  No Image
                                </div>
                              )}
                            </Link>
                            <Link
                              href={`/${domain}/${product.slug}`}
                              className="text-xs font-bold text-brand-dark line-clamp-2 hover:underline block"
                            >
                              {product.title}
                            </Link>
                            <div className="flex items-baseline gap-2">
                              <span className="text-sm font-black text-brand">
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
                            className="btn-grad-buy w-full py-2.5 text-white font-extrabold text-xs rounded-xl cursor-pointer"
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
           * 5. TRUST BADGES
           * ------------------------------------------------------------- */
          case 'trust_badges':
            return (
              <section key={block.id} className={paddingClass}>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
                  {settings.show_cod !== false && (
                    <div className="glass-card p-4 rounded-2xl border border-brand text-xs font-extrabold text-brand-dark">
                      💵 ক্যাশ অন ডেলিভারি সুবিধা
                    </div>
                  )}
                  {settings.show_return !== false && (
                    <div className="glass-card p-4 rounded-2xl border border-brand text-xs font-extrabold text-brand-dark">
                      🔄 ৭ দিনের সহজ রিটার্ন পলিসি
                    </div>
                  )}
                  {settings.show_support !== false && (
                    <div className="glass-card p-4 rounded-2xl border border-brand text-xs font-extrabold text-brand-dark">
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
                className={`glass-card w-full rounded-3xl p-6 sm:p-10 space-y-6 ${paddingClass}`}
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
                        />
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