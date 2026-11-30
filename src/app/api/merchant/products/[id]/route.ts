// src/app/api/merchant/products/[id]/route.ts
import { NextResponse } from 'next/server';
import { verifyMerchantAccess } from '@/lib/auth/verifyMerchantAccess';
import { revalidateTenantStorefront } from '@/lib/cache/revalidate';

// ✏️ 1. PATCH: কুইক এডিট (টাইটেল, দাম, স্টক আপডেট)
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await verifyMerchantAccess(request.headers);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { id } = await params;
    const existingProduct = await auth.payload.findByID({
      collection: 'products',
      id,
      depth: 1,
      overrideAccess: true,
    });

    if (!existingProduct) {
      return NextResponse.json({ error: 'প্রোডাক্টটি পাওয়া যায়নি।' }, { status: 404 });
    }

    const productTenantId =
      typeof existingProduct.tenant === 'object'
        ? existingProduct.tenant?.id
        : existingProduct.tenant;

    if (
      auth.user.role !== 'super-admin' &&
      String(productTenantId) !== String(auth.tenant?.id)
    ) {
      return NextResponse.json(
        { error: 'অন্য স্টোরের প্রোডাক্ট পরিবর্তন করার অনুমতি নেই।' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { name, title, price, regularPrice, salePrice, sku, stockQuantity, stockStatus } = body;

    const updateData: any = {};
    if (name || title) updateData.title = name || title;
    if (price !== undefined) updateData.price = Number(price);
    if (regularPrice !== undefined) updateData.regularPrice = Number(regularPrice);
    if (salePrice !== undefined) updateData.salePrice = Number(salePrice);
    if (sku !== undefined) updateData.sku = sku;

    if (stockQuantity !== undefined || stockStatus !== undefined) {
      updateData.inventory = {
        manageStock: true,
        stockQuantity: Number(stockQuantity) || 0,
        stockStatus:
          stockStatus === 'instock' || stockStatus === 'in_stock' ? 'in_stock' : 'out_of_stock',
      };
    }

    const updatedProduct = await auth.payload.update({
      collection: 'products',
      id,
      data: updateData,
      overrideAccess: true,
    });

    const tenantSlug =
      typeof existingProduct.tenant === 'object'
        ? existingProduct.tenant?.slug
        : auth.tenant?.slug;
    if (tenantSlug) {
      await revalidateTenantStorefront(tenantSlug);
    }

    return NextResponse.json({
      success: true,
      product: updatedProduct,
      message: 'প্রোডাক্ট সফলভাবে আপডেট করা হয়েছে!',
    });
  } catch (error: any) {
    console.error('Product Quick Edit Error:', error);
    return NextResponse.json({ error: 'প্রোডাক্ট আপডেট করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}

// 🗑️ 2. DELETE: প্রোডাক্ট স্থায়ীভাবে ডিলিট করা
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await verifyMerchantAccess(request.headers);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { id } = await params;
    const existingProduct = await auth.payload.findByID({
      collection: 'products',
      id,
      depth: 1,
      overrideAccess: true,
    });

    if (!existingProduct) {
      return NextResponse.json({ error: 'প্রোডাক্টটি পাওয়া যায়নি।' }, { status: 404 });
    }

    const productTenantId =
      typeof existingProduct.tenant === 'object'
        ? existingProduct.tenant?.id
        : existingProduct.tenant;

    if (
      auth.user.role !== 'super-admin' &&
      String(productTenantId) !== String(auth.tenant?.id)
    ) {
      return NextResponse.json(
        { error: 'অন্য স্টোরের প্রোডাক্ট ডিলিট করার অনুমতি নেই।' },
        { status: 403 }
      );
    }

    await auth.payload.delete({
      collection: 'products',
      id,
      overrideAccess: true,
    });

    const tenantSlug =
      typeof existingProduct.tenant === 'object'
        ? existingProduct.tenant?.slug
        : auth.tenant?.slug;
    if (tenantSlug) {
      await revalidateTenantStorefront(tenantSlug);
    }

    return NextResponse.json({
      success: true,
      message: 'প্রোডাক্টটি সফলভাবে মুছে ফেলা হয়েছে!',
    });
  } catch (error: any) {
    console.error('Product Delete Error:', error);
    return NextResponse.json({ error: 'প্রোডাক্ট ডিলিট করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}