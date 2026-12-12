// src/app/api/storefront/customer/orders/route.ts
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
      return NextResponse.json({ error: 'Domain is required.' }, { status: 400 });
    }

    const payload = await getPayload({ config: configPromise });
    const tenant: any = await getTenantByDomain(payload, domain);
    if (!tenant) {
      return NextResponse.json({ error: 'Store not found.' }, { status: 404 });
    }

    const session = await getAuthenticatedCustomer(String(tenant.id));
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }

    const ordersRes = await payload.find({
      collection: 'orders',
      where: {
        and: [
          { tenant: { equals: tenant.id } },
          {
            or: [
              { customer: { equals: session.customerId } },
              ...(session.phone ? [{ customerPhone: { equals: session.phone } }] : []),
            ],
          },
        ],
      },
      sort: '-createdAt',
      depth: 2,
      limit: 50,
      overrideAccess: true,
    });

    const orders = ordersRes.docs || [];
    const totalOrders = orders.length;
    const completedOrders = orders.filter((o: any) => o.orderStatus === 'delivered').length;

    return NextResponse.json({
      success: true,
      stats: { totalOrders, completedOrders },
      orders,
    });
  } catch (error) {
    console.error('Customer Orders Error:', error);
    return NextResponse.json({ error: 'Failed to load orders.' }, { status: 500 });
  }
}