// src/components/super-admin/tabs/SubscriptionsBillingTab.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { StoreTenant } from '../types/super-admin';
import { Plus, Edit3, Trash2, X, CreditCard, Wallet } from 'lucide-react';
import {
  getSubscriptionPlansAction,
  saveSubscriptionPlanAction,
  deleteSubscriptionPlanAction,
  updateStoreAccessAndBillingAction,
} from '@/app/actions/platform-admin-actions';
import { recordTenantPaymentAction } from '@/app/actions/super-admin';

interface Props {
  stores: StoreTenant[];
}

export default function SubscriptionsBillingTab({ stores: initialStores }: Props) {
  const [subTab, setSubTab] = useState<'plans' | 'stores'>('plans');
  const [plans, setPlans] = useState<any[]>([]);
  const [stores, setStores] = useState<any[]>(initialStores || []);
  const [loadingPlans, setLoadingPlans] = useState(true);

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

  const [editingStore, setEditingStore] = useState<any | null>(null);
  const [storeAccessForm, setStoreAccessForm] = useState({
    status: 'active' as 'active' | 'trial' | 'suspended' | 'expired',
    planRef: '',
    manualAccessUntil: '',
    customBillingAmount: '',
    customBillingNote: '',
  });
  const [savingStoreAccess, setSavingStoreAccess] = useState(false);

  const [paymentStore, setPaymentStore] = useState<any | null>(null);
  const [paymentForm, setPaymentForm] = useState({
    paidDelta: 0,
    dueAmount: 0,
    note: '',
    newExpiryDate: '',
  });
  const [savingPayment, setSavingPayment] = useState(false);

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
      alert(err.message || 'Failed to save plan.');
    }
    setSavingPlan(false);
  };

  const handleDeletePlan = async (id: string) => {
    if (!confirm('Are you sure you want to delete this subscription plan?')) return;
    try {
      await deleteSubscriptionPlanAction(id);
      await loadPlans();
    } catch {
      alert('Failed to delete plan.');
    }
  };

  const openStoreBillingModal = (s: any) => {
    setEditingStore(s);
    const currentPlanRefId = typeof s.planRef === 'object' ? s.planRef?.id : s.planRef || '';
    setStoreAccessForm({
      status: (s.status as 'active' | 'trial' | 'suspended' | 'expired') || 'active',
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
        status: storeAccessForm.status as any,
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
      alert(err.message || 'Failed to update store billing.');
    }
    setSavingStoreAccess(false);
  };

  const openPaymentModal = (s: any) => {
    setPaymentStore(s);
    setPaymentForm({
      paidDelta: Number(s.customBillingAmount) || 0,
      dueAmount: Number(s.dueAmount) || 0,
      note: 'Monthly Subscription Renewal',
      newExpiryDate: s.expiryDate ? String(s.expiryDate).slice(0, 10) : '',
    });
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentStore) return;
    setSavingPayment(true);
    try {
      const res = await recordTenantPaymentAction(paymentStore.id, {
        paidDelta: Number(paymentForm.paidDelta) || 0,
        dueAmount: Number(paymentForm.dueAmount) || 0,
        note: paymentForm.note,
        newExpiryDate: paymentForm.newExpiryDate || undefined,
      });
      if (res?.success) {
        setStores((prev) =>
          prev.map((st) =>
            st.id === paymentStore.id
              ? {
                  ...st,
                  paidAmount: res.updated.paidAmount,
                  dueAmount: res.updated.dueAmount,
                  expiryDate: res.updated.expiryDate,
                  expiresAt: res.updated.expiryDate || st.expiresAt,
                  billingHistory: res.updated.billingHistory,
                }
              : st
          )
        );
        setPaymentStore(null);
      }
    } catch (err: any) {
      alert(err.message || 'Failed to record payment.');
    }
    setSavingPayment(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ece9f0] pb-4">
        <div>
          <h2 className="text-lg font-extrabold text-[#42216b]">Subscriptions & Billing</h2>
          <p className="text-xs text-[#898493]">
            Manage dynamic plans, store renewal dates, paid/due ledger, and manual overrides
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex bg-[#f0ecf6]/70 p-1 rounded-xl border border-[#ece9f0]">
            <button
              type="button"
              onClick={() => setSubTab('plans')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                subTab === 'plans' ? 'bg-[#42216b] text-[#b8e637]' : 'text-[#898493]'
              }`}
            >
              Dynamic Plans ({plans.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('stores')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                subTab === 'stores' ? 'bg-[#42216b] text-[#b8e637]' : 'text-[#898493]'
              }`}
            >
              Store Billing & Ledger ({stores.length})
            </button>
          </div>

          {subTab === 'plans' && (
            <button
              type="button"
              onClick={openNewPlanModal}
              className="h-9 px-4 rounded-xl bg-[#42216b] hover:bg-[#5b3488] text-[#b8e637] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>New Plan</span>
            </button>
          )}
        </div>
      </div>

      {/* TAB 1: DYNAMIC PLANS */}
      {subTab === 'plans' && (
        <>
          {loadingPlans ? (
            <p className="text-xs text-[#898493]">Loading plans...</p>
          ) : plans.length === 0 ? (
            <div className="bg-white border border-[#ece9f0] rounded-2xl p-8 text-center space-y-3">
              <CreditCard className="w-8 h-8 text-[#42216b] mx-auto opacity-50" />
              <h3 className="text-sm font-extrabold text-[#282433]">
                No dynamic plans created yet
              </h3>
              <p className="text-xs text-[#898493]">
                Click &ldquo;New Plan&rdquo; above to create your subscription tiers.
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
                      <span className="text-xs font-extrabold text-[#42216b] uppercase tracking-wider">
                        {plan.name}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditPlanModal(plan)}
                          className="p-1.5 rounded-lg hover:bg-[#f0ecf6] text-[#42216b] cursor-pointer"
                          title="Edit Plan"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePlan(plan.id)}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 cursor-pointer"
                          title="Delete Plan"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="text-2xl font-black text-[#282433]">
                      ৳ {Number(plan.priceBDT || 0).toLocaleString()}
                      <span className="text-xs font-normal text-[#898493]">
                        /{plan.billingCycle}
                      </span>
                    </div>
                    {plan.description && (
                      <p className="text-[11px] text-[#898493]">{plan.description}</p>
                    )}
                    <ul className="pt-2 space-y-1 text-xs text-[#282433] font-semibold">
                      <li>• Max Products: {plan.maxProducts}</li>
                      <li>• Storage Limit: {plan.storageLimitMB} MB</li>
                      <li>• Custom Domain: {plan.allowCustomDomain ? 'Included' : 'No'}</li>
                      <li>• Premium Themes: {plan.allowPremiumTemplates ? 'Included' : 'No'}</li>
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* TAB 2: STORE BILLING & PAID/DUE LEDGER */}
      {subTab === 'stores' && (
        <div className="bg-white border border-[#ece9f0] rounded-2xl overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#f7f6f9] border-b border-[#ece9f0] text-[11px] font-extrabold text-[#898493] uppercase tracking-wider">
                  <th className="py-3.5 px-4">Store</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Next Renewal</th>
                  <th className="py-3.5 px-4">Paid (BDT)</th>
                  <th className="py-3.5 px-4">Due (BDT)</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ece9f0] font-semibold">
                {stores.map((s) => (
                  <tr key={s.id} className="hover:bg-[#f7f6f9]/60">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#282433]">{s.name}</div>
                      <div className="text-[11px] text-[#898493] font-mono">{s.slug}</div>
                    </td>
                    <td className="py-3.5 px-4 capitalize">
                      <span
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold ${
                          s.status === 'active'
                            ? 'bg-[#169b62]/10 text-[#169b62]'
                            : s.status === 'expired'
                              ? 'bg-[#d84a56]/10 text-[#d84a56]'
                              : 'bg-[#d98b18]/10 text-[#d98b18]'
                        }`}
                      >
                        {s.status || 'active'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[#282433]">
                      {s.expiresAt ? String(s.expiresAt).slice(0, 10) : 'Not Set'}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[#169b62] font-bold">
                      ৳ {Number(s.paidAmount || 0).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[#d84a56] font-bold">
                      ৳ {Number(s.dueAmount || 0).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-1.5">
                      <button
                        type="button"
                        onClick={() => openPaymentModal(s)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#169b62]/10 hover:bg-[#169b62] text-[#169b62] hover:text-white text-[11px] font-bold transition cursor-pointer inline-flex items-center gap-1"
                      >
                        <Wallet className="w-3 h-3" />
                        <span>Record Payment</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openStoreBillingModal(s)}
                        className="px-2.5 py-1.5 rounded-lg border border-[#ece9f0] hover:bg-[#f7f6f9] text-[11px] font-bold text-[#42216b] cursor-pointer"
                      >
                        Access Override
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Plan Create/Edit Modal */}
      {planModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md border border-[#ece9f0] shadow-xl overflow-hidden">
            <div className="p-4 bg-[#42216b] text-white flex items-center justify-between text-xs font-extrabold">
              <span>{editingPlanId ? 'Edit Subscription Plan' : 'Create New Plan'}</span>
              <button type="button" onClick={() => setPlanModalOpen(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSavePlan} className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#898493] mb-1">Plan Name</label>
                  <input
                    required
                    value={planForm.name}
                    onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-[#ece9f0]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#898493] mb-1">Slug</label>
                  <input
                    required
                    value={planForm.slug}
                    onChange={(e) => setPlanForm({ ...planForm, slug: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-[#ece9f0]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#898493] mb-1">Price (BDT)</label>
                  <input
                    type="number"
                    value={planForm.priceBDT}
                    onChange={(e) => setPlanForm({ ...planForm, priceBDT: Number(e.target.value) })}
                    className="w-full h-9 px-3 rounded-lg border border-[#ece9f0]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#898493] mb-1">Billing Cycle</label>
                  <select
                    value={planForm.billingCycle}
                    onChange={(e) => setPlanForm({ ...planForm, billingCycle: e.target.value as any })}
                    className="w-full h-9 px-3 rounded-lg border border-[#ece9f0]"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                    <option value="lifetime">Lifetime</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#898493] mb-1">Max Products</label>
                  <input
                    type="number"
                    value={planForm.maxProducts}
                    onChange={(e) => setPlanForm({ ...planForm, maxProducts: Number(e.target.value) })}
                    className="w-full h-9 px-3 rounded-lg border border-[#ece9f0]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#898493] mb-1">Storage (MB)</label>
                  <input
                    type="number"
                    value={planForm.storageLimitMB}
                    onChange={(e) =>
                      setPlanForm({ ...planForm, storageLimitMB: Number(e.target.value) })
                    }
                    className="w-full h-9 px-3 rounded-lg border border-[#ece9f0]"
                  />
                </div>
              </div>
              <div className="flex items-center gap-4 pt-1">
                <label className="flex items-center gap-1.5 font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={planForm.allowCustomDomain}
                    onChange={(e) =>
                      setPlanForm({ ...planForm, allowCustomDomain: e.target.checked })
                    }
                  />
                  <span>Custom Domain</span>
                </label>
                <label className="flex items-center gap-1.5 font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={planForm.allowPremiumTemplates}
                    onChange={(e) =>
                      setPlanForm({ ...planForm, allowPremiumTemplates: e.target.checked })
                    }
                  />
                  <span>Premium Themes</span>
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setPlanModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#ece9f0] font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingPlan}
                  className="px-4 py-2 rounded-lg bg-[#42216b] text-[#b8e637] font-extrabold cursor-pointer"
                >
                  {savingPlan ? 'Saving...' : 'Save Plan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Store Access Override Modal */}
      {editingStore && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md border border-[#ece9f0] shadow-xl overflow-hidden">
            <div className="p-4 bg-[#42216b] text-white flex items-center justify-between text-xs font-extrabold">
              <span>Access Override — {editingStore.name}</span>
              <button type="button" onClick={() => setEditingStore(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveStoreAccess} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[#898493] mb-1">Status</label>
                <select
                  value={storeAccessForm.status}
                  onChange={(e) =>
                    setStoreAccessForm({ ...storeAccessForm, status: e.target.value as any })
                  }
                  className="w-full h-9 px-3 rounded-lg border border-[#ece9f0]"
                >
                  <option value="active">Active</option>
                  <option value="trial">Trial</option>
                  <option value="suspended">Suspended</option>
                  <option value="expired">Expired</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-[#898493] mb-1">Manual Access Until</label>
                <input
                  type="date"
                  value={storeAccessForm.manualAccessUntil}
                  onChange={(e) =>
                    setStoreAccessForm({ ...storeAccessForm, manualAccessUntil: e.target.value })
                  }
                  className="w-full h-9 px-3 rounded-lg border border-[#ece9f0]"
                />
              </div>
              <div>
                <label className="block font-bold text-[#898493] mb-1">Custom Billing Amount (BDT)</label>
                <input
                  type="number"
                  value={storeAccessForm.customBillingAmount}
                  onChange={(e) =>
                    setStoreAccessForm({ ...storeAccessForm, customBillingAmount: e.target.value })
                  }
                  className="w-full h-9 px-3 rounded-lg border border-[#ece9f0]"
                />
              </div>
              <div>
                <label className="block font-bold text-[#898493] mb-1">Note</label>
                <input
                  type="text"
                  value={storeAccessForm.customBillingNote}
                  onChange={(e) =>
                    setStoreAccessForm({ ...storeAccessForm, customBillingNote: e.target.value })
                  }
                  className="w-full h-9 px-3 rounded-lg border border-[#ece9f0]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingStore(null)}
                  className="px-4 py-2 rounded-lg border border-[#ece9f0] font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingStoreAccess}
                  className="px-4 py-2 rounded-lg bg-[#42216b] text-[#b8e637] font-extrabold cursor-pointer"
                >
                  {savingStoreAccess ? 'Saving...' : 'Update Access'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Payment Modal */}
      {paymentStore && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md border border-[#ece9f0] shadow-xl overflow-hidden">
            <div className="p-4 bg-[#42216b] text-white flex items-center justify-between text-xs font-extrabold">
              <span>Record Payment — {paymentStore.name}</span>
              <button type="button" onClick={() => setPaymentStore(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleRecordPayment} className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#898493] mb-1">Amount Paid Now (BDT)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={paymentForm.paidDelta}
                    onChange={(e) =>
                      setPaymentForm({ ...paymentForm, paidDelta: Number(e.target.value) })
                    }
                    className="w-full h-9 px-3 rounded-lg border border-[#ece9f0]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#898493] mb-1">Remaining Due (BDT)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={paymentForm.dueAmount}
                    onChange={(e) =>
                      setPaymentForm({ ...paymentForm, dueAmount: Number(e.target.value) })
                    }
                    className="w-full h-9 px-3 rounded-lg border border-[#ece9f0]"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-[#898493] mb-1">New Expiry / Renewal Date</label>
                <input
                  type="date"
                  value={paymentForm.newExpiryDate}
                  onChange={(e) =>
                    setPaymentForm({ ...paymentForm, newExpiryDate: e.target.value })
                  }
                  className="w-full h-9 px-3 rounded-lg border border-[#ece9f0]"
                />
              </div>
              <div>
                <label className="block font-bold text-[#898493] mb-1">Payment Note / TrxID</label>
                <input
                  type="text"
                  value={paymentForm.note}
                  onChange={(e) => setPaymentForm({ ...paymentForm, note: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg border border-[#ece9f0]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setPaymentStore(null)}
                  className="px-4 py-2 rounded-lg border border-[#ece9f0] font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingPayment}
                  className="px-4 py-2 rounded-lg bg-[#169b62] text-white font-extrabold cursor-pointer"
                >
                  {savingPayment ? 'Recording...' : 'Save Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}