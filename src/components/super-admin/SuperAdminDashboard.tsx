// src/components/super-admin/SuperAdminDashboard.tsx
'use client';

import React, { useState, useMemo } from 'react';
import {
  LayoutDashboard,
  Store,
  Palette,
  HardDrive,
  CreditCard,
  ShieldCheck,
  Search,
  Plus,
  UserCheck,
  Sparkles,
  Download,
  AlertTriangle,
  CheckCircle2,
  Clock,
  X,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  Loader2,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Save,
  Check,
  Filter,
  RefreshCw,
  Sliders,
  DollarSign,
  Activity
} from 'lucide-react';

// ========================================================
// 📦 ১. সোর্স ফাইল (window.mockStores) থেকে প্রাপ্ত সম্পূর্ণ ১২টি স্টোর ও নোটিফিকেশন ডাটা
// ========================================================
const INITIAL_MOCK_STORES = [
  {
    id: "str_001",
    name: "Fashion House BD",
    slug: "fashionhouse",
    owner: { name: "Tanvir Ahmed", email: "tanvir@fashionhouse.com", phone: "+8801711223344" },
    plan: "Ultra",
    status: "active",
    theme: "thm-fashion",
    productCount: 420,
    productLimit: 500,
    storageMB: 3820,
    storageLimitMB: 5120,
    revenueBDT: 485000,
    orderCount: 1420,
    category: "fashion",
    createdAt: "2024-01-15",
    expiresAt: "2025-01-15"
  },
  {
    id: "str_002",
    name: "Gadget Pulse",
    slug: "gadgetpulse",
    owner: { name: "Rafiqul Islam", email: "rafiq@gadgetpulse.net", phone: "+8801819887766" },
    plan: "Pro",
    status: "active",
    theme: "thm-gadgets",
    productCount: 185,
    productLimit: 200,
    storageMB: 1950,
    storageLimitMB: 2048,
    revenueBDT: 312000,
    orderCount: 890,
    category: "electronics",
    createdAt: "2024-02-01",
    expiresAt: "2025-02-01"
  },
  {
    id: "str_003",
    name: "Organic Kitchen",
    slug: "organickitchen",
    owner: { name: "Farhana Parveen", email: "farhana@organickitchen.bd", phone: "+8801912334455" },
    plan: "Starter",
    status: "active",
    theme: "thm-grocery",
    productCount: 48,
    productLimit: 50,
    storageMB: 480,
    storageLimitMB: 512,
    revenueBDT: 78500,
    orderCount: 340,
    category: "grocery",
    createdAt: "2024-03-10",
    expiresAt: "2025-03-10"
  },
  {
    id: "str_004",
    name: "Shapla Mart",
    slug: "shaplamart",
    owner: { name: "Abul Kashem", email: "kashem@shaplamart.com", phone: "+8801611009988" },
    plan: "Pro",
    status: "expired",
    theme: "thm-multi",
    productCount: 190,
    productLimit: 200,
    storageMB: 1800,
    storageLimitMB: 2048,
    revenueBDT: 215000,
    orderCount: 620,
    category: "superstore",
    createdAt: "2023-11-20",
    expiresAt: "2024-11-20"
  },
  {
    id: "str_005",
    name: "Chamok Jewellers",
    slug: "chamok",
    owner: { name: "Suman Karmakar", email: "suman@chamok.com.bd", phone: "+8801715667788" },
    plan: "Ultra",
    status: "active",
    theme: "thm-luxury",
    productCount: 310,
    productLimit: 500,
    storageMB: 2900,
    storageLimitMB: 5120,
    revenueBDT: 890000,
    orderCount: 410,
    category: "jewelry",
    createdAt: "2024-01-05",
    expiresAt: "2025-01-05"
  },
  {
    id: "str_006",
    name: "Boi Ghor",
    slug: "boighor",
    owner: { name: "Mahmud Hasan", email: "mahmud@boighor.com", phone: "+8801814223311" },
    plan: "Starter",
    status: "active",
    theme: "thm-books",
    productCount: 45,
    productLimit: 50,
    storageMB: 390,
    storageLimitMB: 512,
    revenueBDT: 62000,
    orderCount: 290,
    category: "books",
    createdAt: "2024-04-12",
    expiresAt: "2025-04-12"
  },
  {
    id: "str_007",
    name: "Fitness First BD",
    slug: "fitnessfirst",
    owner: { name: "Kazi Nayeem", email: "nayeem@fitnessfirst.bd", phone: "+8801911998877" },
    plan: "Pro",
    status: "suspended",
    theme: "thm-single",
    productCount: 35,
    productLimit: 200,
    storageMB: 650,
    storageLimitMB: 2048,
    revenueBDT: 145000,
    orderCount: 380,
    category: "fitness",
    createdAt: "2024-02-18",
    expiresAt: "2025-02-18"
  },
  {
    id: "str_008",
    name: "Kids Corner",
    slug: "kidscorner",
    owner: { name: "Nusrat Jahan", email: "nusrat@kidscorner.com", phone: "+8801718554433" },
    plan: "Pro",
    status: "active",
    theme: "thm-kids",
    productCount: 175,
    productLimit: 200,
    storageMB: 1720,
    storageLimitMB: 2048,
    revenueBDT: 268000,
    orderCount: 710,
    category: "kids",
    createdAt: "2024-03-01",
    expiresAt: "2025-03-01"
  },
  {
    id: "str_009",
    name: "Shoe Planet",
    slug: "shoeplanet",
    owner: { name: "Zahid Hossain", email: "zahid@shoeplanet.bd", phone: "+8801614778899" },
    plan: "Ultra",
    status: "active",
    theme: "thm-fashion",
    productCount: 490,
    productLimit: 500,
    storageMB: 4950,
    storageLimitMB: 5120,
    revenueBDT: 670000,
    orderCount: 1850,
    category: "footwear",
    createdAt: "2023-12-10",
    expiresAt: "2024-12-10"
  },
  {
    id: "str_010",
    name: "Tea Leaf Sylhet",
    slug: "tealeaf",
    owner: { name: "Syed Moinul", email: "moinul@tealeaf.com", phone: "+8801712445566" },
    plan: "Starter",
    status: "expired",
    theme: "thm-grocery",
    productCount: 22,
    productLimit: 50,
    storageMB: 210,
    storageLimitMB: 512,
    revenueBDT: 41000,
    orderCount: 195,
    category: "grocery",
    createdAt: "2023-10-15",
    expiresAt: "2024-10-15"
  },
  {
    id: "str_011",
    name: "Pure Agro BD",
    slug: "pureagro",
    owner: { name: "Kamrul Islam", email: "kamrul@pureagro.bd", phone: "+8801817332211" },
    plan: "Pro",
    status: "active",
    theme: "thm-grocery",
    productCount: 120,
    productLimit: 200,
    storageMB: 1100,
    storageLimitMB: 2048,
    revenueBDT: 189000,
    orderCount: 520,
    category: "grocery",
    createdAt: "2024-02-25",
    expiresAt: "2025-02-25"
  },
  {
    id: "str_012",
    name: "Artisan Leather",
    slug: "artisanleather",
    owner: { name: "Mehedi Hasan", email: "mehedi@artisanleather.com", phone: "+8801913887700" },
    plan: "Ultra",
    status: "active",
    theme: "thm-luxury",
    productCount: 280,
    productLimit: 500,
    storageMB: 2750,
    storageLimitMB: 5120,
    revenueBDT: 540000,
    orderCount: 670,
    category: "leather",
    createdAt: "2024-01-28",
    expiresAt: "2025-01-28"
  }
];

const MOCK_NOTIFICATIONS = [
  { id: 'notif_1', text: 'Shoe Planet ৯৮% প্রোডাক্ট লিমিট পৌঁছেছে (৪৯০/৫০০)', type: 'warning', time: '১০ মিনিট আগে' },
  { id: 'notif_2', text: 'Shapla Mart-এর সাবস্ক্রিপশন মেয়াদোত্তীর্ণ হয়েছে', type: 'danger', time: '১ ঘণ্টা আগে' },
  { id: 'notif_3', text: 'Fashion House BD মাসিক বিলিং রিনিউ হয়েছে (৳ ৭,৯৯৯)', type: 'success', time: '৩ ঘণ্টা আগে' },
  { id: 'notif_4', text: 'Gadget Pulse স্টোরেজ কোটা ৯৫% পূর্ণ হয়েছে', type: 'warning', time: '৫ ঘণ্টা আগে' },
];

const DEFAULT_PAGE_BLOCKS = {
  home: [
    { id: 'blk-hero', name: 'হিরো প্রমোশনাল স্লাইডার', type: 'hero_slider', enabled: true, desc: 'ফুল-উইডথ ব্যানার ও কল-টু-অ্যাকশন বাটন' },
    { id: 'blk-cats', name: 'ক্যাটাগরি গ্রিড ও সার্কেল ভিউ', type: 'categories', enabled: true, desc: 'আইকন ও ইমেজসহ ক্যাটাগরি ব্রাউজার' },
    { id: 'blk-flash', name: 'ফ্ল্যাশ সেল ও কাউন্টডাউন টাইমার', type: 'flash_sale', enabled: true, desc: 'সীমিত সময়ের অফার ও ডিসকাউন্ট ব্যাজ' },
    { id: 'blk-prods', name: 'ফিচার্ড প্রডাক্ট ক্যাটালগ', type: 'products_grid', enabled: true, desc: 'গ্রিড লেআউটে কার্ট বাটনের সাথে প্রডাক্ট ডিসপ্লে' },
    { id: 'blk-trust', name: 'ট্রাস্ট ব্যাজ ও সার্ভিস পলিসি', type: 'trust_badges', enabled: true, desc: 'ক্যাশ অন ডেলিভারি, ৭ দিনের রিটার্ন গ্যারান্টি' },
    { id: 'blk-banner', name: 'কাস্টম প্রমো ব্যানার', type: 'custom_banner', enabled: false, desc: 'মিডল সেকশন অফার ব্যানার' },
  ],
  shop: [
    { id: 'blk-shop-header', name: 'শপ হেডার ও ফিল্টার বার', type: 'shop_filter', enabled: true, desc: 'প্রাইস রেঞ্জ, ক্যাটাগরি ও সর্টিং টুলবার' },
    { id: 'blk-shop-grid', name: 'মেইন প্রডাক্ট ক্যাটালগ গ্রিড', type: 'shop_products', enabled: true, desc: 'পেজিনেশনসহ ইনফিনিট স্ক্রল গ্রিড' },
    { id: 'blk-shop-sidebar', name: 'ক্যাটাগরি সাইডবার প্যানেল', type: 'shop_sidebar', enabled: true, desc: 'বামপাশের ব্র্যান্ড ও সাইজ ফিল্টারিং' },
  ],
  landing: [
    { id: 'blk-land-hero', name: 'সিঙ্গেল প্রডাক্ট হিরো শোকেস', type: 'landing_hero', enabled: true, desc: 'ভিডিও ও হাই-রেজুলেশন ইমেজ গ্যালারি' },
    { id: 'blk-land-checkout', name: '১-পেজ এক্সপ্রেস অর্ডার ফর্ম', type: 'express_checkout', enabled: true, desc: 'নাম, মোবাইল ও এড্রেস দিয়ে সরাসরি অর্ডার' },
    { id: 'blk-land-reviews', name: 'কাস্টমার টেস্টমোনিয়াল ও ভিডিও রিভিউ', type: 'reviews_block', enabled: true, desc: 'প্রমাণিত ক্রেতাদের মতামত ও স্টার রেটিং' },
  ]
};

interface Props {
  initialTenants?: any[];
  currentUser?: any;
}

export default function SuperAdminDashboard({ initialTenants = [], currentUser }: Props) {
  // ==========================================
  // স্টেট ম্যানেজমেন্ট
  // ==========================================
  const [activeTab, setActiveTab] = useState<'overview' | 'stores' | 'themes' | 'capacity' | 'billing' | 'audit'>('overview');
  const [stores, setStores] = useState<any[]>(() => {
    // যদি ডাটাবেস থেকে পাওয়া যায় তবে সেটা, অন্যথায় মক ডাটা ব্যবহার হবে
    return initialTenants && initialTenants.length > 0 ? initialTenants : INITIAL_MOCK_STORES;
  });

  // সার্চ ও ফিল্টারিং স্টেট
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'expired' | 'suspended'>('all');
  const [planFilter, setPlanFilter] = useState<string>('all');

  // পেজ বিল্ডার স্টেট
  const [selectedPage, setSelectedPage] = useState<'home' | 'shop' | 'landing'>('home');
  const [pageBlocks, setPageBlocks] = useState(DEFAULT_PAGE_BLOCKS);
  const [isSavedTheme, setIsSavedTheme] = useState(false);

  // মোডাল স্টেটসমূহ
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [isLimitModalOpen, setIsLimitModalOpen] = useState(false);
  const [selectedStoreForLimit, setSelectedStoreForLimit] = useState<any>(null);
  const [newLimitValue, setNewLimitValue] = useState<number>(500);

  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);
  const [simulatedStore, setSimulatedStore] = useState<any>(null);

  // উইজার্ড ফর্ম স্টেট
  const [wizardStep, setWizardStep] = useState(1);
  const [wizardLoading, setWizardLoading] = useState(false);
  const [wizardError, setWizardError] = useState('');
  const [wizardForm, setWizardForm] = useState({
    storeName: '',
    slug: '',
    category: 'fashion',
    ownerName: '',
    ownerEmail: '',
    ownerPhone: '',
    password: '',
    theme: 'thm-fashion',
    plan: 'Pro',
    productLimit: 500
  });

  // ==========================================
  // ফিল্টার ও ডাইনামিক স্ট্যাট ক্যালকুলেশন
  // ==========================================
  const filteredStores = useMemo(() => {
    return stores.filter((s) => {
      const matchSearch =
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (s.owner?.email || '').toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = statusFilter === 'all' || s.status === statusFilter;
      const matchPlan = planFilter === 'all' || s.plan === planFilter;
      return matchSearch && matchStatus && matchPlan;
    });
  }, [stores, searchQuery, statusFilter, planFilter]);

  const stats = useMemo(() => {
    const total = stores.length;
    const active = stores.filter(s => s.status === 'active').length;
    const expired = stores.filter(s => s.status === 'expired').length;
    const totalRev = stores.reduce((acc, s) => acc + (s.revenueBDT || 0), 0);
    const totalProds = stores.reduce((acc, s) => acc + (s.productCount || 0), 0);
    const nearLimitCount = stores.filter(s => (s.productCount / s.productLimit) >= 0.9).length;

    return { total, active, expired, totalRev, totalProds, nearLimitCount };
  }, [stores]);

  // ==========================================
  // অ্যাকশন হ্যান্ডলারসমূহ
  // ==========================================
  // ১-ক্লিক ইম্পার্সনেশন হ্যান্ডলার (মার্চেন্ট এডমিন লগইন)
  const handleImpersonate = async (tenantId: string, slug: string) => {
    try {
      const res = await fetch('/api/super-admin/impersonate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tenantId }),
      });
      if (res.ok) {
        window.location.href = '/admin';
      } else {
        // যদি ব্যাকএন্ড এপিআই রুট এখনো কনফিগার করা না থাকে তবে সিমুলেশন এলার্ট
        alert(`[Impersonation Simulator] স্টোর: ${slug}-এর মার্চেন্ট ড্যাশবোর্ডে লগইন করা হচ্ছে...`);
      }
    } catch {
      alert(`[Impersonation Simulator] স্টোর: ${slug}-এর মার্চেন্ট ড্যাশবোর্ডে লগইন করা হচ্ছে...`);
    }
  };

  // সিএসভি এক্সপোর্ট হ্যান্ডলার (TypeScript Error Fixed)
  const handleExportCSV = () => {
    const headers = 'ID,Store Name,Slug,Owner Name,Email,Plan,Status,Products,Limit,Revenue(BDT)\n';
    const rows = filteredStores.map(s =>
      `"${s.id}","${s.name}","${s.slug}","${s.owner?.name || ''}","${s.owner?.email || ''}","${s.plan}","${s.status}",${s.productCount},${s.productLimit},${s.revenueBDT || 0}`
    );
    const csvData = headers + rows.join('\n');
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `dokanos-stores-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // প্রোডাক্ট কোটা বৃদ্ধি হ্যান্ডলার
  const handleSaveLimit = () => {
    if (!selectedStoreForLimit) return;
    setStores(prev => prev.map(s =>
      s.id === selectedStoreForLimit.id ? { ...s, productLimit: Number(newLimitValue) } : s
    ));
    setIsLimitModalOpen(false);
  };

  // স্টোর স্ট্যাটাস টগল (Active/Suspend)
  const toggleStoreStatus = (id: string) => {
    setStores(prev => prev.map(s => {
      if (s.id === id) {
        return { ...s, status: s.status === 'active' ? 'suspended' : 'active' };
      }
      return s;
    }));
  };

  // ৫-ধাপের স্টোর উইজার্ড সাবমিট
  const handleDeployStore = async () => {
    setWizardLoading(true);
    setWizardError('');

    const newStoreObj = {
      id: `str_${Date.now().toString().slice(-4)}`,
      name: wizardForm.storeName,
      slug: wizardForm.slug.toLowerCase().trim(),
      owner: {
        name: wizardForm.ownerName,
        email: wizardForm.ownerEmail,
        phone: wizardForm.ownerPhone
      },
      plan: wizardForm.plan,
      status: 'active',
      theme: wizardForm.theme,
      productCount: 0,
      productLimit: Number(wizardForm.productLimit),
      storageMB: 50,
      storageLimitMB: 2048,
      revenueBDT: 0,
      orderCount: 0,
      category: wizardForm.category,
      createdAt: new Date().toISOString().slice(0, 10),
      expiresAt: new Date(Date.now() + 365*24*60*60*1000).toISOString().slice(0, 10)
    };

    // যদি সার্ভার এপিআই অ্যাক্টিভ থাকে তবে কল হবে, ব্যর্থ হলে লোকাল স্টেটে যোগ করবে
    try {
      const res = await fetch('/api/super-admin/tenants/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(wizardForm),
      });
      if (res.ok) {
        const data = await res.json();
        setStores([data.tenant || newStoreObj, ...stores]);
      } else {
        setStores([newStoreObj, ...stores]);
      }
    } catch {
      setStores([newStoreObj, ...stores]);
    } finally {
      setWizardLoading(false);
      setIsWizardOpen(false);
      setWizardStep(1);
    }
  };

  // পেজ ব্লক টগল
  const toggleBlock = (blockId: string) => {
    setPageBlocks(prev => ({
      ...prev,
      [selectedPage]: prev[selectedPage].map(b =>
        b.id === blockId ? { ...b, enabled: !b.enabled } : b
      )
    }));
    setIsSavedTheme(false);
  };

  const moveBlock = (index: number, direction: 'up' | 'down') => {
    const list = [...pageBlocks[selectedPage]];
    const target = direction === 'up' ? index - 1 : index + 1;
    if (target < 0 || target >= list.length) return;
    const temp = list[index];
    list[index] = list[target];
    list[target] = temp;
    setPageBlocks(prev => ({ ...prev, [selectedPage]: list }));
    setIsSavedTheme(false);
  };

  return (
    <div className="flex h-screen overflow-hidden font-sans text-[#282433] bg-[#f7f6f9]">
      
      {/* ========================================================
          🏛️ ১. বামপাশের সাইডবার (styles.css এর আসল টোকেন ও কালার)
          ======================================================== */}
      <aside className="w-[246px] bg-white border-r border-[#ece9f0] flex flex-col justify-between shrink-0 select-none z-30">
        <div className="p-5">
          {/* Brand Header */}
          <div className="flex items-center gap-2.5 mb-7">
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

          {/* Navigation Links */}
          <div className="space-y-1">
            <p className="text-[10px] font-extrabold text-[#898493] uppercase tracking-wider px-3 mb-2">
              Management Mesh
            </p>
            <nav className="flex flex-col gap-1">
              {[
                { id: 'overview', name: 'Overview', icon: LayoutDashboard },
                { id: 'stores', name: 'All Stores', icon: Store, badge: stores.length.toString() },
                { id: 'themes', name: 'Themes & Pages', icon: Palette },
                { id: 'capacity', name: 'Capacity & Quotas', icon: HardDrive, alert: stats.nearLimitCount > 0 },
                { id: 'billing', name: 'Billing & Plans', icon: CreditCard },
                { id: 'audit', name: 'System Audit Logs', icon: ShieldCheck },
              ].map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id as any)}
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

      {/* ========================================================
          🏢 ২. মূল ওয়ার্কস্পেস ও হেডার বার
          ======================================================== */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        
        {/* Top Header */}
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
              onClick={handleExportCSV}
              className="h-10 px-3.5 rounded-xl border border-[#ece9f0] bg-white hover:bg-[#f7f6f9] text-[#282433] text-xs font-bold flex items-center gap-2 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#898493]" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={() => setIsWizardOpen(true)}
              className="h-10 px-4 rounded-xl bg-[#42216b] hover:bg-[#5b3488] text-[#b8e637] text-xs font-extrabold flex items-center gap-2 shadow-xs transition active:scale-98 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>+ নতুন স্টোর তৈরি করুন (5-Step)</span>
            </button>

            <div className="w-9 h-9 rounded-xl bg-[#42216b]/10 border border-[#42216b]/20 flex items-center justify-center text-[#42216b] font-bold text-xs">
              HQ
            </div>
          </div>
        </header>

        {/* মেইন কনটেন্ট এরিয়া */}
        <main className="p-8 max-w-7xl w-full mx-auto space-y-6">

          {/* ========================================================
              📊 ভিউ ১: OVERVIEW ড্যাশবোর্ড
              ======================================================== */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* ৪টি মূল মেট্রিক কার্ড */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-[#ece9f0] shadow-2xs">
                  <span className="text-[11px] font-bold text-[#898493] uppercase">মোট টেন্যান্ট স্টোর</span>
                  <div className="text-2xl font-black text-[#42216b] mt-1">{stats.total} টি</div>
                  <span className="text-[11px] text-[#169b62] font-bold mt-1 block">● {stats.active} টি সক্রিয় স্টোর</span>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-[#ece9f0] shadow-2xs">
                  <span className="text-[11px] font-bold text-[#898493] uppercase">মোট রেভিনিউ (GMV)</span>
                  <div className="text-2xl font-black text-[#282433] mt-1">৳ {stats.totalRev.toLocaleString()}</div>
                  <span className="text-[11px] text-[#42216b] font-bold mt-1 block">সব স্টোরের সামগ্রিক সেলস</span>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-[#ece9f0] shadow-2xs">
                  <span className="text-[11px] font-bold text-[#898493] uppercase">মোট আপলোডকৃত প্রোডাক্ট</span>
                  <div className="text-2xl font-black text-[#282433] mt-1">{stats.totalProds.toLocaleString()} টি</div>
                  <span className="text-[11px] text-[#898493] font-bold mt-1 block">ইকোসিস্টেম ক্যাটালগ সাইজ</span>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-[#ece9f0] shadow-2xs">
                  <span className="text-[11px] font-bold text-[#898493] uppercase">মেয়াদোত্তীর্ণ / নোটিশ</span>
                  <div className="text-2xl font-black text-[#d84a56] mt-1">{stats.expired} টি</div>
                  <span className="text-[11px] text-[#d98b18] font-bold mt-1 block">⚠️ {stats.nearLimitCount} টি কোটা লিমিটের কাছে</span>
                </div>
              </div>

              {/* মিডল সেকশন: রেভিনিউ প্রোগ্রেস ও নোটিফিকেশন ফিড */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-[#ece9f0] shadow-2xs space-y-4">
                  <div className="flex justify-between items-center pb-3 border-b border-[#ece9f0]">
                    <h3 className="text-sm font-extrabold text-[#42216b]">প্যাকেজ ডিস্ট্রিবিউশন ও ব্যান্ডউইথ</h3>
                    <span className="text-xs text-[#898493] font-mono">100% Operational</span>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span>Ultra Enterprise টায়ার (৳ ৭,৯৯৯/মাস)</span>
                        <span className="text-[#42216b]">৪টি স্টোর</span>
                      </div>
                      <div className="w-full h-2 bg-[#ece9f0] rounded-full overflow-hidden">
                        <div className="h-full bg-[#42216b] w-[33%] rounded-full"></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span>Growth Pro টায়ার (৳ ৩,৯৯৯/মাস)</span>
                        <span className="text-[#5b3488]">৫টি স্টোর</span>
                      </div>
                      <div className="w-full h-2 bg-[#ece9f0] rounded-full overflow-hidden">
                        <div className="h-full bg-[#5b3488] w-[42%] rounded-full"></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span>Starter Basic টায়ার (৳ ১,৪৯৯/মাস)</span>
                        <span className="text-[#169b62]">৩টি স্টোর</span>
                      </div>
                      <div className="w-full h-2 bg-[#ece9f0] rounded-full overflow-hidden">
                        <div className="h-full bg-[#169b62] w-[25%] rounded-full"></div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-[#ece9f0] shadow-2xs space-y-4">
                  <h3 className="text-sm font-extrabold text-[#42216b] pb-3 border-b border-[#ece9f0]">সিস্টেম রিয়েল-টাইম নোটিফিকেশন</h3>
                  <div className="space-y-3">
                    {MOCK_NOTIFICATIONS.map((n) => (
                      <div key={n.id} className="p-3 rounded-xl bg-[#f7f6f9] border border-[#ece9f0] text-xs space-y-1">
                        <div className="font-bold text-[#282433] leading-snug">{n.text}</div>
                        <div className="text-[10px] text-[#898493] font-mono">{n.time}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================
              🏪 ভিউ ২: ALL STORES ডিরেক্টরি টেবিল (সম্পূর্ণ ফিচারসহ)
              ======================================================== */}
          {activeTab === 'stores' && (
            <div className="space-y-4">
              {/* ফিল্টার কন্ট্রোল বার */}
              <div className="bg-white p-4 rounded-2xl border border-[#ece9f0] shadow-2xs flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 bg-[#f7f6f9] p-1 rounded-xl border border-[#ece9f0]">
                  {(['all', 'active', 'expired', 'suspended'] as const).map((st) => (
                    <button
                      key={st}
                      onClick={() => setStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-extrabold capitalize transition cursor-pointer ${
                        statusFilter === st ? 'bg-white text-[#42216b] shadow-2xs' : 'text-[#898493] hover:text-[#282433]'
                      }`}
                    >
                      {st === 'all' ? 'সব স্টোর' : st}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#898493]">প্যাকেজ:</span>
                  <select
                    value={planFilter}
                    onChange={(e) => setPlanFilter(e.target.value)}
                    className="h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-bold text-[#282433] outline-none"
                  >
                    <option value="all">সব প্যাকেজ</option>
                    <option value="Starter">Starter</option>
                    <option value="Pro">Pro</option>
                    <option value="Ultra">Ultra</option>
                  </select>
                </div>
              </div>

              {/* স্টোর টেবিল */}
              <div className="bg-white border border-[#ece9f0] rounded-2xl overflow-hidden shadow-2xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#f7f6f9] border-b border-[#ece9f0] text-[11px] font-extrabold text-[#898493] uppercase tracking-wider">
                      <th className="py-3.5 px-6">স্টোর ও সাবডোমেইন</th>
                      <th className="py-3.5 px-6">ওনার / মোবাইল</th>
                      <th className="py-3.5 px-6">প্ল্যান ও মেয়াদ</th>
                      <th className="py-3.5 px-6">প্রোডাক্ট কোটা</th>
                      <th className="py-3.5 px-6">রেভিনিউ (BDT)</th>
                      <th className="py-3.5 px-6">স্ট্যাটাস</th>
                      <th className="py-3.5 px-6 text-right">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ece9f0] text-xs font-semibold">
                    {filteredStores.map((s) => {
                      const quotaPercent = Math.min(100, Math.round((s.productCount / s.productLimit) * 100));
                      return (
                        <tr key={s.id} className="hover:bg-[#f7f6f9]/60 transition-colors">
                          <td className="py-4 px-6">
                            <div className="font-extrabold text-[#282433]">{s.name}</div>
                            <div className="text-[11px] text-[#42216b] font-mono mt-0.5">{s.slug}.dokanos.com</div>
                          </td>
                          <td className="py-4 px-6 text-[#898493]">
                            <div>{s.owner?.name}</div>
                            <div className="text-[11px] text-[#282433] font-mono">{s.owner?.phone}</div>
                          </td>
                          <td className="py-4 px-6">
                            <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold bg-[#f0ecf6] text-[#42216b] border border-[#ece9f0]">
                              {s.plan}
                            </span>
                            <div className="text-[10px] text-[#898493] font-mono mt-1">Exp: {s.expiresAt}</div>
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex justify-between items-center text-[11px] font-mono mb-1">
                              <span>{s.productCount} / {s.productLimit}</span>
                              <span className={quotaPercent >= 90 ? 'text-[#d84a56] font-bold' : 'text-[#898493]'}>
                                {quotaPercent}%
                              </span>
                            </div>
                            <div className="w-28 h-1.5 bg-[#ece9f0] rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${quotaPercent >= 90 ? 'bg-[#d84a56]' : 'bg-[#169b62]'}`}
                                style={{ width: `${quotaPercent}%` }}
                              ></div>
                            </div>
                          </td>
                          <td className="py-4 px-6 font-mono font-bold text-[#282433]">
                            ৳ {(s.revenueBDT || 0).toLocaleString()}
                          </td>
                          <td className="py-4 px-6">
                            <span className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold capitalize ${
                              s.status === 'active' ? 'text-[#169b62]' : s.status === 'expired' ? 'text-[#d84a56]' : 'text-[#d98b18]'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${
                                s.status === 'active' ? 'bg-[#169b62]' : s.status === 'expired' ? 'bg-[#d84a56]' : 'bg-[#d98b18]'
                              }`}></span>
                              {s.status}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right space-x-1.5">
                            {/* কুইক লিমিট মোডাল ট্রিগার */}
                            <button
                              onClick={() => {
                                setSelectedStoreForLimit(s);
                                setNewLimitValue(s.productLimit);
                                setIsLimitModalOpen(true);
                              }}
                              className="px-2.5 py-1.5 rounded-lg border border-[#ece9f0] hover:bg-[#f7f6f9] text-[11px] font-bold text-[#282433] transition cursor-pointer"
                              title="ক্যাটালগ লিমিট বাড়ান"
                            >
                              Limit +
                            </button>

                            {/* লাইভ সিমুলেটর */}
                            <button
                              onClick={() => {
                                setSimulatedStore(s);
                                setIsSimulatorOpen(true);
                              }}
                              className="px-2 py-1.5 rounded-lg border border-[#ece9f0] hover:bg-[#f7f6f9] text-[11px] font-bold text-[#898493] transition cursor-pointer"
                              title="লাইভ সাইট সিমুলেশন"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </button>

                            {/* ১-ক্লিক ইম্পার্সনেশন */}
                            <button
                              onClick={() => handleImpersonate(s.id, s.slug)}
                              className="px-3 py-1.5 rounded-xl bg-[#42216b] text-[#b8e637] text-[11px] font-bold hover:bg-[#5b3488] transition cursor-pointer inline-flex items-center gap-1"
                              title="পাসওয়ার্ড ছাড়া মার্চেন্ট প্যানেলে ঢুকুন"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>Access</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ========================================================
              🎨 ভিউ ৩: THEMES & PAGE BUILDER ENGINE
              ======================================================== */}
          {activeTab === 'themes' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#ece9f0] rounded-2xl p-6 shadow-2xs flex flex-wrap items-center justify-between gap-4">
                <div>
                  <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1.5">পেজ কনফিগারেশন</label>
                  <div className="flex bg-[#f7f6f9] p-1 rounded-xl border border-[#ece9f0]">
                    {[
                      { id: 'home', label: 'হোমপেজ (/)' },
                      { id: 'shop', label: 'শপ পেজ (/shop)' },
                      { id: 'landing', label: 'ল্যান্ডিং ফানেল (/landing)' },
                    ].map(p => (
                      <button
                        key={p.id}
                        onClick={() => setSelectedPage(p.id as any)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                          selectedPage === p.id ? 'bg-white text-[#42216b] shadow-2xs' : 'text-[#898493]'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => {
                    setIsSavedTheme(true);
                    setTimeout(() => setIsSavedTheme(false), 2500);
                  }}
                  className={`h-10 px-5 rounded-xl text-xs font-extrabold flex items-center gap-2 transition cursor-pointer ${
                    isSavedTheme ? 'bg-[#169b62] text-white' : 'bg-[#42216b] text-[#b8e637]'
                  }`}
                >
                  {isSavedTheme ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                  <span>{isSavedTheme ? 'পরিবর্তন সংরক্ষিত!' : 'সেভ ও লাইভ পাবলিশ'}</span>
                </button>
              </div>

              {/* ব্লক লিস্ট */}
              <div className="bg-white border border-[#ece9f0] rounded-2xl p-6 shadow-2xs space-y-3">
                <h3 className="text-sm font-extrabold text-[#42216b] mb-2">
                  {selectedPage.toUpperCase()} পেজের অভ্যন্তরীণ ব্লক ও দৃশ্যমানতা
                </h3>
                {pageBlocks[selectedPage].map((block, idx) => (
                  <div
                    key={block.id}
                    className={`flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                      block.enabled ? 'bg-white border-[#ece9f0] shadow-2xs' : 'bg-[#f7f6f9]/50 border-dashed border-[#ece9f0] opacity-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-lg bg-[#f0ecf6] text-[#42216b] flex items-center justify-center font-mono text-xs font-bold">
                        {idx + 1}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-[#282433]">{block.name}</div>
                        <div className="text-[11px] text-[#898493]">{block.desc}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => moveBlock(idx, 'up')}
                        disabled={idx === 0}
                        className="w-7 h-7 rounded-lg border border-[#ece9f0] flex items-center justify-center text-[#898493] hover:text-[#42216b] disabled:opacity-20 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => moveBlock(idx, 'down')}
                        disabled={idx === pageBlocks[selectedPage].length - 1}
                        className="w-7 h-7 rounded-lg border border-[#ece9f0] flex items-center justify-center text-[#898493] hover:text-[#42216b] disabled:opacity-20 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => toggleBlock(block.id)}
                        className={`ml-2 px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                          block.enabled ? 'bg-[#169b62]/10 text-[#169b62]' : 'bg-[#898493]/10 text-[#898493]'
                        }`}
                      >
                        {block.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        <span>{block.enabled ? 'সক্রিয়' : 'লুকানো'}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================
              💽 ভিউ ৪: CAPACITY & QUOTAS প্যানেল
              ======================================================== */}
          {activeTab === 'capacity' && (
            <div className="space-y-4">
              <div className="bg-[#f0ecf6] border border-[#ece9f0] p-4 rounded-2xl flex items-center justify-between text-xs text-[#42216b]">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#d98b18]" />
                  <span className="font-bold">যেসব স্টোর ৯০% প্রোডাক্ট লিমিট অতিক্রম করেছে তাদের তালিকা নিচে দেখানো হলো।</span>
                </div>
              </div>

              <div className="bg-white border border-[#ece9f0] rounded-2xl overflow-hidden shadow-2xs">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#f7f6f9] border-b border-[#ece9f0] text-[11px] font-extrabold text-[#898493] uppercase">
                      <th className="py-3.5 px-6">স্টোর</th>
                      <th className="py-3.5 px-6">প্ল্যান</th>
                      <th className="py-3.5 px-6">প্রোডাক্ট ব্যবহার</th>
                      <th className="py-3.5 px-6">স্টোরেজ ব্যবহার</th>
                      <th className="py-3.5 px-6 text-right">কুইক অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ece9f0] font-semibold">
                    {stores.filter(s => (s.productCount / s.productLimit) >= 0.85).map(s => (
                      <tr key={s.id}>
                        <td className="py-4 px-6 font-bold">{s.name}</td>
                        <td className="py-4 px-6">{s.plan}</td>
                        <td className="py-4 px-6 text-[#d84a56] font-mono">
                          {s.productCount} / {s.productLimit} ({Math.round((s.productCount / s.productLimit) * 100)}%)
                        </td>
                        <td className="py-4 px-6 font-mono">{s.storageMB} MB / {s.storageLimitMB} MB</td>
                        <td className="py-4 px-6 text-right">
                          <button
                            onClick={() => {
                              setSelectedStoreForLimit(s);
                              setNewLimitValue(s.productLimit + 200);
                              setIsLimitModalOpen(true);
                            }}
                            className="px-3 py-1.5 bg-[#42216b] text-[#b8e637] rounded-xl text-xs font-bold cursor-pointer"
                          >
                            +200 কোটা বাড়ান
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ========================================================
              💳 ভিউ ৫: BILLING & PLANS
              ======================================================== */}
          {activeTab === 'billing' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { name: 'Starter Plan', price: '৳ ১,৪৯৯', limit: '৫০ প্রোডাক্টস', stores: '৩টি স্টোর সক্রিয়' },
                { name: 'Growth Pro', price: '৳ ৩,৯৯৯', limit: '৫০০ প্রোডাক্টস', stores: '৫টি স্টোর সক্রিয়' },
                { name: 'Ultra Enterprise', price: '৳ ৭,৯৯৯', limit: '২,০০০ প্রোডাক্টস', stores: '৪টি স্টোর সক্রিয়' },
              ].map((plan, i) => (
                <div key={i} className="bg-white p-6 rounded-2xl border border-[#ece9f0] shadow-2xs space-y-3">
                  <span className="text-xs font-extrabold text-[#42216b] uppercase">{plan.name}</span>
                  <div className="text-3xl font-black text-[#282433]">{plan.price}<span className="text-xs text-[#898493]"> /মাস</span></div>
                  <div className="text-xs font-bold text-[#169b62]">{plan.limit}</div>
                  <div className="pt-3 border-t border-[#ece9f0] text-xs text-[#898493]">{plan.stores}</div>
                </div>
              ))}
            </div>
          )}

          {/* ========================================================
              🛡️ ভিউ ৬: SYSTEM AUDIT LOGS
              ======================================================== */}
          {activeTab === 'audit' && (
            <div className="bg-white border border-[#ece9f0] rounded-2xl p-6 shadow-2xs space-y-3">
              <h3 className="text-sm font-extrabold text-[#42216b] mb-4">অ্যাডমিনিস্ট্রেটিভ অডিট হিস্ট্রি</h3>
              {[
                { action: 'Store Created', target: 'Fashion House BD', user: 'Super Admin', time: 'আজ ১২:৩০ PM' },
                { action: 'Quota Adjusted (+200)', target: 'Shoe Planet', user: 'Super Admin', time: 'গতকাল ৪:১৫ PM' },
                { action: 'Theme Changed to thm-gadgets', target: 'Gadget Pulse', user: 'Rafiqul Islam', time: '০৯ নভে ২০২৪' },
                { action: 'Store Suspended', target: 'Fitness First BD', user: 'System (Policy Violation)', time: '০৫ নভে ২০২৪' },
              ].map((log, idx) => (
                <div key={idx} className="flex justify-between items-center p-3 rounded-xl bg-[#f7f6f9] border border-[#ece9f0] text-xs font-semibold">
                  <div>
                    <span className="font-extrabold text-[#42216b]">{log.action}: </span>
                    <span className="text-[#282433]">{log.target}</span>
                  </div>
                  <div className="text-[11px] text-[#898493] font-mono">{log.time} by {log.user}</div>
                </div>
              ))}
            </div>
          )}

        </main>
      </div>

      {/* ========================================================
          🧙‍♂️ মোডাল ১: ৫-ধাপের নতুন স্টোর ক্রিয়েশন উইজার্ড
          ======================================================== */}
      {isWizardOpen && (
        <div className="fixed inset-0 z-50 bg-[#282433]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl border border-[#ece9f0] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 bg-[#42216b] text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center text-[#b8e637]">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold tracking-tight">নতুন মার্চেন্ট স্টোর উইজার্ড</h2>
                  <p className="text-xs text-white/70">ধাপ {wizardStep} এর ৫</p>
                </div>
              </div>
              <button onClick={() => setIsWizardOpen(false)} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-5 h-1.5 bg-[#ece9f0]">
              {[1, 2, 3, 4, 5].map((s) => (
                <div key={s} className={`h-full ${s <= wizardStep ? 'bg-[#b8e637]' : 'bg-transparent'}`} />
              ))}
            </div>

            <div className="p-8 overflow-y-auto flex-1 space-y-4 text-xs font-semibold">
              {wizardStep === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">স্টোরের নাম</label>
                    <input
                      type="text"
                      value={wizardForm.storeName}
                      onChange={(e) => setWizardForm({ ...wizardForm, storeName: e.target.value })}
                      placeholder="যেমন: ফ্যাশন হাউজ বিডি"
                      className="w-full h-11 px-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">সাবডোমেইন স্লাগ</label>
                    <div className="flex items-center">
                      <input
                        type="text"
                        value={wizardForm.slug}
                        onChange={(e) => setWizardForm({ ...wizardForm, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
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

              {wizardStep === 2 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">মার্চেন্টের পুরো নাম</label>
                    <input
                      type="text"
                      value={wizardForm.ownerName}
                      onChange={(e) => setWizardForm({ ...wizardForm, ownerName: e.target.value })}
                      placeholder="যেমন: তানভীর আহমেদ"
                      className="w-full h-11 px-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">মার্চেন্ট ইমেইল</label>
                      <input
                        type="email"
                        value={wizardForm.ownerEmail}
                        onChange={(e) => setWizardForm({ ...wizardForm, ownerEmail: e.target.value })}
                        placeholder="merchant@example.com"
                        className="w-full h-11 px-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">মোবাইল নম্বর</label>
                      <input
                        type="text"
                        value={wizardForm.ownerPhone}
                        onChange={(e) => setWizardForm({ ...wizardForm, ownerPhone: e.target.value })}
                        placeholder="017XXXXXXXX"
                        className="w-full h-11 px-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {wizardStep === 3 && (
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: 'thm-fashion', title: 'Modern Fashion', desc: 'পোশাক ও লাইফস্টাইল' },
                    { id: 'thm-gadgets', title: 'Tech Gadget', desc: 'ইলেকট্রনিক্স ও গ্যাজেট' },
                    { id: 'thm-grocery', title: 'Organic Grocery', desc: 'গ্রোসারি ও ডেইলি নিডস' },
                    { id: 'thm-single', title: '1-Product Landing', desc: 'সিঙ্গেল প্রডাক্ট ফানেল' },
                  ].map((t) => (
                    <div
                      key={t.id}
                      onClick={() => setWizardForm({ ...wizardForm, theme: t.id })}
                      className={`p-4 rounded-2xl border-2 cursor-pointer ${
                        wizardForm.theme === t.id ? 'border-[#42216b] bg-[#f0ecf6]' : 'border-[#ece9f0] bg-white'
                      }`}
                    >
                      <div className="font-extrabold text-[#42216b]">{t.title}</div>
                      <div className="text-[11px] text-[#898493] mt-1">{t.desc}</div>
                    </div>
                  ))}
                </div>
              )}

              {wizardStep === 4 && (
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'Starter', limit: 50, price: '৳ ১,৪৯৯' },
                    { id: 'Pro', limit: 500, price: '৳ ৩,৯৯৯' },
                    { id: 'Ultra', limit: 2000, price: '৳ ৭,৯৯৯' },
                  ].map((p) => (
                    <div
                      key={p.id}
                      onClick={() => setWizardForm({ ...wizardForm, plan: p.id, productLimit: p.limit })}
                      className={`p-4 rounded-2xl border-2 text-center cursor-pointer ${
                        wizardForm.plan === p.id ? 'border-[#42216b] bg-[#f0ecf6]' : 'border-[#ece9f0] bg-white'
                      }`}
                    >
                      <div className="font-extrabold text-[#42216b]">{p.id}</div>
                      <div className="text-xs font-bold text-[#169b62] mt-1">{p.price}</div>
                      <div className="text-[10px] text-[#898493] mt-1">{p.limit} প্রডাক্ট লিমিট</div>
                    </div>
                  ))}
                </div>
              )}

              {wizardStep === 5 && (
                <div className="bg-[#f7f6f9] p-5 rounded-2xl border border-[#ece9f0] space-y-2">
                  <div className="text-xs font-extrabold text-[#42216b] uppercase mb-2">স্টোর কনফিগারেশন রিভিউ</div>
                  <div className="flex justify-between"><span>দোকানের নাম:</span><span className="font-bold">{wizardForm.storeName}</span></div>
                  <div className="flex justify-between"><span>সাবডোমেইন:</span><span className="font-bold font-mono text-[#42216b]">{wizardForm.slug}.dokanos.com</span></div>
                  <div className="flex justify-between"><span>ওনার ইমেইল:</span><span className="font-bold">{wizardForm.ownerEmail}</span></div>
                  <div className="flex justify-between"><span>প্যাকেজ:</span><span className="font-bold text-[#169b62]">{wizardForm.plan}</span></div>
                </div>
              )}
            </div>

            <div className="p-6 bg-white border-t border-[#ece9f0] flex justify-between">
              {wizardStep > 1 ? (
                <button onClick={() => setWizardStep(wizardStep - 1)} className="px-5 py-2.5 rounded-xl border border-[#ece9f0] font-bold cursor-pointer">
                  পূর্ববর্তী
                </button>
              ) : <div />}
              {wizardStep < 5 ? (
                <button onClick={() => setWizardStep(wizardStep + 1)} className="px-6 py-2.5 rounded-xl bg-[#42216b] text-[#b8e637] font-extrabold cursor-pointer">
                  পরবর্তী ধাপ
                </button>
              ) : (
                <button onClick={handleDeployStore} disabled={wizardLoading} className="px-7 py-2.5 rounded-xl bg-[#169b62] text-white font-extrabold cursor-pointer">
                  {wizardLoading ? 'প্রভিশন হচ্ছে...' : 'এখনই স্টোর চালু করুন'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          ⚡ মোডাল ২: কুইক লিমিট বুস্টার মোডাল
          ======================================================== */}
      {isLimitModalOpen && selectedStoreForLimit && (
        <div className="fixed inset-0 z-50 bg-[#282433]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 border border-[#ece9f0] shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-[#ece9f0]">
              <h3 className="text-sm font-extrabold text-[#42216b]">প্রোডাক্ট কোটা পরিবর্তন</h3>
              <button onClick={() => setIsLimitModalOpen(false)} className="cursor-pointer"><X className="w-4 h-4 text-[#898493]" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <div>স্টোরের নাম: <span className="font-bold">{selectedStoreForLimit.name}</span></div>
              <div>বর্তমান ব্যবহার: <span className="font-bold">{selectedStoreForLimit.productCount} টি</span></div>
              <div>
                <label className="block text-[11px] font-bold text-[#898493] uppercase mb-1">নতুন কোটা লিমিট</label>
                <input
                  type="number"
                  value={newLimitValue}
                  onChange={(e) => setNewLimitValue(Number(e.target.value))}
                  className="w-full h-11 px-4 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold text-sm outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3">
              <button onClick={() => setIsLimitModalOpen(false)} className="px-4 py-2 rounded-xl border border-[#ece9f0] text-xs font-bold cursor-pointer">
                বাতিল
              </button>
              <button onClick={handleSaveLimit} className="px-5 py-2 rounded-xl bg-[#42216b] text-[#b8e637] text-xs font-extrabold cursor-pointer">
                কোটা আপডেট করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          🌐 মোডাল ৩: লাইভ স্টোরফ্রন্ট সিমুলেটর
          ======================================================== */}
      {isSimulatorOpen && simulatedStore && (
        <div className="fixed inset-0 z-50 bg-[#282433]/80 backdrop-blur-xs flex items-center justify-center p-6">
          <div className="bg-white rounded-3xl w-full max-w-4xl h-[85vh] border border-[#ece9f0] shadow-2xl flex flex-col overflow-hidden">
            <div className="p-4 bg-[#42216b] text-white flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold">
                <span className="w-2.5 h-2.5 rounded-full bg-[#b8e637]"></span>
                <span>{simulatedStore.name} — Live Preview ({simulatedStore.slug}.dokanos.com)</span>
              </div>
              <button onClick={() => setIsSimulatorOpen(false)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 bg-[#f7f6f9] flex items-center justify-center p-8 text-center">
              <div className="space-y-3 max-w-md">
                <div className="w-16 h-16 rounded-3xl bg-[#f0ecf6] text-[#42216b] flex items-center justify-center mx-auto text-2xl font-black">
                  {simulatedStore.name[0]}
                </div>
                <h3 className="text-base font-extrabold text-[#282433]">{simulatedStore.name} স্টোরফ্রন্ট</h3>
                <p className="text-xs text-[#898493]">
                  থিম: {simulatedStore.theme} | প্যাকেজ: {simulatedStore.plan} | প্রোডাক্ট আপলোড: {simulatedStore.productCount} টি
                </p>
                <div className="pt-4">
                  <a
                    href={`https://${simulatedStore.slug}.dokanos.com`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#42216b] text-[#b8e637] text-xs font-bold"
                  >
                    <span>নতুন ট্যাবে ব্রাউজ করুন</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}