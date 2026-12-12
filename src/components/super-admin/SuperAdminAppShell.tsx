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
  Download,
  Menu,
  X,
} from 'lucide-react';
import {
  updateTenantProductLimitAction,
  updateTenantStatusAction,
} from '@/app/actions/super-admin';
import { StoreStatus } from './types/super-admin';
import LanguageToggle from '@/components/common/LanguageToggle';

import OverviewAnalyticsTab from './tabs/OverviewAnalyticsTab';
import StoresDirectoryTab from './tabs/StoresDirectoryTab';
import CapacityResourcesTab from './tabs/CapacityResourcesTab';
import ThemesBuilderTab from './tabs/ThemesBuilderTab';
import SubscriptionsBillingTab from './tabs/SubscriptionsBillingTab';
import AuditLogsTab from './tabs/AuditLogsTab';
import SettingsTab from './tabs/SettingsTab';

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

const VALID_TABS: MainTabType[] = [
  'overview',
  'stores',
  'capacity',
  'themes',
  'billing',
  'audit',
  'settings',
];

interface SuperAdminAppShellProps {
  initialTenants?: any[];
  currentUser?: any;
}

export default function SuperAdminAppShell({
  initialTenants = [],
  currentUser,
}: SuperAdminAppShellProps) {
  const [activeTab, setActiveTab] = useState<MainTabType>('overview');
  const [stores, setStores] = useState<any[]>(initialTenants || []);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [toast, setToast] = useState<{
    show: boolean;
    msg: string;
    type: 'success' | 'error';
  }>({ show: false, msg: '', type: 'success' });

  const [limitModalStore, setLimitModalStore] = useState<any | null>(null);
  const [simulatorStore, setSimulatorStore] = useState<any | null>(null);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: '', type: 'success' }), 3200);
  };

  useEffect(() => {
    setStores(initialTenants || []);
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlTab = params.get('tab') as MainTabType | null;
      if (urlTab && VALID_TABS.includes(urlTab)) {
        setActiveTab(urlTab);
      }
    }
    setIsLoaded(true);
  }, [initialTenants]);

  const handleSelectTab = (tab: MainTabType) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('tab', tab);
      window.history.replaceState(null, '', url.toString());
    }
  };

  const handleUpdateLimit = async (
    storeId: string,
    newLimit: number,
    expiryDate?: string,
    gracePeriodDays?: number,
    storageLimitMB?: number
  ) => {
    try {
      const res = await updateTenantProductLimitAction(
        storeId,
        newLimit,
        expiryDate,
        gracePeriodDays,
        storageLimitMB
      );
      if (res?.success) {
        setStores((prev) =>
          prev.map((s) =>
            s.id === storeId
              ? {
                  ...s,
                  productLimit: newLimit,
                  ...(storageLimitMB ? { storageLimitMB } : {}),
                  ...(expiryDate ? { expiresAt: expiryDate, expiryDate } : {}),
                  ...(gracePeriodDays !== undefined ? { gracePeriodDays } : {}),
                  customLimits: {
                    ...(s.customLimits || {}),
                    productLimit: newLimit,
                    ...(storageLimitMB ? { storageLimitMB } : {}),
                  },
                }
              : s
          )
        );
        showToast('Store limits & expiry updated.');
      }
    } catch (e) {
      console.error('Failed to update limits:', e);
      showToast('Failed to update store limits.', 'error');
    }
    setLimitModalStore(null);
  };

  const handleChangeStatus = async (storeId: string, nextStatus: StoreStatus) => {
    try {
      const res = await updateTenantStatusAction(storeId, nextStatus);
      if (res?.success) {
        setStores((prev) =>
          prev.map((s) => (s.id === storeId ? { ...s, status: nextStatus } : s))
        );
        showToast(`Store status updated to "${nextStatus}".`);
      }
    } catch (e) {
      console.error('Failed to update store status:', e);
      showToast('Failed to update store status.', 'error');
    }
  };

  const handleStoreUpdated = (storeId: string, patch: Record<string, any>) => {
    setStores((prev) =>
      prev.map((s) => (s.id === storeId ? { ...s, ...patch } : s))
    );
  };

  const handleExportCSV = () => {
    const headers =
      'ID,Store Name,Slug,Owner Name,Email,Plan,Status,Products,Limit,Revenue(BDT)\n';
    const rows = stores.map((s) => {
      const ownerName = s.owner?.name || s.ownerName || 'N/A';
      const ownerEmail = s.owner?.email || s.ownerEmail || s.merchantEmail || 'N/A';
      const pCount = s.metrics?.productCount || s.productCount || 0;
      const pLimit = s.customLimits?.productLimit || s.productLimit || 50;
      const rev = s.metrics?.revenueBDT || s.revenueBDT || 0;
      return `"${s.id}","${s.name}","${s.slug}","${ownerName}","${ownerEmail}","${s.planSummary || s.plan?.name || s.plan || 'Starter'}","${s.status}",${pCount},${pLimit},${rev}`;
    });
    const blob = new Blob(['\uFEFF' + headers + rows.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `dokanos-stores-${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!isLoaded) return null;

  const nearLimitCount = stores.filter((s) => {
    const pCount = s.metrics?.productCount || s.productCount || 0;
    const pLimit = s.customLimits?.productLimit || s.productLimit || 50;
    return pLimit > 0 && pCount / pLimit >= 0.9;
  }).length;

  const navItems = [
    { id: 'overview', name: 'Overview & Analytics', icon: LayoutDashboard },
    {
      id: 'stores',
      name: 'Stores Directory',
      icon: Store,
      badge: stores.length.toString(),
    },
    {
      id: 'capacity',
      name: 'Capacity & Resources',
      icon: HardDrive,
      alert: nearLimitCount > 0,
    },
    { id: 'themes', name: 'Themes & Builder', icon: Palette },
    { id: 'billing', name: 'Subscriptions & Billing', icon: CreditCard },
    { id: 'audit', name: 'System Audit Logs', icon: ShieldCheck },
    { id: 'settings', name: 'Global Settings', icon: Settings },
  ];

  return (
    <div className="flex h-screen w-screen overflow-hidden font-sans text-[#282433] bg-[#f7f6f9] relative">
      {/* Custom Toast */}
      {toast.show && (
        <div className="fixed bottom-6 right-6 z-50">
          <div
            className={`px-4 py-3 rounded-2xl shadow-xl text-xs font-bold text-white flex items-center gap-2 ${
              toast.type === 'success' ? 'bg-[#42216b]' : 'bg-[#d84a56]'
            }`}
          >
            <span>{toast.type === 'success' ? '✓' : '!'}</span>
            <span>{toast.msg}</span>
          </div>
        </div>
      )}

      {/* Mobile Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs z-30 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 w-[246px] bg-white border-r border-[#ece9f0] flex flex-col justify-between shrink-0 select-none z-40 transition-transform duration-200 lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-5 overflow-y-auto">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2.5">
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
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-[#898493] hover:bg-[#f7f6f9]"
              aria-label="Close Menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <Link
            href="/ctrl-hq-99/stores/new"
            className="w-full h-10 mb-6 px-4 rounded-xl bg-[#42216b] hover:bg-[#5b3488] text-[#b8e637] text-xs font-extrabold flex items-center justify-center gap-2 shadow-xs transition active:scale-98"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Store</span>
          </Link>

          <div className="space-y-1">
            <p className="text-[10px] font-extrabold text-[#898493] uppercase tracking-wider px-3 mb-2">
              Management Mesh
            </p>
            <nav className="flex flex-col gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id as MainTabType)}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all w-full text-left cursor-pointer ${
                      isActive
                        ? 'bg-[#f0ecf6] text-[#42216b] font-extrabold'
                        : 'text-[#898493] hover:text-[#282433] hover:bg-[#f7f6f9]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon
                        className={`w-4 h-4 ${
                          isActive ? 'text-[#42216b]' : 'text-[#898493]'
                        }`}
                      />
                      <span>{item.name}</span>
                    </div>
                    {item.badge && (
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          isActive
                            ? 'bg-[#42216b] text-[#b8e637]'
                            : 'bg-[#f7f6f9] text-[#898493] border border-[#ece9f0]'
                        }`}
                      >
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

        <div className="p-4 border-t border-[#ece9f0] bg-[#f7f6f9]/60 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#169b62] animate-pulse"></span>
            <span className="text-[11px] font-bold text-[#282433]">
              Zero-Trust Active
            </span>
          </div>
          <span className="text-[10px] font-mono text-[#42216b] font-bold bg-[#f0ecf6] px-2 py-0.5 rounded">
            HQ-ROOT
          </span>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto overflow-x-hidden">
        <header className="h-[68px] bg-white border-b border-[#ece9f0] sticky top-0 z-20 px-4 sm:px-8 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-[#282433] shrink-0"
              aria-label="Open Menu"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="relative w-full max-w-xs sm:max-w-sm">
              <Search className="w-4 h-4 text-[#898493] absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search store name, domain or email..."
                className="w-full h-10 pl-10 pr-4 text-xs font-semibold text-[#282433] bg-[#f7f6f9] border border-[#ece9f0] rounded-xl outline-none focus:bg-white focus:border-[#42216b] transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <LanguageToggle />

            <button
              type="button"
              onClick={handleExportCSV}
              className="h-10 px-3 sm:px-3.5 rounded-xl border border-[#ece9f0] bg-white hover:bg-[#f7f6f9] text-[#282433] text-xs font-bold flex items-center gap-2 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#898493]" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>

            <div className="w-9 h-9 rounded-xl bg-[#42216b]/10 border border-[#42216b]/20 flex items-center justify-center text-[#42216b] font-bold text-xs">
              {currentUser?.email ? currentUser.email.slice(0, 2).toUpperCase() : 'HQ'}
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-6 min-w-0">
          {activeTab === 'overview' && <OverviewAnalyticsTab stores={stores} />}

          {activeTab === 'stores' && (
            <StoresDirectoryTab
              stores={stores}
              searchQuery={searchQuery}
              onOpenLimitModal={(s) => setLimitModalStore(s)}
              onOpenSimulator={(s) => setSimulatorStore(s)}
              onChangeStatus={handleChangeStatus}
              onStoreUpdated={handleStoreUpdated}
              onNotify={showToast}
            />
          )}

          {activeTab === 'capacity' && (
            <CapacityResourcesTab
              stores={stores}
              onOpenLimitModal={(s) => setLimitModalStore(s)}
              onStoresSynced={(updatedStores) => setStores(updatedStores)}
            />
          )}

          {activeTab === 'themes' && <ThemesBuilderTab stores={stores} />}

          {activeTab === 'billing' && <SubscriptionsBillingTab stores={stores} />}

          {activeTab === 'audit' && <AuditLogsTab />}

          {activeTab === 'settings' && <SettingsTab onNotify={showToast} />}
        </main>
      </div>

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