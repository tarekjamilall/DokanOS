// src/app/api/auth/merchant-login/route.ts
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';
import configPromise from '@/payload.config';
import { getTenantByDomain } from '@/lib/tenant/getTenantByDomain';
import { checkRateLimit, getClientIp } from '@/lib/security/rateLimit';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    const { email, password, domain } = await request.json();

    if (!email || !password || !domain) {
      return NextResponse.json(
        { error: 'ইমেইল, পাসওয়ার্ড এবং স্টোর ডোমেইন আবশ্যক।' },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const limit = checkRateLimit(`login:${ip}:${cleanEmail}`, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: `অতিরিক্ত লগইন চেষ্টার কারণে সাময়িকভাবে ব্লক করা হয়েছে। অনুগ্রহ করে ${limit.retryAfterSec} সেকেন্ড পর আবার চেষ্টা করুন।`,
        },
        { status: 429 }
      );
    }

    const payload = await getPayload({ config: configPromise });
    const tenant = await getTenantByDomain(payload, domain);

    if (!tenant) {
      return NextResponse.json({ error: 'স্টোরটি খুঁজে পাওয়া যায়নি।' }, { status: 404 });
    }

    const result = await payload.login({
      collection: 'users',
      data: {
        email: cleanEmail,
        password,
      },
    });

    const user: any = result.user;

    if (user?.role !== 'super-admin') {
      const userTenantId =
        typeof user?.tenant === 'object' ? user.tenant?.id : user?.tenant;
      if (!userTenantId || String(userTenantId) !== String(tenant.id)) {
        return NextResponse.json(
          { error: 'এই স্টোরের ড্যাশবোর্ডে প্রবেশের অনুমতি আপনার নেই।' },
          { status: 403 }
        );
      }
    }

    const response = NextResponse.json({
      success: true,
      message: 'লগইন সফল হয়েছে!',
    });

    if (result.token) {
      response.cookies.set('payload-token', result.token, {
        httpOnly: true,
        path: '/',
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7,
      });
    }

    return response;
  } catch {
    return NextResponse.json(
      { error: 'ইমেইল বা পাসওয়ার্ড সঠিক নয়।' },
      { status: 401 }
    );
  }
}