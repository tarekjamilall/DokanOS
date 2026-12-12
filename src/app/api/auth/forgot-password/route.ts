// src/app/api/auth/forgot-password/route.ts
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';
import configPromise from '@/payload.config';
import { getTenantByDomain } from '@/lib/tenant/getTenantByDomain';
import { checkRateLimit, getClientIp } from '@/lib/security/rateLimit';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    const { email, domain } = await request.json();

    if (!email || !domain) {
      return NextResponse.json(
        { error: 'ইমেইল এবং স্টোর ডোমেইন আবশ্যক।' },
        { status: 400 }
      );
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const limit = checkRateLimit(`forgot-pw:${ip}:${cleanEmail}`, 5, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: `অতিরিক্ত অনুরোধ পাঠানো হয়েছে। ${limit.retryAfterSec} সেকেন্ড পর আবার চেষ্টা করুন।` },
        { status: 429 }
      );
    }

    const payload = await getPayload({ config: configPromise });
    const tenant = await getTenantByDomain(payload, domain);

    if (!tenant) {
      return NextResponse.json({ error: 'স্টোরটি খুঁজে পাওয়া যায়নি।' }, { status: 404 });
    }

    // ইউজার এই স্টোরের অধীনে আছে কি না যাচাই (নিরাপত্তার জন্য সবসময় সাধারণ সফল বার্তা দেওয়া হবে)
    const userRes = await payload.find({
      collection: 'users',
      where: {
        and: [
          { email: { equals: cleanEmail } },
          { tenant: { equals: tenant.id } },
        ],
      },
      limit: 1,
      overrideAccess: true,
    });

    if (userRes.docs && userRes.docs.length > 0) {
      try {
        await payload.forgotPassword({
          collection: 'users',
          data: { email: cleanEmail },
        });
      } catch (emailErr) {
        console.warn('Payload forgotPassword email dispatch warning:', emailErr);
      }
    }

    return NextResponse.json({
      success: true,
      message:
        'যদি এই ইমেইলটি আপনার স্টোরের সাথে যুক্ত থাকে, তবে পাসওয়ার্ড রিসেট নির্দেশনা পাঠানো হয়েছে। (ইমেইল না পেলে সুপার অ্যাডমিনের সাথে যোগাযোগ করুন।)',
    });
  } catch (error) {
    console.error('Forgot Password Error:', error);
    return NextResponse.json(
      { error: 'অনুরোধ প্রসেস করতে সমস্যা হয়েছে।' },
      { status: 500 }
    );
  }
}