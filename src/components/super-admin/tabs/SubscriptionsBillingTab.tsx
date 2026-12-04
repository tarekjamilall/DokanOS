// src/components/super-admin/tabs/SubscriptionsBillingTab.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { StoreTenant } from '../types/super-admin';
import {
  Plus,
  Edit3,
  Trash2,
  Calendar,
  ShieldCheck,
  X,
  Check,
  CreditCard,
} from 'lucide-react';
import {
  getSubscriptionPlansAction,
  saveSubscriptionPlanAction,
  deleteSubscriptionPlanAction,
  updateStoreAccessAndBillingAction,
} from '@/app/actions/platform-admin-actions';

interface Props {
  stores: StoreTenant[];
}

export default function SubscriptionsBillingTab({ stores: initialStores }: Props) {
  const [subTab, setSubTab] = useState<'plans' | 'stores'>('plans');
  const [plans, setPlans] = useState<any[]>([]);
  const [stores, setStores] = useState<any[]>(initialStores || []);
  const [loadingPlans, setLoadingPlans] = useState(true);

  // প্ল্যান Create/Edit মোডাল স্টেট
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [planForm, setPlanForm] = useState({
    name: '',
    slug: '',
    priceBDT: 1499,
    billingCycle: 'monthly' as 'monthly' | 'yearly' | 'lifetime',
    maxProducts: 50,
    storageLimitMB: 250,
    allowCustomDomain: false,
    allowPremiumTemplates: false,
    description: '',
  });
  const [savingPlan, setSavingPlan] = useState(false);

  // স্টোর ম্যানুয়াল অ্যাক্সেস ও কাস্টম বিলিং মোডাল স্টেট
  const [editingStore, setEditingStore] = useState<any | null>(null);
  const [storeAccessForm, setStoreAccessForm] = useState({
    status: 'active' as 'active' | 'trial' | 'suspended',
    planRef: '',
    manualAccessUntil: '',
    customBillingAmount: '',
    customBillingNote: '',
  });
  const [savingStoreAccess, setSavingStoreAccess] = useState(false);

  useEffect(() => {
    setStores(initialStores || []);
  }, [initialStores]);

  const loadPlans = async () => {
    setLoadingPlans(true);
    try {
      const list = await getSubscriptionPlansAction();
      setPlans(list);
    } catch (e) {
      console.error(e);
    }
    setLoadingPlans(false);
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const openNewPlanModal = () => {
    setEditingPlanId(null);
    setPlanForm({
      name: '',
      slug: '',
      priceBDT: 1499,
      billingCycle: 'monthly',
      maxProducts: 50,
      storageLimitMB: 250,
      allowCustomDomain: false,
      allowPremiumTemplates: false,
      description: '',
    });
    setPlanModalOpen(true);
  };

  const openEditPlanModal = (p: any) => {
    setEditingPlanId(p.id);
    setPlanForm({
      name: p.name || '',
      slug: p.slug || '',
      priceBDT: p.priceBDT ?? 0,
      billingCycle: p.billingCycle || 'monthly',
      maxProducts: p.maxProducts ?? 50,
      storageLimitMB: p.storageLimitMB ?? 250,
      allowCustomDomain: Boolean(p.allowCustomDomain),
      allowPremiumTemplates: Boolean(p.allowPremiumTemplates),
      description: p.description || '',
    });
    setPlanModalOpen(true);
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!planForm.name.trim() || !planForm.slug.trim()) return;
    setSavingPlan(true);
    try {
      await saveSubscriptionPlanAction({
        ...(editingPlanId ? { id: editingPlanId } : {}),
        ...planForm,
      });
      setPlanModalOpen(false);
      await loadPlans();
    } catch (err: any) {
      alert(err.message || 'প্ল্যান সেভ করতে সমস্যা হয়েছে।');
    }
    setSavingPlan(false);
  };

  const handleDeletePlan = async (id: string) => {
    if (!confirm('এই সাবস্ক্রিপশন প্ল্যানটি ডিলিট করতে চান?')) return;
    try {
      await deleteSubscriptionPlanAction(id);
      await loadPlans();
    } catch {
      alert('প্ল্যান ডিলিট করতে সমস্যা হয়েছে।');
    }
  };

  const openStoreBillingModal = (s: any) => {
    setEditingStore(s);
    const currentPlanRefId = typeof s.planRef === 'object' ? s.planRef?.id : s.planRef || '';
    setStoreAccessForm({
      status: (s.status as 'active' | 'trial' | 'suspended') || 'active',
      planRef: currentPlanRefId,
      manualAccessUntil: s.manualAccessUntil ? String(s.manualAccessUntil).slice(0, 10) : '',
      customBillingAmount:
        s.customBillingAmount !== undefined && s.customBillingAmount !== null
          ? String(s.customBillingAmount)
          : '',
      customBillingNote: s.customBillingNote || '',
    });
  };

  const handleSaveStoreAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStore) return;
    setSavingStoreAccess(true);
    try {
      const res = await updateStoreAccessAndBillingAction({
        storeId: editingStore.id,
        status: storeAccessForm.status,
        planRef: storeAccessForm.planRef || null,
        manualAccessUntil: storeAccessForm.manualAccessUntil || null,
        customBillingAmount: storeAccessForm.customBillingAmount
          ? Number(storeAccessForm.customBillingAmount)
          : null,
        customBillingNote: storeAccessForm.customBillingNote,
      });
      if (res.success) {
        setStores((prev) =>
          prev.map((st) => (st.id === editingStore.id ? { ...st, ...res.doc } : st))
        );
        setEditingStore(null);
      }
    } catch (err: any) {
      alert(err.message || 'আপডেট করতে সমস্যা হয়েছে।');
    }
    setSavingStoreAccess(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ece9f0] pb-4">
        <div>
          <h2 className="text-lg font-extrabold text-[#42216b]">Subscriptions & Billing</h2>
          <p className="text-xs text-[#898493]">
            ডাইনামিক প্যাকেজ তৈরি/এডিট, ম্যানুয়াল অ্যাক্সেস ও স্টোর-ভিত্তিক কাস্টম বিলিং নিয়ন্ত্রণ
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex bg-[#f0ecf6]/70 p-1 rounded-xl border border-[#ece9f0]">
            <button
              onClick={() => setSubTab('plans')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                subTab === 'plans' ? 'bg-[#42216b] text-[#b8e637]' : 'text-[#898493]'
              }`}
            >
              Dynamic Plans ({plans.length})
            </button>
            <button
              onClick={() => setSubTab('stores')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                subTab === 'stores' ? 'bg-[#42216b] text-[#b8e637]' : 'text-[#898493]'
              }`}
            >
              Store Access & Custom Billing ({stores.length})
            </button>
          </div>

          {subTab === 'plans' && (
            <button
              type="button"
              onClick={openNewPlanModal}
              className="h-9 px-4 rounded-xl bg-[#42216b] hover:bg-[#5b3488] text-[#b8e637] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>নতুন প্ল্যান</span>
            </button>
          )}
        </div>
      </div>

      {/* TAB 1: DYNAMIC PLANS CRUD */}
      {subTab === 'plans' && (
        <>
          {loadingPlans ? (
            <p className="text-xs text-[#898493]">প্ল্যান লোড হচ্ছে...</p>
          ) : plans.length === 0 ? (
            <div className="bg-white border border-[#ece9f0] rounded-2xl p-8 text-center space-y-3">
              <CreditCard className="w-8 h-8 text-[#42216b] mx-auto opacity-50" />
              <h3 className="text-sm font-extrabold text-[#282433]">
                এখনো কোনো ডাইনামিক প্ল্যান তৈরি করা হয়নি
              </h3>
              <p className="text-xs text-[#898493]">
                উপরের &ldquo;নতুন প্ল্যান&rdquo; বাটনে ক্লিক করে আপনার পছন্দমতো প্যাকেজ তৈরি করুন।
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className="bg-white p-6 rounded-2xl border border-[#ece9f0] shadow-2xs space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#42216b] uppercase">
                        {plan.name}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditPlanModal(plan)}
                          className="p-1.5 rounded-lg text-[#42216b] hover:bg-[#f0ecf6] cursor-pointer"
                          title="এডিট করুন"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePlan(plan.id)}
                          className="p-1.5 rounded-lg text-[#d84a56] hover:bg-[#d84a56]/10 cursor-pointer"
                          title="ডিলিট করুন"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="text-3xl font-black text-[#282433]">
                      ৳ {Number(plan.priceBDT || 0).toLocaleString()}
                      <span className="text-xs text-[#898493] font-bold">
                        {' '}
                        /{plan.billingCycle === 'yearly' ? 'বছর' : plan.billingCycle === 'lifetime' ? 'লাইফটাইম' : 'মাস'}
                      </span>
                    </div>

                    <div className="text-xs font-bold text-[#169b62]">
                      {plan.maxProducts} প্রোডাক্টস · {plan.storageLimitMB} MB স্টোরেজ
                    </div>

                    {plan.description && (
                      <p className="text-[11px] text-[#898493]">{plan.description}</p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#ece9f0] flex items-center justify-between text-[11px] text-[#898493]">
                    <span>{plan.allowCustomDomain ? '✓ কাস্টম ডোমেইন' : '✕ সাবডোমেইন'}</span>
                    <span>{plan.allowPremiumTemplates ? '✓ প্রিমিয়াম থিম' : 'স্ট্যান্ডার্ড থিম'}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* TAB 2: STORE SUBSCRIPTIONS, MANUAL ACCESS & CUSTOM BILLING */}
      {subTab === 'stores' && (
        <div className="bg-white border border-[#ece9f0] rounded-2xl overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f7f6f9] border-b border-[#ece9f0] text-[11px] font-extrabold text-[#898493] uppercase">
                  <th className="py-3.5 px-4">স্টোর</th>
                  <th className="py-3.5 px-4">প্ল্যান</th>
                  <th className="py-3.5 px-4">স্ট্যাটাস</th>
                  <th className="py-3.5 px-4">ম্যানুয়াল অ্যাক্সেস মেয়াদ</th>
                  <th className="py-3.5 px-4">কাস্টম বিলিং</th>
                  <th className="py-3.5 px-4 text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ece9f0] text-xs">
                {stores.map((s) => (
                  <tr key={s.id} className="hover:bg-[#f7f6f9]/50">
                    <td className="py-3.5 px-4 font-bold text-[#282433]">
                      <div>{s.name}</div>
                      <div className="text-[10px] font-mono text-[#898493]">{s.slug}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-[#42216b]">
                        {s.planSummary || s.planType || 'Custom'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          s.status === 'active'
                            ? 'bg-[#169b62]/15 text-[#169b62]'
                            : s.status === 'trial'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-[#d84a56]/15 text-[#d84a56]'
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px]">
                      {s.manualAccessUntil ? String(s.manualAccessUntil).slice(0, 10) : '—'}
                    </td>
                    <td className="py-3.5 px-4">
                      {s.customBillingAmount ? (
                        <div>
                          <span className="font-bold text-[#282433]">
                            ৳ {Number(s.customBillingAmount).toLocaleString()}
                          </span>
                          {s.customBillingNote && (
                            <span className="block text-[10px] text-[#898493]">
                              {s.customBillingNote}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-[#898493]">স্ট্যান্ডার্ড</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => openStoreBillingModal(s)}
                        className="px-3 py-1.5 rounded-xl bg-[#42216b] text-[#b8e637] text-[11px] font-bold cursor-pointer hover:bg-[#5b3488]"
                      >
                        অ্যাক্সেস ও বিলিং
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: CREATE / EDIT PLAN */}
      {planModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSavePlan}
            className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#ece9f0] pb-3">
              <h3 className="text-sm font-extrabold text-[#42216b]">
                {editingPlanId ? 'সাবস্ক্রিপশন প্ল্যান এডিট করুন' : 'নতুন সাবস্ক্রিপশন প্ল্যান তৈরি করুন'}
              </h3>
              <button
                type="button"
                onClick={() => setPlanModalOpen(false)}
                className="p-1 text-[#898493] hover:text-[#282433] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold mb-1">প্ল্যান নাম *</label>
                <input
                  type="text"
                  required
                  value={planForm.name}
                  onChange={(e) =>
                    setPlanForm({
                      ...planForm,
                      name: e.target.value,
                      slug: editingPlanId
                        ? planForm.slug
                        : e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                    })
                  }
                  className="w-full h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-bold outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">স্লাগ *</label>
                <input
                  type="text"
                  required
                  value={planForm.slug}
                  onChange={(e) => setPlanForm({ ...planForm, slug: e.target.value })}
                  className="w-full h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-mono outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">মূল্য (BDT)</label>
                <input
                  type="number"
                  value={planForm.priceBDT}
                  onChange={(e) => setPlanForm({ ...planForm, priceBDT: Number(e.target.value) })}
                  className="w-full h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-mono outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">বিলিং সাইকেল</label>
                <select
                  value={planForm.billingCycle}
                  onChange={(e) =>
                    setPlanForm({ ...planForm, billingCycle: e.target.value as any })
                  }
                  className="w-full h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-bold outline-none"
                >
                  <option value="monthly">মাসিক (Monthly)</option>
                  <option value="yearly">বাৎসরিক (Yearly)</option>
                  <option value="lifetime">লাইফটাইম</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">সর্বোচ্চ প্রোডাক্ট</label>
                <input
                  type="number"
                  value={planForm.maxProducts}
                  onChange={(e) =>
                    setPlanForm({ ...planForm, maxProducts: Number(e.target.value) })
                  }
                  className="w-full h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-mono outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">স্টোরেজ (MB)</label>
                <input
                  type="number"
                  value={planForm.storageLimitMB}
                  onChange={(e) =>
                    setPlanForm({ ...planForm, storageLimitMB: Number(e.target.value) })
                  }
                  className="w-full h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-mono outline-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs font-bold">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={planForm.allowCustomDomain}
                  onChange={(e) =>
                    setPlanForm({ ...planForm, allowCustomDomain: e.target.checked })
                  }
                />
                <span>কাস্টম ডোমেইন</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={planForm.allowPremiumTemplates}
                  onChange={(e) =>
                    setPlanForm({ ...planForm, allowPremiumTemplates: e.target.checked })
                  }
                />
                <span>প্রিমিয়াম থিম</span>
              </label>
            </div>

            <div>
              <label className="block text-[11px] font-bold mb-1">সংক্ষিপ্ত বিবরণ</label>
              <textarea
                rows={2}
                value={planForm.description}
                onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPlanModalOpen(false)}
                className="h-9 px-4 rounded-xl border border-[#ece9f0] text-xs font-bold cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={savingPlan}
                className="h-9 px-5 rounded-xl bg-[#42216b] text-[#b8e637] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{savingPlan ? 'সেভ হচ্ছে...' : 'সেভ করুন'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 2: MANUAL ACCESS OVERRIDE & CUSTOM BILLING */}
      {editingStore && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveStoreAccess}
            className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#ece9f0] pb-3">
              <div>
                <h3 className="text-sm font-extrabold text-[#42216b] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  <span>{editingStore.name}</span>
                </h3>
                <span className="text-[11px] text-[#898493]">
                  প্ল্যান, ম্যানুয়াল অ্যাক্সেস ও কাস্টম বিলিং সেট করুন
                </span>
              </div>
              <button
                type="button"
                onClick={() => setEditingStore(null)}
                className="p-1 text-[#898493] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold mb-1">স্টোর স্ট্যাটাস</label>
                <select
                  value={storeAccessForm.status}
                  onChange={(e) =>
                    setStoreAccessForm({ ...storeAccessForm, status: e.target.value as any })
                  }
                  className="w-full h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-bold outline-none"
                >
                  <option value="active">Active (চালু)</option>
                  <option value="trial">Trial (ট্রায়াল)</option>
                  <option value="suspended">Suspended (বন্ধ)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold mb-1">
                  ডাইনামিক প্ল্যান (ম্যানুয়াল অ্যাক্সেস দিতে চাইলে ফাঁকা রাখুন)
                </label>
                <select
                  value={storeAccessForm.planRef}
                  onChange={(e) =>
                    setStoreAccessForm({ ...storeAccessForm, planRef: e.target.value })
                  }
                  className="w-full h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-bold outline-none"
                >
                  <option value="">-- কোনো প্ল্যান ছাড়া (Manual Access) --</option>
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (৳{p.priceBDT})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold mb-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#42216b]" />
                  <span>প্ল্যান ছাড়াই নির্দিষ্ট তারিখ পর্যন্ত অ্যাক্সেস চালু রাখুন</span>
                </label>
                <input
                  type="date"
                  value={storeAccessForm.manualAccessUntil}
                  onChange={(e) =>
                    setStoreAccessForm({ ...storeAccessForm, manualAccessUntil: e.target.value })
                  }
                  className="w-full h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-mono outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold mb-1">কাস্টম বিল (BDT)</label>
                  <input
                    type="number"
                    placeholder="যেমন: 2500"
                    value={storeAccessForm.customBillingAmount}
                    onChange={(e) =>
                      setStoreAccessForm({
                        ...storeAccessForm,
                        customBillingAmount: e.target.value,
                      })
                    }
                    className="w-full h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-mono outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold mb-1">বিলিং নোট</label>
                  <input
                    type="text"
                    placeholder="যেমন: ৩ মাসের চুক্তি"
                    value={storeAccessForm.customBillingNote}
                    onChange={(e) =>
                      setStoreAccessForm({ ...storeAccessForm, customBillingNote: e.target.value })
                    }
                    className="w-full h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingStore(null)}
                className="h-9 px-4 rounded-xl border border-[#ece9f0] text-xs font-bold cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={savingStoreAccess}
                className="h-9 px-5 rounded-xl bg-[#42216b] text-[#b8e637] text-xs font-extrabold cursor-pointer"
              >
                {savingStoreAccess ? 'আপডেট হচ্ছে...' : 'সেভ ও অ্যাক্সেস চালু করুন'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}