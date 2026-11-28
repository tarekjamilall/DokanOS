// src/app/actions/store-provision.ts
'use server';

import { getPayload } from 'payload';
import configPromise from '@/payload.config';
import { headers } from 'next/headers';
import { THEME_REGISTRY } from '@/data/templates/theme-registry';

interface CreateStoreInput {
  name: string;
  slug: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  planId: string;
  selectedThemeId: string;
  customDomain?: string;
}

// src/app/actions/store-provision.ts

export async function provisionNewTenantStore(input: CreateStoreInput) {
  const payload = await getPayload({ config: configPromise });
  const headersList = await headers();
  const { user } = await payload.auth({ headers: headersList });

  if (!user || user.role !== 'super-admin') {
    throw new Error('অননুমোদিত অ্যাক্সেস: শুধুমাত্র সুপার অ্যাডমিন নতুন স্টোর তৈরি করতে পারেন।');
  }

  const theme = THEME_REGISTRY[input.selectedThemeId] || THEME_REGISTRY['fashion-elite'];

  // ১. টেন্যান্ট ডাটাবেস রেকর্ড তৈরি (স্কিমার ফিল্ড নামের সাথে সিঙ্ক করা)
  const newTenant = await payload.create({
    collection: 'tenants',
    data: {
      name: input.name,
      slug: input.slug.toLowerCase().trim(),
      // ⚠️ কাস্টম ডোমেইন খালি থাকলে null দিতে হবে (unique index এররের জন্য)
      customDomain: input.customDomain?.trim() || null,
      status: 'active',
      plan: input.planId || 'Pro',
      
      //  ফিক্স: কালেকশন স্কিমার সাথে ম্যাচ করা ফিল্ড নাম
      merchantEmail: input.ownerEmail.trim().toLowerCase(),
      contactPhone: input.ownerPhone?.trim() || '',
      merchantName: input.ownerName || '',
      
      // থিম কনফিগারেশন JSON
      themeConfig: {
        activeThemeId: theme.id,
        styles: theme.styles,
        pages: theme.pages,
      },
      metrics: {
        productCount: 0,
        orderCount: 0,
        revenueBDT: 0,
        storageMB: 5,
      },
      customLimits: {
        productLimit: input.planId === 'Ultra' ? 5000 : input.planId === 'Pro' ? 1000 : 300,
        storageLimitMB: 2048,
      },
    } as any,
  });

  return {
    success: true,
    tenantId: newTenant.id,
    slug: newTenant.slug,
    message: 'স্টোর ও নির্বাচিত থিম সফলভাবে ডাটাবেসে প্রভিশন করা হয়েছে!',
  };
}