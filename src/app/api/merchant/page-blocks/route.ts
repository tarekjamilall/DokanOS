// src/app/api/merchant/page-blocks/route.ts
import { NextResponse } from 'next/server';
import { verifyMerchantAccess } from '@/lib/auth/verifyMerchantAccess';
import { revalidateTenantStorefront } from '@/lib/cache/revalidate';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const domain = searchParams.get('domain');

    const auth = await verifyMerchantAccess(request.headers, domain);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const tenant: any = auth.tenant;
    const themeBlocks = tenant?.themeConfig?.pages?.home;

    const defaultBlocks = [
      { id: 'b1', type: 'hero-banner', title: '1. Hero Banner Showcase', enabled: true },
      { id: 'b2', type: 'category-showcase', title: '2. Category Showcase', enabled: true },
      { id: 'b3', type: 'product-grid', title: '3. Product Display Grid', enabled: true },
      { id: 'b5', type: 'faq-accordion', title: '5. FAQ Accordion', enabled: true },
      { id: 'b6', type: 'reviews-strip', title: '6. Customer Reviews & Social Proof', enabled: true },
    ];

    return NextResponse.json({
      success: true,
      blocks: themeBlocks || tenant?.homeBlocks || defaultBlocks,
    });
  } catch (error: any) {
    console.error('Page Blocks Fetch Error:', error);
    return NextResponse.json({ error: 'ব্লক সেটিংস লোড করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { domain, blocks } = body;

    if (!domain || !blocks) {
      return NextResponse.json({ error: 'ডোমেইন ও ব্লক ডাটা আবশ্যক।' }, { status: 400 });
    }

    const auth = await verifyMerchantAccess(request.headers, domain);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const tenant: any = auth.tenant;
    const currentThemeConfig = (tenant.themeConfig as Record<string, any>) || {};

    await auth.payload.update({
      collection: 'tenants',
      id: tenant.id,
      data: {
        homeBlocks: blocks,
        themeConfig: {
          ...currentThemeConfig,
          pages: {
            ...(currentThemeConfig.pages || {}),
            home: blocks,
          },
        },
      } as any,
      overrideAccess: true,
    });

    if (tenant.slug) {
      await revalidateTenantStorefront(tenant.slug);
    }

    return NextResponse.json({
      success: true,
      message: '🎉 সেকশন ব্লক লেআউট সফলভাবে আপডেট ও পাবলিশ হয়েছে!',
    });
  } catch (error: any) {
    console.error('Page Blocks Update Error:', error);
    return NextResponse.json({ error: 'ব্লক সেভ করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}