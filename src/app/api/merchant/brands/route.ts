// src/app/api/merchant/brands/route.ts
import { NextResponse } from 'next/server';
import { verifyMerchantAccess } from '@/lib/auth/verifyMerchantAccess';

// 🔍 1. GET: টেন্যান্টের ব্র্যান্ড তালিকা লোড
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

    const brandsDoc = await auth.payload.find({
      collection: 'brands',
      where: { tenant: { equals: auth.tenant.id } },
      limit: 200,
      overrideAccess: true,
    });

    const brands = (brandsDoc.docs || []).map((b: any) => ({
      id: String(b.id),
      name: b.name,
      slug: b.slug,
      logo: b.logoUrl || '',
      description: b.description || '',
      productCount: 0,
    }));

    return NextResponse.json({ success: true, brands });
  } catch (error: any) {
    console.error('Brand Fetch Error:', error);
    return NextResponse.json({ error: 'ব্র্যান্ড লোড করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}

// ➕ 2. POST: নতুন ব্র্যান্ড ডাটাবেসে সেভ
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { domain, name, slug, description, logo } = body;

    if (!domain || !name) {
      return NextResponse.json({ error: 'ব্র্যান্ডের নাম ও ডোমেইন আবশ্যক।' }, { status: 400 });
    }

    const auth = await verifyMerchantAccess(request.headers, domain);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const finalSlug = (slug || name)
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '') || `brand-${Date.now()}`;

    const created: any = await auth.payload.create({
      collection: 'brands',
      data: {
        name: String(name).trim(),
        slug: finalSlug,
        logoUrl: logo || '',
        description: description || '',
        tenant: auth.tenant.id,
      },
      overrideAccess: true,
    });

    return NextResponse.json({
      success: true,
      brand: {
        id: String(created.id),
        name: created.name,
        slug: created.slug,
        logo: created.logoUrl || '',
        description: created.description || '',
        productCount: 0,
      },
      message: '🎉 ব্র্যান্ড সফলভাবে ডাটাবেসে সেভ হয়েছে!',
    });
  } catch (error: any) {
    console.error('Brand Create Error:', error);
    return NextResponse.json({ error: 'ব্র্যান্ড সেভ করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}

// ✏️ 3. PATCH: ব্র্যান্ড এডিট/আপডেট
export async function PATCH(request: Request) {
  try {
    const { id, domain, name, slug, description, logo } = await request.json();
    if (!id) {
      return NextResponse.json({ error: 'ব্র্যান্ড আইডি আবশ্যক।' }, { status: 400 });
    }

    const auth = await verifyMerchantAccess(request.headers, domain);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const existing: any = await auth.payload.findByID({
      collection: 'brands',
      id,
      overrideAccess: true,
    });

    if (!existing) {
      return NextResponse.json({ error: 'ব্র্যান্ড খুঁজে পাওয়া যায়নি।' }, { status: 404 });
    }

    const brandTenantId =
      typeof existing.tenant === 'object' ? existing.tenant?.id : existing.tenant;
    if (auth.user.role !== 'super-admin' && String(brandTenantId) !== String(auth.tenant?.id)) {
      return NextResponse.json({ error: 'অনুমতি নেই।' }, { status: 403 });
    }

    const updateData: Record<string, any> = {};
    if (name !== undefined) updateData.name = String(name).trim();
    if (slug !== undefined) updateData.slug = String(slug).trim();
    if (description !== undefined) updateData.description = description;
    if (logo !== undefined) updateData.logoUrl = logo;

    const updated: any = await auth.payload.update({
      collection: 'brands',
      id,
      data: updateData,
      overrideAccess: true,
    });

    return NextResponse.json({
      success: true,
      brand: {
        id: String(updated.id),
        name: updated.name,
        slug: updated.slug,
        logo: updated.logoUrl || '',
        description: updated.description || '',
      },
    });
  } catch (error: any) {
    console.error('Brand Update Error:', error);
    return NextResponse.json({ error: 'ব্র্যান্ড আপডেট করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}

// 🗑️ 4. DELETE: ব্র্যান্ড ডিলিট
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const domain = searchParams.get('domain');

    if (!id) {
      return NextResponse.json({ error: 'ব্র্যান্ড আইডি আবশ্যক।' }, { status: 400 });
    }

    const auth = await verifyMerchantAccess(request.headers, domain);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const existing: any = await auth.payload.findByID({
      collection: 'brands',
      id,
      overrideAccess: true,
    });

    if (!existing) {
      return NextResponse.json({ error: 'ব্র্যান্ড খুঁজে পাওয়া যায়নি।' }, { status: 404 });
    }

    const brandTenantId =
      typeof existing.tenant === 'object' ? existing.tenant?.id : existing.tenant;
    if (auth.user.role !== 'super-admin' && String(brandTenantId) !== String(auth.tenant?.id)) {
      return NextResponse.json({ error: 'অনুমতি নেই।' }, { status: 403 });
    }

    await auth.payload.delete({
      collection: 'brands',
      id,
      overrideAccess: true,
    });

    return NextResponse.json({ success: true, message: 'ব্র্যান্ড মুছে ফেলা হয়েছে!' });
  } catch (error: any) {
    console.error('Brand Delete Error:', error);
    return NextResponse.json({ error: 'ব্র্যান্ড ডিলিট করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}