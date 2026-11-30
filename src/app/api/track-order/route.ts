// src/app/api/track-order/route.ts
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';
import configPromise from '@/payload.config';
import { getTenantByDomain } from '@/lib/tenant/getTenantByDomain';
import { checkRateLimit, getClientIp } from '@/lib/security/rateLimit';

function maskName(name: string): string {
  if (!name) return '***';
  const parts = name.trim().split(/\s+/);
  return parts
    .map((part) => (part.length <= 2 ? `${part[0]}*` : `${part.slice(0, 2)}${'*'.repeat(Math.min(4, part.length - 2))}`))
    .join(' ');
}

function maskPhone(phone: string): string {
  if (!phone || phone.length < 6) return '***********';
  return `${phone.slice(0, 3)}*****${phone.slice(-3)}`;
}

function maskAddress(address: string): string {
  if (!address) return '***';
  const trimmed = address.trim();
  if (trimmed.length <= 10) return '********';
  return `${trimmed.slice(0, 6)}...${trimmed.slice(-4)}`;
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(`track:${ip}`, 20, 5 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'অতিরিক্ত ট্র্যাকিং রিকোয়েস্ট পাঠানো হয়েছে। কিছুক্ষণ পর চেষ্টা করুন।' },
        { status: 429 }
      );
    }

    const { domain, searchQuery } = await request.json();

    if (!domain || !searchQuery) {
      return NextResponse.json(
        { error: 'অনুগ্রহ করে আপনার অর্ডার আইডি বা মোবাইল নাম্বার দিন' },
        { status: 400 }
      );
    }

    const payload = await getPayload({ config: configPromise });
    const tenant: any = await getTenantByDomain(payload, domain);

    if (!tenant) {
      return NextResponse.json({ error: 'Tenant store not found' }, { status: 404 });
    }

    const cleanQuery = String(searchQuery).trim();

    const ordersQuery = await payload.find({
      collection: 'orders',
      where: {
        and: [
          { tenant: { equals: tenant.id } },
          {
            or: [
              { orderNumber: { equals: cleanQuery } },
              { customerPhone: { equals: cleanQuery } },
            ],
          },
        ],
      },
      sort: '-createdAt',
      limit: 10,
      overrideAccess: true,
    });

    if (!ordersQuery.docs || ordersQuery.docs.length === 0) {
      return NextResponse.json(
        { error: 'আপনার দেওয়া তথ্য দিয়ে কোনো অর্ডার পাওয়া যায়নি। মোবাইল নম্বর বা অর্ডার আইডি পুনরায় চেক করুন।' },
        { status: 404 }
      );
    }

    const trackedOrders = ordersQuery.docs.map((ord: any) => ({
      orderNumber: ord.orderNumber,
      customerName: maskName(ord.customerName || ''),
      customerPhone: maskPhone(ord.customerPhone || ''),
      deliveryAddress: maskAddress(ord.deliveryAddress || ''),
      orderStatus: ord.orderStatus,
      grandTotal: ord.grandTotal,
      paymentMethod: ord.paymentMethod,
      courierName: ord.courierName,
      trackingCode: ord.trackingCode,
      createdAt: ord.createdAt,
      items: ord.items || [],
    }));

    return NextResponse.json({
      success: true,
      orders: trackedOrders,
    });
  } catch (error: any) {
    console.error('Track Order API Error:', error);
    return NextResponse.json(
      { error: 'অর্ডার ট্র্যাক করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।' },
      { status: 500 }
    );
  }
}