// src/app/actions/platform-admin-actions.ts
'use server';

import { getPayload } from 'payload';
import configPromise from '@/payload.config';
import { headers } from 'next/headers';

async function requireSuperAdmin() {
  const payload = await getPayload({ config: configPromise });
  const headersList = await headers();
  const { user } = await payload.auth({ headers: headersList });
  if (!user || user.role !== 'super-admin') {
    throw new Error('অননুমোদিত অ্যাক্সেস: শুধুমাত্র সুপার অ্যাডমিন এই কাজটি করতে পারবেন।');
  }
  return payload;
}

/* =========================================================
 * ১. ডাইনামিক প্ল্যাটফর্ম ডোমেইন ম্যানেজমেন্ট
 * ========================================================= */
export async function getPlatformDomainsAction() {
  const payload = await requireSuperAdmin();
  const res = await payload.find({
    collection: 'platform-domains',
    limit: 100,
    sort: '-isPrimary,-createdAt',
    overrideAccess: true,
  });
  return res.docs || [];
}

export async function addPlatformDomainAction(input: {
  domain: string;
  isPrimary?: boolean;
  notes?: string;
}) {
  const payload = await requireSuperAdmin();
  const cleanDomain = input.domain
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/+$/, '');

  if (!cleanDomain) {
    throw new Error('সঠিক ডোমেইন নাম লিখুন।');
  }

  const created = await payload.create({
    collection: 'platform-domains',
    data: {
      domain: cleanDomain,
      isPrimary: Boolean(input.isPrimary),
      isActive: true,
      wildcardVerified: false,
      notes: input.notes || '',
    },
    overrideAccess: true,
  });
  return { success: true, doc: created };
}

export async function togglePlatformDomainWildcardAction(id: string, wildcardVerified: boolean) {
  const payload = await requireSuperAdmin();
  const updated = await payload.update({
    collection: 'platform-domains',
    id,
    data: { wildcardVerified },
    overrideAccess: true,
  });
  return { success: true, doc: updated };
}

export async function deletePlatformDomainAction(id: string) {
  const payload = await requireSuperAdmin();
  await payload.delete({
    collection: 'platform-domains',
    id,
    overrideAccess: true,
  });
  return { success: true };
}

/* =========================================================
 * ২. ডাইনামিক সাবস্ক্রিপশন প্ল্যান ম্যানেজমেন্ট (CRUD)
 * ========================================================= */
export async function getSubscriptionPlansAction() {
  const payload = await requireSuperAdmin();
  const res = await payload.find({
    collection: 'plans',
    limit: 100,
    sort: 'priceBDT',
    overrideAccess: true,
  });
  return res.docs || [];
}

export async function saveSubscriptionPlanAction(input: {
  id?: string;
  name: string;
  slug: string;
  priceBDT: number;
  billingCycle: 'monthly' | 'yearly' | 'lifetime';
  maxProducts: number;
  storageLimitMB: number;
  allowCustomDomain: boolean;
  allowPremiumTemplates: boolean;
  isPopular?: boolean;
  isActive?: boolean;
  description?: string;
}) {
  const payload = await requireSuperAdmin();
  const cleanSlug = input.slug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-');

  const data = {
    name: input.name.trim(),
    slug: cleanSlug,
    priceBDT: Number(input.priceBDT) || 0,
    billingCycle: input.billingCycle || 'monthly',
    maxProducts: Number(input.maxProducts) || 50,
    storageLimitMB: Number(input.storageLimitMB) || 250,
    allowCustomDomain: Boolean(input.allowCustomDomain),
    allowPremiumTemplates: Boolean(input.allowPremiumTemplates),
    isPopular: Boolean(input.isPopular),
    isActive: input.isActive !== false,
    description: input.description || '',
  };

  if (input.id) {
    const updated = await payload.update({
      collection: 'plans',
      id: input.id,
      data,
      overrideAccess: true,
    });
    return { success: true, doc: updated };
  }

  const created = await payload.create({
    collection: 'plans',
    data,
    overrideAccess: true,
  });
  return { success: true, doc: created };
}

export async function deleteSubscriptionPlanAction(id: string) {
  const payload = await requireSuperAdmin();
  await payload.delete({
    collection: 'plans',
    id,
    overrideAccess: true,
  });
  return { success: true };
}

/* =========================================================
 * ৩. স্টোরের ম্যানুয়াল অ্যাক্সেস ও কাস্টম বিলিং আপডেট
 * ========================================================= */
export async function updateStoreAccessAndBillingAction(input: {
  storeId: string;
  status: 'active' | 'trial' | 'suspended';
  planRef?: string | null;
  manualAccessUntil?: string | null;
  customBillingAmount?: number | null;
  customBillingNote?: string | null;
}) {
  const payload = await requireSuperAdmin();

  const updateData: Record<string, any> = {
    status: input.status,
    planRef: input.planRef || null,
    manualAccessUntil: input.manualAccessUntil || null,
    customBillingAmount:
      input.customBillingAmount !== undefined && input.customBillingAmount !== null
        ? Number(input.customBillingAmount)
        : null,
    customBillingNote: input.customBillingNote || '',
  };

  if (!input.planRef && input.manualAccessUntil) {
    updateData.planType = 'custom';
    updateData.planSummary = `Manual Access (${input.manualAccessUntil.slice(0, 10)})`;
  }

  const updated = await payload.update({
    collection: 'tenants',
    id: input.storeId,
    data: updateData,
    overrideAccess: true,
  });

  return { success: true, doc: updated };
}


/* =========================================================
 * ৪. নির্দিষ্ট স্টোর/ডোমেইনে থিম ইনস্টল করা
 * ========================================================= */
export async function installThemeToStoreAction(storeId: string, themeId: string) {
  const payload = await requireSuperAdmin();
  const { THEME_REGISTRY } = await import('@/data/templates/theme-registry');
  const theme = THEME_REGISTRY[themeId];

  if (!theme) {
    throw new Error('নির্বাচিত থিমটি পাওয়া যায়নি।');
  }

  const existing: any = await payload.findByID({
    collection: 'tenants',
    id: storeId,
    overrideAccess: true,
  });

  const prevConfig = (existing?.themeConfig as Record<string, any>) || {};
  const updatedThemeConfig = {
    ...prevConfig,
    templateId: theme.id,
    activeThemeId: theme.id,
    styles: theme.styles,
    pages: theme.pages,
  };

  const updated = await payload.update({
    collection: 'tenants',
    id: storeId,
    data: {
      primaryColor: theme.styles.primaryColor,
      themeConfig: updatedThemeConfig,
    } as any,
    overrideAccess: true,
  });

  return { success: true, doc: updated, themeName: theme.name };
}

/* =========================================================
 * ৫. গ্লোবাল নোটিশ বোর্ড লোড ও সেভ (GlobalSettings)
 * ========================================================= */
export async function getGlobalNoticeAction() {
  const payload = await requireSuperAdmin();
  const doc: any = await payload.findGlobal({
    slug: 'global-settings',
    overrideAccess: true,
  });
  return {
    broadcastNotice: doc?.broadcastNotice || '',
    noticeActive: doc?.noticeActive !== false,
  };
}

export async function saveGlobalNoticeAction(input: {
  broadcastNotice: string;
  noticeActive: boolean;
}) {
  const payload = await getPayload({ config: configPromise });
  const headersList = await headers();
  const { user } = await payload.auth({ headers: headersList });
  if (!user || user.role !== 'super-admin') {
    throw new Error('Unauthorized: Super Admin privileges required.');
  }

  const updated: any = await payload.updateGlobal({
    slug: 'global-settings',
    data: {
      broadcastNotice: input.broadcastNotice.trim(),
      noticeActive: Boolean(input.noticeActive),
      updatedBy: String(user.email || 'Super Admin'),
    },
    overrideAccess: true,
  });

  return {
    success: true,
    broadcastNotice: updated?.broadcastNotice || '',
    noticeActive: Boolean(updated?.noticeActive),
  };
}