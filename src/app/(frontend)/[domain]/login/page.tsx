// src/app/(frontend)/[domain]/login/page.tsx
import React from 'react';
import { notFound } from 'next/navigation';
import { unstable_cache } from 'next/cache';
import { getPayload } from 'payload';
import configPromise from '@/payload.config';
import { getTenantByDomain } from '@/lib/tenant/getTenantByDomain';
import MerchantLoginClient from './MerchantLoginClient';

type Props = {
  params: Promise<{ domain: string }>;
  searchParams: Promise<{ token?: string }>;
};

const getCachedStoreForLogin = unstable_cache(
  async (domain: string) => {
    const payload = await getPayload({ config: configPromise });
    const tenant: any = await getTenantByDomain(payload, domain);
    if (!tenant) return null;

    return {
      id: tenant.id,
      name: tenant.name || domain.toUpperCase(),
      brandLogo: tenant.brandLogo || '',
    };
  },
  ['tenant-login-lookup'],
  { revalidate: 60 }
);

export default async function MerchantLoginPage({ params, searchParams }: Props) {
  const { domain } = await params;
  const { token } = await searchParams;
  const store = await getCachedStoreForLogin(domain);

  // 🔒 ডাটাবেসে এই নামে কোনো স্টোর না থাকলে সরাসরি 404
  if (!store) {
    notFound();
  }

  return (
    <MerchantLoginClient
      domain={domain}
      storeName={store.name}
      brandLogo={store.brandLogo}
      resetToken={token || ''}
    />
  );
}