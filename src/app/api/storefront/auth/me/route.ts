// src/app/api/storefront/auth/me/route.ts
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';
import configPromise from '@/payload.config';
import { getTenantByDomain } from '@/lib/tenant/getTenantByDomain';
import { getAuthenticatedCustomer } from '@/lib/auth/customerAuth';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const domain = searchParams.get('domain');

    if (!domain) {
      return NextResponse.json({ authenticated: false, customer: null });
    }

    const payload = await getPayload({ config: configPromise });
    const tenant: any = await getTenantByDomain(payload, domain);
    if (!tenant) {
      return NextResponse.json({ authenticated: false, customer: null });
    }

    const session = await getAuthenticatedCustomer(String(tenant.id));
    if (!session) {
      return NextResponse.json({ authenticated: false, customer: null });
    }

    const customer: any = await payload.findByID({
      collection: 'customers',
      id: session.customerId,
      overrideAccess: true,
    });

    if (!customer || customer.isActive === false) {
      return NextResponse.json({ authenticated: false, customer: null });
    }

    return NextResponse.json({
      authenticated: true,
      customer: {
        id: customer.id,
        name: customer.name,
        phone: customer.phone,
        email: customer.email || '',
        addresses: Array.isArray(customer.addresses) ? customer.addresses : [],
      },
    });
  } catch {
    return NextResponse.json({ authenticated: false, customer: null });
  }
}