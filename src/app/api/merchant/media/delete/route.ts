// src/app/api/merchant/media/delete/route.ts
import { NextResponse } from 'next/server';
import { verifyMerchantAccess } from '@/lib/auth/verifyMerchantAccess';

export async function POST(request: Request) {
  try {
    const { domain, mediaId, mediaIds } = await request.json();

    if (!domain) {
      return NextResponse.json(
        { error: 'টেন্যান্ট ডোমেইন (domain) প্রদান করা আবশ্যক।' },
        { status: 400 }
      );
    }

    const auth = await verifyMerchantAccess(request.headers, domain);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const tenant = auth.tenant;
    const idsToDelete: string[] =
      mediaIds && Array.isArray(mediaIds) ? mediaIds : mediaId ? [mediaId] : [];

    if (idsToDelete.length === 0) {
      return NextResponse.json(
        { error: 'অনুগ্রহ করে মুছে ফেলার জন্য অন্তত একটি মিডিয়া সিলেক্ট করুন।' },
        { status: 400 }
      );
    }

    let deletedCount = 0;
    for (const id of idsToDelete) {
      try {
        const mediaDoc = await auth.payload.findByID({
          collection: 'media',
          id,
          overrideAccess: true,
        });

        if (!mediaDoc) continue;

        // 🔒 IDOR প্রতিরোধ: কেবল এই টেন্যান্টের নিজস্ব ফাইলই ডিলিট করা যাবে
        if (auth.user.role !== 'super-admin') {
          const mediaTenantId =
            typeof mediaDoc.tenant === 'object' ? mediaDoc.tenant?.id : mediaDoc.tenant;
          if (String(mediaTenantId) !== String(tenant.id)) {
            continue;
          }
        }

        await auth.payload.delete({
          collection: 'media',
          id,
          overrideAccess: true,
        });
        deletedCount++;
      } catch (err) {
        console.error(`Failed to delete media doc ID: ${id}`, err);
      }
    }

    return NextResponse.json({
      success: true,
      deletedCount,
      message: `${deletedCount} টি ফাইল সফলভাবে মুছে ফেলা হয়েছে!`,
    });
  } catch (error: any) {
    console.error('Media Delete Error:', error);
    return NextResponse.json(
      { error: 'মিডিয়া ডিলিট করতে সমস্যা হয়েছে।' },
      { status: 500 }
    );
  }
}