'use client';

import React, { useState, useEffect } from 'react';
import BlockPageBuilder from './BlockPageBuilder';

type HeaderLink = {
  label: string;
  url: string;
};

type PageOption = {
  id: string;
  title: string;
  slug: string;
};

type SiteBuilderTabProps = {
  domain?: string;
  activeSubTab?: 'branding' | 'header' | 'footer' | 'css' | 'blocks' | any;
};

export default function SiteBuilderTab({ domain = '', activeSubTab = 'header' }: SiteBuilderTabProps) {
  const getInitialSubTab = (tabInput?: string): 'branding' | 'header' | 'footer' | 'css' | 'blocks' => {
    if (tabInput === 'blocks' || tabInput === 'landing-pages' || tabInput === 'conversion') return 'blocks';
    if (tabInput === 'branding' || tabInput === 'header' || tabInput === 'footer' || tabInput === 'css') {
      return tabInput;
    }
    return 'header';
  };

  const [subTab, setSubTab] = useState<'branding' | 'header' | 'footer' | 'css' | 'blocks'>(
    getInitialSubTab(activeSubTab)
  );
  const [saving, setSaving] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [availablePages, setAvailablePages] = useState<PageOption[]>([
    { id: 'sys-home', title: 'হোমপেজ (Home)', slug: '/' },
    { id: 'sys-shop', title: 'সব প্রোডাক্ট ক্যাটালগ (Shop)', slug: '/#products' },
    { id: 'sys-about', title: 'আমাদের কথা (About Us)', slug: '/about-us' },
    { id: 'sys-contact', title: 'যোগাযোগ (Contact Us)', slug: '/contact-us' },
    { id: 'sys-privacy', title: 'প্রাইভেসি পলিসি (Privacy Policy)', slug: '/privacy-policy' },
    { id: 'sys-terms', title: 'সেবার শর্তাবলী (Terms & Conditions)', slug: '/terms-and-conditions' },
    { id: 'sys-return', title: 'রিটার্ন ও রিফান্ড নীতি (Return Policy)', slug: '/return-refund-policy' },
  ]);

  const [theme, setTheme] = useState({
    siteTitle: '',
    brandLogo: '',
    favicon: '',
    primaryColor: '#8A1538',
    headerLayout: 'layout-1',
    showAnnouncement: true,
    announcementText: '🎉 ক্যাশ অন ডেলিভারি (COD) সুবিধা উপলব্ধ | সারা বাংলাদেশে দ্রুত ডেলিভারি',
    announcementBg: '#0f172a',
    announcementTextColor: '#ffffff',
    headerLinks: [
      { label: 'হোম', url: '/' },
      { label: 'সব প্রোডাক্ট', url: '/#products' },
      { label: 'আমাদের কথা', url: '/about-us' },
      { label: 'যোগাযোগ', url: '/contact-us' },
    ] as HeaderLink[],
    showSearchBar: true,
    showCartIcon: true,
    showTrackOrder: true,
    helplinePhone: '01700000000',
    stickyHeader: true,
    footerAboutText: 'আমরা প্রিমিয়াম মানের পণ্য এবং সেরা কাস্টমার সার্ভিস প্রদান করতে প্রতিশ্রুতিবদ্ধ।',
    supportPhone: '01700000000',
    supportEmail: 'support@example.com',
    address: 'ঢাকা, বাংলাদেশ',
    copyrightText: '© 2026 All Rights Reserved.',
    facebookUrl: '',
    instagramUrl: '',
    youtubeUrl: '',
    showTrustBadges: true,
    customCss: '',
    customScripts: '',
  });

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  useEffect(() => {
    setSubTab(getInitialSubTab(activeSubTab));
  }, [activeSubTab]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const themeRes = await fetch(`/api/merchant/theme-settings?domain=${domain}`);
        const themeData = await themeRes.json();
        if (themeRes.ok && themeData.success && themeData.themeSettings) {
          setTheme((prev) => ({ ...prev, ...themeData.themeSettings }));
        }

        const pagesRes = await fetch(`/api/merchant/pages?domain=${domain}`);
        const pagesData = await pagesRes.json();
        if (pagesRes.ok && pagesData.success && Array.isArray(pagesData.pages)) {
          setAvailablePages(pagesData.pages);
        }
      } catch (err) {
        console.error('Failed to load site builder data:', err);
      }
    };
    if (domain) loadData();
  }, [domain]);

  const handleSaveTheme = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/merchant/theme-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain, themeSettings: theme }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showToast('🎉 নেভিগেশন, ব্র্যান্ডিং ও হেডার/ফুটার সেটিংস সফলভাবে সেভ হয়েছে!');
      } else {
        showToast(data.error || '⚠️ সেটিং সেভ করতে সমস্যা হয়েছে!');
      }
    } catch {
      showToast('⚠️ নেটওয়ার্ক এরর!');
    } finally {
      setSaving(false);
    }
  };

  const handleAddLink = () => {
    setTheme({
      ...theme,
      headerLinks: [...theme.headerLinks, { label: 'নতুন পেজ', url: '/' }],
    });
  };

  const handleUpdateLink = (index: number, field: 'label' | 'url', value: string) => {
    const updatedLinks = [...theme.headerLinks];
    updatedLinks[index][field] = value;
    setTheme({ ...theme, headerLinks: updatedLinks });
  };

  const handleSelectInternalPage = (index: number, pageSlug: string, pageTitle: string) => {
    const updatedLinks = [...theme.headerLinks];
    updatedLinks[index].url = pageSlug;
    if (!updatedLinks[index].label || updatedLinks[index].label === 'নতুন পেজ') {
      updatedLinks[index].label = pageTitle.split(' (')[0];
    }
    setTheme({ ...theme, headerLinks: updatedLinks });
  };

  const handleRemoveLink = (index: number) => {
    const updatedLinks = theme.headerLinks.filter((_, i) => i !== index);
    setTheme({ ...theme, headerLinks: updatedLinks });
  };

  const handleMoveLink = (index: number, direction: 'up' | 'down') => {
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === theme.headerLinks.length - 1)) return;
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    const updated = [...theme.headerLinks];
    const temp = updated[index];
    updated[index] = updated[targetIdx];
    updated[targetIdx] = temp;
    setTheme({ ...theme, headerLinks: updated });
  };

  return (
    <div className="space-y-6 font-sans text-[#3B3433]">
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#8A1538] text-white text-xs font-black px-5 py-3.5 rounded-2xl shadow-2xl animate-bounce">
          {toastMsg}
        </div>
      )}

      {/* Top Action Bar */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-black text-[#3B3433]">🧭 Global Site &amp; Page Builder Suite</h2>
            <span className="text-[9px] bg-[#8A1538] text-white font-extrabold px-2 py-0.5 rounded-full uppercase">
              V2.0 LIVE
            </span>
          </div>
          <p className="text-[11px] text-stone-400 font-mono mt-0.5">
            Manage Navigation, Favicon, Branding, Header/Footer &amp; Flexible Section Block Builder
          </p>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={handleSaveTheme}
          className="px-5 py-2.5 bg-[#8A1538] hover:bg-rose-900 text-white font-extrabold text-xs rounded-xl shadow transition cursor-pointer disabled:opacity-60"
        >
          {saving ? 'সেভ হচ্ছে...' : '💾 সেটিং সেভ ও পাবলিশ করুন'}
        </button>
      </div>

      {/* Sub-Tabs Selector Bar */}
      <div className="bg-white p-2 rounded-2xl border border-stone-200/80 shadow-2xs flex items-center gap-1.5 overflow-x-auto text-xs font-bold">
        {[
          { id: 'header', label: '🧭 ১. হেডার ও নেভিগেশন' },
          { id: 'branding', label: '🎨 ২. ব্র্যান্ডিং, টাইটেল ও ফেভিকন' },
          { id: 'footer', label: '📌 ৩. ফুটার ও সোশাল সেটিং' },
          { id: 'css', label: '💻 ৪. কাস্টম সিএসএস' },
          { id: 'blocks', label: '🧩 ৫. পেজ সেকশন ব্লক বিল্ডার' },
        ].map((tabItem) => (
          <button
            key={tabItem.id}
            type="button"
            onClick={() => setSubTab(tabItem.id as any)}
            className={`px-4 py-2 rounded-xl transition whitespace-nowrap cursor-pointer ${
              subTab === tabItem.id
                ? 'bg-[#8A1538] text-white font-black shadow-2xs'
                : 'bg-stone-100 hover:bg-stone-200 text-stone-600'
            }`}
          >
            {tabItem.label}
          </button>
        ))}
      </div>

      {/* SUB-TAB 1: HEADER & NAVIGATION */}
      {subTab === 'header' && (
        <div className="space-y-6">
          {/* Announcement Bar Settings */}
          <div className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-2xs space-y-4 text-xs font-bold">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-sm text-stone-900">📢 টপ অ্যানাউন্সমেন্ট বার (Announcement Bar)</h3>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={theme.showAnnouncement}
                  onChange={(e) => setTheme({ ...theme, showAnnouncement: e.target.checked })}
                  className="accent-[#8A1538] w-4 h-4"
                />
                <span>দেখানো হবে</span>
              </label>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-6">
                <label className="block text-stone-700 mb-1">অ্যানাউন্সমেন্ট টেক্সট</label>
                <input
                  type="text"
                  value={theme.announcementText}
                  onChange={(e) => setTheme({ ...theme, announcementText: e.target.value })}
                  className="w-full px-3.5 py-2 border border-stone-300 rounded-xl"
                />
              </div>
              <div className="md:col-span-3">
                <label className="block text-stone-700 mb-1">ব্যাকগ্রাউন্ড কালার</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={theme.announcementBg}
                    onChange={(e) => setTheme({ ...theme, announcementBg: e.target.value })}
                    className="w-9 h-9 rounded-lg border-0 p-0 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={theme.announcementBg}
                    onChange={(e) => setTheme({ ...theme, announcementBg: e.target.value })}
                    className="w-full px-2.5 py-2 border border-stone-300 rounded-xl font-mono"
                  />
                </div>
              </div>
              <div className="md:col-span-3">
                <label className="block text-stone-700 mb-1">টেক্সট কালার</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={theme.announcementTextColor}
                    onChange={(e) => setTheme({ ...theme, announcementTextColor: e.target.value })}
                    className="w-9 h-9 rounded-lg border-0 p-0 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={theme.announcementTextColor}
                    onChange={(e) => setTheme({ ...theme, announcementTextColor: e.target.value })}
                    className="w-full px-2.5 py-2 border border-stone-300 rounded-xl font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Header Layout & Feature Toggles */}
          <div className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-2xs space-y-4">
            <h3 className="font-extrabold text-sm text-stone-900 border-b pb-3">
              📐 হেডার লেআউট ও ফিচার কন্ট্রোল
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { id: 'layout-1', title: 'Layout 1: Standard Left-Logo', desc: 'বাঁপাশে লোগো, মাঝে মেনু পিল, ডানে সার্চ ও কার্ট বাটন।' },
                { id: 'layout-2', title: 'Layout 2: Centered Logo Multi-Tier', desc: 'মাঝে বড় ব্র্যান্ড লোগো এবং নিচে নেভিগেশন লিংক বার।' },
                { id: 'layout-3', title: 'Layout 3: Minimalist Compact', desc: 'ক্লিন মিনিমাল হেডার ও হেল্পলাইন বাটন।' },
              ].map((layout) => (
                <div
                  key={layout.id}
                  onClick={() => setTheme({ ...theme, headerLayout: layout.id })}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition space-y-2 ${
                    theme.headerLayout === layout.id
                      ? 'border-[#8A1538] bg-rose-50/30'
                      : 'border-stone-200 hover:border-stone-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-xs text-stone-900">{layout.title}</span>
                    {theme.headerLayout === layout.id && (
                      <span className="text-[10px] bg-[#8A1538] text-white font-bold px-2 py-0.5 rounded-full">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-stone-500">{layout.desc}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs font-bold">
              <label className="flex items-center gap-2 p-3 rounded-xl bg-stone-50 border border-stone-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={theme.stickyHeader}
                  onChange={(e) => setTheme({ ...theme, stickyHeader: e.target.checked })}
                  className="accent-[#8A1538]"
                />
                <span>📌 Sticky Header</span>
              </label>
              <label className="flex items-center gap-2 p-3 rounded-xl bg-stone-50 border border-stone-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={theme.showSearchBar}
                  onChange={(e) => setTheme({ ...theme, showSearchBar: e.target.checked })}
                  className="accent-[#8A1538]"
                />
                <span>🔍 Search Icon</span>
              </label>
              <label className="flex items-center gap-2 p-3 rounded-xl bg-stone-50 border border-stone-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={theme.showCartIcon}
                  onChange={(e) => setTheme({ ...theme, showCartIcon: e.target.checked })}
                  className="accent-[#8A1538]"
                />
                <span>🛒 Cart Button</span>
              </label>
              <label className="flex items-center gap-2 p-3 rounded-xl bg-stone-50 border border-stone-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={theme.showTrackOrder}
                  onChange={(e) => setTheme({ ...theme, showTrackOrder: e.target.checked })}
                  className="accent-[#8A1538]"
                />
                <span>🚚 Track Order</span>
              </label>
            </div>
          </div>

          {/* Navigation Menu Builder */}
          <div className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-extrabold text-sm text-stone-900">🔗 নেভিগেশন মেনু এডিটর (Navigation Menu)</h3>
                <p className="text-[11px] text-stone-400">
                  ড্রপডাউন থেকে প্রজেক্টের যেকোনো পেজ সিলেক্ট করুন বা কাস্টম লিংক বসান
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddLink}
                className="px-3.5 py-2 bg-stone-900 text-white font-extrabold text-xs rounded-xl hover:bg-stone-800 transition cursor-pointer"
              >
                + নতুন মেনু যোগ করুন
              </button>
            </div>

            <div className="space-y-3">
              {theme.headerLinks.map((link, idx) => (
                <div key={idx} className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-black text-stone-400">Menu Item #{idx + 1}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMoveLink(idx, 'up')}
                        className="w-7 h-7 bg-white border border-stone-300 rounded-lg text-xs font-bold text-stone-600 hover:bg-stone-100 disabled:opacity-30 cursor-pointer"
                        title="উপরে তুলুন"
                      >
                        ▲
                      </button>
                      <button
                        type="button"
                        disabled={idx === theme.headerLinks.length - 1}
                        onClick={() => handleMoveLink(idx, 'down')}
                        className="w-7 h-7 bg-white border border-stone-300 rounded-lg text-xs font-bold text-stone-600 hover:bg-stone-100 disabled:opacity-30 cursor-pointer"
                        title="নিচে নামান"
                      >
                        ▼
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveLink(idx)}
                        className="w-7 h-7 bg-rose-50 border border-rose-200 rounded-lg text-xs font-bold text-rose-600 hover:bg-rose-100 cursor-pointer"
                        title="ডিলিট করুন"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs font-bold">
                    <div className="md:col-span-4">
                      <label className="block text-stone-700 text-[11px] mb-1">মেনুর নাম (Label)</label>
                      <input
                        type="text"
                        value={link.label}
                        onChange={(e) => handleUpdateLink(idx, 'label', e.target.value)}
                        placeholder="যেমন: হোম, শপ, আমাদের কথা"
                        className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-stone-800 focus:outline-none"
                      />
                    </div>

                    <div className="md:col-span-4">
                      <label className="block text-stone-700 text-[11px] mb-1">ইন্টারনাল পেজ সিলেক্ট করুন</label>
                      <select
                        onChange={(e) => {
                          const selected = availablePages.find((p) => p.slug === e.target.value);
                          if (selected) {
                            handleSelectInternalPage(idx, selected.slug, selected.title);
                          }
                        }}
                        defaultValue=""
                        className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-stone-800 focus:outline-none cursor-pointer"
                      >
                        <option value="" disabled>
                          -- পেজ বাছুন (Auto Link) --
                        </option>
                        {availablePages.map((page) => (
                          <option key={page.id} value={page.slug}>
                            {page.title} ({page.slug})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-4">
                      <label className="block text-stone-700 text-[11px] mb-1">কাস্টম ইউআরএল (Target URL)</label>
                      <input
                        type="text"
                        value={link.url}
                        onChange={(e) => handleUpdateLink(idx, 'url', e.target.value)}
                        placeholder="যেমন: /about-us বা https://..."
                        className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl font-mono text-stone-800 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: BRANDING, SITE TITLE & FAVICON */}
      {subTab === 'branding' && (
        <div className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-2xs space-y-6">
          <h3 className="font-extrabold text-sm text-stone-900 border-b pb-3">
            🎨 ব্র্যান্ডিং, সাইট টাইটেল ও ফেভিকন (Favicon)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-bold">
            <div className="space-y-2">
              <label className="block text-stone-800 font-extrabold">স্টোর টাইটেল (Store / Site Title)</label>
              <input
                type="text"
                value={theme.siteTitle}
                onChange={(e) => setTheme({ ...theme, siteTitle: e.target.value })}
                placeholder="যেমন: Aura Luxury Fashion"
                className="w-full px-3.5 py-2.5 border border-stone-300 rounded-xl text-stone-800"
              />
              <p className="text-[10px] text-stone-400">ব্রাউজার ট্যাব এবং স্টোরফ্রন্ট হেডারে এই নাম দেখাবে।</p>
            </div>

            <div className="space-y-2">
              <label className="block text-stone-800 font-extrabold">স্টোর প্রাইমারি থিম কালার</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={theme.primaryColor}
                  onChange={(e) => setTheme({ ...theme, primaryColor: e.target.value })}
                  className="w-10 h-10 rounded-xl border-0 p-0 cursor-pointer shadow-xs"
                />
                <input
                  type="text"
                  value={theme.primaryColor}
                  onChange={(e) => setTheme({ ...theme, primaryColor: e.target.value })}
                  className="px-3.5 py-2 border border-stone-300 rounded-xl font-mono font-bold text-stone-800"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-stone-800 font-extrabold">ব্র্যান্ড লোগো ইউআরএল (Brand Logo URL)</label>
              <div className="flex items-center gap-3">
                {theme.brandLogo && (
                  <img
                    src={theme.brandLogo}
                    alt="Brand Logo"
                    className="w-10 h-10 rounded-xl object-cover border border-stone-200 shrink-0"
                  />
                )}
                <input
                  type="text"
                  value={theme.brandLogo}
                  onChange={(e) => setTheme({ ...theme, brandLogo: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2.5 border border-stone-300 rounded-xl font-mono text-stone-800 text-xs"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-stone-800 font-extrabold">ফেভিকন আইকন ইউআরএল (Favicon URL)</label>
              <div className="flex items-center gap-3">
                {theme.favicon && (
                  <img
                    src={theme.favicon}
                    alt="Favicon Preview"
                    className="w-9 h-9 rounded-lg object-contain border border-stone-200 p-1 bg-stone-50 shrink-0"
                  />
                )}
                <input
                  type="text"
                  value={theme.favicon}
                  onChange={(e) => setTheme({ ...theme, favicon: e.target.value })}
                  placeholder="https://.../favicon.png বা .ico"
                  className="w-full px-3.5 py-2.5 border border-stone-300 rounded-xl font-mono text-stone-800 text-xs"
                />
              </div>
              <p className="text-[10px] text-stone-400">ব্রাউজার ট্যাবের পাশে ছোট আইকন হিসেবে দেখাবে (32x32 বা 64x64 PNG/ICO)।</p>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: FOOTER */}
      {subTab === 'footer' && (
        <div className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-2xs space-y-5 text-xs font-bold">
          <div className="flex items-center justify-between border-b pb-3">
            <h3 className="font-extrabold text-sm text-stone-900">📌 ফুটার ইনফরমেশন, কপিরাইট ও সোশাল লিংক</h3>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={theme.showTrustBadges}
                onChange={(e) => setTheme({ ...theme, showTrustBadges: e.target.checked })}
                className="accent-[#8A1538]"
              />
              <span>🛡️ পেমেন্ট/ট্রাস্ট ব্যাজ দেখাও</span>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-stone-800 mb-1">ফুটার অ্যাবাউট টেক্সট (About Store)</label>
              <textarea
                rows={2}
                value={theme.footerAboutText}
                onChange={(e) => setTheme({ ...theme, footerAboutText: e.target.value })}
                className="w-full p-3 border border-stone-300 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-stone-800 mb-1">সাপোর্ট ফোন নম্বর</label>
              <input
                type="text"
                value={theme.supportPhone}
                onChange={(e) => setTheme({ ...theme, supportPhone: e.target.value })}
                className="w-full px-3.5 py-2 border border-stone-300 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-stone-800 mb-1">সাপোর্ট ইমেইল</label>
              <input
                type="email"
                value={theme.supportEmail}
                onChange={(e) => setTheme({ ...theme, supportEmail: e.target.value })}
                className="w-full px-3.5 py-2 border border-stone-300 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-stone-800 mb-1">স্টোরের ঠিকানা (Address)</label>
              <input
                type="text"
                value={theme.address}
                onChange={(e) => setTheme({ ...theme, address: e.target.value })}
                className="w-full px-3.5 py-2 border border-stone-300 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-stone-800 mb-1">কপিরাইট টেক্সট (Copyright Text)</label>
              <input
                type="text"
                value={theme.copyrightText}
                onChange={(e) => setTheme({ ...theme, copyrightText: e.target.value })}
                className="w-full px-3.5 py-2 border border-stone-300 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-stone-800 mb-1">Facebook Page URL</label>
              <input
                type="url"
                value={theme.facebookUrl}
                onChange={(e) => setTheme({ ...theme, facebookUrl: e.target.value })}
                placeholder="https://facebook.com/yourpage"
                className="w-full px-3.5 py-2 border border-stone-300 rounded-xl font-mono"
              />
            </div>

            <div>
              <label className="block text-stone-800 mb-1">Instagram Profile URL</label>
              <input
                type="url"
                value={theme.instagramUrl}
                onChange={(e) => setTheme({ ...theme, instagramUrl: e.target.value })}
                placeholder="https://instagram.com/yourstore"
                className="w-full px-3.5 py-2 border border-stone-300 rounded-xl font-mono"
              />
            </div>

            <div>
              <label className="block text-stone-800 mb-1">YouTube Channel URL</label>
              <input
                type="url"
                value={theme.youtubeUrl}
                onChange={(e) => setTheme({ ...theme, youtubeUrl: e.target.value })}
                placeholder="https://youtube.com/@yourchannel"
                className="w-full px-3.5 py-2 border border-stone-300 rounded-xl font-mono"
              />
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: CUSTOM CSS */}
      {subTab === 'css' && (
        <div className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-2xs space-y-4 text-xs font-bold">
          <h3 className="font-extrabold text-sm text-stone-900 border-b pb-3">💻 কাস্টম সিএসএস কোড ইনজেক্টর</h3>

          <div>
            <label className="block text-stone-800 mb-1">কাস্টম সিএসএস (Custom CSS)</label>
            <textarea
              rows={6}
              value={theme.customCss}
              onChange={(e) => setTheme({ ...theme, customCss: e.target.value })}
              placeholder="e.g. .store-hero { border-radius: 20px; }"
              className="w-full p-3 font-mono text-xs border border-stone-300 rounded-xl focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* SUB-TAB 5: PAGE SECTION BLOCK BUILDER */}
      {subTab === 'blocks' && (
        <BlockPageBuilder domain={domain} pageSlug="home" />
      )}
    </div>
  );
}