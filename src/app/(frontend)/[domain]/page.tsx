// src/app/(frontend)/[domain]/page.tsx
import React from 'react';
import { notFound } from 'next/navigation';
import { unstable_cache } from 'next/cache';
import { getPayload } from 'payload';
import configPromise from '@/payload.config';
import { getTenantByDomain } from '@/lib/tenant/getTenantByDomain';
import StorefrontClient from './StorefrontClient';

type Props = {
  params: Promise<{
    domain: string;
  }>;
  searchParams: Promise<{
    category?: string;
  }>;
};

export default async function TenantStorefrontPage({ params, searchParams }: Props) {
  const { domain } = await params;
  const { category } = await searchParams;
  const payload = await getPayload({ config: configPromise });

  // 🔍 ১. ক্যাশড টেন্যান্ট রেজোলিউশন
  const tenant: any = await getTenantByDomain(payload, domain);

  // 🔒 ২. ডাটাবেসে নিবন্ধিত টেন্যান্ট না থাকলে 404
  if (!tenant) {
    return notFound();
  }

  // 🔒 ৩. টেন্যান্ট একাউন্ট সাসপেন্ডেড হলে স্টোর বন্ধ দেখাবে
  if (tenant.status === 'suspended') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50 font-sans p-4">
        <div className="max-w-md text-center space-y-3 bg-white p-8 rounded-2xl shadow-sm border border-stone-200">
          <span className="text-4xl">⚠️</span>
          <h1 className="text-lg font-black text-stone-900">স্টোরটি সাময়িকভাবে স্থগিত আছে</h1>
          <p className="text-xs text-stone-500">
            এই দোকানটির সেবা সাময়িকভাবে বন্ধ রাখা হয়েছে। দোকান মালিককে প্ল্যাটফর্ম অ্যাডমিনের সাথে যোগাযোগ করার অনুরোধ করা হচ্ছে।
          </p>
        </div>
      </div>
    );
  }

  const tenantTag = `tenant-${tenant.slug || domain}`;
  const activeCat = category || 'all';

  // 📦 ৪. ক্যাশড ক্যাটাগরি ও প্রোডাক্ট লোড (সর্বোচ্চ ১০০ প্রোডাক্ট লিমিটসহ)
  const getCachedStorefrontData = unstable_cache(
    async () => {
      try {
        const catQuery = await payload.find({
          collection: 'categories',
          where: {
            tenant: { equals: tenant.id },
          },
          limit: 200,
          overrideAccess: true,
        });
        const loadedCategories = catQuery.docs || [];

        const productWhere: any = {
          tenant: { equals: tenant.id },
        };

        if (activeCat !== 'all') {
          const selectedCat = loadedCategories.find((c: any) => c.slug === activeCat);
          if (selectedCat) {
            productWhere.category = { equals: selectedCat.id };
          }
        }

        const productQuery = await payload.find({
          collection: 'products',
          where: productWhere,
          limit: 100,
          depth: 2,
          overrideAccess: true,
        });

        return {
          categories: loadedCategories,
          products: productQuery.docs || [],
        };
      } catch (error) {
        console.error('Error fetching storefront categories/products:', error);
        return { categories: [], products: [] };
      }
    },
    ['storefront-home', String(tenant.id), activeCat],
    {
      revalidate: 300,
      tags: [tenantTag],
    }
  );

  const { categories, products } = await getCachedStorefrontData();
  const storeName = tenant?.name || domain.toUpperCase();

  return (
    <StorefrontClient
      domain={domain}
      storeName={storeName}
      tenant={tenant}
      products={products}
      categories={categories}
      activeCategory={activeCat}
    />
  );
}