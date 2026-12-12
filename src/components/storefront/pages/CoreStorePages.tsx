// src/components/storefront/pages/CoreStorePages.tsx
'use client';

import React, { useState } from 'react';
import {
  Star,
  ShoppingCart,
  Zap,
  ShieldCheck,
  Truck,
  RefreshCw,
  Phone,
  Mail,
  MapPin,
  Send,
  CheckCircle2,
  Award,
  Users,
} from 'lucide-react';
import { DEFAULT_PAGE_COPY } from '@/data/templates/theme-registry';
import { Editable, ElementKind } from '@/components/builder/Editable';
import { PageRenderProps } from './types';

export default function CoreStorePages({
  pageKey,
  pageCopy,
  isEditorMode = false,
  selectedElKey,
  onSelectElement,
  onNavigatePage,
  selectedProduct,
  onAddToCart,
  onBuyNow,
}: PageRenderProps) {
  const c = { ...(DEFAULT_PAGE_COPY[pageKey] || {}), ...(pageCopy?.[pageKey] || {}) };
  const [selectedSize, setSelectedSize] = useState('L');
  const [qty, setQty] = useState(1);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [contactSent, setContactSent] = useState(false);

  const handleSelect = (elKey: string, label: string, kind: ElementKind) => {
    onSelectElement?.(pageKey, elKey, label, kind);
  };
  const isSel = (elKey: string) => selectedElKey === `${pageKey}:${elKey}`;

  /* =========================================================================
   * 02. SINGLE PRODUCT DETAILS
   * ========================================================================= */
  if (pageKey === 'product') {
    const fallbackImg =
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85';

    const galleryImgs: string[] = [];
    if (selectedProduct?.img) galleryImgs.push(selectedProduct.img);
    if (selectedProduct?.image) galleryImgs.push(selectedProduct.image);
    if (Array.isArray(selectedProduct?.images)) {
      selectedProduct.images.forEach((im: any) => {
        const u = im?.image?.url || im?.url;
        if (u && !galleryImgs.includes(u)) galleryImgs.push(u);
      });
    }
    if (galleryImgs.length === 0) galleryImgs.push(fallbackImg);

    const activeImg = galleryImgs.at(activeImgIdx) || galleryImgs.at(0) || fallbackImg;
    const prodId = String(selectedProduct?.id || 'p_single');
    const prodTitle = selectedProduct?.title || selectedProduct?.name || c.title || '240 GSM Heavyweight Supima Crew-Neck Tee';
    const prodPrice = Number(
      selectedProduct?.salePrice ||
        selectedProduct?.price ||
        selectedProduct?.pricing?.salePrice ||
        selectedProduct?.pricing?.regularPrice ||
        String(c.price || '950').replace(/,/g, '')
    ) || 950;
    const prodOldPrice = Number(
      selectedProduct?.regularPrice ||
        selectedProduct?.oldPrice ||
        selectedProduct?.pricing?.regularPrice ||
        String(c.oldPrice || '1250').replace(/,/g, '')
    ) || 0;
    const prodCategory =
      typeof selectedProduct?.category === 'object'
        ? selectedProduct?.category?.name
        : selectedProduct?.category || c.badge || 'FEATURED';
    const prodSku = selectedProduct?.sku || selectedProduct?.inventory?.sku || c.sku || 'SKU: AT-240';

    return (
      <section className="sec-pad px-4 sm:px-8 py-6 sm:py-10 max-w-7xl mx-auto w-full">
        <div className="glass-card rounded-2xl sm:rounded-3xl p-4 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
          {/* Gallery */}
          <div className="lg:col-span-6 space-y-3">
            <div className="aspect-square rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80">
              <img src={activeImg} alt={prodTitle} className="w-full h-full object-cover" />
            </div>
            {galleryImgs.length > 1 && (
              <div className="grid grid-cols-4 gap-2.5">
                {galleryImgs.slice(0, 4).map((src, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImgIdx(idx)}
                    className={`aspect-square rounded-xl overflow-hidden border-2 cursor-pointer ${
                      activeImgIdx === idx ? 'border-brand' : 'border-transparent opacity-70'
                    }`}
                  >
                    <img src={src} alt="Thumbnail" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="lg:col-span-6 space-y-4 sm:space-y-5">
            <div className="flex items-center justify-between gap-2">
              <Editable
                elKey="badge"
                label="Category Badge"
                kind="text"
                isEditorMode={isEditorMode}
                isSelected={isSel('badge')}
                onSelect={handleSelect}
              >
                <span className="px-3 py-1 rounded-full bg-brand-soft text-brand text-[11px] font-extrabold uppercase tracking-wider">
                  {prodCategory}
                </span>
              </Editable>
              <Editable
                elKey="sku"
                label="SKU"
                kind="text"
                isEditorMode={isEditorMode}
                isSelected={isSel('sku')}
                onSelect={handleSelect}
              >
                <span className="text-xs font-bold text-slate-500">{prodSku}</span>
              </Editable>
            </div>

            <Editable
              elKey="title"
              label="Product Title"
              kind="text"
              isEditorMode={isEditorMode}
              isSelected={isSel('title')}
              onSelect={handleSelect}
            >
              <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
                {prodTitle}
              </h1>
            </Editable>

            <div className="flex items-center gap-3 text-xs">
              <div className="flex items-center gap-0.5 text-amber-400">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
              <span className="font-bold text-slate-700">4.9 (Verified Reviews)</span>
              <span className="text-emerald-600 font-bold">● In Stock</span>
            </div>

            <div className="flex items-baseline gap-3 py-2 border-y border-slate-200/70">
              <Editable
                elKey="price"
                label="Sale Price"
                kind="text"
                isEditorMode={isEditorMode}
                isSelected={isSel('price')}
                onSelect={handleSelect}
              >
                <span className="text-2xl sm:text-3xl font-black text-brand">
                  ৳ {prodPrice.toLocaleString()}
                </span>
              </Editable>
              {prodOldPrice > prodPrice && (
                <Editable
                  elKey="oldPrice"
                  label="Regular Price"
                  kind="text"
                  isEditorMode={isEditorMode}
                  isSelected={isSel('oldPrice')}
                  onSelect={handleSelect}
                >
                  <span className="text-sm sm:text-base text-slate-400 line-through">
                    ৳ {prodOldPrice.toLocaleString()}
                  </span>
                </Editable>
              )}
              {prodOldPrice > prodPrice && (
                <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 text-xs font-extrabold">
                  -{Math.round(((prodOldPrice - prodPrice) / prodOldPrice) * 100)}%
                </span>
              )}
            </div>

            {selectedProduct?.description && (
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {selectedProduct.description}
              </p>
            )}

            {/* Size Picker */}
            <div className="space-y-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700 block">
                Select Size / Variant: <strong className="text-brand">{selectedSize}</strong>
              </span>
              <div className="flex flex-wrap gap-2">
                {['S', 'M', 'L', 'XL', 'XXL'].map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`w-11 h-10 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                      selectedSize === sz
                        ? 'btn-grad-buy text-white border-transparent shadow-sm'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-brand'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity & Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="flex items-center border border-slate-200 rounded-full bg-white px-2 h-11">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 font-bold text-slate-700 cursor-pointer"
                >
                  −
                </button>
                <span className="w-8 text-center text-sm font-extrabold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="w-8 h-8 font-bold text-slate-700 cursor-pointer"
                >
                  +
                </button>
              </div>

              <Editable
                elKey="cartBtnText"
                label="Add to Cart Button"
                kind="button"
                isEditorMode={isEditorMode}
                isSelected={isSel('cartBtnText')}
                onSelect={handleSelect}
                className="flex-1 min-w-[140px]"
              >
                <button
                  type="button"
                  onClick={() =>
                    !isEditorMode &&
                    onAddToCart?.({
                      id: prodId,
                      title: prodTitle,
                      price: prodPrice,
                      image: activeImg,
                      quantity: qty,
                      variantLabel: selectedSize,
                    })
                  }
                  className="w-full h-11 rounded-full bg-brand-soft border border-brand text-brand font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 hover:opacity-90 transition cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>{c.cartBtnText || 'Add to Cart'}</span>
                </button>
              </Editable>

              <Editable
                elKey="buyBtnText"
                label="Order Now Button"
                kind="button"
                isEditorMode={isEditorMode}
                isSelected={isSel('buyBtnText')}
                onSelect={handleSelect}
                className="flex-1 min-w-[140px]"
              >
                <button
                  type="button"
                  onClick={() =>
                    !isEditorMode &&
                    (onBuyNow
                      ? onBuyNow({
                          id: prodId,
                          title: prodTitle,
                          price: prodPrice,
                          image: activeImg,
                          quantity: qty,
                          variantLabel: selectedSize,
                        })
                      : onNavigatePage?.('checkout'))
                  }
                  className="w-full h-11 rounded-full btn-grad-buy text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  <Zap className="w-4 h-4" />
                  <span>{c.buyBtnText || 'ORDER NOW'}</span>
                </button>
              </Editable>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-200/70 text-[11px] font-bold text-slate-600">
              <div className="flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-brand shrink-0" /> 24-48h Delivery
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-brand shrink-0" /> Open-Box COD
              </div>
              <div className="flex items-center gap-1.5">
                <RefreshCw className="w-4 h-4 text-brand shrink-0" /> 7-Day Exchange
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  /* =========================================================================
   * 03. ABOUT US PAGE
   * ========================================================================= */
  if (pageKey === 'about') {
    return (
      <section className="sec-pad px-4 sm:px-8 py-6 sm:py-10 max-w-6xl mx-auto w-full space-y-8">
        <div className="glass-card rounded-3xl p-6 sm:p-10 text-center space-y-4">
          <Editable
            elKey="badge"
            label="Top Badge"
            kind="text"
            isEditorMode={isEditorMode}
            isSelected={isSel('badge')}
            onSelect={handleSelect}
          >
            <span className="inline-block px-3.5 py-1 rounded-full bg-brand-soft text-brand text-xs font-extrabold uppercase tracking-wider">
              {c.badge || 'Our Story & Philosophy'}
            </span>
          </Editable>
          <Editable
            elKey="title"
            label="Page Heading"
            kind="text"
            isEditorMode={isEditorMode}
            isSelected={isSel('title')}
            onSelect={handleSelect}
          >
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 max-w-3xl mx-auto leading-tight">
              {c.title || 'Redefining Everyday Menswear & Essentials in Bangladesh'}
            </h1>
          </Editable>
          <Editable
            elKey="subtitle"
            label="Subtitle"
            kind="text"
            isEditorMode={isEditorMode}
            isSelected={isSel('subtitle')}
            onSelect={handleSelect}
          >
            <p className="text-xs sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
              {c.subtitle}
            </p>
          </Editable>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { icon: Users, stat: '18,500+', label: 'Happy Customers Nationwide' },
            { icon: Award, stat: '100% QC', label: 'Export-Grade Inspection' },
            { icon: Truck, stat: '64 Districts', label: 'Fast Cash on Delivery' },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="glass-card rounded-2xl p-6 text-center space-y-2">
                <div className="w-11 h-11 rounded-xl bg-brand-soft text-brand flex items-center justify-center mx-auto">
                  <Icon className="w-5 h-5" />
                </div>
                <strong className="text-2xl font-black text-slate-900 block">{item.stat}</strong>
                <span className="text-xs font-semibold text-slate-500 block">{item.label}</span>
              </div>
            );
          })}
        </div>

        <div className="glass-card rounded-3xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 space-y-3">
            <Editable
              elKey="storyHeading"
              label="Story Heading"
              kind="text"
              isEditorMode={isEditorMode}
              isSelected={isSel('storyHeading')}
              onSelect={handleSelect}
            >
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                {c.storyHeading || 'From Raw Combed Cotton to Tailored Perfection'}
              </h2>
            </Editable>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Every piece in our collection goes through fabric weight verification, color-lock wash testing, and reinforced stitching checks before reaching your doorstep.
            </p>
          </div>
          <div className="lg:col-span-6 glass-dark rounded-2xl p-6 text-white space-y-4">
            <Editable
              elKey="ctaHeading"
              label="CTA Heading"
              kind="text"
              isEditorMode={isEditorMode}
              isSelected={isSel('ctaHeading')}
              onSelect={handleSelect}
            >
              <h3 className="text-lg sm:text-xl font-extrabold">
                {c.ctaHeading || 'Ready to Upgrade Your Everyday Wardrobe?'}
              </h3>
            </Editable>
            <Editable
              elKey="ctaBtn"
              label="CTA Button"
              kind="button"
              isEditorMode={isEditorMode}
              isSelected={isSel('ctaBtn')}
              onSelect={handleSelect}
            >
              <button
                type="button"
                onClick={() => !isEditorMode && onNavigatePage?.('shop')}
                className="btn-grad-buy px-6 py-2.5 rounded-full text-white font-bold text-xs sm:text-sm cursor-pointer"
              >
                {c.ctaBtn || 'Browse All Products'}
              </button>
            </Editable>
          </div>
        </div>
      </section>
    );
  }

  /* =========================================================================
   * 04. CONTACT US PAGE
   * ========================================================================= */
  return (
    <section className="sec-pad px-4 sm:px-8 py-6 sm:py-10 max-w-6xl mx-auto w-full space-y-6">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <Editable
          elKey="badge"
          label="Top Badge"
          kind="text"
          isEditorMode={isEditorMode}
          isSelected={isSel('badge')}
          onSelect={handleSelect}
        >
          <span className="inline-block px-3.5 py-1 rounded-full bg-brand-soft text-brand text-xs font-extrabold uppercase">
            {c.badge || '24/7 Customer Assistance'}
          </span>
        </Editable>
        <Editable
          elKey="title"
          label="Page Heading"
          kind="text"
          isEditorMode={isEditorMode}
          isSelected={isSel('title')}
          onSelect={handleSelect}
        >
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900">
            {c.title || 'Get in Touch With Us'}
          </h1>
        </Editable>
        <Editable
          elKey="subtitle"
          label="Subtitle"
          kind="text"
          isEditorMode={isEditorMode}
          isSelected={isSel('subtitle')}
          onSelect={handleSelect}
        >
          <p className="text-xs sm:text-sm text-slate-600">{c.subtitle}</p>
        </Editable>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <div className="glass-card rounded-2xl p-5 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-brand-soft text-brand flex items-center justify-center shrink-0">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <strong className="text-xs font-extrabold uppercase text-slate-500 block">
                Hotline &amp; WhatsApp
              </strong>
              <Editable
                elKey="phone"
                label="Phone Number"
                kind="text"
                isEditorMode={isEditorMode}
                isSelected={isSel('phone')}
                onSelect={handleSelect}
              >
                <span className="text-sm font-bold text-slate-900">
                  {c.phone || '+880 1700-000000'}
                </span>
              </Editable>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-brand-soft text-brand flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <strong className="text-xs font-extrabold uppercase text-slate-500 block">
                Email Support
              </strong>
              <Editable
                elKey="email"
                label="Support Email"
                kind="text"
                isEditorMode={isEditorMode}
                isSelected={isSel('email')}
                onSelect={handleSelect}
              >
                <span className="text-sm font-bold text-slate-900">
                  {c.email || 'support@aurathreads.com'}
                </span>
              </Editable>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-brand-soft text-brand flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <strong className="text-xs font-extrabold uppercase text-slate-500 block">
                Studio Address
              </strong>
              <Editable
                elKey="address"
                label="Office Address"
                kind="text"
                isEditorMode={isEditorMode}
                isSelected={isSel('address')}
                onSelect={handleSelect}
              >
                <span className="text-xs sm:text-sm font-semibold text-slate-800">{c.address}</span>
              </Editable>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 glass-card rounded-2xl p-6 sm:p-8 space-y-4">
          {contactSent ? (
            <div className="py-10 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
              <strong className="text-base font-extrabold text-slate-900 block">
                Message Received!
              </strong>
              <p className="text-xs text-slate-500">Our support team will reach out shortly.</p>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!isEditorMode) setContactSent(true);
              }}
              className="space-y-3.5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <input
                  type="text"
                  required
                  placeholder="Your Full Name"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone Number (01XXX...)"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm"
                />
              </div>
              <input
                type="text"
                placeholder="Subject / Order ID (Optional)"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm"
              />
              <textarea
                rows={4}
                required
                placeholder="Write your message here..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm"
              />
              <Editable
                elKey="formBtn"
                label="Submit Button"
                kind="button"
                isEditorMode={isEditorMode}
                isSelected={isSel('formBtn')}
                onSelect={handleSelect}
              >
                <button
                  type="submit"
                  className="btn-grad-buy px-6 py-3 rounded-full text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{c.formBtn || 'Send Message'}</span>
                </button>
              </Editable>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}