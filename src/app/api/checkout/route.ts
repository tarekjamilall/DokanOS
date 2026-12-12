// src/app/api/checkout/route.ts
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import { getPayload } from 'payload';
import configPromise from '@/payload.config';
import { getTenantByDomain } from '@/lib/tenant/getTenantByDomain';
import { checkRateLimit, getClientIp } from '@/lib/security/rateLimit';

const JWT_SECRET = new TextEncoder().encode(
  process.env.PAYLOAD_SECRET || 'super-secret-jwt-key-for-tenant-saas'
);

async function getOptionalCustomerId(tenantId: string): Promise<string | undefined> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('customer-token')?.value;
    if (!token) return undefined;
    const { payload } = await jwtVerify(token, JWT_SECRET);
    if (String(payload.tenantId) === String(tenantId) && payload.customerId) {
      return String(payload.customerId);
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(`checkout:${ip}`, 15, 5 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'Too many order requests. Please try again in a few minutes.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const {
      domain,
      productId,
      quantity = 1,
      items,
      customerName,
      customerPhone,
      deliveryAddress,
      shippingZone,
      customerNote,
      couponCode,
      paymentMethod = 'cod',
      transactionId,
    } = body;

    const requestedItems: Array<{ productId: string; quantity: number; selectedVariant?: string }> =
      Array.isArray(items) && items.length > 0
        ? items.map((i: any) => ({
            productId: String(i.productId || i.id || ''),
            quantity: Math.max(1, Math.min(100, Math.floor(Number(i.quantity) || 1))),
            selectedVariant: i.selectedVariant ? String(i.selectedVariant) : undefined,
          }))
        : productId
          ? [{ productId: String(productId), quantity: Math.max(1, Math.min(100, Math.floor(Number(quantity) || 1))) }]
          : [];

    if (!domain || requestedItems.length === 0 || !customerName || !customerPhone || !deliveryAddress) {
      return NextResponse.json(
        { error: 'Please fill in all required customer and product details.' },
        { status: 400 }
      );
    }

    if (!shippingZone) {
      return NextResponse.json(
        { error: 'Please select a delivery zone.' },
        { status: 400 }
      );
    }

    const payload = await getPayload({ config: configPromise });
    const tenant: any = await getTenantByDomain(payload, domain);

    if (!tenant) {
      return NextResponse.json({ error: 'Tenant store not found' }, { status: 404 });
    }

    if (tenant.status === 'suspended' || tenant.status === 'expired') {
      return NextResponse.json(
        { error: 'This store is currently unavailable.' },
        { status: 403 }
      );
    }

    // ১. প্রতিটি প্রোডাক্টের দাম ও স্টক যাচাই
    const verifiedItems: Array<{
      product: string;
      quantity: number;
      unitPrice: number;
      selectedVariant?: string;
    }> = [];
    let subtotal = 0;

    for (const reqItem of requestedItems) {
      const product: any = await payload.findByID({
        collection: 'products',
        id: reqItem.productId,
        overrideAccess: true,
      });

      if (!product) {
        return NextResponse.json(
          { error: 'One of the selected products was not found.' },
          { status: 404 }
        );
      }

      const productTenantId =
        typeof product.tenant === 'object' ? product.tenant?.id : product.tenant;
      if (productTenantId && String(productTenantId) !== String(tenant.id)) {
        return NextResponse.json(
          { error: 'Invalid product for this store.' },
          { status: 403 }
        );
      }

      if (product.inventory?.manageStock) {
        const currentStock = Number(product.inventory?.stockQuantity ?? 0);
        if (currentStock < reqItem.quantity) {
          return NextResponse.json(
            { error: `Insufficient stock for "${product.title}". Available: ${currentStock}` },
            { status: 400 }
          );
        }
      }

      const unitPrice = Number(product.pricing?.salePrice || product.pricing?.regularPrice || product.salePrice || product.price || 0);
      subtotal += unitPrice * reqItem.quantity;

      verifiedItems.push({
        product: String(product.id),
        quantity: reqItem.quantity,
        unitPrice,
        ...(reqItem.selectedVariant ? { selectedVariant: reqItem.selectedVariant } : {}),
      });
    }

    // ২. ডেলিভারি চার্জ গণনা
    const tenantZones: any[] = Array.isArray(tenant.shippingZones) ? tenant.shippingZones : [];
    const matchedZone = tenantZones.find((z: any) => z.id === shippingZone && z.isActive !== false);
    const defaultZoneRates: Record<string, number> = {
      'inside-dhaka': 60,
      suburbs: 100,
      'outside-dhaka': 130,
      express: 200,
    };
    const finalShippingCharge = matchedZone
      ? Number(matchedZone.charge)
      : defaultZoneRates[shippingZone] ?? 120;

    // ৩. কুপন ভ্যালিডেশন
    let discountAmount = 0;
    if (couponCode && String(couponCode).trim() !== '') {
      const cleanCoupon = String(couponCode).trim().toUpperCase();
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

      if (!couponQuery.docs || couponQuery.docs.length === 0) {
        return NextResponse.json({ error: 'Invalid coupon code.' }, { status: 400 });
      }

      const coupon: any = couponQuery.docs;
      const expiry = coupon.expirationDate ? new Date(coupon.expirationDate) : null;
      if (expiry && new Date() > expiry) {
        return NextResponse.json({ error: 'This coupon has expired.' }, { status: 400 });
      }

      if (coupon.minOrderAmount && subtotal < coupon.minOrderAmount) {
        return NextResponse.json(
          { error: `Minimum order of ৳${coupon.minOrderAmount} required for this coupon.` },
          { status: 400 }
        );
      }

      const val = Number(coupon.discountValue || 0);
      if (coupon.discountType === 'percentage') {
        discountAmount = Math.round((subtotal * val) / 100);
      } else if (coupon.discountType === 'fixed' || coupon.discountType === 'fixed_cart') {
        discountAmount = val;
      } else if (coupon.discountType === 'fixed_product') {
        const eligibleIds = Array.isArray(coupon.applicableProducts)
          ? coupon.applicableProducts.map((p: any) => (typeof p === 'object' ? String(p.id) : String(p)))
          : [];
        const matchedQty = verifiedItems.reduce((sum, item) => {
          if (eligibleIds.length === 0 || eligibleIds.includes(item.product)) {
            return sum + item.quantity;
          }
          return sum;
        }, 0);
        discountAmount = val * matchedQty;
      }
    }

    const grandTotal = Math.max(0, subtotal + finalShippingCharge - discountAmount);
    const orderNumber = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    const customerId = await getOptionalCustomerId(String(tenant.id));

    // ৪. Write Conflict এড়াতে রিট্রাই লজিকসহ অর্ডার তৈরি
    let lastError: any = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        await payload.create({
          collection: 'orders',
          data: {
            orderNumber,
            tenant: tenant.id,
            ...(customerId ? { customer: customerId } : {}),
            customerName: String(customerName).trim(),
            customerPhone: String(customerPhone).trim(),
            deliveryAddress: String(deliveryAddress).trim(),
            shippingZone,
            shippingCharge: finalShippingCharge,
            customerNote: customerNote ? String(customerNote).trim() : '',
            items: verifiedItems,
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
        lastError = null;
        break;
      } catch (err: any) {
        lastError = err;
        const msg = String(err?.message || '');
        if (!msg.includes('WriteConflict') && !msg.includes('TransientTransactionError')) {
          throw err;
        }
        await new Promise((res) => setTimeout(res, 120 * (attempt + 1)));
      }
    }

    if (lastError) throw lastError;

    return NextResponse.json({
      success: true,
      orderNumber,
      grandTotal,
      discountAmount,
      message: 'Order placed successfully!',
    });
  } catch (error: any) {
    console.error('Checkout Error:', error);
    return NextResponse.json(
      { error: 'Failed to place order. Please try again.' },
      { status: 500 }
    );
  }
}