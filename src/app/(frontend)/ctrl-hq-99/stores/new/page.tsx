// src/app/(frontend)/ctrl-hq-99/stores/new/page.tsx
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Check, Sparkles, Store, ShieldCheck, Palette, Layers, RefreshCw } from 'lucide-react';
import { provisionNewTenantStore } from '@/app/actions/store-provision';
import { THEME_REGISTRY } from '@/data/templates/theme-registry';

export default function NewStoreWizardPage() {
  const router = useRouter();
  const [step, setStep] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // ফর্ম স্টেট
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    customDomain: '',
    ownerName: '',
    ownerEmail: '',
    ownerPhone: '',
    planId: 'Pro',
    selectedThemeId: 'fashion-elite',
  });

  // নাম লিখলে স্বয়ংক্রিয় রোমানাইজড স্লাগ তৈরি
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
      const res = await provisionNewTenantStore(formData);
      if (res.success) {
        // তৈরি হওয়া মাত্রই সরাসরি ফুল-স্ক্রিন ভিজ্যুয়াল বিল্ডারে নিয়ে যাবে
        router.push(`/ctrl-hq-99/builder/${res.tenantId}`);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'স্টোর তৈরি করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f6f9] text-[#282433] flex flex-col font-sans">
      {/* টপ হেডার বার */}
      <header className="h-16 bg-white border-b border-[#ece9f0] px-8 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <Link
            href="/ctrl-hq-99"
            className="w-9 h-9 rounded-xl border border-[#ece9f0] hover:bg-[#f7f6f9] flex items-center justify-center text-[#898493] hover:text-[#282433] transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-sm font-extrabold text-[#42216b]">নতুন স্টোর প্রভিশনিং উইজার্ড</h1>
            <p className="text-[11px] text-[#898493]">ক্লাউড আর্কিটেকচার, ডেটাবেস ও রেডিমেড থিম সেটআপ</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold text-[#42216b] bg-[#f0ecf6] px-3 py-1 rounded-xl">
            ধাপ {step} / ৩
          </span>
        </div>
      </header>

      {/* মূল কন্টেন্ট এরিয়া */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-8">
        {errorMsg && (
          <div className="mb-6 p-4 rounded-2xl bg-[#d84a56]/10 border border-[#d84a56]/30 text-xs font-bold text-[#d84a56]">
            {errorMsg}
          </div>
        )}

        {/* ধাপ ১: স্টোর বেসিক ও সাবডোমেইন */}
        {step === 1 && (
          <div className="bg-white rounded-3xl border border-[#ece9f0] p-8 shadow-2xs space-y-6">
            <div className="border-b border-[#ece9f0] pb-4">
              <h2 className="text-base font-extrabold text-[#42216b] flex items-center gap-2">
                <Store className="w-5 h-5 text-[#42216b]" />
                <span>স্টোরের প্রাথমিক তথ্য ও ডোমেইন</span>
              </h2>
              <p className="text-xs text-[#898493] mt-0.5">মার্চেন্টের স্টোরের নাম এবং ক্লাউড সাবডোমেইন নির্ধারণ করুন</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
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
                  সিস্টেম সাবডোমেইন (Slug) *
                </label>
                <div className="flex items-center">
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().trim() })}
                    placeholder="ariyan-fashion"
                    className="flex-1 h-11 px-4 rounded-l-xl border border-r-0 border-[#ece9f0] bg-[#f7f6f9] text-xs font-mono font-bold outline-none focus:bg-white focus:border-[#42216b]"
                  />
                  <span className="h-11 px-3.5 bg-[#f0ecf6] border border-[#ece9f0] rounded-r-xl flex items-center text-xs font-mono font-bold text-[#42216b]">
                    .dokanos.com
                  </span>
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-extrabold text-[#898493] uppercase mb-1.5">
                  কাস্টম ডোমেইন (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  value={formData.customDomain}
                  onChange={(e) => setFormData({ ...formData, customDomain: e.target.value })}
                  placeholder="যেমন: [suspicious link removed]"
                  className="w-full h-11 px-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-mono font-bold outline-none focus:bg-white focus:border-[#42216b]"
                />
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button
                type="button"
                disabled={!formData.name || !formData.slug}
                onClick={() => setStep(2)}
                className="h-11 px-6 rounded-xl bg-[#42216b] hover:bg-[#5b3488] text-[#b8e637] text-xs font-extrabold flex items-center gap-2 cursor-pointer transition disabled:opacity-40"
              >
                <span>পরবর্তী: ওনার ও প্যাকেজ</span>
                <Check className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ধাপ ২: ওনার প্রোফাইল ও সাবস্ক্রিপশন প্ল্যান */}
        {step === 2 && (
          <div className="bg-white rounded-3xl border border-[#ece9f0] p-8 shadow-2xs space-y-6">
            <div className="border-b border-[#ece9f0] pb-4">
              <h2 className="text-base font-extrabold text-[#42216b] flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#42216b]" />
                <span>মার্চেন্ট ওনার ও সাবস্ক্রিপশন প্ল্যান</span>
              </h2>
              <p className="text-xs text-[#898493] mt-0.5">অ্যাডমিন অ্যাকাউন্টের বিবরণ ও নির্ধারিত কোটা প্যাকেজ</p>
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

            {/* প্ল্যান নির্বাচন কার্ড */}
            <div className="pt-2">
              <label className="block text-xs font-extrabold text-[#898493] uppercase mb-2">সাবস্ক্রিপশন টায়ার</label>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { id: 'Starter', name: 'Starter', limit: '৩০০ প্রোডাক্ট', price: '৳ ৯৯৯/মাস' },
                  { id: 'Pro', name: 'Pro (জনপ্রিয়)', limit: '১,০০০ প্রোডাক্ট', price: '৳ ২,৪৯৯/মাস' },
                  { id: 'Ultra', name: 'Ultra Enterprise', limit: '৫,০০০ প্রোডাক্ট', price: '৳ ৫,৯৯৯/মাস' },
                ].map((p) => (
                  <div
                    key={p.id}
                    onClick={() => setFormData({ ...formData, planId: p.id })}
                    className={`p-4 rounded-2xl border-2 transition cursor-pointer ${
                      formData.planId === p.id
                        ? 'border-[#42216b] bg-[#f0ecf6]/40 shadow-xs'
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
                <span>পরবর্তী: থিম টেমপ্লেট নির্বাচন</span>
                <Check className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ধাপ ৩: লাইভ থিম ও ব্লক টেমপ্লেট বাছাই */}
        {step === 3 && (
          <div className="bg-white rounded-3xl border border-[#ece9f0] p-8 shadow-2xs space-y-6">
            <div className="border-b border-[#ece9f0] pb-4">
              <h2 className="text-base font-extrabold text-[#42216b] flex items-center gap-2">
                <Palette className="w-5 h-5 text-[#42216b]" />
                <span>রেডিমেড থিম টেমপ্লেট নির্বাচন</span>
              </h2>
              <p className="text-xs text-[#898493] mt-0.5">
                নির্বাচিত থিম অনুযায়ী সম্পূর্ণ ওয়েবসাইট ও ৫টি এসেনশিয়াল পেজ অটো-বিল্ড হয়ে যাবে
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {Object.values(THEME_REGISTRY).map((t) => {
                const isSelected = formData.selectedThemeId === t.id;
                return (
                  <div
                    key={t.id}
                    onClick={() => setFormData({ ...formData, selectedThemeId: t.id })}
                    className={`p-6 rounded-2xl border-2 transition cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'border-[#42216b] bg-[#f0ecf6]/30 shadow-xs ring-1 ring-[#42216b]'
                        : 'border-[#ece9f0] hover:border-[#42216b]/40'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-extrabold text-[#42216b]">{t.name}</span>
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-white border border-[#ece9f0] text-[#898493]">
                          {t.category}
                        </span>
                      </div>
                      <p className="text-xs text-[#898493] leading-relaxed">{t.description}</p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#ece9f0] flex items-center justify-between text-xs">
                      <span className="text-[#898493] font-mono text-[11px]">
                        {t.pages.home.length} টি রেডিমেড ব্লক অন্তর্ভুক্ত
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
                disabled={loading}
                onClick={handleSubmit}
                className="h-12 px-8 rounded-xl bg-[#42216b] hover:bg-[#5b3488] text-[#b8e637] text-xs font-extrabold flex items-center gap-2 cursor-pointer transition shadow-md disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>সাইট আর্কিটেকচার তৈরি হচ্ছে...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>স্টোর তৈরি ও সাইট বিল্ডারে প্রবেশ করুন</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}