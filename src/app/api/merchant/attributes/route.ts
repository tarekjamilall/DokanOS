// src/app/api/merchant/attributes/route.ts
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
      attributes: Array.isArray(tenant?.productAttributes) ? tenant.productAttributes : [],
    });
  } catch (error: any) {
    console.error('Attributes Fetch Error:', error);
    return NextResponse.json({ error: 'অ্যাট্রিবিউট লোড করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { domain, attributes } = body;
    const auth = await verifyMerchantAccess(request.headers, domain);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }
    if (!Array.isArray(attributes)) {
      return NextResponse.json({ error: 'সঠিক অ্যাট্রিবিউট তালিকা পাঠান।' }, { status: 400 });
    }

    await auth.payload.update({
      collection: 'tenants',
      id: auth.tenant.id,
      data: { productAttributes: attributes } as any,
      overrideAccess: true,
    });

    return NextResponse.json({ success: true, attributes });
  } catch (error: any) {
    console.error('Attributes Save Error:', error);
    return NextResponse.json({ error: 'অ্যাট্রিবিউট সেভ করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}