// src/app/actions/builder-actions.ts
'use server';

import { getPayload } from 'payload';
import configPromise from '@/payload.config';
import { headers } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { SectionBlock } from '@/data/templates/theme-registry';
import { revalidateTenantStorefront } from '@/lib/cache/revalidate';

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

// ২. এডিটর থেকে পরিবর্তিত ব্লক, থিম আইডি, কালার ও পেজ কপি সেভ ও পাবলিশ করা
export async function saveTenantThemeBlocks({
  tenantId,
  pageKey = 'home',
  blocks,
  templateId,
  styles,
  pageCopy,
}: {
  tenantId: string;
  pageKey?: string;
  blocks: SectionBlock[];
  templateId?: string;
  styles?: {
    primaryColor?: string;
    accentColor?: string;
    backgroundColor?: string;
  };
  pageCopy?: Record<string, Record<string, string>>;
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

    const currentThemeConfig = (tenant.themeConfig as Record<string, any>) || {};
    const updatedPages = {
      ...(currentThemeConfig.pages || {}),
      [pageKey]: blocks,
    };

    const updatedThemeConfig = {
      ...currentThemeConfig,
      ...(templateId ? { templateId } : {}),
      ...(styles ? { styles: { ...(currentThemeConfig.styles || {}), ...styles } } : {}),
      ...(pageCopy ? { pageCopy: { ...(currentThemeConfig.pageCopy || {}), ...pageCopy } } : {}),
      pages: updatedPages,
    };

    await payload.update({
      collection: 'tenants',
      id: tenantId,
      data: {
        themeConfig: updatedThemeConfig,
        ...(styles?.primaryColor ? { primaryColor: styles.primaryColor } : {}),
      } as any,
    });

    // বিল্ডার এবং পাবলিক স্টোরফ্রন্ট—উভয় ক্যাশ সাথে সাথে রিফ্রেশ করা
    revalidatePath(`/ctrl-hq-99/builder/${tenantId}`);
    if (tenant.slug) {
      await revalidateTenantStorefront(tenant.slug);
    }

    return {
      success: true,
      message: 'থিম ও কনটেন্ট সফলভাবে ডাটাবেসে সেভ ও লাইভ পাবলিশ করা হয়েছে!',
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'সেভ করতে সমস্যা হয়েছে।',
    };
  }
}