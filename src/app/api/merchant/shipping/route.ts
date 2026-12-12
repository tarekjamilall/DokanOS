// src/app/api/merchant/shipping/route.ts
import { NextResponse } from 'next/server';
import { verifyMerchantAccess } from '@/lib/auth/verifyMerchantAccess';
import { revalidateTenantStorefront } from '@/lib/cache/revalidate';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const domain = searchParams.get('domain');

    if (!domain) {
      return NextResponse.json({ error: 'ডোমেইন প্যারামিটার আবশ্যক।' }, { status: 400 });
    }

    const auth = await verifyMerchantAccess(request.headers, domain);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const tenant: any = auth.tenant;
    const shippingZones = Array.isArray(tenant.shippingZones) ? tenant.shippingZones : [];

    return NextResponse.json({
      success: true,
      shippingZones,
    });
  } catch (error: any) {
    console.error('Shipping Zones Fetch Error:', error);
    return NextResponse.json({ error: 'শিপিং জোন লোড করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { domain, shippingZones } = body;

    if (!domain) {
      return NextResponse.json({ error: 'ডোমেইন আবশ্যক।' }, { status: 400 });
    }

    if (!Array.isArray(shippingZones)) {
      return NextResponse.json({ error: 'সঠিক শিপিং জোন তালিকা দিন।' }, { status: 400 });
    }

    const auth = await verifyMerchantAccess(request.headers, domain);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const tenant: any = auth.tenant;

    await auth.payload.update({
      collection: 'tenants',
      id: tenant.id,
      data: { shippingZones } as any,
      overrideAccess: true,
    });

    if (tenant.slug) {
      await revalidateTenantStorefront(tenant.slug);
    }

    return NextResponse.json({
      success: true,
      shippingZones,
      message: 'শিপিং জোন ও ডেলিভারি চার্জ সফলভাবে সেভ হয়েছে।',
    });
  } catch (error: any) {
    console.error('Shipping Zones Save Error:', error);
    return NextResponse.json({ error: 'শিপিং সেটিংস সেভ করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}