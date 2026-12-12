// src/app/api/merchant/coupons/route.ts
import { NextResponse } from 'next/server';
import { verifyMerchantAccess } from '@/lib/auth/verifyMerchantAccess';

// 🔍 1. GET: টেন্যান্টের কুপন তালিকা লোড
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

    const couponsDoc = await auth.payload.find({
      collection: 'coupons',
      where: { tenant: { equals: auth.tenant.id } },
      limit: 100,
      overrideAccess: true,
    });

    return NextResponse.json({
      success: true,
      coupons: couponsDoc.docs,
    });
  } catch (error: any) {
    console.error('Coupons Fetch Error:', error);
    return NextResponse.json({ error: 'কুপন লোড করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}

// ➕ 2. POST: নতুন কুপন সেভ করা
export async function POST(request: Request) {
  try {
    const {
      domain,
      code,
      discountType = 'percentage',
      discountValue,
      minOrderAmount = 0,
      expirationDate,
    } = await request.json();

    if (!domain || !code || !discountValue) {
      return NextResponse.json(
        { error: 'কুপন কোড, ডিসকাউন্টের পরিমাণ ও টেন্যান্ট ডোমেইন আবশ্যক।' },
        { status: 400 }
      );
    }

    const auth = await verifyMerchantAccess(request.headers, domain);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const tenant = auth.tenant;
    const upperCode = String(code).toUpperCase().trim();

    const existingCoupon = await auth.payload.find({
      collection: 'coupons',
      where: {
        and: [
          { tenant: { equals: tenant.id } },
          { code: { equals: upperCode } },
        ],
      },
      overrideAccess: true,
    });

    if (existingCoupon.docs && existingCoupon.docs.length > 0) {
      return NextResponse.json(
        { error: 'এই কোডটির একটি কুপন ইতিমধ্যেই ডাটাবেসে রয়েছে!' },
        { status: 400 }
      );
    }

    const newCoupon = await auth.payload.create({
      collection: 'coupons',
      data: {
        code: upperCode,
        discountType,
        discountValue: Number(discountValue),
        minOrderAmount: Number(minOrderAmount),
        expirationDate: expirationDate ? new Date(expirationDate).toISOString() : undefined,
        tenant: tenant.id,
      },
      overrideAccess: true,
    });

    return NextResponse.json({
      success: true,
      coupon: newCoupon,
      message: '🎉 কুপন সফলভাবে ডাটাবেসে তৈরি হয়েছে!',
    });
  } catch (error: any) {
    console.error('Merchant Coupon Creation Error:', error);
    return NextResponse.json(
      { error: error.message || 'কুপন তৈরি করতে সমস্যা হয়েছে।' },
      { status: 500 }
    );
  }
}

// ✏️ 3. PATCH: কুপন এডিট/আপডেট করা
export async function PATCH(request: Request) {
  try {
    const {
      id,
      domain,
      code,
      discountType,
      discountValue,
      minOrderAmount,
      expirationDate,
    } = await request.json();

    if (!id) {
      return NextResponse.json({ error: 'কুপন আইডি আবশ্যক।' }, { status: 400 });
    }

    const auth = await verifyMerchantAccess(request.headers, domain);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const existing = await auth.payload.findByID({
      collection: 'coupons',
      id,
      overrideAccess: true,
    });

    if (!existing) {
      return NextResponse.json({ error: 'কুপন খুঁজে পাওয়া যায়নি।' }, { status: 404 });
    }

    if (auth.user.role !== 'super-admin') {
      const couponTenantId =
        typeof existing.tenant === 'object' ? existing.tenant?.id : existing.tenant;
      if (!auth.tenant || String(couponTenantId) !== String(auth.tenant.id)) {
        return NextResponse.json(
          { error: 'আপনি অন্য স্টোরের কুপন পরিবর্তন করতে পারবেন না।' },
          { status: 403 }
        );
      }
    }

    const updateData: any = {};
    if (code) updateData.code = String(code).toUpperCase().trim();
    if (discountType) updateData.discountType = discountType;
    if (discountValue !== undefined) updateData.discountValue = Number(discountValue);
    if (minOrderAmount !== undefined) updateData.minOrderAmount = Number(minOrderAmount) || 0;
    if (expirationDate !== undefined) {
      updateData.expirationDate = expirationDate ? new Date(expirationDate).toISOString() : null;
    }

    const updatedCoupon = await auth.payload.update({
      collection: 'coupons',
      id,
      data: updateData,
      overrideAccess: true,
    });

    return NextResponse.json({
      success: true,
      coupon: updatedCoupon,
      message: '🎉 কুপন সফলভাবে আপডেট হয়েছে!',
    });
  } catch (error: any) {
    console.error('Coupon Update Error:', error);
    return NextResponse.json(
      { error: error.message || 'কুপন আপডেট করতে সমস্যা হয়েছে।' },
      { status: 500 }
    );
  }
}

// 🗑️ 4. DELETE: কুপন ডিলিট করা (মালিকানা যাচাইসহ)
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const domain = searchParams.get('domain');

    if (!id) {
      return NextResponse.json({ error: 'কুপন আইডি আবশ্যক।' }, { status: 400 });
    }

    const auth = await verifyMerchantAccess(request.headers, domain);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const existing = await auth.payload.findByID({
      collection: 'coupons',
      id,
      overrideAccess: true,
    });

    if (!existing) {
      return NextResponse.json({ error: 'কুপন খুঁজে পাওয়া যায়নি।' }, { status: 404 });
    }

    if (auth.user.role !== 'super-admin') {
      const couponTenantId =
        typeof existing.tenant === 'object' ? existing.tenant?.id : existing.tenant;
      if (!auth.tenant || String(couponTenantId) !== String(auth.tenant.id)) {
        return NextResponse.json(
          { error: 'আপনি অন্য স্টোরের কুপন ডিলিট করতে পারবেন না।' },
          { status: 403 }
        );
      }
    }

    await auth.payload.delete({
      collection: 'coupons',
      id,
      overrideAccess: true,
    });

    return NextResponse.json({
      success: true,
      message: 'কুপন সফলভাবে মুছে ফেলা হয়েছে!',
    });
  } catch (error: any) {
    console.error('Coupon Delete Error:', error);
    return NextResponse.json({ error: 'কুপন ডিলিট করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}