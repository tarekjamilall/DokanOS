// src/app/(frontend)/[domain]/dashboard/MerchantAdminSuite.tsx
'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

import AnalyticsTab from '@/components/dashboard/analytics/AnalyticsTab';
import SiteBuilderTab from '@/components/dashboard/site-builder/SiteBuilderTab';
import PagesTab from '@/components/dashboard/pages/PagesTab';
import AddProductForm from '@/components/dashboard/products/AddProductForm';
import ProductList from '@/components/dashboard/products/ProductList';
import CategoryManager from '@/components/dashboard/products/CategoryManager';
import BrandManager from '@/components/dashboard/products/BrandManager';
import TagManager from '@/components/dashboard/products/TagManager';
import AttributeManager from '@/components/dashboard/products/AttributeManager';
import CouponManager from '@/components/dashboard/products/CouponManager';
import OrderList from '@/components/dashboard/orders/OrderList';
import PaymentSettingsTab from '@/components/dashboard/payment/PaymentSettingsTab';
import ShippingSettingsTab from '@/components/dashboard/shipping/ShippingSettingsTab';
import MediaManagerTab from '@/components/dashboard/media/MediaManagerTab';
import OverviewTab from '@/components/dashboard/overview/OverviewTab';
import SettingsTab from '@/components/dashboard/settings/SettingsTab';

type MainTab =
  | 'overview'
  | 'orders'
  | 'products'
  | 'customers'
  | 'store-setup'
  | 'media'
  | 'settings';

type ProductSubTab = 'all' | 'add' | 'brand' | 'category' | 'coupon' | 'landing';

type SettingsSubTab =
  | 'tags'
  | 'attributes'
  | 'shipping'
  | 'payment'
  | 'tracking'
  | 'marketing'
  | 'analytics'
  | 'sitebuilder'
  | 'appearance'
  | 'pages'
  | 'ecommerce'
  | 'general';

type MerchantAdminSuiteProps = {
  tenantId?: string;
  domain?: string;
  storeName?: string;
  brandLogo?: string;
  planName?: string;
  orders?: any[];
  products?: any[];
  categories?: any[];
  brands?: any[];
  coupons?: any[];
  pages?: any[];
  contactMessages?: any[];
  subscriptionExpiresAt?: string;
  globalNotice?: { message: string; active: boolean; updatedAt?: string };
  initialMaintenanceMode?: boolean;
  initialSupportEmail?: string;
  initialContactEmail?: string;
};

const SETTINGS_MENU_ITEMS: Array<{
  id: SettingsSubTab;
  label: string;
  emoji: string;
  bgClass: string;
}> = [
    { id: 'tags', label: 'Tags', emoji: '🏷️', bgClass: 'bg-rose-50 text-rose-600' },
    { id: 'attributes', label: 'Attributes', emoji: '🗂️', bgClass: 'bg-amber-50 text-amber-600' },
    { id: 'shipping', label: 'Shipping Settings', emoji: '🚚', bgClass: 'bg-rose-50 text-rose-600' },
    { id: 'payment', label: 'Payment Settings', emoji: '💳', bgClass: 'bg-amber-50 text-amber-600' },
    { id: 'tracking', label: 'Tracking & API Settings', emoji: '🔌', bgClass: 'bg-blue-50 text-blue-600' },
    { id: 'marketing', label: 'Marketing', emoji: '📢', bgClass: 'bg-emerald-50 text-emerald-600' },
    { id: 'analytics', label: 'Analytics', emoji: '📈', bgClass: 'bg-pink-50 text-pink-600' },
    { id: 'sitebuilder', label: 'Site Builder', emoji: '🏬', bgClass: 'bg-purple-50 text-purple-600' },
    { id: 'appearance', label: 'Appearance', emoji: '🎨', bgClass: 'bg-amber-50 text-amber-600' },
    { id: 'pages', label: 'Pages Settings', emoji: '📄', bgClass: 'bg-purple-50 text-purple-600' },
    { id: 'ecommerce', label: 'E-commerce Settings', emoji: '🛒', bgClass: 'bg-rose-50 text-rose-600' },
    { id: 'general', label: 'General Settings', emoji: '⚙️', bgClass: 'bg-slate-100 text-slate-700' },
  ];

function InnerMerchantAdminSuite({
  tenantId = '',
  domain = '',
  storeName = 'Prime WV Store',
  brandLogo = '',
  planName = 'Starter Plan',
  orders = [],
  products = [],
  categories = [],
  brands = [],
  coupons = [],
  pages = [],
  contactMessages = [],
  subscriptionExpiresAt = '',
  globalNotice = { message: '', active: false },
  initialMaintenanceMode = false,
  initialSupportEmail = '',
  initialContactEmail = '',
}: MerchantAdminSuiteProps) {
  const searchParams = useSearchParams();

  const resolveInitialMainTab = (): MainTab => {
    const t = searchParams.get('tab');
    const sub = searchParams.get('sub');
    if (t === 'ecommerce') {
      if (sub === 'orders') return 'orders';
      if (sub === 'shipping' || sub === 'payments' || sub === 'settings') return 'settings';
      return 'products';
    }
    if (t === 'analytics' || t === 'pages' || t === 'site-builder') return 'settings';
    if (
      t === 'overview' ||
      t === 'orders' ||
      t === 'products' ||
      t === 'customers' ||
      t === 'store-setup' ||
      t === 'media' ||
      t === 'settings'
    ) {
      return t;
    }
    return 'overview';
  };

  const [activeTab, setActiveTab] = useState<MainTab>(resolveInitialMainTab);
  const [productsMenuOpen, setProductsMenuOpen] = useState(true);
  const [activeProductSubTab, setActiveProductSubTab] = useState<ProductSubTab>('all');
  const [activeSettingsSubTab, setActiveSettingsSubTab] = useState<SettingsSubTab>('tags');

  // Floating Drawers & Modals
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [quickSettingsOpen, setQuickSettingsOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifFilter, setNotifFilter] = useState<'ALL' | 'ORDERS' | 'ALERTS'>('ALL');
  const [notifReadIds, setNotifReadIds] = useState<string[]>([]);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);

  // E-commerce Settings & Banners
  const [maintenanceMode, setMaintenanceMode] = useState<boolean>(initialMaintenanceMode);
  const [supportEmail, setSupportEmail] = useState<string>(initialSupportEmail);
  const [contactEmail, setContactEmail] = useState<string>(initialContactEmail);
  const [savingEcomSettings, setSavingEcomSettings] = useState(false);
  const [subBannerDismissed, setSubBannerDismissed] = useState(false);
  const [noticeDismissed, setNoticeDismissed] = useState(false);

  const [toast, setToast] = useState<{ show: boolean; msg: string; type: 'success' | 'error' }>({
    show: false,
    msg: '',
    type: 'success',
  });

  const daysLeft = useMemo(() => {
    if (!subscriptionExpiresAt) return null;
    const diff = new Date(subscriptionExpiresAt).getTime() - Date.now();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }, [subscriptionExpiresAt]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const noticeKey = `notice_dismiss_${domain}_${globalNotice.updatedAt || 'v1'}`;
    if (localStorage.getItem(noticeKey) === '1') setNoticeDismissed(true);

    const subKey = `sub_dismiss_${domain}_${new Date().toISOString().slice(0, 10)}`;
    if (localStorage.getItem(subKey) === '1') setSubBannerDismissed(true);
  }, [domain, globalNotice.updatedAt]);

  useEffect(() => {
    const t = searchParams.get('tab');
    const sub = searchParams.get('sub');
    if (t === 'ecommerce') {
      if (sub === 'orders') setActiveTab('orders');
      else if (sub === 'shipping') {
        setActiveTab('settings');
        setActiveSettingsSubTab('shipping');
      } else if (sub === 'payments') {
        setActiveTab('settings');
        setActiveSettingsSubTab('payment');
      } else {
        setActiveTab('products');
      }
    } else if (t === 'analytics') {
      setActiveTab('settings');
      setActiveSettingsSubTab('analytics');
    } else if (t === 'pages') {
      setActiveTab('settings');
      setActiveSettingsSubTab('pages');
    } else if (t === 'site-builder') {
      setActiveTab('settings');
      setActiveSettingsSubTab('sitebuilder');
    } else if (
      t === 'overview' ||
      t === 'orders' ||
      t === 'products' ||
      t === 'customers' ||
      t === 'store-setup' ||
      t === 'media' ||
      t === 'settings'
    ) {
      setActiveTab(t);
    }
  }, [searchParams]);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: '', type: 'success' }), 3000);
  };

  const navigateTab = (tab: MainTab, prodSub?: ProductSubTab, setSub?: SettingsSubTab) => {
    setActiveTab(tab);
    if (prodSub) setActiveProductSubTab(prodSub);
    if (setSub) setActiveSettingsSubTab(setSub);
    setMobileDrawerOpen(false);
    setQuickSettingsOpen(false);

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams();
      params.set('tab', tab);
      window.history.pushState(null, '', `?${params.toString()}`);
    }
  };

  const handleLegacyNavigate = (tab: string, sub?: string, subsub?: string) => {
    if (tab === 'ecommerce') {
      if (sub === 'orders') navigateTab('orders');
      else if (sub === 'shipping') navigateTab('settings', undefined, 'shipping');
      else if (sub === 'payments') navigateTab('settings', undefined, 'payment');
      else if (sub === 'products') {
        if (subsub === 'add') {
          setEditingProduct(null);
          navigateTab('products', 'add');
        } else if (subsub === 'coupon') navigateTab('products', 'coupon');
        else if (subsub === 'brands') navigateTab('products', 'brand');
        else if (subsub === 'categories') navigateTab('products', 'category');
        else navigateTab('products', 'all');
      } else navigateTab('products', 'all');
      return;
    }
    if (tab === 'analytics') navigateTab('settings', undefined, 'analytics');
    else if (tab === 'pages') navigateTab('settings', undefined, 'pages');
    else if (tab === 'site-builder') navigateTab('settings', undefined, 'sitebuilder');
    else navigateTab((tab as MainTab) || 'overview');
  };

  const handleSaveEcommerceSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingEcomSettings(true);
    try {
      const res = await fetch('/api/merchant/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain,
          settings: {
            maintenanceMode,
            supportEmail,
            contactReceivingEmail: contactEmail,
          },
        }),
      });
      if (res.ok) {
        showToast('E-commerce settings saved!', 'success');
      } else {
        showToast('সেটিংস সেভ করতে সমস্যা হয়েছে!', 'error');
      }
    } catch {
      showToast('নেটওয়ার্ক এরর!', 'error');
    } finally {
      setSavingEcomSettings(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch {
      // ignore
    }
    showToast('Logged out successfully.', 'success');
    const isPathBased = domain && window.location.pathname.startsWith(`/${domain}`);
    window.location.href = isPathBased ? `/${domain}/login` : '/login';
  };

  const safeStoreName = storeName && storeName.trim() ? storeName : 'Prime WV Store';
  const storefrontHref = domain ? `/${domain}` : '/';

  const pendingOrdersCount = useMemo(
    () =>
      orders.filter((o) => {
        const st = String(o.orderStatus || o.status || 'pending').toLowerCase();
        return st === 'pending' || st === 'on-hold';
      }).length,
    [orders]
  );

  const derivedCustomers = useMemo(() => {
    const map = new Map<
      string,
      { name: string; phone: string; address: string; orderCount: number; totalSpent: number; lastDate: string }
    >();
    for (const ord of orders) {
      const phone = String(ord.customerPhone || ord.shippingAddress?.phone || 'Unknown');
      const name = String(ord.customerName || ord.shippingAddress?.name || 'Guest Customer');
      const address = String(ord.deliveryAddress || ord.shippingAddress?.address || 'Bangladesh');
      const amount = Number(ord.grandTotal ?? ord.total ?? ord.amount ?? 0);
      const prev = map.get(phone);
      if (prev) {
        prev.orderCount += 1;
        prev.totalSpent += amount;
      } else {
        map.set(phone, {
          name,
          phone,
          address,
          orderCount: 1,
          totalSpent: amount,
          lastDate: ord.createdAt ? new Date(ord.createdAt).toLocaleDateString('en-GB') : 'Recent',
        });
      }
    }
    return Array.from(map.values()).filter((c) => {
      if (!customerSearch.trim()) return true;
      const q = customerSearch.toLowerCase();
      return c.name.toLowerCase().includes(q) || c.phone.toLowerCase().includes(q);
    });
  }, [orders, customerSearch]);

  const notifications = useMemo(() => {
    const items: Array<{ id: string; kind: 'ORDERS' | 'ALERTS'; title: string; desc: string; time: string }> = [];
    orders.slice(0, 4).forEach((ord) => {
      items.push({
        id: `ord_${ord.id || ord.orderNumber}`,
        kind: 'ORDERS',
        title: `Order #${ord.orderNumber || String(ord.id).slice(-6)}`,
        desc: `${ord.customerName || 'Customer'} • ৳${Number(ord.grandTotal || ord.total || 0).toLocaleString()}`,
        time: ord.createdAt ? new Date(ord.createdAt).toLocaleDateString('en-GB') : 'Recent',
      });
    });
    products
      .filter((p) => p.inventory?.manageStock && Number(p.inventory?.stockQuantity ?? 0) <= 5)
      .slice(0, 3)
      .forEach((p) => {
        items.push({
          id: `stk_${p.id}`,
          kind: 'ALERTS',
          title: 'Low Stock Warning',
          desc: `${p.title} has ${Number(p.inventory?.stockQuantity ?? 0)} left`,
          time: 'Inventory Alert',
        });
      });
    return items;
  }, [orders, products]);

  const unreadCount = notifications.filter((n) => !notifReadIds.includes(n.id)).length;
  const filteredNotifs = notifications.filter(
    (n) => notifFilter === 'ALL' || n.kind === notifFilter
  );

  const tabMeta: Record<MainTab, { title: string; subtitle: string }> = {
    overview: { title: 'Overview', subtitle: 'Dashboard & store performance' },
    orders: { title: 'Orders', subtitle: `${orders.length} total orders` },
    products: { title: 'Products', subtitle: `${products.length} catalog items` },
    customers: { title: 'Customers', subtitle: `${derivedCustomers.length} unique buyers` },
    'store-setup': { title: 'Store Setup', subtitle: 'Launch readiness checklist' },
    media: { title: 'Media Library', subtitle: 'Cloudflare R2 assets' },
    settings: {
      title: SETTINGS_MENU_ITEMS.find((i) => i.id === activeSettingsSubTab)?.label || 'Settings',
      subtitle: 'Store configuration & tools',
    },
  };

  return (
    <div className="min-h-screen w-full flex bg-[#f6f8fa] text-slate-900 font-sans relative overflow-x-hidden">
      {/* Toast Notification */}
      {toast.show && (
        <div className="fixed bottom-20 md:bottom-6 right-5 z-[60] animate-bounce">
          <div
            className={`px-4 py-3 rounded-2xl shadow-xl text-xs font-bold flex items-center gap-2 text-white ${toast.type === 'success' ? 'bg-[#9f1239]' : 'bg-rose-700'
              }`}
          >
            <span>{toast.type === 'success' ? '✅' : '⚠️'}</span>
            <span>{toast.msg}</span>
          </div>
        </div>
      )}

      {/* =======================================================
       * DESKTOP DARK SIDEBAR (Prime WV OS v1.1)
       * ======================================================= */}
      <aside className="hidden md:flex w-64 bg-[#0f0f14] text-slate-300 flex-col shrink-0 border-r border-slate-800/80 min-h-screen sticky top-0 h-screen">
        <div className="px-5 py-5 flex items-center justify-between border-b border-white/5">
          <div className="flex items-center space-x-3 min-w-0">
            {brandLogo ? (
              <img
                src={brandLogo}
                alt={safeStoreName}
                className="w-9 h-9 rounded-xl object-cover border border-white/10 shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#be123c] via-[#e11d48] to-rose-400 flex items-center justify-center text-white font-black text-sm shadow-lg shadow-rose-950/40 shrink-0">
                {safeStoreName.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center space-x-1.5">
                <span className="font-extrabold text-white text-sm tracking-tight truncate">
                  {safeStoreName}
                </span>
                <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-white/10 text-slate-300 border border-white/10 shrink-0">
                  v1.1
                </span>
              </div>
              <span className="text-[10px] text-rose-400 font-bold block truncate">Prime WV OS</span>
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1 text-sm font-medium">
          <button
            type="button"
            onClick={() => navigateTab('overview')}
            className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl transition cursor-pointer ${activeTab === 'overview'
                ? 'bg-gradient-to-r from-[#be123c] via-[#9f1239] to-[#881337] text-white shadow-md font-semibold'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
          >
            <span>🏠</span>
            <span>Overview</span>
          </button>

          <button
            type="button"
            onClick={() => navigateTab('orders')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition cursor-pointer ${activeTab === 'orders'
                ? 'bg-gradient-to-r from-[#be123c] via-[#9f1239] to-[#881337] text-white shadow-md font-semibold'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
          >
            <div className="flex items-center space-x-3">
              <span>🛒</span>
              <span>Orders</span>
            </div>
            {(pendingOrdersCount > 0 || orders.length > 0) && (
              <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#e11d48] text-white text-[11px] font-bold flex items-center justify-center shadow-sm">
                {pendingOrdersCount > 0 ? pendingOrdersCount : orders.length}
              </span>
            )}
          </button>

          <div>
            <button
              type="button"
              onClick={() => {
                setProductsMenuOpen((o) => !o);
                if (activeTab !== 'products') navigateTab('products', 'all');
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition cursor-pointer ${activeTab === 'products'
                  ? 'bg-gradient-to-r from-[#be123c] via-[#9f1239] to-[#881337] text-white shadow-md font-semibold'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
            >
              <div className="flex items-center space-x-3">
                <span>📦</span>
                <span>Products</span>
              </div>
              <svg
                className={`w-4 h-4 transition-transform ${productsMenuOpen ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {productsMenuOpen && (
              <div className="space-y-1 pl-4 pr-1 py-1.5">
                {(
                  [
                    { id: 'all', label: `All Products (${products.length})` },
                    { id: 'brand', label: `Brand (${brands.length})` },
                    { id: 'category', label: `Category (${categories.length})` },
                    { id: 'coupon', label: `Coupon (${coupons.length})` },
                    { id: 'landing', label: `Landing Page (${pages.length})` },
                  ] as Array<{ id: ProductSubTab; label: string }>
                ).map((sub) => {
                  const isSubActive = activeTab === 'products' && activeProductSubTab === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => navigateTab('products', sub.id)}
                      className={`w-full text-left px-3.5 py-2 rounded-xl text-xs transition flex items-center space-x-2 cursor-pointer ${isSubActive
                          ? 'bg-[#9f1239] text-white font-semibold'
                          : 'text-slate-400 hover:text-white hover:bg-white/5'
                        }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${isSubActive ? 'bg-rose-200' : 'bg-slate-500'
                          }`}
                      />
                      <span>{sub.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigateTab('customers')}
            className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl transition cursor-pointer ${activeTab === 'customers'
                ? 'bg-gradient-to-r from-[#be123c] via-[#9f1239] to-[#881337] text-white shadow-md font-semibold'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
          >
            <span>👥</span>
            <span>Customers</span>
          </button>

          <button
            type="button"
            onClick={() => navigateTab('store-setup')}
            className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl transition cursor-pointer ${activeTab === 'store-setup'
                ? 'bg-gradient-to-r from-[#be123c] via-[#9f1239] to-[#881337] text-white shadow-md font-semibold'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
          >
            <span>⚙️</span>
            <span>Store Setup</span>
          </button>

          <button
            type="button"
            onClick={() => navigateTab('media')}
            className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl transition cursor-pointer ${activeTab === 'media'
                ? 'bg-gradient-to-r from-[#be123c] via-[#9f1239] to-[#881337] text-white shadow-md font-semibold'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
          >
            <span>🖼️</span>
            <span>Media Library</span>
          </button>

          <button
            type="button"
            onClick={() => navigateTab('settings')}
            className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl transition cursor-pointer ${activeTab === 'settings'
                ? 'bg-gradient-to-r from-[#be123c] via-[#9f1239] to-[#881337] text-white shadow-md font-semibold'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
          >
            <span>🛠️</span>
            <span>Settings</span>
          </button>
        </nav>

        <div className="p-4 border-t border-white/5 bg-gradient-to-t from-[#4c0519]/20 to-transparent">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 transition font-medium text-sm cursor-pointer"
          >
            <span>🚪</span>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* =======================================================
       * MOBILE / TABLET FLOATING DARK DRAWER CARD
       * ======================================================= */}
      {mobileDrawerOpen && (
        <>
          <div
            onClick={() => setMobileDrawerOpen(false)}
            className="fixed inset-0 bg-black/40 z-40 md:hidden"
          />
          <aside
            className="fixed top-16 left-3 w-[275px] max-w-[85%] bg-slate-900 text-slate-300 z-50 rounded-3xl shadow-2xl border border-slate-700/80 flex flex-col overflow-hidden md:hidden"
            style={{
              boxShadow: '0 25px 50px -12px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.1)',
            }}
          >
            <div className="px-4 py-3 flex items-center justify-between border-b border-white/5 bg-slate-900/95">
              <div className="flex items-center space-x-2">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#be123c] to-rose-400 flex items-center justify-center text-white font-bold text-xs">
                  {safeStoreName.charAt(0).toUpperCase()}
                </div>
                <span className="font-extrabold text-white text-sm truncate max-w-[140px]">
                  {safeStoreName}
                </span>
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-white/10 text-slate-300">
                  v1.1
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <nav className="max-h-[60vh] overflow-y-auto p-2.5 space-y-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => navigateTab('overview')}
                className="w-full flex items-center space-x-3 p-2.5 rounded-xl hover:bg-white/5 text-slate-200"
              >
                <span>🏠</span>
                <span>Overview</span>
              </button>
              <button
                type="button"
                onClick={() => navigateTab('orders')}
                className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-white/5 text-slate-200"
              >
                <div className="flex items-center space-x-3">
                  <span>🛒</span>
                  <span>Orders</span>
                </div>
                <span className="px-1.5 py-0.5 rounded-full bg-[#e11d48] text-white text-[10px] font-bold">
                  {orders.length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => navigateTab('products', 'all')}
                className="w-full flex items-center space-x-3 p-2.5 rounded-xl hover:bg-white/5 text-slate-200"
              >
                <span>📦</span>
                <span>All Products</span>
              </button>
              <button
                type="button"
                onClick={() => navigateTab('products', 'brand')}
                className="w-full flex items-center space-x-3 pl-8 p-2 rounded-xl hover:bg-white/5 text-slate-400"
              >
                <span>• Brand</span>
              </button>
              <button
                type="button"
                onClick={() => navigateTab('products', 'category')}
                className="w-full flex items-center space-x-3 pl-8 p-2 rounded-xl hover:bg-white/5 text-slate-400"
              >
                <span>• Category</span>
              </button>
              <button
                type="button"
                onClick={() => navigateTab('products', 'coupon')}
                className="w-full flex items-center space-x-3 pl-8 p-2 rounded-xl hover:bg-white/5 text-slate-400"
              >
                <span>• Coupon</span>
              </button>
              <button
                type="button"
                onClick={() => navigateTab('customers')}
                className="w-full flex items-center space-x-3 p-2.5 rounded-xl hover:bg-white/5 text-slate-200"
              >
                <span>👥</span>
                <span>Customers</span>
              </button>
              <button
                type="button"
                onClick={() => navigateTab('store-setup')}
                className="w-full flex items-center space-x-3 p-2.5 rounded-xl hover:bg-white/5 text-slate-200"
              >
                <span>⚙️</span>
                <span>Store Setup</span>
              </button>
              <button
                type="button"
                onClick={() => navigateTab('media')}
                className="w-full flex items-center space-x-3 p-2.5 rounded-xl hover:bg-white/5 text-slate-200"
              >
                <span>🖼️</span>
                <span>Media Library</span>
              </button>
              <button
                type="button"
                onClick={() => navigateTab('settings')}
                className="w-full flex items-center space-x-3 p-2.5 rounded-xl hover:bg-white/5 text-slate-200"
              >
                <span>🛠️</span>
                <span>Settings</span>
              </button>
            </nav>

            <div className="p-2.5 border-t border-white/5 bg-slate-900/95">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full p-2 rounded-xl text-rose-400 hover:bg-rose-950/20 text-xs font-bold flex items-center space-x-2 cursor-pointer"
              >
                <span>🚪</span>
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </>
      )}

      {/* =======================================================
       * NOTIFICATION POPUP PANEL (Solid White Card)
       * ======================================================= */}
      {notifOpen && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-start pt-16 px-3">
          <div
            onClick={() => setNotifOpen(false)}
            className="absolute inset-0 bg-black/40 backdrop-blur-xs"
          />
          <div
            className="relative w-full max-w-[400px] sm:self-end sm:mr-8 rounded-3xl shadow-2xl border border-slate-200 overflow-hidden bg-white z-10"
            style={{ background: '#ffffff' }}
          >
            <div className="p-4 border-b border-slate-100 bg-gradient-to-r from-rose-50/60 via-white to-pink-50/40 flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-2xl bg-rose-50 text-[#e11d48] flex items-center justify-center font-bold text-base border border-rose-100">
                  🔔
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="text-sm font-extrabold text-slate-900">Notifications</h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-50 text-[#e11d48] border border-rose-200">
                      {unreadCount} New
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-medium">
                    Recent store activities &amp; orders
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setNotifReadIds(notifications.map((n) => n.id))}
                  className="text-xs font-bold text-[#e11d48] hover:underline cursor-pointer"
                >
                  Mark read
                </button>
                <button
                  type="button"
                  onClick={() => setNotifOpen(false)}
                  className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center font-bold text-xs cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="flex items-center space-x-1.5 px-3.5 py-2 bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-600">
              {(['ALL', 'ORDERS', 'ALERTS'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setNotifFilter(f)}
                  className={`px-3 py-1 rounded-xl cursor-pointer transition ${notifFilter === f
                      ? 'bg-[#9f1239] text-white'
                      : 'hover:bg-slate-200 text-slate-600'
                    }`}
                >
                  {f === 'ALL' ? 'All' : f === 'ORDERS' ? 'Orders' : 'Alerts'}
                </button>
              ))}
            </div>

            <div className="divide-y divide-slate-100 max-h-[340px] overflow-y-auto text-xs bg-white">
              {filteredNotifs.length === 0 ? (
                <div className="p-8 text-center text-slate-400 font-bold">No notifications.</div>
              ) : (
                filteredNotifs.map((n) => {
                  const isRead = notifReadIds.includes(n.id);
                  return (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        setNotifReadIds((prev) => [...prev, n.id]);
                        setNotifOpen(false);
                        navigateTab(n.kind === 'ORDERS' ? 'orders' : 'products');
                      }}
                      className={`w-full text-left p-3.5 hover:bg-slate-50 transition flex items-start space-x-3 cursor-pointer ${isRead ? 'bg-white' : 'bg-rose-50/25'
                        }`}
                    >
                      <div className="w-9 h-9 rounded-2xl bg-rose-100 text-[#e11d48] flex items-center justify-center text-base shrink-0">
                        {n.kind === 'ORDERS' ? '🛍️' : '⚠️'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-slate-900 truncate">{n.title}</span>
                          {!isRead && <span className="w-2 h-2 rounded-full bg-[#e11d48]" />}
                        </div>
                        <p className="text-[11px] text-slate-600 mt-0.5 truncate">{n.desc}</p>
                        <span className="text-[10px] text-slate-400 block mt-1">{n.time}</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* =======================================================
       * MAIN WORKSPACE
       * ======================================================= */}
      <div className="flex-1 flex flex-col min-w-0">
        {searchParams.get('impersonated') === 'true' && (
          <div className="bg-amber-500 text-slate-950 font-black text-xs px-4 py-2 text-center flex items-center justify-center gap-2 shadow-sm shrink-0">
            <span>⚠️ Super Admin Impersonation Session Active</span>
            <a href="/ctrl-hq-99" className="underline font-extrabold ml-2">
              [Exit to Super Admin]
            </a>
          </div>
        )}

        <header className="bg-white/95 backdrop-blur-md border-b border-slate-100 px-4 md:px-8 py-3 flex items-center justify-between gap-3 sticky top-0 z-30 shadow-2xs">
          <div className="flex items-center space-x-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="md:hidden text-slate-700 hover:text-slate-900 p-1.5 rounded-lg border border-slate-200 cursor-pointer"
              aria-label="Open Menu"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            <div className="hidden md:flex items-center space-x-2 text-sm text-slate-500">
              <button
                type="button"
                onClick={() => navigateTab('overview')}
                className="hover:text-slate-800 cursor-pointer"
              >
                Dashboard
              </button>
              <span className="text-slate-400">/</span>
              <span className="font-bold text-slate-900 text-base">{tabMeta[activeTab].title}</span>
            </div>

            <div className="flex md:hidden flex-col min-w-0">
              <span className="font-extrabold text-slate-900 text-base leading-tight truncate">
                {tabMeta[activeTab].title}
              </span>
              <span className="text-[10px] text-slate-400 font-medium truncate">
                {tabMeta[activeTab].subtitle}
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {tenantId && (
              <a
                href={`/ctrl-hq-99/builder/${tenantId}`}
                className="hidden sm:inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition"
              >
                <span>🎨</span>
                <span>Visual Builder</span>
              </a>
            )}

            <a
              href={storefrontHref}
              target="_blank"
              rel="noreferrer"
              className="hidden md:inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#e11d48] text-[#e11d48] hover:bg-rose-50 text-xs font-bold transition"
            >
              <span>👁️</span>
              <span>Visit Store</span>
            </a>

            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              className="relative p-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 transition cursor-pointer"
              aria-label="Notifications"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                />
              </svg>
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#e11d48] text-white text-[10px] font-extrabold flex items-center justify-center border-2 border-white">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
                navigateTab('products', 'add');
              }}
              className="hidden md:inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-[#9f1239] hover:bg-[#881337] text-white text-xs font-bold transition cursor-pointer"
            >
              <span>+ Add Product</span>
            </button>
          </div>
        </header>

        <div className="md:hidden px-4 py-2 bg-slate-50/90 border-b border-slate-100 flex items-center space-x-1.5 text-xs text-slate-500">
          <span>🏠</span>
          <span className="font-medium text-slate-600">
            Dashboard / <strong className="text-slate-900">{tabMeta[activeTab].title}</strong>
          </span>
        </div>

        <main className="p-4 md:p-8 space-y-6 flex-1 pb-24 md:pb-8 max-w-7xl w-full mx-auto">
          {/* Global Super Admin Notice Banner */}
          {globalNotice.active && globalNotice.message && !noticeDismissed && (
            <div className="p-3.5 rounded-2xl border border-blue-200 bg-blue-50 text-blue-900 flex items-center justify-between gap-3 text-xs font-bold">
              <div className="flex items-center gap-2">
                <span>📢</span>
                <span>{globalNotice.message}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setNoticeDismissed(true);
                  localStorage.setItem(`notice_dismiss_${domain}_${globalNotice.updatedAt || 'v1'}`, '1');
                }}
                className="w-6 h-6 rounded-full bg-white/80 text-blue-700 flex items-center justify-center shrink-0 cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}

          {/* 3-Tier Subscription Expiry Banner */}
          {daysLeft !== null && daysLeft <= 15 && !(daysLeft >= 4 && subBannerDismissed) && (
            <div
              className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-bold ${daysLeft <= 3
                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                  : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
            >
              <span>
                {daysLeft <= 0
                  ? '🚨 আপনার সাবস্ক্রিপশন প্ল্যানের মেয়াদ শেষ হয়ে গেছে! লাইভ স্টোর বন্ধ হওয়া ঠেকাতে এখনই রিনিউ করুন।'
                  : daysLeft <= 3
                    ? `⚠️ জরুরি: আপনার ${planName}-এর মেয়াদ আর মাত্র ${daysLeft} দিন বাকি আছে!`
                    : `⏳ রিমাইন্ডার: আপনার ${planName}-এর মেয়াদ আর ${daysLeft} দিন বাকি আছে।`}
              </span>
              <div className="flex items-center gap-2 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => navigateTab('settings', undefined, 'general')}
                  className="px-3 py-1.5 rounded-xl bg-white border border-current text-[11px] font-extrabold cursor-pointer"
                >
                  রিনিউ / আপগ্রেড
                </button>
                {daysLeft >= 4 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSubBannerDismissed(true);
                      localStorage.setItem(
                        `sub_dismiss_${domain}_${new Date().toISOString().slice(0, 10)}`,
                        '1'
                      );
                    }}
                    className="w-6 h-6 rounded-full bg-white/70 text-amber-900 flex items-center justify-center cursor-pointer"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
          )}

          {activeTab === 'overview' && (
            <OverviewTab
              domain={domain}
              storeName={safeStoreName}
              planName={planName}
              hasLogo={Boolean(brandLogo)}
              orders={orders}
              products={products}
              onNavigateTab={handleLegacyNavigate}
            />
          )}

          {activeTab === 'orders' && (
            <OrderList initialOrders={orders} storeName={safeStoreName} storeLogo={brandLogo} />
          )}

          {activeTab === 'products' && (
            <div className="space-y-4">
              {activeProductSubTab === 'all' && (
                <ProductList
                  initialProducts={products}
                  categories={categories}
                  onAddNew={() => {
                    setEditingProduct(null);
                    navigateTab('products', 'add');
                  }}
                  onEditProduct={(prod) => {
                    setEditingProduct(prod);
                    navigateTab('products', 'add');
                  }}
                />
              )}
              {activeProductSubTab === 'add' && (
                <AddProductForm
                  categories={categories}
                  brands={brands}
                  domain={domain}
                  initialData={editingProduct}
                  onSuccess={() => {
                    setEditingProduct(null);
                    navigateTab('products', 'all');
                  }}
                />
              )}
              {activeProductSubTab === 'brand' && <BrandManager initialBrands={brands} domain={domain} />}
              {activeProductSubTab === 'category' && (
                <CategoryManager initialCategories={categories} domain={domain} />
              )}
              {activeProductSubTab === 'coupon' && (
                <CouponManager initialCoupons={coupons} domain={domain} />
              )}
              {activeProductSubTab === 'landing' && (
                <PagesTab initialPages={pages} domain={domain} />
              )}
            </div>
          )}

          {/* CUSTOMERS TAB (Directory + Contact Inbox + Profile Modal) */}
          {activeTab === 'customers' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-2xs">
                  <span className="text-xs font-semibold text-slate-500 block">Total Customers</span>
                  <strong className="text-2xl font-extrabold text-slate-900 mt-1 block">
                    {derivedCustomers.length}
                  </strong>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-2xs">
                  <span className="text-xs font-semibold text-slate-500 block">Repeat Buyers</span>
                  <strong className="text-2xl font-extrabold text-[#9f1239] mt-1 block">
                    {derivedCustomers.filter((c) => c.orderCount > 1).length}
                  </strong>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-2xs">
                  <span className="text-xs font-semibold text-slate-500 block">Total Orders</span>
                  <strong className="text-2xl font-extrabold text-slate-900 mt-1 block">
                    {orders.length}
                  </strong>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-2xs">
                  <span className="text-xs font-semibold text-slate-500 block">Inbox Messages</span>
                  <strong className="text-2xl font-extrabold text-emerald-600 mt-1 block">
                    {contactMessages.length}
                  </strong>
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="text-base font-extrabold text-slate-900">Customer Directory</h2>
                  <input
                    type="text"
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    placeholder="Search by name or phone..."
                    className="w-full sm:w-64 px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white focus:outline-none"
                  />
                </div>

                {derivedCustomers.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8 font-bold">
                    No customer records yet. Orders will appear here automatically.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[11px]">
                        <tr>
                          <th className="p-3">Name</th>
                          <th className="p-3">Phone</th>
                          <th className="p-3">Address</th>
                          <th className="p-3 text-center">Orders</th>
                          <th className="p-3 text-right">Total Spent</th>
                          <th className="p-3 text-right">Profile</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {derivedCustomers.map((c) => (
                          <tr key={c.phone} className="hover:bg-slate-50">
                            <td className="p-3 font-bold text-slate-900">{c.name}</td>
                            <td className="p-3 font-mono text-slate-600">{c.phone}</td>
                            <td className="p-3 text-slate-500 truncate max-w-[200px]">{c.address}</td>
                            <td className="p-3 text-center font-bold">{c.orderCount}</td>
                            <td className="p-3 text-right font-extrabold text-[#9f1239]">
                              ৳ {c.totalSpent.toLocaleString()}
                            </td>
                            <td className="p-3 text-right">
                              <button
                                type="button"
                                onClick={() => setSelectedCustomer(c)}
                                className="px-2.5 py-1 rounded-lg bg-rose-50 text-[#9f1239] font-bold text-[11px] cursor-pointer"
                              >
                                View
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-6 space-y-3">
                <h3 className="text-sm font-extrabold text-slate-900">📩 Customer Inquiries &amp; Messages</h3>
                {contactMessages.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center">No contact messages received yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {contactMessages.map((msg: any) => (
                      <div key={msg.id} className="py-3 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-slate-900">
                            {msg.senderName} ({msg.senderContact})
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                            {msg.subject || 'Inquiry'}
                          </span>
                        </div>
                        <p className="text-slate-600">{msg.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {selectedCustomer && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                  <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl border border-slate-200 text-xs">
                    <div className="flex items-center justify-between border-b pb-3">
                      <h4 className="font-extrabold text-sm text-slate-900">👤 Customer Profile</h4>
                      <button
                        type="button"
                        onClick={() => setSelectedCustomer(null)}
                        className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 font-bold cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="space-y-2 bg-slate-50 p-3.5 rounded-2xl">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Name:</span>
                        <span className="font-bold text-slate-900">{selectedCustomer.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Phone:</span>
                        <span className="font-mono font-bold text-slate-900">{selectedCustomer.phone}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Orders:</span>
                        <span className="font-bold text-[#9f1239]">{selectedCustomer.orderCount}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Total Spent:</span>
                        <span className="font-extrabold text-slate-900">
                          ৳ {selectedCustomer.totalSpent.toLocaleString()}
                        </span>
                      </div>
                      <div className="pt-1 border-t border-slate-200">
                        <span className="text-slate-400 block">Address:</span>
                        <span className="font-medium text-slate-700">{selectedCustomer.address}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STORE SETUP CHECKLIST (Dynamic Progress Bar) */}
          {activeTab === 'store-setup' && (() => {
            const steps = [
              {
                label: 'Upload at least 1 product',
                done: products.length > 0,
                action: () => navigateTab('products', 'add'),
                btn: 'Add Product',
              },
              {
                label: 'Organize products with categories',
                done: categories.length > 0,
                action: () => navigateTab('products', 'category'),
                btn: 'Categories',
              },
              {
                label: 'Configure delivery zones & charges',
                done: true,
                action: () => navigateTab('settings', undefined, 'shipping'),
                btn: 'Shipping',
              },
              {
                label: 'Set up payment methods (COD / bKash / Nagad)',
                done: true,
                action: () => navigateTab('settings', undefined, 'payment'),
                btn: 'Payments',
              },
              {
                label: 'Add Store Logo & customize theme',
                done: Boolean(brandLogo),
                action: () => navigateTab('settings', undefined, 'sitebuilder'),
                btn: 'Site Builder',
              },
            ];
            const completedCount = steps.filter((s) => s.done).length;
            const progressPct = Math.round((completedCount / steps.length) * 100);

            return (
              <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-extrabold text-slate-900">Store Setup Checklist</h2>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-extrabold">
                        {progressPct}% Ready
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {completedCount} of {steps.length} setup milestones completed
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-rose-50 text-[#9f1239] text-xs font-extrabold self-start sm:self-auto">
                    {planName}
                  </span>
                </div>

                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#e11d48] to-[#9f1239] rounded-full transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                <div className="space-y-3 text-xs">
                  {steps.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl border border-slate-200 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-base">{item.done ? '✅' : '⬜'}</span>
                        <span className="font-bold text-slate-800">{item.label}</span>
                      </div>
                      <button
                        type="button"
                        onClick={item.action}
                        className="px-3.5 py-1.5 rounded-xl bg-rose-50 text-[#9f1239] font-bold hover:bg-rose-100 cursor-pointer shrink-0"
                      >
                        {item.btn}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {activeTab === 'media' && <MediaManagerTab domain={domain} />}

          {/* SETTINGS TAB */}
          {activeTab === 'settings' && (
            <div className="space-y-4">
              <div className="md:hidden grid grid-cols-3 gap-2">
                {SETTINGS_MENU_ITEMS.map((item) => {
                  const active = activeSettingsSubTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveSettingsSubTab(item.id)}
                      className={`p-2 rounded-2xl border text-left flex items-center space-x-1.5 transition cursor-pointer ${active
                          ? 'bg-[#9f1239] text-white border-transparent shadow-sm'
                          : 'bg-white text-slate-800 border-slate-200/80'
                        }`}
                    >
                      <div
                        className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 text-xs ${active ? 'bg-white/20 text-white' : item.bgClass
                          }`}
                      >
                        {item.emoji}
                      </div>
                      <span className="text-[10px] font-bold leading-tight truncate">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col lg:flex-row gap-5 items-start">
                <div className="hidden md:block w-full lg:w-[250px] shrink-0 bg-white p-3 rounded-3xl border border-slate-200/80 space-y-1 text-xs font-bold">
                  {SETTINGS_MENU_ITEMS.map((item) => {
                    const active = activeSettingsSubTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveSettingsSubTab(item.id)}
                        className={`w-full flex items-center justify-between py-2.5 px-3 rounded-2xl transition cursor-pointer ${active
                            ? 'bg-[#9f1239] text-white shadow-sm'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                          }`}
                      >
                        <div className="flex items-center space-x-2.5 min-w-0">
                          <span>{item.emoji}</span>
                          <span className="truncate">{item.label}</span>
                        </div>
                        <span>&gt;</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex-1 w-full min-w-0">
                  {activeSettingsSubTab === 'tags' && <TagManager />}
                  {activeSettingsSubTab === 'attributes' && <AttributeManager />}
                  {activeSettingsSubTab === 'shipping' && <ShippingSettingsTab domain={domain} />}
                  {activeSettingsSubTab === 'payment' && <PaymentSettingsTab />}
                  {(activeSettingsSubTab === 'tracking' || activeSettingsSubTab === 'general') && (
                    <SettingsTab domain={domain} />
                  )}
                  {activeSettingsSubTab === 'analytics' && (
                    <AnalyticsTab domain={domain} orders={orders} products={products} />
                  )}
                  {(activeSettingsSubTab === 'sitebuilder' ||
                    activeSettingsSubTab === 'appearance') && (
                      <SiteBuilderTab
                        domain={domain}
                        activeSubTab={activeSettingsSubTab === 'appearance' ? 'branding' : 'header'}
                      />
                    )}
                  {activeSettingsSubTab === 'pages' && (
                    <PagesTab initialPages={pages} domain={domain} />
                  )}

                  {activeSettingsSubTab === 'marketing' && (
                    <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <div>
                          <h3 className="text-base font-extrabold text-slate-900">📢 Marketing &amp; Coupons</h3>
                          <p className="text-xs text-slate-500">Create promo codes and track campaign discounts</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveSettingsSubTab('tracking')}
                          className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 text-xs font-bold cursor-pointer"
                        >
                          🔌 Meta Pixel &amp; GA4 →
                        </button>
                      </div>
                      <CouponManager initialCoupons={coupons} domain={domain} />
                    </div>
                  )}

                  {activeSettingsSubTab === 'ecommerce' && (
                    <form
                      onSubmit={handleSaveEcommerceSettings}
                      className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 space-y-5 text-xs"
                    >
                      <div className="border-b border-slate-100 pb-3">
                        <h3 className="text-base font-extrabold text-slate-900">🛒 E-commerce Store Policies</h3>
                        <p className="text-xs text-slate-500">
                          Manage storefront maintenance mode, support email, and contact forwarding
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
                        <div>
                          <span className="font-extrabold text-slate-900 block">
                            🚧 Storefront Maintenance Mode
                          </span>
                          <span className="text-[11px] text-slate-500">
                            When enabled, visitors will see a maintenance notice instead of your store.
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setMaintenanceMode((m) => !m)}
                          className={`px-4 py-2 rounded-xl font-extrabold text-xs transition cursor-pointer ${maintenanceMode
                              ? 'bg-rose-600 text-white'
                              : 'bg-emerald-100 text-emerald-800'
                            }`}
                        >
                          {maintenanceMode ? 'ON (Offline)' : 'OFF (Live)'}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block font-bold text-slate-700 mb-1.5">
                            Store Support Email
                          </label>
                          <input
                            type="email"
                            value={supportEmail}
                            onChange={(e) => setSupportEmail(e.target.value)}
                            placeholder="support@yourstore.com"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-700 mb-1.5">
                            Contact Form Receiving Email
                          </label>
                          <input
                            type="email"
                            value={contactEmail}
                            onChange={(e) => setContactEmail(e.target.value)}
                            placeholder="owner@gmail.com"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end pt-2">
                        <button
                          type="submit"
                          disabled={savingEcomSettings}
                          className="px-6 py-2.5 rounded-xl bg-[#9f1239] hover:bg-[#881337] text-white font-extrabold text-xs shadow-sm disabled:opacity-50 cursor-pointer"
                        >
                          {savingEcomSettings ? 'Saving...' : 'Save E-commerce Settings'}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* =======================================================
       * MOBILE STICKY BOTTOM NAVIGATION BAR + QUICK SETTINGS POPUP
       * ======================================================= */}
      {quickSettingsOpen && (
        <>
          <div
            onClick={() => setQuickSettingsOpen(false)}
            className="md:hidden fixed inset-0 z-40 bg-slate-900/20 backdrop-blur-[1px]"
          />
          <div className="md:hidden fixed bottom-16 right-3 z-50 w-56 rounded-3xl bg-white/90 backdrop-blur-xl border border-rose-100 shadow-2xl p-2 space-y-1">
            <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              Quick Settings
            </div>
            {[
              { label: 'Shipping & Delivery', icon: '🚚', sub: 'shipping' as SettingsSubTab },
              { label: 'Payment Methods', icon: '💳', sub: 'payment' as SettingsSubTab },
              { label: 'Site Builder & Theme', icon: '🏬', sub: 'sitebuilder' as SettingsSubTab },
              { label: 'Tracking & Pixel', icon: '🔌', sub: 'tracking' as SettingsSubTab },
              { label: 'All 12 Settings', icon: '⚙️', sub: 'tags' as SettingsSubTab },
            ].map((item) => (
              <button
                key={item.sub}
                type="button"
                onClick={() => navigateTab('settings', undefined, item.sub)}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-2xl text-xs font-bold text-slate-700 hover:bg-rose-50 hover:text-[#be123c] transition text-left cursor-pointer"
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </>
      )}

      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 py-1.5 flex items-center justify-around shadow-lg">
        {(
          [
            { id: 'overview', label: 'Overview', icon: '🏠' },
            { id: 'orders', label: 'Orders', icon: '🛒', badge: pendingOrdersCount },
            { id: 'products', label: 'Products', icon: '📦' },
            { id: 'customers', label: 'Customers', icon: '👥' },
            { id: 'settings', label: 'Settings', icon: '🛠️' },
          ] as Array<{ id: MainTab; label: string; icon: string; badge?: number }>
        ).map((nav) => {
          const active =
            nav.id === 'settings' ? activeTab === 'settings' || quickSettingsOpen : activeTab === nav.id;
          return (
            <button
              key={nav.id}
              type="button"
              onClick={() => {
                if (nav.id === 'settings') {
                  setQuickSettingsOpen((prev) => !prev);
                } else {
                  navigateTab(nav.id);
                }
              }}
              className={`relative flex flex-col items-center justify-center py-1 px-2.5 rounded-xl text-[10px] font-bold transition cursor-pointer ${active ? 'text-[#be123c] bg-rose-50' : 'text-slate-500'
                }`}
            >
              <span className="text-base leading-none">{nav.icon}</span>
              <span className="mt-1">{nav.label}</span>
              {nav.badge && nav.badge > 0 ? (
                <span className="absolute -top-0.5 right-1 w-4 h-4 rounded-full bg-[#e11d48] text-white text-[9px] font-extrabold flex items-center justify-center">
                  {nav.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default function MerchantAdminSuite(props: MerchantAdminSuiteProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f6f8fa] text-[#9f1239] font-bold text-sm">
          <div className="w-8 h-8 border-4 border-[#9f1239] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <InnerMerchantAdminSuite {...props} />
    </Suspense>
  );
}