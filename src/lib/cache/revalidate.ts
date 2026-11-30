// src/lib/cache/revalidate.ts
import { revalidatePath, revalidateTag } from 'next/cache';

/**
 * মার্চেন্ট বা সুপার-অ্যাডমিন ডাটা আপডেট করলে কাস্টমার স্টোরফ্রন্ট ক্যাশ ক্লিয়ার করার হেলপার
 */
export async function revalidateTenantStorefront(
  domain: string,
  customDomain?: string | null
) {
  try {
    const cleanSlug = domain.replace(/^www\./, '').toLowerCase().trim();

    // ১. নির্দিষ্ট টেন্যান্ট ডোমেইনের রাউট ক্যাশ ক্লিয়ার
    revalidatePath(`/${cleanSlug}`, 'layout');
    revalidatePath(`/${cleanSlug}/shop`, 'page');

    // ২. নেক্সট জেএস ডাটা ট্যাগ ক্লিয়ার
    revalidateTag(`tenant-${cleanSlug}`);

    if (customDomain && customDomain.trim()) {
      const cleanCustom = customDomain.replace(/^www\./, '').toLowerCase().trim();
      revalidatePath(`/${cleanCustom}`, 'layout');
      revalidatePath(`/${cleanCustom}/shop`, 'page');
      revalidateTag(`tenant-${cleanCustom}`);
    }
  } catch (error) {
    console.error(`[Cache Revalidation Error] Failed for domain: ${domain}`, error);
  }
}