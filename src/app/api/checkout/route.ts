// src/app/api/checkout/route.ts
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';
import configPromise from '@/payload.config';
import { getTenantByDomain } from '@/lib/tenant/getTenantByDomain';
import { checkRateLimit, getClientIp } from '@/lib/security/rateLimit';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(`checkout:${ip}`, 15, 5 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'অতিরিক্ত অর্ডার রিকোয়েস্ট পাঠানো হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।' },
        { status: 429 }
      );
    }

    const {
      domain,
      productId,
      quantity = 1,
      customerName,
      customerPhone,
      deliveryAddress,
      shippingZone,
      customerNote,
      couponCode,
      paymentMethod = 'cod',
      transactionId,
    } = await request.json();

    if (!domain || !productId || !customerName || !customerPhone || !deliveryAddress) {
      return NextResponse.json(
        { error: 'প্রয়োজনীয় তথ্যগুলো (নাম, ফোন, ঠিকানা) সঠিকভাবে পূরণ করুন।' },
        { status: 400 }
      );
    }

    if (!shippingZone) {
      return NextResponse.json(
        { error: 'অনুগ্রহ করে ডেলিভারি এলাকা (শিপিং জোন) সিলেক্ট করুন।' },
        { status: 400 }
      );
    }

    const safeQuantity = Math.max(1, Math.min(100, Math.floor(Number(quantity) || 1)));
    const payload = await getPayload({ config: configPromise });

    // 1. Fetch Tenant (সাবডোমেইন ও কাস্টম ডোমেইন উভয় সাপোর্ট)
    const tenant: any = await getTenantByDomain(payload, domain);

    if (!tenant) {
      return NextResponse.json({ error: 'Tenant store not found' }, { status: 404 });
    }

    // 🔒 সাসপেন্ডেড বা মেয়াদোত্তীর্ণ স্টোরে অর্ডার গ্রহণ বন্ধ
    if (tenant.status === 'suspended' || tenant.status === 'expired') {
      return NextResponse.json(
        { error: 'এই স্টোরটি বর্তমানে সাময়িকভাবে বন্ধ আছে।' },
        { status: 403 }
      );
    }

    // 2. Fetch Product & Pre-check Stock + Tenant Ownership
    const product = await payload.findByID({
      collection: 'products',
      id: productId,
      overrideAccess: true,
    });

    if (!product) {
      return NextResponse.json({ error: 'প্রোডাক্টটি ডাটাবেসে পাওয়া যায়নি' }, { status: 404 });
    }

    const productTenantId =
      typeof product.tenant === 'object' ? product.tenant?.id : product.tenant;
    if (productTenantId && String(productTenantId) !== String(tenant.id)) {
      return NextResponse.json(
        { error: 'এই প্রোডাক্টটি এই স্টোরের নয়।' },
        { status: 403 }
      );
    }

    // ⚡ Stock Availability Check
    if (product.inventory?.manageStock) {
      const currentStock = product.inventory?.stockQuantity ?? 0;
      if (currentStock < safeQuantity) {
        return NextResponse.json(
          { error: `দুঃখিত, পর্যাপ্ত স্টক নেই! বর্তমান উপলব্ধ স্টক: ${currentStock} টি` },
          { status: 400 }
        );
      }
    }

    const unitPrice = product.salePrice || product.price || 0;
    const subtotal = unitPrice * safeQuantity;

    // 🔒 Server-side Shipping Charge Calculation
    const tenantZones: any[] = Array.isArray(tenant.shippingZones)
      ? tenant.shippingZones
      : [];
    const matchedZone = tenantZones.find(
      (z: any) => z.id === shippingZone && z.isActive !== false
    );
    const defaultZoneRates: Record<string, number> = {
      'inside-dhaka': 60,
      suburbs: 100,
      'outside-dhaka': 130,
      express: 200,
    };
    const finalShippingCharge = matchedZone
      ? Number(matchedZone.charge)
      : defaultZoneRates[shippingZone] ?? 120;

    // 3. Coupon Validation
    let discountAmount = 0;
    if (couponCode && couponCode.trim() !== '') {
      const cleanCoupon = couponCode.trim().toUpperCase();
      const couponQuery = await payload.find({
        collection: 'coupons',
        where: {
          and: [
            { tenant: { equals: tenant.id } },
            { code: { equals: cleanCoupon } },
          ],
        },
        overrideAccess: true,
      });

      if (couponQuery.docs && couponQuery.docs.length > 0) {
        const coupon = couponQuery.docs[0];
        const now = new Date();
        const expiry = coupon.expirationDate ? new Date(coupon.expirationDate) : null;

        if (expiry && now > expiry) {
          return NextResponse.json(
            { error: 'কুপন কোডের মেয়াদ শেষ হয়ে গেছে!' },
            { status: 400 }
          );
        }

        if (coupon.minOrderAmount && subtotal < coupon.minOrderAmount) {
          return NextResponse.json(
            {
              error: `এই কুপন ব্যবহার করতে সর্বনিম্ন ৳${coupon.minOrderAmount}-এর অর্ডার করতে হবে।`,
            },
            { status: 400 }
          );
        }

        if (coupon.discountType === 'percentage') {
          discountAmount = Math.round((subtotal * (coupon.discountValue || 0)) / 100);
        } else if (coupon.discountType === 'fixed') {
          discountAmount = coupon.discountValue || 0;
        }
      } else {
        return NextResponse.json({ error: 'ভুল বা অকার্যকর কুপন কোড!' }, { status: 400 });
      }
    }

    const grandTotal = Math.max(0, subtotal + finalShippingCharge - discountAmount);
    const orderNumber = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;

    // 4. Create Order Document
    await payload.create({
      collection: 'orders',
      data: {
        orderNumber,
        tenant: tenant.id,
        customerName: String(customerName).trim(),
        customerPhone: String(customerPhone).trim(),
        deliveryAddress: String(deliveryAddress).trim(),
        shippingZone,
        shippingCharge: finalShippingCharge,
        customerNote: customerNote ? String(customerNote).trim() : '',
        items: [
          {
            product: product.id,
            quantity: safeQuantity,
            unitPrice,
          },
        ],
        subtotal,
        discountAmount,
        grandTotal,
        paymentMethod,
        transactionId: transactionId ? String(transactionId).trim() : '',
        paymentStatus: 'unpaid',
        orderStatus: 'pending',
      },
      overrideAccess: true,
    });

    return NextResponse.json({
      success: true,
      orderNumber,
      grandTotal,
      discountAmount,
      message: 'অর্ডার সফলভাবে গ্রহণ করা হয়েছে!',
    });
  } catch (error: any) {
    console.error('Checkout Error:', error);
    return NextResponse.json(
      { error: 'অর্ডার সাবমিট করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।' },
      { status: 500 }
    );
  }
}