// src/app/api/merchant/tags/route.ts
import { NextResponse } from 'next/server';
import { verifyMerchantAccess } from '@/lib/auth/verifyMerchantAccess';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const domain = searchParams.get('domain');
    const auth = await verifyMerchantAccess(request.headers, domain);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }
    const tenant: any = auth.tenant;
    return NextResponse.json({
      success: true,
      tags: Array.isArray(tenant?.productTags) ? tenant.productTags : [],
    });
  } catch (error: any) {
    console.error('Tags Fetch Error:', error);
    return NextResponse.json({ error: 'ট্যাগ লোড করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { domain, tags } = body;
    const auth = await verifyMerchantAccess(request.headers, domain);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }
    if (!Array.isArray(tags)) {
      return NextResponse.json({ error: 'সঠিক ট্যাগ তালিকা পাঠান।' }, { status: 400 });
    }

    await auth.payload.update({
      collection: 'tenants',
      id: auth.tenant.id,
      data: { productTags: tags } as any,
      overrideAccess: true,
    });

    return NextResponse.json({ success: true, tags });
  } catch (error: any) {
    console.error('Tags Save Error:', error);
    return NextResponse.json({ error: 'ট্যাগ সেভ করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}