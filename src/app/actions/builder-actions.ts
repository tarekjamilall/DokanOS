// src/app/actions/builder-actions.ts
'use server';

import { getPayload } from 'payload';
import configPromise from '@/payload.config';
import { headers } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { SectionBlock } from '@/data/templates/theme-registry';

// ১. নির্দিষ্ট টেন্যান্টের থিম ও পেজ ডাটা ফেচ করা
export async function getTenantThemeConfig(tenantId: string) {
  const payload = await getPayload({ config: configPromise });
  const headersList = await headers();
  const { user } = await payload.auth({ headers: headersList });

  if (!user) {
    throw new Error('অননুমোদিত অ্যাক্সেস: লগইন আবশ্যক।');
  }

  try {
    const tenant = await payload.findByID({
      collection: 'tenants',
      id: tenantId,
    });

    if (!tenant) {
      throw new Error('টেন্যান্ট স্টোর খুঁজে পাওয়া যায়নি।');
    }

    return {
      success: true,
      tenantName: tenant.name,
      slug: tenant.slug,
      themeConfig: (tenant.themeConfig as Record<string, any>) || null,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'ডাটা ফেচ করতে সমস্যা হয়েছে।',
    };
  }
}

// ২. এডিটর থেকে পরিবর্তিত ব্লকসমূহ পারসিস্ট ও সেভ করা
export async function saveTenantThemeBlocks({
  tenantId,
  pageKey = 'home',
  blocks,
}: {
  tenantId: string;
  pageKey?: string;
  blocks: SectionBlock[];
}) {
  const payload = await getPayload({ config: configPromise });
  const headersList = await headers();
  const { user } = await payload.auth({ headers: headersList });

  if (!user || user.role !== 'super-admin') {
    throw new Error('অননুমোদিত অ্যাক্সেস: শুধুমাত্র সুপার অ্যাডমিন থিম আপডেট করতে পারেন।');
  }

  try {
    const tenant = await payload.findByID({
      collection: 'tenants',
      id: tenantId,
    });

    const currentThemeConfig = (tenant.themeConfig as any) || {};
    const updatedPages = {
      ...(currentThemeConfig.pages || {}),
      [pageKey]: blocks,
    };

    await payload.update({
      collection: 'tenants',
      id: tenantId,
      data: {
        themeConfig: {
          ...currentThemeConfig,
          pages: updatedPages,
        },
      } as any,
    });

    // ক্যাশ ক্লিয়ার করা যাতে ফ্রন্টএন্ড স্টোরে লাইভ রিফ্লেক্ট করে
    revalidatePath(`/ctrl-hq-99/builder/${tenantId}`);

    return {
      success: true,
      message: 'থিম ব্লক সফলভাবে ডাটাবেসে সেভ ও পাবলিশ করা হয়েছে!',
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'সেভ করতে সমস্যা হয়েছে।',
    };
  }
}