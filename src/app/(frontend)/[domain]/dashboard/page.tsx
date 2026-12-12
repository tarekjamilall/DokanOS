// src/app/(frontend)/[domain]/dashboard/page.tsx
import React from 'react';
import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { verifyMerchantAccess } from '@/lib/auth/verifyMerchantAccess';
import MerchantAdminSuite from './MerchantAdminSuite';

type Props = {
  params: Promise<{
    domain: string;
  }>;
};

export default async function MerchantDashboardPage({ params }: Props) {
  const { domain } = await params;
  const headersList = await headers();

  const auth = await verifyMerchantAccess(headersList, domain);

  if (!auth.authorized) {
    if (auth.status === 401) {
      const host = (headersList.get('host') || '').split(':')[0].toLowerCase();
      const isRootHost = host === 'localhost' || host === '127.0.0.1';
      redirect(isRootHost ? `/${domain}/login` : '/login');
    }
    if (auth.status === 403) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-stone-50 font-sans p-4">
          <div className="max-w-md text-center space-y-3 bg-white p-8 rounded-2xl shadow-sm border border-stone-200">
            <span className="text-4xl">🔒</span>
            <h1 className="text-lg font-black text-stone-900">ড্যাশবোর্ড অ্যাক্সেস অনুমতি নেই</h1>
            <p className="text-xs text-stone-500">{auth.error}</p>
          </div>
        </div>
      );
    }
    return notFound();
  }

  const payload = auth.payload;
  const tenant = auth.tenant;

  if (!tenant) {
    return notFound();
  }

  if (tenant.status === 'suspended') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50 font-sans p-4">
        <div className="max-w-md text-center space-y-3 bg-white p-8 rounded-2xl shadow-sm border border-stone-200">
          <span className="text-4xl">⚠️</span>
          <h1 className="text-lg font-black text-stone-900">ড্যাশবোর্ড অ্যাক্সেস স্থগিত আছে</h1>
          <p className="text-xs text-stone-500">
            এই মার্চেন্ট অ্যাকাউন্টটি সাময়িকভাবে বন্ধ রাখা হয়েছে। সিস্টেম অ্যাডমিনের সাথে যোগাযোগ করুন।
          </p>
        </div>
      </div>
    );
  }

  let orders: any[] = [];
  let products: any[] = [];
  let categories: any[] = [];
  let brands: any[] = [];
  let coupons: any[] = [];
  let pages: any[] = [];
  let contactMessages: any[] = [];
  let globalNotice: { message: string; active: boolean; updatedAt?: string } = {
    message: '',
    active: false,
  };

  try {
    const [orderQuery, productQuery, catQuery, brandQuery, couponQuery, pageQuery, msgQuery] =
      await Promise.all([
        payload.find({
          collection: 'orders',
          where: { tenant: { equals: tenant.id } },
          limit: 100,
          sort: '-createdAt',
          overrideAccess: true,
        }),
        payload.find({
          collection: 'products',
          where: { tenant: { equals: tenant.id } },
          limit: 100,
          sort: '-createdAt',
          depth: 2,
          overrideAccess: true,
        }),
        payload.find({
          collection: 'categories',
          where: { tenant: { equals: tenant.id } },
          limit: 100,
          overrideAccess: true,
        }),
        payload.find({
          collection: 'brands',
          where: { tenant: { equals: tenant.id } },
          limit: 100,
          overrideAccess: true,
        }),
        payload.find({
          collection: 'coupons',
          where: { tenant: { equals: tenant.id } },
          limit: 100,
          overrideAccess: true,
        }),
        payload.find({
          collection: 'pages',
          where: { tenant: { equals: tenant.id } },
          limit: 100,
          overrideAccess: true,
        }),
        payload
          .find({
            collection: 'contact-messages',
            where: { tenant: { equals: tenant.id } },
            limit: 50,
            sort: '-createdAt',
            overrideAccess: true,
          })
          .catch(() => ({ docs: [] })),
      ]);

    orders = orderQuery.docs;
    products = productQuery.docs;
    categories = catQuery.docs;
    brands = brandQuery.docs;
    coupons = couponQuery.docs;
    pages = pageQuery.docs;
    contactMessages = msgQuery.docs || [];

    const globalDoc: any = await payload
      .findGlobal({ slug: 'global-settings', overrideAccess: true })
      .catch(() => null);
    if (globalDoc?.broadcastNotice && globalDoc?.noticeActive !== false) {
      globalNotice = {
        message: String(globalDoc.broadcastNotice),
        active: true,
        updatedAt: String(globalDoc.updatedAt || 'v1'),
      };
    }
  } catch (error) {
    console.error('Error loading merchant admin suite data:', error);
  }

  const planName =
    typeof tenant?.plan === 'object' && tenant?.plan?.name
      ? String(tenant.plan.name)
      : 'Starter Plan';

  return (
    <MerchantAdminSuite
      tenantId={String(tenant.id)}
      domain={domain}
      storeName={tenant?.name || 'My Store'}
      brandLogo={tenant?.brandLogo || ''}
      planName={planName}
      orders={orders}
      products={products}
      categories={categories}
      brands={brands}
      coupons={coupons}
      pages={pages}
      contactMessages={contactMessages}
      subscriptionExpiresAt={(tenant as any)?.subscriptionExpiresAt || ''}
      globalNotice={globalNotice}
      initialMaintenanceMode={Boolean((tenant as any)?.maintenanceMode)}
      initialSupportEmail={String((tenant as any)?.supportEmail || '')}
      initialContactEmail={String((tenant as any)?.contactReceivingEmail || '')}
    />
  );
}