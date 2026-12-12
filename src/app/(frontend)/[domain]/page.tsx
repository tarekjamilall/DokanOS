// src/app/(frontend)/[domain]/page.tsx
import React from 'react';
import { notFound } from 'next/navigation';
import { unstable_cache } from 'next/cache';
import { getPayload } from 'payload';
import configPromise from '@/payload.config';
import { getTenantByDomain } from '@/lib/tenant/getTenantByDomain';
import StorefrontClient from './StorefrontClient';
import type { Metadata } from 'next';

type Props = {
  params: Promise<{
    domain: string;
  }>;
  searchParams: Promise<{
    category?: string;
  }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { domain } = await params;
  const payload = await getPayload({ config: configPromise });
  const tenant: any = await getTenantByDomain(payload, domain);

  if (!tenant) {
    return { title: 'Store Not Found' };
  }

  return {
    title: tenant.name || domain.toUpperCase(),
    description: tenant.footerAboutText || `${tenant.name || domain} Official Online Store`,
    icons: tenant.favicon ? { icon: tenant.favicon, apple: tenant.favicon } : undefined,
  };
}

function isStorePastGracePeriod(tenant: any): boolean {
  if (tenant.status === 'expired') {
    if (!tenant.expiryDate) return true;
    const expiry = new Date(tenant.expiryDate).getTime();
    const graceDays = Number(tenant.gracePeriodDays ?? 3);
    const graceEnd = expiry + graceDays * 24 * 60 * 60 * 1000;
    return Date.now() > graceEnd;
  }
  return false;
}

export default async function TenantStorefrontPage({ params, searchParams }: Props) {
  const { domain } = await params;
  const { category } = await searchParams;
  const payload = await getPayload({ config: configPromise });

  const tenant: any = await getTenantByDomain(payload, domain);

  if (!tenant) {
    return notFound();
  }

  // ১. সাসপেন্ডেড বা গ্রেস পিরিয়ড পার হওয়া মেয়াদোত্তীর্ণ স্টোর বন্ধ দেখাবে
  if (tenant.status === 'suspended' || isStorePastGracePeriod(tenant)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50 font-sans p-4">
        <div className="max-w-md w-full text-center space-y-3 bg-white p-8 rounded-2xl shadow-sm border border-stone-200">
          <span className="text-4xl block">⚠️</span>
          <h1 className="text-lg font-black text-stone-900">
            {tenant.status === 'suspended'
              ? 'Store Temporarily Suspended'
              : 'Store Subscription Expired'}
          </h1>
          <p className="text-xs text-stone-500 leading-relaxed">
            This storefront is currently unavailable. If you are the store owner, please check your merchant dashboard or contact platform support.
          </p>
        </div>
      </div>
    );
  }

  // ২. মার্চেন্ট মেইনটেন্যান্স মোড চালু রাখলে মেইনটেন্যান্স পেজ দেখাবে
  if (tenant.maintenanceMode) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white font-sans p-4">
        <div className="max-w-md w-full text-center space-y-4 bg-slate-900 p-8 rounded-3xl border border-slate-800 shadow-2xl">
          <span className="text-4xl block">🛠️</span>
          <h1 className="text-xl font-black tracking-tight">
            {tenant.name || 'Our Store'} is Under Maintenance
          </h1>
          <p className="text-xs text-slate-400 leading-relaxed">
            We are updating our catalog and improving your shopping experience. Please check back shortly!
          </p>
          {tenant.supportPhone && (
            <p className="text-xs font-semibold text-indigo-400 pt-2">
              Need urgent help? Call: {tenant.supportPhone}
            </p>
          )}
        </div>
      </div>
    );
  }

  const tenantTag = `tenant-${tenant.slug || domain}`;
  const activeCat = category || 'all';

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