'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Sparkles, Check } from 'lucide-react';
import { StorageEngine } from '../data/storage-engine';

export default function StoreCreationWizardPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    storeName: '',
    slug: '',
    category: 'fashion',
    ownerName: '',
    ownerEmail: '',
    ownerPhone: '',
    password: '',
    theme: 'thm-fashion',
    plan: 'Pro' as const,
    productLimit: 500,
  });

  const handleFinish = async () => {
    setLoading(true);
    const newStore = {
      id: `str_${Date.now().toString().slice(-4)}`,
      name: form.storeName,
      slug: form.slug.toLowerCase().trim(),
      owner: {
        name: form.ownerName,
        email: form.ownerEmail,
        phone: form.ownerPhone,
      },
      plan: form.plan,
      status: 'active' as const,
      theme: form.theme,
      productCount: 0,
      productLimit: Number(form.productLimit),
      storageMB: 50,
      storageLimitMB: 2048,
      revenueBDT: 0,
      orderCount: 0,
      category: form.category,
      createdAt: new Date().toISOString().slice(0, 10),
      expiresAt: new Date(Date.now() + 365*24*60*60*1000).toISOString().slice(0, 10),
    };

    StorageEngine.addStore(newStore);
    setLoading(false);
    router.push('/ctrl-hq-99');
  };

  return (
    <div className="min-h-screen bg-[#f7f6f9] p-8 flex flex-col justify-center items-center font-sans">
      <div className="w-full max-w-2xl bg-white border border-[#ece9f0] rounded-3xl shadow-xl overflow-hidden flex flex-col">
        {/* হেডার */}
        <div className="p-6 bg-[#42216b] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/ctrl-hq-99" className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h2 className="text-base font-extrabold tracking-tight">নতুন মার্চেন্ট স্টোর অনবোর্ডিং (ফুল পেজ)</h2>
              <p className="text-xs text-white/70">ধাপ {step} এর ৫</p>
            </div>
          </div>
          <Sparkles className="w-5 h-5 text-[#b8e637]" />
        </div>

        {/* স্টেপ প্রগ্রেস বার */}
        <div className="grid grid-cols-5 h-1.5 bg-[#ece9f0]">
          {[1, 2, 3, 4, 5].map((s) => (
            <div key={s} className={`h-full ${s <= step ? 'bg-[#b8e637]' : 'bg-transparent'}`} />
          ))}
        </div>

        {/* ফর্ম কন্টেন্ট */}
        <div className="p-8 space-y-4 text-xs font-semibold">
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">দোকানের নাম</label>
                <input
                  type="text"
                  value={form.storeName}
                  onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                  placeholder="যেমন: ফ্যাশন হাউজ বিডি"
                  className="w-full h-11 px-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">সাবডোমেইন স্লাগ</label>
                <div className="flex items-center">
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
                    placeholder="fashionhouse"
                    className="flex-1 h-11 px-4 rounded-l-xl border border-r-0 border-[#ece9f0] bg-[#f7f6f9] font-mono font-bold outline-none"
                  />
                  <span className="h-11 px-4 bg-[#ece9f0] border border-[#ece9f0] rounded-r-xl flex items-center text-[#898493] font-mono text-xs">
                    .dokanos.com
                  </span>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">মার্চেন্টের পুরো নাম</label>
                <input
                  type="text"
                  value={form.ownerName}
                  onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                  placeholder="যেমন: তানভীর আহমেদ"
                  className="w-full h-11 px-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">মার্চেন্ট ইমেইল</label>
                  <input
                    type="email"
                    value={form.ownerEmail}
                    onChange={(e) => setForm({ ...form, ownerEmail: e.target.value })}
                    placeholder="merchant@example.com"
                    className="w-full h-11 px-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">মোবাইল নম্বর</label>
                  <input
                    type="text"
                    value={form.ownerPhone}
                    onChange={(e) => setForm({ ...form, ownerPhone: e.target.value })}
                    placeholder="017XXXXXXXX"
                    className="w-full h-11 px-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'thm-fashion', title: 'Modern Fashion', desc: 'পোশাক ও লাইফস্টাইল' },
                { id: 'thm-gadgets', title: 'Tech Gadget', desc: 'ইলেকট্রনিক্স ও গ্যাজেট' },
                { id: 'thm-grocery', title: 'Organic Grocery', desc: 'গ্রোসারি ও খাদ্যপণ্য' },
                { id: 'thm-single', title: '1-Product Landing', desc: 'সিঙ্গেল প্রডাক্ট ফানেল' },
              ].map((t) => (
                <div
                  key={t.id}
                  onClick={() => setForm({ ...form, theme: t.id })}
                  className={`p-4 rounded-2xl border-2 cursor-pointer ${
                    form.theme === t.id ? 'border-[#42216b] bg-[#f0ecf6]' : 'border-[#ece9f0] bg-white'
                  }`}
                >
                  <div className="font-extrabold text-[#42216b]">{t.title}</div>
                  <div className="text-[11px] text-[#898493] mt-1">{t.desc}</div>
                </div>
              ))}
            </div>
          )}

          {step === 4 && (
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'Starter', limit: 50, price: '৳ ১,৪৯৯' },
                { id: 'Pro', limit: 500, price: '৳ ৩,৯৯৯' },
                { id: 'Ultra', limit: 2000, price: '৳ ৭,৯৯৯' },
              ].map((p) => (
                <div
                  key={p.id}
                  onClick={() => setForm({ ...form, plan: p.id as any, productLimit: p.limit })}
                  className={`p-4 rounded-2xl border-2 text-center cursor-pointer ${
                    form.plan === p.id ? 'border-[#42216b] bg-[#f0ecf6]' : 'border-[#ece9f0] bg-white'
                  }`}
                >
                  <div className="font-extrabold text-[#42216b]">{p.id}</div>
                  <div className="text-xs font-bold text-[#169b62] mt-1">{p.price}</div>
                  <div className="text-[10px] text-[#898493] mt-1">{p.limit} প্রডাক্ট লিমিট</div>
                </div>
              ))}
            </div>
          )}

          {step === 5 && (
            <div className="bg-[#f7f6f9] p-5 rounded-2xl border border-[#ece9f0] space-y-2">
              <div className="text-xs font-extrabold text-[#42216b] uppercase mb-2">স্টোর প্রভিশনিং সামারি</div>
              <div className="flex justify-between"><span>দোকান:</span><span className="font-bold">{form.storeName}</span></div>
              <div className="flex justify-between"><span>ডোমেইন:</span><span className="font-bold font-mono text-[#42216b]">{form.slug}.dokanos.com</span></div>
              <div className="flex justify-between"><span>ওনার ইমেইল:</span><span className="font-bold">{form.ownerEmail}</span></div>
              <div className="flex justify-between"><span>প্ল্যান:</span><span className="font-bold text-[#169b62]">{form.plan}</span></div>
            </div>
          )}
        </div>

        {/* ফুটার বাটন */}
        <div className="p-6 bg-white border-t border-[#ece9f0] flex justify-between">
          {step > 1 ? (
            <button onClick={() => setStep(step - 1)} className="px-5 py-2.5 rounded-xl border border-[#ece9f0] font-bold cursor-pointer">
              পূর্ববর্তী ধাপ
            </button>
          ) : <div />}
          {step < 5 ? (
            <button onClick={() => setStep(step + 1)} className="px-6 py-2.5 rounded-xl bg-[#42216b] text-[#b8e637] font-extrabold cursor-pointer">
              পরবর্তী ধাপ
            </button>
          ) : (
            <button onClick={handleFinish} disabled={loading} className="px-7 py-2.5 rounded-xl bg-[#169b62] text-white font-extrabold cursor-pointer">
              {loading ? 'প্রভিশনিং চলছে...' : 'এখনই স্টোর চালু করুন'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}