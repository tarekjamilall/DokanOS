// src/components/super-admin/CreateStoreWizardModal.tsx
'use client';

import React, { useState } from 'react';
import { 
  X, 
  Store, 
  User, 
  Palette, 
  CreditCard, 
  CheckCircle2, 
  ChevronRight, 
  ChevronLeft,
  Loader2,
  Sparkles
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onStoreCreated: (newTenant: any) => void;
}

export default function CreateStoreWizardModal({ isOpen, onClose, onStoreCreated }: Props) {
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // ফর্ম স্টেট
  const [formData, setFormData] = useState({
    storeName: '',
    slug: '',
    category: 'fashion',
    ownerName: '',
    ownerEmail: '',
    ownerPhone: '',
    password: '',
    theme: 'thm-fashion',
    plan: 'Pro',
    productLimit: 500,
  });

  if (!isOpen) return null;

  const handleNext = () => {
    setErrorMsg('');
    if (currentStep === 1) {
      if (!formData.storeName || !formData.slug) {
        setErrorMsg('স্টোরের নাম এবং সাবডোমেইন পূরণ করুন');
        return;
      }
    }
    if (currentStep === 2) {
      if (!formData.ownerName || !formData.ownerEmail || !formData.password) {
        setErrorMsg('ওনারের নাম, ইমেইল এবং পাসওয়ার্ড পূরণ করুন');
        return;
      }
    }
    setCurrentStep((prev) => Math.min(prev + 1, 5));
  };

  const handlePrev = () => {
    setErrorMsg('');
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleDeploy = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const res = await fetch('/api/super-admin/tenants/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (res.ok) {
        onStoreCreated(data.tenant);
        onClose();
      } else {
        setErrorMsg(data.error || 'স্টোর তৈরি করতে সমস্যা হয়েছে');
      }
    } catch (err: any) {
      setErrorMsg('সার্ভারে যোগাযোগ করা যায়নি');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#282433]/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-2xl border border-[#ece9f0] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* মোডাল হেডার */}
        <div className="p-6 bg-[#42216b] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center text-[#b8e637]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold tracking-tight">নতুন মার্চেন্ট স্টোর উইজার্ড</h2>
              <p className="text-xs text-white/70">ধাপ {currentStep} এর ৫: {
                currentStep === 1 ? 'স্টোর ইনফরমেশন ও সাবডোমেইন' :
                currentStep === 2 ? 'মার্চেন্ট ওনার ক্রেডেনশিয়াল' :
                currentStep === 3 ? 'ডিফল্ট থিম ও লেআউট' :
                currentStep === 4 ? 'সাবস্ক্রিপশন প্ল্যান ও কোটা' : 'চূড়ান্ত পর্যালোচনা ও ডেপ্লয়'
              }</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* স্টেপ প্রোগ্রেস বার */}
        <div className="grid grid-cols-5 h-1.5 bg-[#ece9f0]">
          {[1, 2, 3, 4, 5].map((s) => (
            <div 
              key={s} 
              className={`h-full transition-all duration-300 ${s <= currentStep ? 'bg-[#b8e637]' : 'bg-transparent'}`} 
            />
          ))}
        </div>

        {/* এরর মেসেজ বার */}
        {errorMsg && (
          <div className="px-6 py-2.5 bg-[#d84a56]/10 border-b border-[#d84a56]/20 text-[#d84a56] text-xs font-bold">
            ⚠️ {errorMsg}
          </div>
        )}

        {/* ফর্ম বডি */}
        <div className="p-8 overflow-y-auto flex-1 space-y-5 text-xs font-semibold text-[#282433]">
          
          {/* STEP 1: Basic Info */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1.5">দোকানের নাম</label>
                <input 
                  type="text" 
                  value={formData.storeName}
                  onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                  placeholder="যেমন: ফ্যাশন হাউজ বিডি" 
                  className="w-full h-11 px-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] focus:bg-white focus:border-[#42216b] outline-none font-bold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1.5">সাবডোমেইন স্লাগ</label>
                <div className="flex items-center">
                  <input 
                    type="text" 
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
                    placeholder="fashionhouse" 
                    className="flex-1 h-11 px-4 rounded-l-xl border border-r-0 border-[#ece9f0] bg-[#f7f6f9] focus:bg-white focus:border-[#42216b] outline-none font-mono font-bold"
                  />
                  <span className="h-11 px-4 bg-[#ece9f0] border border-[#ece9f0] rounded-r-xl flex items-center text-[#898493] font-mono text-xs">
                    .dokanos.com
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1.5">বিজনেস ক্যাটাগরি</label>
                <select 
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full h-11 px-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold outline-none"
                >
                  <option value="fashion">ফ্যাশন ও ক্লথিং (Fashion)</option>
                  <option value="gadgets">গ্যাজেটস ও ইলেকট্রনিক্স (Gadgets)</option>
                  <option value="grocery">অর্গানিক গ্রোসারি (Grocery)</option>
                  <option value="cosmetics">কসমেটিক্স ও বিউটি (Cosmetics)</option>
                </select>
              </div>
            </div>
          )}

          {/* STEP 2: Owner Credentials */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1.5">মার্চেন্টের পুরো নাম</label>
                <input 
                  type="text" 
                  value={formData.ownerName}
                  onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                  placeholder="যেমন: তানভীর আহমেদ" 
                  className="w-full h-11 px-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] focus:bg-white focus:border-[#42216b] outline-none font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1.5">মার্চেন্ট ইমেইল</label>
                  <input 
                    type="email" 
                    value={formData.ownerEmail}
                    onChange={(e) => setFormData({ ...formData, ownerEmail: e.target.value })}
                    placeholder="merchant@example.com" 
                    className="w-full h-11 px-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] focus:bg-white focus:border-[#42216b] outline-none font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1.5">মোবাইল নম্বর</label>
                  <input 
                    type="text" 
                    value={formData.ownerPhone}
                    onChange={(e) => setFormData({ ...formData, ownerPhone: e.target.value })}
                    placeholder="017XXXXXXXX" 
                    className="w-full h-11 px-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] focus:bg-white focus:border-[#42216b] outline-none font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1.5">প্রাথমিক এডমিন পাসওয়ার্ড</label>
                <input 
                  type="password" 
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="••••••••" 
                  className="w-full h-11 px-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] focus:bg-white focus:border-[#42216b] outline-none font-bold"
                />
              </div>
            </div>
          )}

          {/* STEP 3: Theme Preset */}
          {currentStep === 3 && (
            <div className="space-y-3">
              <label className="block text-[11px] font-extrabold text-[#898493] uppercase">ডিফল্ট ফ্রন্টএন্ড থিম নির্বাচন করুন</label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'thm-fashion', title: 'Modern Fashion', desc: 'পোশাক, জুয়েলারি ও প্রিমিয়াম লাইফস্টাইল' },
                  { id: 'thm-gadgets', title: 'Tech Gadget Pulse', desc: 'ইলেকট্রনিক্স, মোবাইল ও গ্যাজেট শপ' },
                  { id: 'thm-grocery', title: 'Organic Grocery', desc: 'ফলমূল, শাকসবজি ও ডেইলি নিডস' },
                  { id: 'thm-single', title: '1-Product Landing', desc: 'হাই-কনভার্সন সিঙ্গেল প্রডাক্ট ফানেল' },
                ].map((t) => (
                  <div
                    key={t.id}
                    onClick={() => setFormData({ ...formData, theme: t.id })}
                    className={`p-4 rounded-2xl border-2 transition cursor-pointer ${
                      formData.theme === t.id 
                        ? 'border-[#42216b] bg-[#f0ecf6]' 
                        : 'border-[#ece9f0] bg-white hover:border-[#898493]'
                    }`}
                  >
                    <div className="font-extrabold text-[#42216b] text-sm">{t.title}</div>
                    <div className="text-[11px] text-[#898493] mt-1">{t.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4: Plan & Quotas */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <label className="block text-[11px] font-extrabold text-[#898493] uppercase">সাবস্ক্রিপশন টায়ার</label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'Starter', limit: 50, price: '৳ ১,৪৯৯/মাস' },
                  { id: 'Pro', limit: 500, price: '৳ ৩,৯৯৯/মাস' },
                  { id: 'Ultra', limit: 2000, price: '৳ ৭,৯৯৯/মাস' },
                ].map((p) => (
                  <div
                    key={p.id}
                    onClick={() => setFormData({ ...formData, plan: p.id, productLimit: p.limit })}
                    className={`p-4 rounded-2xl border-2 text-center transition cursor-pointer ${
                      formData.plan === p.id 
                        ? 'border-[#42216b] bg-[#f0ecf6]' 
                        : 'border-[#ece9f0] bg-white hover:border-[#898493]'
                    }`}
                  >
                    <div className="font-extrabold text-sm text-[#42216b]">{p.id}</div>
                    <div className="text-xs font-bold text-[#169b62] mt-1">{p.price}</div>
                    <div className="text-[10px] text-[#898493] mt-1">{p.limit} টি প্রোডাক্ট লিমিট</div>
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1.5">কাস্টম প্রোডাক্ট ক্যাপাসিটি কোটা</label>
                <input 
                  type="number" 
                  value={formData.productLimit}
                  onChange={(e) => setFormData({ ...formData, productLimit: Number(e.target.value) })}
                  className="w-full h-11 px-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold"
                />
              </div>
            </div>
          )}

          {/* STEP 5: Review & Deploy */}
          {currentStep === 5 && (
            <div className="space-y-3 bg-[#f7f6f9] p-5 rounded-2xl border border-[#ece9f0]">
              <div className="text-xs font-extrabold text-[#42216b] uppercase tracking-wider mb-2">স্টোর কনফিগারেশন সামারি</div>
              <div className="flex justify-between py-1.5 border-b border-[#ece9f0]">
                <span className="text-[#898493]">দোকানের নাম:</span>
                <span className="font-bold">{formData.storeName}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#ece9f0]">
                <span className="text-[#898493]">লাইভ ইউআরএল:</span>
                <span className="font-bold text-[#42216b] font-mono">{formData.slug}.dokanos.com</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#ece9f0]">
                <span className="text-[#898493]">মার্চেন্ট ইমেইল:</span>
                <span className="font-bold">{formData.ownerEmail}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#ece9f0]">
                <span className="text-[#898493]">সিলেক্টেড থিম:</span>
                <span className="font-bold">{formData.theme}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-[#898493]">প্যাকেজ ও ক্যাপাসিটি:</span>
                <span className="font-bold text-[#169b62]">{formData.plan} ({formData.productLimit} Products)</span>
              </div>
            </div>
          )}

        </div>

        {/* ফুটার কন্ট্রোলস */}
        <div className="p-6 bg-white border-t border-[#ece9f0] flex justify-between items-center">
          {currentStep > 1 ? (
            <button
              onClick={handlePrev}
              disabled={loading}
              className="px-5 py-2.5 rounded-xl border border-[#ece9f0] text-xs font-extrabold text-[#282433] hover:bg-[#f7f6f9] transition flex items-center gap-1.5 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>পূর্ববর্তী</span>
            </button>
          ) : <div />}

          {currentStep < 5 ? (
            <button
              onClick={handleNext}
              className="px-6 py-2.5 rounded-xl bg-[#42216b] text-[#b8e637] text-xs font-extrabold hover:bg-[#5b3488] transition flex items-center gap-1.5 cursor-pointer"
            >
              <span>পরবর্তী ধাপ</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleDeploy}
              disabled={loading}
              className="px-7 py-2.5 rounded-xl bg-[#169b62] text-white text-xs font-extrabold hover:bg-[#138051] transition flex items-center gap-2 shadow-sm cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>স্টোর প্রোভিশন হচ্ছে...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>এখনই স্টোর চালু করুন</span>
                </>
              )}
            </button>
          )}
        </div>

      </div>
    </div>
  );
}