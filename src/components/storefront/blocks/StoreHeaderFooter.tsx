// src/components/storefront/blocks/StoreHeaderFooter.tsx
'use client';

import React, { useState } from 'react';
import { Menu, Search, Heart, ShoppingBag, Home, LayoutGrid, ShoppingCart, User } from 'lucide-react';
import { PageKey } from '@/data/templates/theme-registry';

interface HeaderProps {
  storeName: string;
  brandSubtitle?: string;
  cartCount: number;
  onNavigatePage: (page: PageKey) => void;
  onOpenCart: () => void;
  onSearchSubmit?: (query: string) => void;
  isEditorMode?: boolean;
}

export function StoreHeader({
  storeName,
  brandSubtitle = 'Official Storefront',
  cartCount,
  onNavigatePage,
  onOpenCart,
  onSearchSubmit,
}: HeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const handleSearch = () => {
    if (onSearchSubmit) onSearchSubmit(query);
    onNavigatePage('search');
    setSearchOpen(false);
  };

  return (
    <div className="sticky top-0 z-40">
      <nav className="sec-pad bg-white/85 backdrop-blur-xl border-b border-white/70 px-4 sm:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 shadow-2xs">
        <div className="flex items-center gap-2">
          <button
            id="mobile-menu-btn"
            type="button"
            onClick={() => onNavigatePage('shop')}
            className="lg:hidden p-1.5 rounded-xl hover:bg-brand-soft text-slate-800"
          >
            <Menu className="w-5 h-5" />
          </button>
          <button type="button" onClick={() => onNavigatePage('home')} className="flex items-center gap-2 text-left">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl btn-grad-buy text-white font-black text-xs flex items-center justify-center shrink-0">
              {(storeName || 'A').charAt(0).toUpperCase()}
            </div>
            <div>
              <span className="font-extrabold text-sm sm:text-base tracking-tight block leading-none text-slate-900">
                {storeName}
              </span>
              <span className="text-[9px] sm:text-[10px] tracking-widest uppercase block text-brand font-semibold mt-0.5">
                {brandSubtitle}
              </span>
            </div>
          </button>
        </div>

        <div id="desktop-nav-links" className="hidden lg:flex items-center gap-6 bg-white/90 border border-slate-200/70 px-6 py-2 rounded-full text-xs font-semibold text-slate-700">
          <button type="button" onClick={() => onNavigatePage('home')} className="text-brand font-bold">Home</button>
          <button type="button" onClick={() => onNavigatePage('shop')} className="hover:text-brand transition">All Products</button>
          <button type="button" onClick={() => onNavigatePage('category')} className="hover:text-brand transition">Categories</button>
          <button type="button" onClick={() => onNavigatePage('about')} className="hover:text-brand transition">About Us</button>
          <button type="button" onClick={() => onNavigatePage('contact')} className="hover:text-brand transition">Contact</button>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className="p-2 rounded-full bg-white/80 hover:bg-white border border-slate-200/70 text-slate-700 transition"
            title="Search"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigatePage('account')}
            className="hide-on-mobile hidden sm:flex p-2 rounded-full bg-white/80 hover:bg-white border border-slate-200/70 text-slate-700 transition"
            title="Account"
          >
            <Heart className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onOpenCart}
            className="btn-grad-buy text-white px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-full flex items-center gap-1.5 transition"
          >
            <ShoppingBag className="w-4 h-4 text-white" />
            <span className="hide-on-mobile text-xs font-bold hidden sm:inline">Cart</span>
            <span className="bg-white text-brand text-[10px] font-extrabold w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center">
              {cartCount}
            </span>
          </button>
        </div>
      </nav>

      {searchOpen && (
        <div className="bg-white/95 backdrop-blur-xl border-b border-slate-200 px-4 py-2.5">
          <div className="max-w-2xl mx-auto flex items-center gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Search products, categories..."
              className="flex-1 px-4 py-2 rounded-full border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-brand bg-white"
            />
            <button type="button" onClick={handleSearch} className="btn-grad-buy px-4 py-2 rounded-full text-white text-xs font-bold shrink-0">
              Search
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function StoreFooter({
  storeName,
  onNavigatePage,
}: {
  storeName: string;
  onNavigatePage: (page: PageKey) => void;
}) {
  return (
    <>
      <footer className="bg-white/90 backdrop-blur-xl border-t border-slate-200/80 py-8 sm:py-10 px-4 sm:px-8 mt-8">
        <div className="grid-footer max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-6 text-xs">
          <div className="footer-brand space-y-2">
            <strong className="text-base font-extrabold text-slate-900 block">{storeName}</strong>
            <p className="text-slate-500 leading-relaxed">
              Curated collections delivered across all 64 districts of Bangladesh with Cash on Delivery.
            </p>
          </div>

          <div className="footer-links-col space-y-1.5">
            <strong className="text-slate-900 font-bold uppercase tracking-wider text-[11px] block mb-2">Shop &amp; Care</strong>
            <button type="button" onClick={() => onNavigatePage('shop')} className="block text-slate-600 hover:text-brand">All Products</button>
            <button type="button" onClick={() => onNavigatePage('about')} className="block text-slate-600 hover:text-brand">About Us</button>
            <button type="button" onClick={() => onNavigatePage('contact')} className="block text-slate-600 hover:text-brand">Contact Support</button>
            <button type="button" onClick={() => onNavigatePage('tracking')} className="block text-slate-600 hover:text-brand">Track Order</button>
          </div>

          <div className="footer-links-col space-y-1.5">
            <strong className="text-slate-900 font-bold uppercase tracking-wider text-[11px] block mb-2">Policies</strong>
            <button type="button" onClick={() => onNavigatePage('policy-shipping')} className="block text-slate-600 hover:text-brand">Shipping Policy</button>
            <button type="button" onClick={() => onNavigatePage('policy-exchange')} className="block text-slate-600 hover:text-brand">Exchange Policy</button>
            <button type="button" onClick={() => onNavigatePage('policy-refund')} className="block text-slate-600 hover:text-brand">Refund Policy</button>
            <button type="button" onClick={() => onNavigatePage('policy-privacy')} className="block text-slate-600 hover:text-brand">Privacy Policy</button>
          </div>

          <div className="footer-payment space-y-2">
            <strong className="text-slate-900 font-bold uppercase tracking-wider text-[11px] block">Payment Methods</strong>
            <div className="footer-payment-pills flex flex-wrap gap-1.5">
              {['COD', 'bKash', 'Nagad', 'Cards'].map((m) => (
                <span key={m} className="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 font-bold text-slate-700 text-[10px]">
                  {m}
                </span>
              ))}
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom App Nav */}
      <div id="app-bottom-nav" className="hidden sticky bottom-0 z-40 bg-white/95 backdrop-blur-xl border-t border-slate-200 px-4 py-2 justify-around items-center text-[10px] font-bold text-slate-600">
        <button type="button" onClick={() => onNavigatePage('home')} className="flex flex-col items-center gap-0.5 text-brand">
          <Home className="w-4 h-4" /> Home
        </button>
        <button type="button" onClick={() => onNavigatePage('shop')} className="flex flex-col items-center gap-0.5">
          <LayoutGrid className="w-4 h-4" /> Shop
        </button>
        <button type="button" onClick={() => onNavigatePage('cart')} className="flex flex-col items-center gap-0.5">
          <ShoppingCart className="w-4 h-4" /> Cart
        </button>
        <button type="button" onClick={() => onNavigatePage('account')} className="flex flex-col items-center gap-0.5">
          <User className="w-4 h-4" /> Account
        </button>
      </div>
    </>
  );
}