// src/app/api/merchant/payments/route.ts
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
    const paymentMethods = Array.isArray(tenant.paymentMethods) ? tenant.paymentMethods : [];

    return NextResponse.json({
      success: true,
      paymentMethods,
    });
  } catch (error: any) {
    console.error('Payment Methods Fetch Error:', error);
    return NextResponse.json({ error: 'পেমেন্ট সেটিংস লোড করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { domain, paymentMethods } = body;

    if (!domain) {
      return NextResponse.json({ error: 'ডোমেইন আবশ্যক।' }, { status: 400 });
    }

    if (!Array.isArray(paymentMethods)) {
      return NextResponse.json({ error: 'সঠিক পেমেন্ট মেথড তালিকা দিন।' }, { status: 400 });
    }

    const auth = await verifyMerchantAccess(request.headers, domain);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const tenant: any = auth.tenant;

    await auth.payload.update({
      collection: 'tenants',
      id: tenant.id,
      data: { paymentMethods } as any,
      overrideAccess: true,
    });

    if (tenant.slug) {
      await revalidateTenantStorefront(tenant.slug);
    }

    return NextResponse.json({
      success: true,
      paymentMethods,
      message: 'পেমেন্ট মেথড সেটিংস সফলভাবে সেভ হয়েছে।',
    });
  } catch (error: any) {
    console.error('Payment Methods Save Error:', error);
    return NextResponse.json({ error: 'পেমেন্ট সেটিংস সেভ করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}