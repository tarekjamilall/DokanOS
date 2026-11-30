// src/app/(frontend)/ctrl-hq-99/stores/new/page.tsx
'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  Store,
  ShieldCheck,
  Palette,
  Layers,
  ExternalLink,
  Globe,
} from 'lucide-react';
import { provisionNewTenantStore } from '@/app/actions/store-provision';
import { THEME_REGISTRY, SectionBlock } from '@/data/templates/theme-registry';
import { getPlatformRootDomains } from '@/lib/tenant/domains';

const MAIN_THEMES = ['template-01', 'template-02', 'template-03', 'template-04', 'template-05']
  .map((id) => THEME_REGISTRY[id])
  .filter(Boolean);

export default function NewStoreWizardPage() {
  const router = useRouter();
  const rootDomains = useMemo(() => getPlatformRootDomains(), []);

  const [step, setStep] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    rootDomain: rootDomains[0] || 'primewv.com',
    customDomain: '',
    ownerName: '',
    ownerEmail: '',
    ownerPhone: '',
    planId: 'business' as 'starter' | 'business' | 'enterprise',
    selectedThemeId: 'template-01',
  });

  const [customBlocks, setCustomBlocks] = useState<SectionBlock[]>(
    THEME_REGISTRY['template-01'].pages.home
  );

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

  const handleSelectTheme = (themeId: string) => {
    const theme = THEME_REGISTRY[themeId];
    setFormData((prev) => ({ ...prev, selectedThemeId: themeId }));
    if (theme) {
      setCustomBlocks(JSON.parse(JSON.stringify(theme.pages.home)));
    }
  };

  const toggleBlockStatus = (blockId: string) => {
    setCustomBlocks((prev) =>
      prev.map((b) =>
        b.id === blockId
          ? { ...b, status: b.status === 'active' ? 'inactive' : 'active' }
          : b
      )
    );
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
        customBlocks,
      });
      if (res.success) {
        router.push(`/ctrl-hq-99/builder/${res.tenantId}`);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'স্টোর তৈরি করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
      setLoading(false);
    }
  };

  const previewHost = formData.customDomain.trim()
    ? formData.customDomain.trim().toLowerCase()
    : `${formData.slug || 'store'}.${formData.rootDomain}`;

  return (
    <div className="min-h-screen bg-[#f7f6f9] text-[#282433] flex flex-col font-sans">
      {/* টপ হেডার */}
      <header className="h-16 bg-white border-b border-[#ece9f0] px-6 md:px-8 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <Link
            href="/ctrl-hq-99"
            className="w-9 h-9 rounded-xl border border-[#ece9f0] hover:bg-[#f7f6f9] flex items-center justify-center text-[#898493] hover:text-[#282433] transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-sm font-extrabold text-[#42216b]">নতুন স্টোর প্রভিশনিং উইজার্ড</h1>
            <p className="text-[11px] text-[#898493]">ডাইনামিক ডোমেইন, থিম টেমপ্লেট ও হোমপেজ সেকশন সেটআপ</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold text-[#42216b] bg-[#f0ecf6] px-3 py-1 rounded-xl">
            ধাপ {step} / ৪
          </span>
        </div>
      </header>

      {/* স্টেপ ইন্ডিকেটর */}
      <div className="max-w-4xl w-full mx-auto px-6 pt-6">
        <div className="grid grid-cols-4 gap-2">
          {[
            { num: 1, label: 'স্টোর ও ডোমেইন' },
            { num: 2, label: 'ওনার ও প্ল্যান' },
            { num: 3, label: 'থিম টেমপ্লেট' },
            { num: 4, label: 'সেকশন ও তৈরি' },
          ].map((s) => (
            <div
              key={s.num}
              className={`px-3 py-2 rounded-xl border text-[11px] font-bold flex items-center gap-2 ${step === s.num
                  ? 'bg-[#42216b] text-[#b8e637] border-[#42216b]'
                  : step > s.num
                    ? 'bg-[#169b62]/10 text-[#169b62] border-[#169b62]/30'
                    : 'bg-white text-[#898493] border-[#ece9f0]'
                }`}
            >
              <span className="w-5 h-5 rounded-full bg-black/10 flex items-center justify-center text-[10px]">
                {step > s.num ? '✓' : s.num}
              </span>
              <span className="truncate">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* মূল কন্টেন্ট */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-6 md:p-8">
        {errorMsg && (
          <div className="mb-6 p-4 rounded-2xl bg-[#d84a56]/10 border border-[#d84a56]/30 text-xs font-bold text-[#d84a56]">
            {errorMsg}
          </div>
        )}

        {/* ধাপ ১: স্টোর ও ডাইনামিক ডোমেইন */}
        {step === 1 && (
          <div className="bg-white rounded-3xl border border-[#ece9f0] p-6 md:p-8 space-y-6">
            <div className="border-b border-[#ece9f0] pb-4">
              <h2 className="text-base font-extrabold text-[#42216b] flex items-center gap-2">
                <Store className="w-5 h-5 text-[#42216b]" />
                <span>স্টোরের প্রাথমিক তথ্য ও ডাইনামিক ডোমেইন</span>
              </h2>
              <p className="text-xs text-[#898493] mt-0.5">
                যেকোনো প্ল্যাটফর্ম ডোমেইনের সাবডোমেইন অথবা কাস্টম ডোমেইন যুক্ত করুন
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="md:col-span-2">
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
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().trim() })}
                  placeholder="ariyan-fashion"
                  className="w-full h-11 px-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-mono font-bold outline-none focus:bg-white focus:border-[#42216b]"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#898493] uppercase mb-1.5">
                  রুট ডোমেইন নির্বাচন *
                </label>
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
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-extrabold text-[#898493] uppercase mb-1.5">
                  কাস্টম ডোমেইন (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  value={formData.customDomain}
                  onChange={(e) => setFormData({ ...formData, customDomain: e.target.value })}
                  placeholder="যেমন: mybrand.com"
                  className="w-full h-11 px-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-mono font-bold outline-none focus:bg-white focus:border-[#42216b]"
                />
              </div>

              <div className="md:col-span-2 p-3.5 rounded-2xl bg-[#f0ecf6]/60 border border-[#42216b]/15 flex items-center gap-2.5 text-xs">
                <Globe className="w-4 h-4 text-[#42216b]" />
                <span className="text-[#898493]">লাইভ স্টোর লিংক হবে:</span>
                <span className="font-mono font-extrabold text-[#42216b]">https://{previewHost}</span>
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

        {/* ধাপ ২: ওনার ও সাবস্ক্রিপশন প্ল্যান */}
        {step === 2 && (
          <div className="bg-white rounded-3xl border border-[#ece9f0] p-6 md:p-8 space-y-6">
            <div className="border-b border-[#ece9f0] pb-4">
              <h2 className="text-base font-extrabold text-[#42216b] flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#42216b]" />
                <span>মার্চেন্ট ওনার ও সাবস্ক্রিপশন প্ল্যান</span>
              </h2>
              <p className="text-xs text-[#898493] mt-0.5">মার্চেন্ট লগইন ইমেইল, কন্ট্যাক্ট নম্বর ও প্যাকেজ নির্ধারণ করুন</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-extrabold text-[#898493] uppercase mb-1.5">ওনার নাম</label>
                <input
                  type="text"
                  value={formData.ownerName}
                  onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                  placeholder="মার্চেন্টের পুরো নাম"
                  className="w-full h-11 px-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-bold outline-none focus:bg-white focus:border-[#42216b]"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#898493] uppercase mb-1.5">ইমেইল অ্যাড্রেস *</label>
                <input
                  type="email"
                  value={formData.ownerEmail}
                  onChange={(e) => setFormData({ ...formData, ownerEmail: e.target.value })}
                  placeholder="owner@store.com"
                  className="w-full h-11 px-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-bold outline-none focus:bg-white focus:border-[#42216b]"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#898493] uppercase mb-1.5">মোবাইল নম্বর</label>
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
              <label className="block text-xs font-extrabold text-[#898493] uppercase mb-2">সাবস্ক্রিপশন টায়ার</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { id: 'starter' as const, name: 'Starter', limit: '৫০ প্রোডাক্ট · ২৫০MB', price: '৳ ১,৪৯৯/মাস' },
                  { id: 'business' as const, name: 'Business (জনপ্রিয়)', limit: '৫০০ প্রোডাক্ট · ২GB', price: '৳ ৩,৯৯৯/মাস' },
                  { id: 'enterprise' as const, name: 'Enterprise', limit: 'আনলিমিটেড · ১০GB', price: '৳ ৭,৯৯৯/মাস' },
                ].map((p) => (
                  <div
                    key={p.id}
                    onClick={() => setFormData({ ...formData, planId: p.id })}
                    className={`p-4 rounded-2xl border-2 transition cursor-pointer ${formData.planId === p.id
                        ? 'border-[#42216b] bg-[#f0ecf6]/40'
                        : 'border-[#ece9f0] hover:border-[#42216b]/30'
                      }`}
                  >
                    <div className="font-extrabold text-xs text-[#42216b]">{p.name}</div>
                    <div className="text-[11px] font-bold text-[#169b62] mt-1">{p.price}</div>
                    <div className="text-[10px] text-[#898493] font-mono mt-1">{p.limit}</div>
                  </div>
                ))}
              </div>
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
                <span>পরবর্তী: থিম টেমপ্লেট</span>
                <Check className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ধাপ ৩: ৫টি থিম টেমপ্লেট (T01 - T05) বাছাই */}
        {step === 3 && (
          <div className="bg-white rounded-3xl border border-[#ece9f0] p-6 md:p-8 space-y-6">
            <div className="border-b border-[#ece9f0] pb-4">
              <h2 className="text-base font-extrabold text-[#42216b] flex items-center gap-2">
                <Palette className="w-5 h-5 text-[#42216b]" />
                <span>স্টোরফ্রন্ট থিম টেমপ্লেট নির্বাচন (T01 – T05)</span>
              </h2>
              <p className="text-xs text-[#898493] mt-0.5">
                নির্বাচিত থিম অনুযায়ী স্টোরফ্রন্ট কালার, অরা ও ডিফল্ট পেজগুলো সেট হয়ে যাবে
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {MAIN_THEMES.map((t) => {
                const isSelected = formData.selectedThemeId === t.id;
                return (
                  <div
                    key={t.id}
                    onClick={() => handleSelectTheme(t.id)}
                    className={`p-5 rounded-2xl border-2 transition cursor-pointer flex flex-col justify-between ${isSelected
                        ? 'border-[#42216b] bg-[#f0ecf6]/30 ring-1 ring-[#42216b]'
                        : 'border-[#ece9f0] hover:border-[#42216b]/40'
                      }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-4 h-4 rounded-full border border-black/10"
                            style={{ backgroundColor: t.styles.primaryColor }}
                          />
                          <span className="text-xs font-extrabold text-[#42216b]">
                            {t.code} · {t.name}
                          </span>
                        </div>
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-white border border-[#ece9f0] text-[#898493]">
                          {t.category}
                        </span>
                      </div>
                      <p className="text-xs text-[#898493] leading-relaxed">{t.description}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#ece9f0] flex items-center justify-between text-xs">
                      <span className="text-[#898493] font-mono text-[11px]">
                        {t.pages.home.length} টি সেকশন ব্লক
                      </span>
                      <span className="font-extrabold text-[#42216b]">
                        {isSelected ? '✓ নির্বাচিত' : 'বাছাই করুন'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-between pt-4">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="h-11 px-5 rounded-xl border border-[#ece9f0] text-xs font-bold text-[#898493] hover:bg-[#f7f6f9] cursor-pointer"
              >
                পূর্ববর্তী
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="h-11 px-6 rounded-xl bg-[#42216b] hover:bg-[#5b3488] text-[#b8e637] text-xs font-extrabold flex items-center gap-2 cursor-pointer transition"
              >
                <span>পরবর্তী: সেকশন কাস্টমাইজ</span>
                <Check className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ধাপ ৪: সেকশন ব্লক ON/OFF ও চূড়ান্ত তৈরি */}
        {step === 4 && (
          <div className="bg-white rounded-3xl border border-[#ece9f0] p-6 md:p-8 space-y-6">
            <div className="border-b border-[#ece9f0] pb-4">
              <h2 className="text-base font-extrabold text-[#42216b] flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#42216b]" />
                <span>হোমপেজ সেকশন নির্বাচন ও স্টোর তৈরি</span>
              </h2>
              <p className="text-xs text-[#898493] mt-0.5">
                কোন সেকশনগুলো চালু থাকবে তা বেছে নিন — স্টোর তৈরির পর আলাদা এডিটর উইন্ডোতে সব টেক্সট ও ছবি বদলানো যাবে
              </p>
            </div>

            <div className="space-y-2.5">
              {customBlocks.map((block) => {
                const isActive = block.status === 'active';
                return (
                  <div
                    key={block.id}
                    className="flex items-center justify-between p-4 rounded-2xl border border-[#ece9f0] bg-[#f7f6f9]/60"
                  >
                    <div>
                      <div className="text-xs font-extrabold text-[#282433]">
                        {block.title || block.type}
                      </div>
                      <div className="text-[11px] font-mono text-[#898493]">{block.type}</div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleBlockStatus(block.id)}
                      className={`px-3.5 py-1.5 rounded-xl text-[11px] font-extrabold cursor-pointer transition ${isActive
                          ? 'bg-[#169b62] text-white'
                          : 'bg-white border border-[#ece9f0] text-[#898493]'
                        }`}
                    >
                      {isActive ? 'ON (চালু)' : 'OFF (বন্ধ)'}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="p-4 rounded-2xl bg-[#f0ecf6]/50 border border-[#42216b]/15 text-xs space-y-1">
              <div><strong>স্টোর:</strong> {formData.name} ({previewHost})</div>
              <div><strong>ওনার:</strong> {formData.ownerEmail} · <strong>প্ল্যান:</strong> {formData.planId}</div>
              <div><strong>থিম:</strong> {THEME_REGISTRY[formData.selectedThemeId]?.name}</div>
            </div>

            <div className="flex justify-between pt-4">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="h-11 px-5 rounded-xl border border-[#ece9f0] text-xs font-bold text-[#898493] hover:bg-[#f7f6f9] cursor-pointer"
              >
                পূর্ববর্তী
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleSubmit}
                className="h-11 px-6 rounded-xl bg-[#42216b] hover:bg-[#5b3488] text-[#b8e637] text-xs font-extrabold flex items-center gap-2 cursor-pointer transition disabled:opacity-50"
              >
                <span>{loading ? 'তৈরি হচ্ছে...' : 'স্টোর তৈরি করুন ও এডিটরে যান'}</span>
                <ExternalLink className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}