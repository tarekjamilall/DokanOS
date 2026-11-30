// src/components/super-admin/SuperAdminAppShell.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Store,
  HardDrive,
  Palette,
  CreditCard,
  ShieldCheck,
  Settings,
  Plus,
  Search,
  Download
} from 'lucide-react';

// সার্ভার অ্যাকশন ইমপোর্ট (রিয়েল ডাটাবেস আপডেট)
import { 
  updateTenantProductLimitAction, 
  toggleTenantStatusAction 
} from '@/app/actions/super-admin';

// ৭টি মার্জড ট্যাব কম্পোনেন্ট ইমপোর্ট
import OverviewAnalyticsTab from './tabs/OverviewAnalyticsTab';
import StoresDirectoryTab from './tabs/StoresDirectoryTab';
import CapacityResourcesTab from './tabs/CapacityResourcesTab';
import ThemesBuilderTab from './tabs/ThemesBuilderTab';
import SubscriptionsBillingTab from './tabs/SubscriptionsBillingTab';
import AuditLogsTab from './tabs/AuditLogsTab';
import SettingsTab from './tabs/SettingsTab';

// ২টি দরকারি মোডাল ইমপোর্ট
import AdjustLimitModal from './modals/AdjustLimitModal';
import StoreSimulatorModal from './modals/StoreSimulatorModal';

export type MainTabType = 
  | 'overview' 
  | 'stores' 
  | 'capacity' 
  | 'themes' 
  | 'billing' 
  | 'audit' 
  | 'settings';

interface SuperAdminAppShellProps {
  initialTenants?: any[];
  currentUser?: any;
}

export default function SuperAdminAppShell({ initialTenants = [], currentUser }: SuperAdminAppShellProps) {
  const [activeTab, setActiveTab] = useState<MainTabType>('overview');
  const [stores, setStores] = useState<any[]>(initialTenants || []);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);

  // মোডাল কন্ট্রোল স্টেট
  const [limitModalStore, setLimitModalStore] = useState<any | null>(null);
  const [simulatorStore, setSimulatorStore] = useState<any | null>(null);

  useEffect(() => {
    setStores(initialTenants || []);
    setIsLoaded(true);
  }, [initialTenants]);

  // প্রোডাক্ট কোটা বৃদ্ধি হ্যান্ডলার (সরাসরি ডাটাবেস + লোকাল স্টেট)
  const handleUpdateLimit = async (storeId: string, newLimit: number) => {
    try {
      const res = await updateTenantProductLimitAction(storeId, newLimit);
      if (res?.success) {
        setStores((prev) =>
          prev.map((s) =>
            s.id === storeId
              ? {
                  ...s,
                  productLimit: newLimit,
                  customLimits: { ...(s.customLimits || {}), productLimit: newLimit },
                }
              : s
          )
        );
      }
    } catch (e) {
      console.error('Failed to update product limit:', e);
      alert('লিমিট আপডেট করতে সমস্যা হয়েছে।');
    }
    setLimitModalStore(null);
  };

  // স্ট্যাটাস টগল হ্যান্ডলার (Active <-> Suspended)
  const handleToggleStatus = async (storeId: string) => {
    const targetStore = stores.find((s) => s.id === storeId);
    if (!targetStore) return;

    const nextStatus = targetStore.status === 'active' ? 'suspended' : 'active';
    try {
      const res = await toggleTenantStatusAction(storeId, targetStore.status);
      if (res?.success) {
        setStores((prev) =>
          prev.map((s) => (s.id === storeId ? { ...s, status: nextStatus } : s))
        );
      }
    } catch (e) {
      console.error('Failed to toggle store status:', e);
      alert('স্ট্যাটাস পরিবর্তন করতে সমস্যা হয়েছে।');
    }
  };

  // সম্পূর্ণ স্টোর ডাটা ১-ক্লিকে CSV এক্সপোর্ট
  const handleExportCSV = () => {
    const headers = 'ID,Store Name,Slug,Owner Name,Email,Plan,Status,Products,Limit,Revenue(BDT)\n';
    const rows = stores.map((s) => {
      const ownerName = s.owner?.name || s.ownerName || 'N/A';
      const ownerEmail = s.owner?.email || s.ownerEmail || 'N/A';
      const pCount = s.metrics?.productCount || s.productCount || 0;
      const pLimit = s.customLimits?.productLimit || s.productLimit || 500;
      const rev = s.metrics?.revenueBDT || s.revenueBDT || 0;
      return `"${s.id}","${s.name}","${s.slug}","${ownerName}","${ownerEmail}","${s.plan?.name || s.plan || 'Pro'}","${s.status}",${pCount},${pLimit},${rev}`;
    });
    const blob = new Blob([headers + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `dokanos-stores-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!isLoaded) return null;

  // ৯০% এর বেশি কোটা স্পর্শ করা স্টোর গণনা
  const nearLimitCount = stores.filter((s) => {
    const pCount = s.metrics?.productCount || s.productCount || 0;
    const pLimit = s.customLimits?.productLimit || s.productLimit || 500;
    return pLimit > 0 && (pCount / pLimit) >= 0.9;
  }).length;

  return (
    <div className="flex h-screen overflow-hidden font-sans text-[#282433] bg-[#f7f6f9]">
      
      {/* ১. বামপাশের সাইডবার (৭টি মূল মেনু) */}
      <aside className="w-[246px] bg-white border-r border-[#ece9f0] flex flex-col justify-between shrink-0 select-none z-30">
        <div className="p-5">
          {/* ব্র্যান্ড হেডার */}
          <div className="flex items-center gap-2.5 mb-6">
            <div className="w-9 h-9 rounded-xl bg-[#42216b] flex items-center justify-center text-[#b8e637] font-black text-xl shadow-xs">
              D
            </div>
            <div>
              <span className="text-[15px] font-extrabold text-[#42216b] tracking-tight block leading-none">
                DokanOS Core
              </span>
              <span className="text-[10px] font-bold text-[#898493] uppercase tracking-wider block mt-1">
                HQ Super Admin
              </span>
            </div>
          </div>

          {/* নতুন স্টোর তৈরি বাটন (ফুল পেজ উইজার্ডে নিয়ে যাবে) */}
          <Link
            href="/ctrl-hq-99/stores/new"
            className="w-full h-10 mb-6 px-4 rounded-xl bg-[#42216b] hover:bg-[#5b3488] text-[#b8e637] text-xs font-extrabold flex items-center justify-center gap-2 shadow-xs transition active:scale-98"
          >
            <Plus className="w-4 h-4" />
            <span>+ নতুন স্টোর তৈরি করুন</span>
          </Link>

          {/* ৭টি মার্জড মেনু ন্যাভিগেশন */}
          <div className="space-y-1">
            <p className="text-[10px] font-extrabold text-[#898493] uppercase tracking-wider px-3 mb-2">
              Management Mesh
            </p>
            <nav className="flex flex-col gap-1">
              {[
                { id: 'overview', name: 'Overview & Analytics', icon: LayoutDashboard },
                { id: 'stores', name: 'Stores Directory', icon: Store, badge: stores.length.toString() },
                { id: 'capacity', name: 'Capacity & Resources', icon: HardDrive, alert: nearLimitCount > 0 },
                { id: 'themes', name: 'Themes & Builder', icon: Palette },
                { id: 'billing', name: 'Subscriptions & Billing', icon: CreditCard },
                { id: 'audit', name: 'System Audit Logs', icon: ShieldCheck },
                { id: 'settings', name: 'Global Settings', icon: Settings },
              ].map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id as MainTabType)}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all w-full text-left cursor-pointer ${
                      isActive
                        ? 'bg-[#f0ecf6] text-[#42216b] font-extrabold'
                        : 'text-[#898493] hover:text-[#282433] hover:bg-[#f7f6f9]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-[#42216b]' : 'text-[#898493]'}`} />
                      <span>{item.name}</span>
                    </div>
                    {item.badge && (
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        isActive ? 'bg-[#42216b] text-[#b8e637]' : 'bg-[#f7f6f9] text-[#898493] border border-[#ece9f0]'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                    {item.alert && (
                      <span className="w-2 h-2 rounded-full bg-[#d98b18]"></span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* সাইডবার ফুটার */}
        <div className="p-4 border-t border-[#ece9f0] bg-[#f7f6f9]/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#169b62] animate-pulse"></span>
            <span className="text-[11px] font-bold text-[#282433]">Zero-Trust Active</span>
          </div>
          <span className="text-[10px] font-mono text-[#42216b] font-bold bg-[#f0ecf6] px-2 py-0.5 rounded">
            HQ-ROOT
          </span>
        </div>
      </aside>

      {/* ২. মূল কন্টেন্ট ও হেডার বার */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <header className="h-[68px] bg-white border-b border-[#ece9f0] sticky top-0 z-20 px-8 flex items-center justify-between shrink-0">
          <div className="relative w-80">
            <Search className="w-4 h-4 text-[#898493] absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="স্টোরের নাম, ডোমেইন বা ইমেইল খুঁজুন..."
              className="w-full h-10 pl-10 pr-4 text-xs font-semibold text-[#282433] bg-[#f7f6f9] border border-[#ece9f0] rounded-xl outline-none focus:bg-white focus:border-[#42216b] transition-all"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleExportCSV}
              className="h-10 px-3.5 rounded-xl border border-[#ece9f0] bg-white hover:bg-[#f7f6f9] text-[#282433] text-xs font-bold flex items-center gap-2 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#898493]" />
              <span>Export CSV</span>
            </button>

            <div className="w-9 h-9 rounded-xl bg-[#42216b]/10 border border-[#42216b]/20 flex items-center justify-center text-[#42216b] font-bold text-xs">
              {currentUser?.email ? currentUser.email.slice(0, 2).toUpperCase() : 'HQ'}
            </div>
          </div>
        </header>

        {/* ৩. ট্যাব ভিউ রেন্ডারিং এরিয়া */}
        <main className="p-8 max-w-7xl w-full mx-auto space-y-6">
          {activeTab === 'overview' && (
            <OverviewAnalyticsTab stores={stores} />
          )}

          {activeTab === 'stores' && (
            <StoresDirectoryTab
              stores={stores}
              searchQuery={searchQuery}
              onOpenLimitModal={(s) => setLimitModalStore(s)}
              onOpenSimulator={(s) => setSimulatorStore(s)}
              onToggleStatus={handleToggleStatus}
            />
          )}

          {activeTab === 'capacity' && (
            <CapacityResourcesTab
              stores={stores}
              onOpenLimitModal={(s) => setLimitModalStore(s)}
            />
          )}

          {activeTab === 'themes' && (
            <ThemesBuilderTab stores={stores} />
          )}

          {activeTab === 'billing' && (
            <SubscriptionsBillingTab stores={stores} />
          )}

          {activeTab === 'audit' && (
            <AuditLogsTab />
          )}

          {activeTab === 'settings' && (
            <SettingsTab />
          )}
        </main>
      </div>

      {/* দরকারি ২টি মডুলার পপআপ ডায়ালগ */}
      {limitModalStore && (
        <AdjustLimitModal
          store={limitModalStore}
          onClose={() => setLimitModalStore(null)}
          onSave={handleUpdateLimit}
        />
      )}

      {simulatorStore && (
        <StoreSimulatorModal
          store={simulatorStore}
          onClose={() => setSimulatorStore(null)}
        />
      )}

    </div>
  );
}