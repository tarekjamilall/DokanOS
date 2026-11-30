// src/app/api/merchant/media/storage-usage/route.ts
import { NextResponse } from 'next/server';
import { verifyMerchantAccess } from '@/lib/auth/verifyMerchantAccess';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const domain = searchParams.get('domain');

    if (!domain) {
      return NextResponse.json({ error: 'ডোমেইন প্যারামিটার আবশ্যক' }, { status: 400 });
    }

    const auth = await verifyMerchantAccess(request.headers, domain);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const tenant = auth.tenant;
    const maxStorageMB =
      tenant.customLimits?.storageLimitMB ??
      tenant.subscriptionPlan?.storageLimitMB ??
      500;

    const mediaDocs = await auth.payload.find({
      collection: 'media',
      where: {
        and: [
          { tenant: { equals: tenant.id } },
          { mediaType: { equals: 'image' } },
        ],
      },
      limit: 1000,
      overrideAccess: true,
    });

    const totalSizeBytes = mediaDocs.docs.reduce(
      (sum: number, item: any) => sum + (Number(item.fileSize) || 0),
      0
    );
    const usedStorageMB = Number((totalSizeBytes / (1024 * 1024)).toFixed(2));
    const percentage = Math.min(100, Math.round((usedStorageMB / maxStorageMB) * 100));

    return NextResponse.json({
      success: true,
      usedStorageMB,
      maxStorageMB,
      percentage,
      totalFiles: mediaDocs.totalDocs,
    });
  } catch (error: any) {
    console.error('Storage Usage Error:', error);
    return NextResponse.json({ error: 'স্টোরেজ হিসাব করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}