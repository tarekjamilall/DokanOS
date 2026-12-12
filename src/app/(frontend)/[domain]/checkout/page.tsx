// src/app/(frontend)/[domain]/checkout/page.tsx
import React from 'react';
import { notFound } from 'next/navigation';
import { getPayload } from 'payload';
import configPromise from '@/payload.config';
import { getTenantByDomain } from '@/lib/tenant/getTenantByDomain';
import CheckoutView, { ShippingZone, CheckoutPaymentMethod } from '@/components/storefront/checkout/CheckoutView';

type Props = {
  params: Promise<{ domain: string }>;
};

export const dynamic = 'force-dynamic';

export default async function TenantCheckoutPage({ params }: Props) {
  const { domain } = await params;
  const payload = await getPayload({ config: configPromise });
  const tenant: any = await getTenantByDomain(payload, domain);

  if (!tenant) {
    notFound();
  }

  const rawZones: any[] = Array.isArray(tenant.shippingZones) ? tenant.shippingZones : [];
  const activeZones: ShippingZone[] = rawZones
    .filter((z) => z && z.isActive !== false)
    .map((z) => ({
      id: String(z.id),
      name: String(z.name || ''),
      charge: Number(z.charge ?? 0),
      deliveryTime: z.deliveryTime ? String(z.deliveryTime) : undefined,
    }));

  const rawPayments: any[] = Array.isArray(tenant.paymentMethods) ? tenant.paymentMethods : [];
  const activePayments: CheckoutPaymentMethod[] = rawPayments
    .filter((m) => m && m.isActive !== false)
    .map((m) => ({
      id: String(m.id),
      provider: String(m.provider || 'cod'),
      type: String(m.type || ''),
      number: String(m.number || ''),
      instructions: String(m.instructions || ''),
      qrCodeUrl: m.qrCodeUrl ? String(m.qrCodeUrl) : undefined,
      isActive: m.isActive !== false,
    }));

  return (
    <CheckoutView
      domain={domain}
      storeName={tenant.name || domain}
      initialShippingZones={activeZones.length > 0 ? activeZones : undefined}
      initialPaymentMethods={activePayments.length > 0 ? activePayments : undefined}
    />
  );
}