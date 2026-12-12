// src/components/storefront/blocks/StoreHeaderFooter.tsx
'use client';

import React, { useState } from 'react';
import {
  Menu,
  Search,
  ShoppingBag,
  Home,
  LayoutGrid,
  ShoppingCart,
  User,
  X,
  Phone,
  Mail,
  MapPin,
} from 'lucide-react';
import { PageKey } from '@/data/templates/theme-registry';

export type HeaderNavLink = {
  label: string;
  pageKey?: string;
  url?: string;
};

interface HeaderProps {
  storeName: string;
  brandLogo?: string;
  brandSubtitle?: string;
  showAnnouncement?: boolean;
  announcementText?: string;
  announcementBg?: string;
  announcementTextColor?: string;
  stickyHeader?: boolean;
  headerLayout?: 'layout-1' | 'layout-2' | 'layout-3' | string;
  showSearchBar?: boolean;
  showCartIcon?: boolean;
  helplinePhone?: string;
  headerLinks?: HeaderNavLink[];
  showTrackOrder?: boolean;
  cartCount: number;
  onNavigatePage: (page: PageKey) => void;
  onOpenCart: () => void;
  onSearchSubmit?: (query: string) => void;
  isEditorMode?: boolean;
}

function resolveNavTarget(lnk: HeaderNavLink): {
  type: 'page' | 'external';
  pageKey?: PageKey;
  href?: string;
} {
  if (lnk.pageKey) {
    return { type: 'page', pageKey: lnk.pageKey as PageKey };
  }
  const url = (lnk.url || '/').trim();
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return { type: 'external', href: url };
  }
  const normalized = url.toLowerCase();
  if (normalized === '/' || normalized === '/home') return { type: 'page', pageKey: 'home' };
  if (normalized.includes('#products') || normalized === '/shop') return { type: 'page', pageKey: 'shop' };
  if (normalized.includes('about')) return { type: 'page', pageKey: 'about' };
  if (normalized.includes('contact')) return { type: 'page', pageKey: 'contact' };
  if (normalized.includes('track')) return { type: 'page', pageKey: 'tracking' };
  if (normalized.includes('privacy')) return { type: 'page', pageKey: 'policy-privacy' };
  if (normalized.includes('return') || normalized.includes('refund')) {
    return { type: 'page', pageKey: 'policy-refund' };
  }
  if (normalized.includes('exchange')) return { type: 'page', pageKey: 'policy-exchange' };
  if (normalized.includes('shipping')) return { type: 'page', pageKey: 'policy-shipping' };
  if (normalized.includes('terms')) return { type: 'page', pageKey: 'policy-terms' as PageKey };
  return { type: 'page', pageKey: 'shop' };
}

export function StoreHeader({
  storeName,
  brandLogo,
  brandSubtitle = 'Official Storefront',
  showAnnouncement = false,
  announcementText = '',
  announcementBg = '#0f172a',
  announcementTextColor = '#ffffff',
  stickyHeader = true,
  headerLayout = 'layout-1',
  showSearchBar = true,
  showCartIcon = true,
  helplinePhone = '',
  headerLinks,
  showTrackOrder = true,
  cartCount,
  onNavigatePage,
  onOpenCart,
  onSearchSubmit,
}: HeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [query, setQuery] = useState('');

  const handleSearch = () => {
    if (onSearchSubmit) onSearchSubmit(query);
    onNavigatePage('search');
    setSearchOpen(false);
  };

  const navLinks: HeaderNavLink[] =
    Array.isArray(headerLinks) && headerLinks.length > 0
      ? headerLinks
      : [
          { label: 'Home', pageKey: 'home' },
          { label: 'All Products', pageKey: 'shop' },
          { label: 'Categories', pageKey: 'category' },
          { label: 'About Us', pageKey: 'about' },
          { label: 'Contact', pageKey: 'contact' },
        ];

  const renderBrandBlock = (centered = false) => (
    <button
      type="button"
      onClick={() => onNavigatePage('home')}
      className={`flex items-center gap-2.5 min-w-0 cursor-pointer ${
        centered ? 'justify-center text-center' : 'text-left'
      }`}
    >
      {brandLogo ? (
        <img
          src={brandLogo}
          alt={storeName}
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl object-cover border border-slate-200 shrink-0"
        />
      ) : (
        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl btn-grad-buy text-white font-black text-xs flex items-center justify-center shrink-0">
          {(storeName || 'A').charAt(0).toUpperCase()}
        </div>
      )}
      <div className="min-w-0">
        <span className="font-extrabold text-sm sm:text-base tracking-tight block leading-none text-slate-900 truncate">
          {storeName}
        </span>
        <span className="text-[9px] sm:text-[10px] tracking-widest uppercase block text-brand font-semibold mt-0.5 truncate">
          {brandSubtitle}
        </span>
      </div>
    </button>
  );

  const renderNavLinkItem = (lnk: HeaderNavLink, idx: number, isMobile = false) => {
    const target = resolveNavTarget(lnk);
    const cls = isMobile
      ? 'block w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-slate-800 hover:bg-slate-100 cursor-pointer'
      : 'hover:text-brand transition cursor-pointer whitespace-nowrap';

    if (target.type === 'external' && target.href) {
      return (
        <a
          key={`${lnk.label}-${idx}`}
          href={target.href}
          target="_blank"
          rel="noreferrer"
          onClick={() => isMobile && setMobileMenuOpen(false)}
          className={cls}
        >
          {lnk.label}
        </a>
      );
    }

    return (
      <button
        key={`${lnk.label}-${idx}`}
        type="button"
        onClick={() => {
          onNavigatePage(target.pageKey || 'home');
          if (isMobile) setMobileMenuOpen(false);
        }}
        className={cls}
      >
        {lnk.label}
      </button>
    );
  };

  const renderActionButtons = () => (
    <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
      {headerLayout === 'layout-3' && helplinePhone && (
        <a
          href={`tel:${helplinePhone}`}
          className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-700 hover:text-brand"
        >
          <Phone className="w-3.5 h-3.5" />
          <span>{helplinePhone}</span>
        </a>
      )}
      {showSearchBar && (
        <button
          type="button"
          onClick={() => setSearchOpen((v) => !v)}
          className="p-2 rounded-full bg-white/80 hover:bg-white border border-slate-200/70 text-slate-700 transition cursor-pointer"
          title="Search"
        >
          <Search className="w-4 h-4" />
        </button>
      )}
      <button
        type="button"
        onClick={() => onNavigatePage('account')}
        className="hidden sm:flex p-2 rounded-full bg-white/80 hover:bg-white border border-slate-200/70 text-slate-700 transition cursor-pointer"
        title="Customer Account"
      >
        <User className="w-4 h-4" />
      </button>
      {showCartIcon && (
        <button
          type="button"
          onClick={onOpenCart}
          className="btn-grad-buy text-white px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-full flex items-center gap-1.5 transition cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4 text-white" />
          <span className="text-xs font-bold hidden sm:inline">Cart</span>
          <span className="bg-white text-brand text-[10px] font-extrabold w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center">
            {cartCount}
          </span>
        </button>
      )}
    </div>
  );

  return (
    <div className={stickyHeader ? 'sticky top-0 z-40' : 'relative z-40'}>
      {showAnnouncement && announcementText && (
        <div
          style={{ backgroundColor: announcementBg, color: announcementTextColor }}
          className="text-[11px] font-bold text-center py-1.5 px-4 tracking-wide"
        >
          {announcementText}
        </div>
      )}

      {headerLayout === 'layout-2' ? (
        <header className="bg-white/95 backdrop-blur-xl border-b border-slate-200/80 shadow-2xs">
          <div className="sec-pad px-4 sm:px-8 h-14 sm:h-16 flex items-center justify-between gap-2">
            <button
              id="mobile-menu-btn"
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-1.5 rounded-xl hover:bg-brand-soft text-slate-800 cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="hidden lg:block w-24" />
            {renderBrandBlock(true)}
            {renderActionButtons()}
          </div>
          <div className="hidden lg:flex items-center justify-center gap-7 border-t border-slate-100 py-2 px-6 text-xs font-semibold text-slate-700 bg-slate-50/70">
            {navLinks.map((lnk, idx) => renderNavLinkItem(lnk, idx))}
            {showTrackOrder && (
              <button
                type="button"
                onClick={() => onNavigatePage('tracking')}
                className="hover:text-brand transition cursor-pointer"
              >
                Track Order
              </button>
            )}
          </div>
        </header>
      ) : (
        <nav className="sec-pad bg-white/90 backdrop-blur-xl border-b border-white/70 px-4 sm:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 shadow-2xs">
          <div className="flex items-center gap-2 min-w-0">
            <button
              id="mobile-menu-btn"
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-1.5 rounded-xl hover:bg-brand-soft text-slate-800 cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            {renderBrandBlock(false)}
          </div>

          <div
            id="desktop-nav-links"
            className={`hidden lg:flex items-center gap-6 px-6 py-2 text-xs font-semibold text-slate-700 ${
              headerLayout === 'layout-3'
                ? ''
                : 'bg-white/90 border border-slate-200/70 rounded-full'
            }`}
          >
            {navLinks.map((lnk, idx) => renderNavLinkItem(lnk, idx))}
            {showTrackOrder && (
              <button
                type="button"
                onClick={() => onNavigatePage('tracking')}
                className="hover:text-brand transition cursor-pointer"
              >
                Track Order
              </button>
            )}
          </div>

          {renderActionButtons()}
        </nav>
      )}

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 space-y-1.5 shadow-md">
          {navLinks.map((lnk, idx) => renderNavLinkItem(lnk, idx, true))}
          {showTrackOrder && (
            <button
              type="button"
              onClick={() => {
                onNavigatePage('tracking');
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-brand hover:bg-slate-100"
            >
              Track Order
            </button>
          )}
        </div>
      )}

      {showSearchBar && searchOpen && (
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
            <button
              type="button"
              onClick={handleSearch}
              className="btn-grad-buy px-4 py-2 rounded-full text-white text-xs font-bold shrink-0 cursor-pointer"
            >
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
  footerAboutText,
  supportPhone,
  supportEmail,
  address,
  copyrightText,
  facebookUrl,
  instagramUrl,
  youtubeUrl,
  showTrustBadges = true,
  showTrackOrder = true,
  onNavigatePage,
}: {
  storeName: string;
  footerAboutText?: string;
  supportPhone?: string;
  supportEmail?: string;
  address?: string;
  copyrightText?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  youtubeUrl?: string;
  showTrustBadges?: boolean;
  showTrackOrder?: boolean;
  onNavigatePage: (page: PageKey) => void;
}) {
  return (
    <>
      <footer className="bg-white/90 backdrop-blur-xl border-t border-slate-200/80 py-8 sm:py-10 px-4 sm:px-8 mt-8 pb-20 lg:pb-10">
        <div className="grid-footer max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-6 text-xs">
          <div className="footer-brand space-y-2">
            <strong className="text-base font-extrabold text-slate-900 block">
              {storeName}
            </strong>
            <p className="text-slate-500 leading-relaxed">
              {footerAboutText ||
                'Curated collections delivered across all 64 districts of Bangladesh with Cash on Delivery.'}
            </p>
            <div className="space-y-1 text-[11px] text-slate-500 pt-1">
              {supportPhone && (
                <p className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-brand shrink-0" />
                  <span>{supportPhone}</span>
                </p>
              )}
              {supportEmail && (
                <p className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-brand shrink-0" />
                  <span>{supportEmail}</span>
                </p>
              )}
              {address && (
                <p className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-brand shrink-0" />
                  <span>{address}</span>
                </p>
              )}
            </div>
            {(facebookUrl || instagramUrl || youtubeUrl) && (
              <div className="flex flex-wrap gap-2 pt-1.5">
                {facebookUrl && (
                  <a
                    href={facebookUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[10px]"
                  >
                    Facebook
                  </a>
                )}
                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[10px]"
                  >
                    Instagram
                  </a>
                )}
                {youtubeUrl && (
                  <a
                    href={youtubeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[10px]"
                  >
                    YouTube
                  </a>
                )}
              </div>
            )}
            <p className="text-[11px] text-slate-400 pt-1">
              {copyrightText || `© ${new Date().getFullYear()} ${storeName}. All rights reserved.`}
            </p>
          </div>

          <div className="footer-links-col space-y-1.5">
            <strong className="text-slate-900 font-bold uppercase tracking-wider text-[11px] block mb-2">
              Shop &amp; Care
            </strong>
            <button
              type="button"
              onClick={() => onNavigatePage('shop')}
              className="block text-slate-600 hover:text-brand cursor-pointer"
            >
              All Products
            </button>
            <button
              type="button"
              onClick={() => onNavigatePage('about')}
              className="block text-slate-600 hover:text-brand cursor-pointer"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => onNavigatePage('contact')}
              className="block text-slate-600 hover:text-brand cursor-pointer"
            >
              Contact Support
            </button>
            {showTrackOrder && (
              <button
                type="button"
                onClick={() => onNavigatePage('tracking')}
                className="block text-slate-600 hover:text-brand cursor-pointer"
              >
                Track Order
              </button>
            )}
          </div>

          <div className="footer-links-col space-y-1.5">
            <strong className="text-slate-900 font-bold uppercase tracking-wider text-[11px] block mb-2">
              Policies
            </strong>
            <button
              type="button"
              onClick={() => onNavigatePage('policy-shipping')}
              className="block text-slate-600 hover:text-brand cursor-pointer"
            >
              Shipping Policy
            </button>
            <button
              type="button"
              onClick={() => onNavigatePage('policy-exchange')}
              className="block text-slate-600 hover:text-brand cursor-pointer"
            >
              Exchange Policy
            </button>
            <button
              type="button"
              onClick={() => onNavigatePage('policy-refund')}
              className="block text-slate-600 hover:text-brand cursor-pointer"
            >
              Refund Policy
            </button>
            <button
              type="button"
              onClick={() => onNavigatePage('policy-privacy')}
              className="block text-slate-600 hover:text-brand cursor-pointer"
            >
              Privacy Policy
            </button>
          </div>

          {showTrustBadges && (
            <div className="footer-payment space-y-2">
              <strong className="text-slate-900 font-bold uppercase tracking-wider text-[11px] block">
                Payment Methods
              </strong>
              <div className="footer-payment-pills flex flex-wrap gap-1.5">
                {['COD', 'bKash', 'Nagad', 'Cards'].map((m) => (
                  <span
                    key={m}
                    className="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 font-bold text-slate-700 text-[10px]"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </footer>

      {/* Mobile Bottom App Nav (Visible on Mobile & Tablet) */}
      <div
        id="app-bottom-nav"
        className="flex lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-xl border-t border-slate-200 px-4 py-2 justify-around items-center text-[10px] font-bold text-slate-600 shadow-lg"
      >
        <button
          type="button"
          onClick={() => onNavigatePage('home')}
          className="flex flex-col items-center gap-0.5 hover:text-brand cursor-pointer"
        >
          <Home className="w-4 h-4" /> Home
        </button>
        <button
          type="button"
          onClick={() => onNavigatePage('shop')}
          className="flex flex-col items-center gap-0.5 hover:text-brand cursor-pointer"
        >
          <LayoutGrid className="w-4 h-4" /> Shop
        </button>
        <button
          type="button"
          onClick={() => onNavigatePage('cart')}
          className="flex flex-col items-center gap-0.5 hover:text-brand cursor-pointer"
        >
          <ShoppingCart className="w-4 h-4" /> Cart
        </button>
        <button
          type="button"
          onClick={() => onNavigatePage('account')}
          className="flex flex-col items-center gap-0.5 hover:text-brand cursor-pointer"
        >
          <User className="w-4 h-4" /> Account
        </button>
      </div>
    </>
  );
}