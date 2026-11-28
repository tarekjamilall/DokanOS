// src/components/super-admin/data/storage-engine.ts
import { StoreTenant, SystemNotification } from '../types/super-admin';

const STORAGE_KEY_STORES = 'dokanos_admin_stores_v2';
const STORAGE_KEY_NOTIFS = 'dokanos_admin_notifs_v2';

// সোর্স ফাইল (window.mockStores) থেকে প্রাপ্ত সম্পূর্ণ ১২টি স্টোর
export const SEED_STORES: StoreTenant[] = [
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

export const SEED_NOTIFICATIONS: SystemNotification[] = [
  { id: 'notif_1', text: 'Shoe Planet ৯৮% প্রোডাক্ট লিমিট পৌঁছেছে (৪৯০/৫০০)', type: 'warning', time: '১০ মিনিট আগে' },
  { id: 'notif_2', text: 'Shapla Mart-এর সাবস্ক্রিপশন মেয়াদোত্তীর্ণ হয়েছে', type: 'danger', time: '১ ঘণ্টা আগে' },
  { id: 'notif_3', text: 'Fashion House BD মাসিক বিলিং রিনিউ হয়েছে (৳ ৭,৯৯৯)', type: 'success', time: '৩ ঘণ্টা আগে' },
  { id: 'notif_4', text: 'Gadget Pulse স্টোরেজ কোটা ৯৫% পূর্ণ হয়েছে', type: 'warning', time: '৫ ঘণ্টা আগে' },
];

export const StorageEngine = {
  getStores: (): StoreTenant[] => {
    if (typeof window === 'undefined') return SEED_STORES;
    const data = localStorage.getItem(STORAGE_KEY_STORES);
    if (!data) {
      localStorage.setItem(STORAGE_KEY_STORES, JSON.stringify(SEED_STORES));
      return SEED_STORES;
    }
    try {
      return JSON.parse(data);
    } catch {
      return SEED_STORES;
    }
  },

  saveStores: (stores: StoreTenant[]): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEY_STORES, JSON.stringify(stores));
  },

  addStore: (newStore: StoreTenant): StoreTenant[] => {
    const current = StorageEngine.getStores();
    const updated = [newStore, ...current];
    StorageEngine.saveStores(updated);
    return updated;
  },

  updateLimit: (storeId: string, newLimit: number): StoreTenant[] => {
    const current = StorageEngine.getStores();
    const updated = current.map(s => s.id === storeId ? { ...s, productLimit: newLimit } : s);
    StorageEngine.saveStores(updated);
    return updated;
  },

  toggleStatus: (storeId: string): StoreTenant[] => {
    const current = StorageEngine.getStores();
    const updated = current.map(s => {
      if (s.id === storeId) {
        const nextStatus: StoreTenant['status'] = s.status === 'active' ? 'suspended' : 'active';
        return { ...s, status: nextStatus };
      }
      return s;
    });
    StorageEngine.saveStores(updated);
    return updated;
  },

  getNotifications: (): SystemNotification[] => {
    if (typeof window === 'undefined') return SEED_NOTIFICATIONS;
    const data = localStorage.getItem(STORAGE_KEY_NOTIFS);
    if (!data) {
      localStorage.setItem(STORAGE_KEY_NOTIFS, JSON.stringify(SEED_NOTIFICATIONS));
      return SEED_NOTIFICATIONS;
    }
    try {
      return JSON.parse(data);
    } catch {
      return SEED_NOTIFICATIONS;
    }
  }
};