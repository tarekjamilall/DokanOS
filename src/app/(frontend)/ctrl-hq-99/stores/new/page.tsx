// src/app/(frontend)/ctrl-hq-99/stores/new/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  Store,
  ShieldCheck,
  Palette,
  Globe,
  Eye,
  X,
  Sparkles,
  Monitor,
  Smartphone,
} from 'lucide-react';
import { provisionNewTenantStore } from '@/app/actions/store-provision';
import {
  getPlatformDomainsAction,
  getSubscriptionPlansAction,
} from '@/app/actions/platform-admin-actions';
import { THEME_REGISTRY, SectionBlock } from '@/data/templates/theme-registry';
import { StoreHeader, StoreFooter } from '@/components/storefront/blocks/StoreHeaderFooter';
import HeroSections from '@/components/storefront/blocks/HeroSections';
import CategorySections from '@/components/storefront/blocks/CategorySections';
import ProductGridSections from '@/components/storefront/blocks/ProductGridSections';
import PromoDealSections from '@/components/storefront/blocks/PromoDealSections';
import ReviewsSections from '@/components/storefront/blocks/ReviewsSections';
import TrustBadgeSections from '@/components/storefront/blocks/TrustBadgeSections';

const MAIN_THEMES = ['template-01', 'template-02', 'template-03', 'template-04', 'template-05']
  .map((id) => THEME_REGISTRY[id])
  .filter(Boolean);

export default function NewStoreWizardPage() {
  const router = useRouter();

  const [step, setStep] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [rootDomains, setRootDomains] = useState<string[]>([]);
  const [plans, setPlans] = useState<any[]>([]);
  const [previewThemeId, setPreviewThemeId] = useState<string | null>(null);
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop');

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    rootDomain: '',
    customDomain: '',
    ownerName: '',
    ownerEmail: '',
    ownerPhone: '',
    planId: 'business' as 'starter' | 'business' | 'enterprise',
    planRef: '',
    selectedThemeId: 'template-01',
  });

  useEffect(() => {
    async function loadOptions() {
      try {
        const [domainDocs, planDocs] = await Promise.all([
          getPlatformDomainsAction(),
          getSubscriptionPlansAction(),
        ]);

        const activeDomains = domainDocs
          .filter((d: any) => d.isActive !== false)
          .map((d: any) => String(d.domain));

        setRootDomains(activeDomains);
        if (activeDomains.length > 0) {
          setFormData((prev) => ({ ...prev, rootDomain: activeDomains[0] }));
        }

        setPlans(planDocs);
        if (planDocs.length > 0 && planDocs[0]?.id) {
          setFormData((prev) => ({ ...prev, planRef: String(planDocs[0].id) }));
        }
      } catch (e) {
        console.error('Error loading domains/plans:', e);
      }
    }
    loadOptions();
  }, []);

  const handleNameChange = (val: string) => {
    const generatedSlug = val
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');

    setFormData((prev) => ({
      ...prev,
      name: val,
      slug: generatedSlug,
    }));
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.slug || !formData.ownerEmail) {
      setErrorMsg('দয়া করে স্টোরের নাম, স্লাগ এবং ওনার ইমেইল পূরণ করুন।');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const res = await provisionNewTenantStore({
        ...formData,
        rootDomain: formData.rootDomain || 'localhost',
      });
      if (res.success) {
        router.push(`/ctrl-hq-99/builder/${res.tenantId}`);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'স্টোর তৈরি করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
      setLoading(false);
    }
  };

  const renderOriginalHomeBlock = (block: SectionBlock) => {
    const commonProps = {
      block,
      isEditorMode: false,
      selectedElKey: null,
      onNavigatePage: () => {},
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
        return null;
    }
  };

  const previewHost = formData.customDomain.trim()
    ? formData.customDomain.trim().toLowerCase()
    : `${formData.slug || 'store'}.${formData.rootDomain || 'yourdomain.com'}`;

  const previewTheme = previewThemeId ? THEME_REGISTRY[previewThemeId] : null;

  return (
    <div className="min-h-screen w-full bg-[#f7f6f9] text-[#282433] flex flex-col font-sans">
      {/* ফুল-উইডথ টপ হেডার */}
      <header className="h-16 bg-white border-b border-[#ece9f0] px-6 md:px-10 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <Link
            href="/ctrl-hq-99"
            className="w-9 h-9 rounded-xl border border-[#ece9f0] hover:bg-[#f7f6f9] flex items-center justify-center text-[#898493] hover:text-[#282433] transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-sm font-extrabold text-[#42216b]">
              নতুন স্টোর তৈরি করুন (Full-Page Setup)
            </h1>
            <p className="text-[11px] text-[#898493]">
              ডোমেইন, সাবস্ক্রিপশন ও থিম প্রিভিউ দেখে সরাসরি এডিটরে প্রবেশ করুন
            </p>
          </div>
        </div>

        <span className="text-xs font-mono font-bold text-[#42216b] bg-[#f0ecf6] px-3.5 py-1.5 rounded-xl">
          ধাপ {step} / ৩
        </span>
      </header>

      {/* ফুল-উইডথ স্টেপ বার */}
      <div className="w-full px-6 md:px-10 pt-6">
        <div className="grid grid-cols-3 gap-3">
          {[
            { num: 1, label: '১. স্টোর ও ডোমেইন' },
            { num: 2, label: '২. ওনার ও সাবস্ক্রিপশন প্ল্যান' },
            { num: 3, label: '৩. থিম প্রিভিউ ও ইনস্টল' },
          ].map((s) => (
            <button
              key={s.num}
              type="button"
              onClick={() => setStep(s.num)}
              className={`px-4 py-3 rounded-2xl border text-xs font-extrabold flex items-center gap-2.5 cursor-pointer transition ${
                step === s.num
                  ? 'bg-[#42216b] text-[#b8e637] border-[#42216b] shadow-xs'
                  : step > s.num
                    ? 'bg-[#169b62]/10 text-[#169b62] border-[#169b62]/30'
                    : 'bg-white text-[#898493] border-[#ece9f0]'
              }`}
            >
              <span className="w-6 h-6 rounded-full bg-black/10 flex items-center justify-center text-[11px]">
                {step > s.num ? '✓' : s.num}
              </span>
              <span className="truncate">{s.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ফুল-পেজ মূল কন্টেন্ট */}
      <main className="flex-1 w-full px-6 md:px-10 py-6">
        {errorMsg && (
          <div className="mb-6 p-4 rounded-2xl bg-[#d84a56]/10 border border-[#d84a56]/30 text-xs font-bold text-[#d84a56]">
            {errorMsg}
          </div>
        )}

        {/* ধাপ ১: স্টোর ও ডাইনামিক ডোমেইন */}
        {step === 1 && (
          <div className="bg-white rounded-3xl border border-[#ece9f0] p-6 md:p-10 space-y-6">
            <div className="border-b border-[#ece9f0] pb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-[#42216b] flex items-center gap-2">
                  <Store className="w-5 h-5" />
                  <span>স্টোরের প্রাথমিক তথ্য ও ডোমেইন</span>
                </h2>
                <p className="text-xs text-[#898493] mt-0.5">
                  কাস্টমার সাবডোমেইন বা ঐচ্ছিক কাস্টম ডোমেইন নির্ধারণ করুন
                </p>
              </div>
              <Link href="/ctrl-hq-99" className="text-xs font-bold text-[#42216b] underline">
                নতুন রুট ডোমেইন যোগ করতে Settings → Domains দেখুন
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-extrabold text-[#898493] uppercase mb-1.5">
                  দোকানের নাম (Store Name) *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="যেমন: আরিয়ান ফ্যাশন মার্ট"
                  className="w-full h-11 px-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-bold outline-none focus:bg-white focus:border-[#42216b]"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#898493] uppercase mb-1.5">
                  সাবডোমেইন স্লাগ (Slug) *
                </label>
                <input
                  type="text"
                  value={formData.slug}
                  onChange={(e) =>
                    setFormData({ ...formData, slug: e.target.value.toLowerCase().trim() })
                  }
                  placeholder="ariyan-fashion"
                  className="w-full h-11 px-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-mono font-bold outline-none focus:bg-white focus:border-[#42216b]"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#898493] uppercase mb-1.5">
                  রুট ডোমেইন নির্বাচন
                </label>
                {rootDomains.length > 0 ? (
                  <select
                    value={formData.rootDomain}
                    onChange={(e) => setFormData({ ...formData, rootDomain: e.target.value })}
                    className="w-full h-11 px-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-mono font-bold outline-none focus:bg-white focus:border-[#42216b]"
                  >
                    {rootDomains.map((d) => (
                      <option key={d} value={d}>
                        .{d}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={formData.rootDomain}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        rootDomain: e.target.value.toLowerCase().trim(),
                      })
                    }
                    placeholder="আপনার ডোমেইন লিখুন (যেমন: myplatform.com)"
                    className="w-full h-11 px-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-mono font-bold outline-none focus:bg-white focus:border-[#42216b]"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#898493] uppercase mb-1.5">
                  কাস্টম ডোমেইন (সম্পূর্ণ ঐচ্ছিক — ফাঁকা রাখতে পারেন)
                </label>
                <input
                  type="text"
                  value={formData.customDomain}
                  onChange={(e) => setFormData({ ...formData, customDomain: e.target.value })}
                  placeholder="যেমন: mybrand.com (না থাকলে ফাঁকা রাখুন)"
                  className="w-full h-11 px-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-mono font-bold outline-none focus:bg-white focus:border-[#42216b]"
                />
              </div>

              <div className="md:col-span-2 p-4 rounded-2xl bg-[#f0ecf6]/60 border border-[#42216b]/15 flex items-center gap-2.5 text-xs">
                <Globe className="w-4 h-4 text-[#42216b]" />
                <span className="text-[#898493]">লাইভ স্টোর লিংক হবে:</span>
                <span className="font-mono font-extrabold text-[#42216b]">
                  https://{previewHost}
                </span>
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button
                type="button"
                disabled={!formData.name || !formData.slug}
                onClick={() => setStep(2)}
                className="h-11 px-6 rounded-xl bg-[#42216b] hover:bg-[#5b3488] text-[#b8e637] text-xs font-extrabold flex items-center gap-2 cursor-pointer transition disabled:opacity-40"
              >
                <span>পরবর্তী: ওনার ও প্ল্যান</span>
                <Check className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ধাপ ২: ওনার ও ডাইনামিক সাবস্ক্রিপশন প্ল্যান */}
        {step === 2 && (
          <div className="bg-white rounded-3xl border border-[#ece9f0] p-6 md:p-10 space-y-6">
            <div className="border-b border-[#ece9f0] pb-4">
              <h2 className="text-base font-extrabold text-[#42216b] flex items-center gap-2">
                <ShieldCheck className="w-5 h-5" />
                <span>মার্চেন্ট ওনার ও সাবস্ক্রিপশন প্ল্যান</span>
              </h2>
              <p className="text-xs text-[#898493] mt-0.5">
                মার্চেন্ট লগইন ইমেইল ও সাবস্ক্রিপশন প্যাকেজ নির্বাচন করুন
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-extrabold text-[#898493] uppercase mb-1.5">
                  ওনার নাম
                </label>
                <input
                  type="text"
                  value={formData.ownerName}
                  onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                  placeholder="মার্চেন্টের পুরো নাম"
                  className="w-full h-11 px-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-bold outline-none focus:bg-white focus:border-[#42216b]"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#898493] uppercase mb-1.5">
                  ইমেইল অ্যাড্রেস *
                </label>
                <input
                  type="email"
                  value={formData.ownerEmail}
                  onChange={(e) => setFormData({ ...formData, ownerEmail: e.target.value })}
                  placeholder="owner@store.com"
                  className="w-full h-11 px-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-bold outline-none focus:bg-white focus:border-[#42216b]"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#898493] uppercase mb-1.5">
                  মোবাইল নম্বর
                </label>
                <input
                  type="text"
                  value={formData.ownerPhone}
                  onChange={(e) => setFormData({ ...formData, ownerPhone: e.target.value })}
                  placeholder="017XXXXXXXX"
                  className="w-full h-11 px-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-mono font-bold outline-none focus:bg-white focus:border-[#42216b]"
                />
              </div>
            </div>

            <div className="pt-2">
              <label className="block text-xs font-extrabold text-[#898493] uppercase mb-3">
                সাবস্ক্রিপশন প্ল্যান নির্বাচন করুন
              </label>

              {plans.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {plans.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => setFormData({ ...formData, planRef: String(p.id) })}
                      className={`p-5 rounded-2xl border-2 transition cursor-pointer ${
                        formData.planRef === String(p.id)
                          ? 'border-[#42216b] bg-[#f0ecf6]/40 ring-1 ring-[#42216b]'
                          : 'border-[#ece9f0] hover:border-[#42216b]/30'
                      }`}
                    >
                      <div className="font-extrabold text-sm text-[#42216b]">{p.name}</div>
                      <div className="text-xs font-bold text-[#169b62] mt-1">
                        ৳ {Number(p.priceBDT || 0).toLocaleString()} / {p.billingCycle}
                      </div>
                      <div className="text-[11px] text-[#898493] font-mono mt-1.5">
                        {p.maxProducts} প্রোডাক্ট · {p.storageLimitMB}MB
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2">
                    <span>
                      <strong>বিঃদ্রঃ</strong> এখনো কোনো ডাইনামিক সাবস্ক্রিপশন প্ল্যান তৈরি করা হয়নি। তাই অস্থায়ীভাবে নিচের ১টি ফলব্যাক প্ল্যান দেখানো হচ্ছে।
                    </span>
                    <Link href="/ctrl-hq-99" className="font-extrabold text-[#42216b] underline">
                      Subscriptions &amp; Billing থেকে প্ল্যান তৈরি করুন →
                    </Link>
                  </div>

                  <div
                    onClick={() => setFormData({ ...formData, planId: 'business' })}
                    className="p-5 rounded-2xl border-2 border-[#42216b] bg-[#f0ecf6]/40 cursor-pointer max-w-md"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-sm text-[#42216b]">
                        Default Fallback Plan
                      </span>
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 uppercase">
                        Fallback (প্ল্যান তৈরি নেই)
                      </span>
                    </div>
                    <div className="text-xs font-bold text-[#169b62] mt-1">অস্থায়ী ডিফল্ট অ্যাক্সেস</div>
                    <div className="text-[11px] text-[#898493] font-mono mt-1">
                      ৫০০ প্রোডাক্ট · ২GB স্টোরেজ (পরে যেকোনো প্ল্যানে পরিবর্তনযোগ্য)
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-between pt-4">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="h-11 px-5 rounded-xl border border-[#ece9f0] text-xs font-bold text-[#898493] hover:bg-[#f7f6f9] cursor-pointer"
              >
                পূর্ববর্তী
              </button>
              <button
                type="button"
                disabled={!formData.ownerEmail}
                onClick={() => setStep(3)}
                className="h-11 px-6 rounded-xl bg-[#42216b] hover:bg-[#5b3488] text-[#b8e637] text-xs font-extrabold flex items-center gap-2 cursor-pointer transition disabled:opacity-40"
              >
                <span>পরবর্তী: থিম নির্বাচন</span>
                <Check className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ধাপ ৩: বড় থাম্বনেইল কার্ডে থিম প্রিভিউ ও ইনস্টল */}
        {step === 3 && (
          <div className="bg-white rounded-3xl border border-[#ece9f0] p-6 md:p-10 space-y-6">
            <div className="border-b border-[#ece9f0] pb-4">
              <h2 className="text-base font-extrabold text-[#42216b] flex items-center gap-2">
                <Palette className="w-5 h-5" />
                <span>থিম টেমপ্লেট প্রিভিউ ও ইনস্টল (T01 – T05)</span>
              </h2>
              <p className="text-xs text-[#898493] mt-0.5">
                থিমের ভিজ্যুয়াল থাম্বনেইল দেখে প্রিভিউ করুন, তারপর সিলেক্ট করে স্টোর তৈরি করুন
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {MAIN_THEMES.map((t) => {
                const isSelected = formData.selectedThemeId === t.id;
                const heroBlock = t.pages.home?.[0];
                const heroImg =
                  heroBlock?.settings?.hero_img ||
                  heroBlock?.settings?.slides?.[0]?.desktop_img;

                return (
                  <div
                    key={t.id}
                    onClick={() => setFormData({ ...formData, selectedThemeId: t.id })}
                    className={`rounded-2xl border-2 overflow-hidden transition cursor-pointer flex flex-col justify-between bg-white ${
                      isSelected
                        ? 'border-[#42216b] ring-2 ring-[#42216b]/30 shadow-md'
                        : 'border-[#ece9f0] hover:border-[#42216b]/40'
                    }`}
                  >
                    {/* আসল থাম্বনেইল প্রিভিউ */}
                    <div
                      data-theme={t.id}
                      className="aura-canvas p-4 border-b border-[#ece9f0] space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-extrabold px-2.5 py-0.5 rounded-full bg-white/90 text-brand-dark border border-brand">
                          {t.code} · {t.category.toUpperCase()}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPreviewViewport('desktop');
                            setPreviewThemeId(t.id);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-white/95 hover:bg-white text-[10px] font-extrabold text-[#42216b] flex items-center gap-1 shadow-xs cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>প্রিভিউ</span>
                        </button>
                      </div>

                      <div className="glass-dark rounded-xl p-3.5 text-white grid grid-cols-12 gap-2.5 items-center">
                        <div className="col-span-7 space-y-1.5">
                          <div className="text-xs font-black leading-snug line-clamp-2">
                            {heroBlock?.settings?.title || t.name}
                          </div>
                          <span className="btn-grad-buy inline-block px-2.5 py-1 rounded-md text-[9px] font-extrabold text-white">
                            এখনই কিনুন
                          </span>
                        </div>
                        <div className="col-span-5 h-20 rounded-lg overflow-hidden bg-black/25">
                          {heroImg && (
                            <img
                              src={heroImg}
                              alt={t.name}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-[#42216b]">{t.name}</span>
                        {isSelected && (
                          <span className="text-[11px] font-extrabold text-[#169b62] flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" /> নির্বাচিত
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#898493] leading-relaxed">{t.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#ece9f0]">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="h-11 px-5 rounded-xl border border-[#ece9f0] text-xs font-bold text-[#898493] hover:bg-[#f7f6f9] cursor-pointer"
              >
                পূর্ববর্তী
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleSubmit}
                className="h-11 px-7 rounded-xl bg-[#42216b] hover:bg-[#5b3488] text-[#b8e637] text-xs font-extrabold flex items-center gap-2 cursor-pointer transition disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4" />
                <span>{loading ? 'স্টোর ইনস্টল হচ্ছে...' : 'স্টোর তৈরি ও এডিটর খুলুন'}</span>
              </button>
            </div>
          </div>
        )}
      </main>

      {/* আসল স্টোরফ্রন্ট হোমপেজ প্রিভিউ মোডাল */}
      {previewTheme && (
        <div className="fixed inset-0 z-50 bg-black/75 flex flex-col">
          <div className="h-14 bg-white border-b border-[#ece9f0] px-6 flex items-center justify-between shrink-0">
            <span className="text-xs font-extrabold text-[#42216b]">
              {previewTheme.code} · {previewTheme.name} — Original Homepage Preview
            </span>

            <div className="flex items-center gap-1 bg-[#f0ecf6]/70 p-1 rounded-xl border border-[#ece9f0]">
              <button
                type="button"
                onClick={() => setPreviewViewport('desktop')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                  previewViewport === 'desktop'
                    ? 'bg-[#42216b] text-[#b8e637]'
                    : 'text-[#898493] hover:text-[#282433]'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewViewport('mobile')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                  previewViewport === 'mobile'
                    ? 'bg-[#42216b] text-[#b8e637]'
                    : 'text-[#898493] hover:text-[#282433]'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Mobile</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setFormData({ ...formData, selectedThemeId: previewTheme.id });
                  setPreviewThemeId(null);
                }}
                className="h-9 px-4 rounded-xl bg-[#42216b] text-[#b8e637] text-xs font-extrabold cursor-pointer"
              >
                এই থিমটি সিলেক্ট করুন
              </button>
              <button
                type="button"
                onClick={() => setPreviewThemeId(null)}
                className="w-9 h-9 rounded-xl border border-[#ece9f0] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto bg-[#e9e6f0] p-4 sm:p-6 flex justify-center">
            <div
              data-theme={previewTheme.id}
              style={
                {
                  '--brand': previewTheme.styles.primaryColor,
                  '--brand-accent': previewTheme.styles.accentColor,
                } as React.CSSProperties
              }
              className={`aura-canvas bg-[#f8fafc] text-slate-900 font-sans flex flex-col justify-between rounded-2xl shadow-2xl overflow-y-auto transition-all duration-200 ${
                previewViewport === 'mobile' ? 'w-[390px] max-w-full' : 'w-full max-w-7xl'
              }`}
            >
              <div>
                <StoreHeader
                  storeName={formData.name || previewTheme.name}
                  cartCount={0}
                  isEditorMode={false}
                  onNavigatePage={() => {}}
                  onOpenCart={() => {}}
                />

                <main className="space-y-6 sm:space-y-8 py-4 sm:py-6">
                  {(previewTheme.pages.home || []).map((block: SectionBlock) => {
                    if (block.status !== 'active') return null;
                    return <div key={block.id}>{renderOriginalHomeBlock(block)}</div>;
                  })}
                </main>
              </div>

              <StoreFooter
                storeName={formData.name || previewTheme.name}
                onNavigatePage={() => {}}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}