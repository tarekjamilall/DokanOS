// src/app/api/merchant/products/[id]/route.ts
import { NextResponse } from 'next/server';
import { verifyMerchantAccess } from '@/lib/auth/verifyMerchantAccess';
import { revalidateTenantStorefront } from '@/lib/cache/revalidate';

// ✏️ 1. PATCH: প্রোডাক্ট আপডেট (কুইক এডিট + ফুল এডিট ফর্ম)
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
    const {
      name,
      title,
      slug,
      price,
      regularPrice,
      salePrice,
      description,
      shortDescription,
      productType,
      type,
      sku,
      manageStock,
      stockQuantity,
      stockStatus,
      image,
      featuredImage,
      galleryImages,
      attributes,
      variations,
      category,
      brand,
      digitalFileUrl,
      externalUrl,
    } = body;

    const updateData: any = {};
    if (name || title) updateData.title = name || title;
    if (slug) {
      updateData.slug = String(slug)
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-+|-+$/g, '');
    }
    if (price !== undefined) updateData.price = Number(price);
    if (regularPrice !== undefined) updateData.regularPrice = Number(regularPrice);
    if (salePrice !== undefined) {
      updateData.salePrice = salePrice ? Number(salePrice) : null;
    }
    if (description !== undefined || shortDescription !== undefined) {
      updateData.description = description || shortDescription || '';
    }
    if (sku !== undefined) updateData.sku = sku;
    if (productType || type) {
      updateData.type = (productType || type) === 'variable' ? 'variable' : 'simple';
    }
    if (category !== undefined) updateData.category = category || null;
    if (brand !== undefined) updateData.brand = brand || null;
    if (digitalFileUrl !== undefined) updateData.digitalFileUrl = digitalFileUrl || null;
    if (externalUrl !== undefined) updateData.externalUrl = externalUrl || null;

    if (image !== undefined || featuredImage !== undefined || Array.isArray(galleryImages)) {
      const mainImageUrl = image || featuredImage || '';
      const allImages: { url: string }[] = [];
      if (mainImageUrl && typeof mainImageUrl === 'string' && mainImageUrl.trim()) {
        allImages.push({ url: mainImageUrl.trim() });
      }
      if (Array.isArray(galleryImages)) {
        galleryImages.forEach((imgUrl: any) => {
          const urlStr = typeof imgUrl === 'string' ? imgUrl : imgUrl?.url;
          if (urlStr && typeof urlStr === 'string' && urlStr.trim() && urlStr !== mainImageUrl) {
            allImages.push({ url: urlStr.trim() });
          }
        });
      }
      if (allImages.length > 0) {
        updateData.images = allImages;
      }
    }

    if (attributes !== undefined) {
      if (Array.isArray(attributes)) {
        updateData.attributes = attributes;
      } else if (typeof attributes === 'object' && attributes !== null) {
        updateData.attributes = Object.keys(attributes)
          .filter((key) => Array.isArray(attributes[key]) && attributes[key].length > 0)
          .map((key) => ({
            name: key,
            options: attributes[key].map((val: string) => ({ value: val })),
          }));
      }
    }

    if (Array.isArray(variations)) {
      updateData.variations = variations.map((v: any) => ({
        sku: v.sku || '',
        color:
          v.color ||
          v.attributes?.find((a: any) => a.attrName === 'Color' || a.attrName === 'color')
            ?.option ||
          '',
        size:
          v.size ||
          v.attributes?.find((a: any) => a.attrName === 'Size' || a.attrName === 'size')
            ?.option ||
          '',
        price: Number(v.price) || Number(price) || 0,
        regularPrice: Number(v.regularPrice || v.price) || Number(price) || 0,
        stockQuantity: Number(v.stockQuantity) || 5,
        image: v.image || '',
      }));
    }

    if (stockQuantity !== undefined || stockStatus !== undefined || manageStock !== undefined) {
      updateData.inventory = {
        manageStock: manageStock !== undefined ? Boolean(manageStock) : true,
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
    console.error('Product Update Error:', error);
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