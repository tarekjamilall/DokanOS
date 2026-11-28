'use server';

import { getPayload } from 'payload';
import configPromise from '@/payload.config';
import { headers } from 'next/headers';

// সুপার এডমিন অথেন্টিকেশন ও অ্যাক্টিভ টেন্যান্ট ডেটা ফেচার
export async function getSuperAdminDashboardData() {
  const payload = await getPayload({ config: configPromise });
  const headersList = await headers();
  const { user } = await payload.auth({ headers: headersList });

  // জিরো-ট্রাস্ট সিকিউরিটি ভেরিফিকেশন
  if (!user || user.role !== 'super-admin') {
    throw new Error('অননুমোদিত অ্যাক্সেস: আপনি সুপার এডমিন নন।');
  }

  // ডেটাবেস থেকে সমস্ত টেন্যান্ট স্টোর লোড
  const tenantsResult = await payload.find({
    collection: 'tenants',
    depth: 2,
    limit: 200,
    sort: '-createdAt',
  });

  const stores = tenantsResult.docs || [];

  // লাইভ KPI ও মেট্রিক্স ক্যালকুলেশন
  const totalStores = stores.length;
  const activeStores = stores.filter((s: any) => s.status === 'active').length;
  const expiredStores = stores.filter((s: any) => s.status === 'expired').length;
  const suspendedStores = stores.filter((s: any) => s.status === 'suspended').length;

  const totalRevenue = stores.reduce((sum: number, s: any) => sum + (Number(s.metrics?.revenueBDT) || 0), 0);
  const totalProducts = stores.reduce((sum: number, s: any) => sum + (Number(s.metrics?.productCount) || 0), 0);
  const totalOrders = stores.reduce((sum: number, s: any) => sum + (Number(s.metrics?.orderCount) || 0), 0);

  // লাইভ অ্যালার্ট তৈরি (কোটা ৯০%+ স্পর্শ করা বা মেয়াদ শেষ হওয়া স্টোর)
  const systemAlerts = [];
  for (const store of stores as any[]) {
    const pCount = store.metrics?.productCount || 0;
    const pLimit = store.customLimits?.productLimit || store.plan?.maxProducts || 500;
    const ratio = pCount / pLimit;

    if (ratio >= 0.9) {
      systemAlerts.push({
        id: `alert_quota_${store.id}`,
        text: `${store.name} স্টোরটি কোটার ${Math.round(ratio * 100)}% প্রোডাক্ট ব্যবহার করেছে (${pCount}/${pLimit})`,
        type: 'warning' as const,
        time: 'রিসোর্স সতর্কতা',
      });
    }
    if (store.status === 'expired') {
      systemAlerts.push({
        id: `alert_exp_${store.id}`,
        text: `${store.name}-এর সাবস্ক্রিপশন মেয়াদ শেষ হয়েছে। রিনিউয়াল প্রসেস প্রয়োজন।`,
        type: 'danger' as const,
        time: 'বিলিং অ্যালার্ট',
      });
    }
  }

  return {
    stores,
    kpi: {
      totalStores,
      activeStores,
      expiredStores,
      suspendedStores,
      totalRevenue,
      totalProducts,
      totalOrders,
    },
    systemAlerts,
  };
}

// টেন্যান্ট স্ট্যাটাস টগল (Active <-> Suspended)
export async function toggleTenantStatusAction(tenantId: string, currentStatus: string) {
  const payload = await getPayload({ config: configPromise });
  const headersList = await headers();
  const { user } = await payload.auth({ headers: headersList });

  if (!user || user.role !== 'super-admin') {
    throw new Error('অননুমোদিত অ্যাক্সেস');
  }

  const nextStatus = currentStatus === 'active' ? 'suspended' : 'active';

  const updated = await payload.update({
    collection: 'tenants',
    id: tenantId,
    data: {
      status: nextStatus as any,
    },
  });

  return { success: true, updated };
}

// টেন্যান্ট প্রোডাক্ট কোটা আপডেট (Limit +)
export async function updateTenantProductLimitAction(tenantId: string, newLimit: number) {
  const payload = await getPayload({ config: configPromise });
  const headersList = await headers();
  const { user } = await payload.auth({ headers: headersList });

  if (!user || user.role !== 'super-admin') {
    throw new Error('অননুমোদিত অ্যাক্সেস');
  }

  const updated = await payload.update({
    collection: 'tenants',
    id: tenantId,
    data: {
      customLimits: {
        productLimit: Number(newLimit),
      },
    },
  });

  return { success: true, updated };
}