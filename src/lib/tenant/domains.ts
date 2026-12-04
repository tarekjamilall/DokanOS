// src/lib/tenant/domains.ts

/**
 * .env ফাইলে NEXT_PUBLIC_PLATFORM_DOMAINS বা NEXT_PUBLIC_ROOT_DOMAIN না থাকলে
 * শুধু localhost ব্যবহার করবে। বাকি ডোমেইনগুলো সুপার-অ্যাডমিনের Global Settings -> Domains থেকে আসবে।
 */
export function getPlatformRootDomains(): string[] {
  const envList = process.env.NEXT_PUBLIC_PLATFORM_DOMAINS;
  const fallback = [process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost'];

  const raw = envList ? envList.split(',') : fallback;
  return Array.from(
    new Set(
      raw
        .map((d) => d.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, ''))
        .filter(Boolean)
    )
  );
}

/**
 * একটি টেন্যান্ট স্টোরের দেখানোর জন্য আসল ডোমেইন বের করা
 */
export function getStoreDisplayDomain(store: {
  slug?: string;
  customDomain?: string | null;
  rootDomain?: string | null;
}): string {
  if (store?.customDomain && store.customDomain.trim()) {
    return store.customDomain.trim().toLowerCase();
  }
  const slug = (store?.slug || 'store').trim().toLowerCase();
  const root =
    (store?.rootDomain && store.rootDomain.trim().toLowerCase()) ||
    getPlatformRootDomains()[0] ||
    'localhost';

  return `${slug}.${root}`;
}

/**
 * স্টোরের পূর্ণাঙ্গ লাইভ URL তৈরি করা
 */
export function getStoreUrl(store: {
  slug?: string;
  customDomain?: string | null;
  rootDomain?: string | null;
}): string {
  return `https://${getStoreDisplayDomain(store)}`;
}