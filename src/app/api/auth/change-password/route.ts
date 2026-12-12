// src/app/api/auth/change-password/route.ts
import { NextResponse } from 'next/server';
import { verifyMerchantAccess } from '@/lib/auth/verifyMerchantAccess';
import { checkRateLimit, getClientIp } from '@/lib/security/rateLimit';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    const limit = checkRateLimit(`change-pw:${ip}`, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: `অতিরিক্ত চেষ্টার কারণে সাময়িকভাবে ব্লক করা হয়েছে। ${limit.retryAfterSec} সেকেন্ড পর চেষ্টা করুন।` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { domain, currentPassword, newPassword, confirmPassword } = body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return NextResponse.json(
        { error: 'বর্তমান পাসওয়ার্ড, নতুন পাসওয়ার্ড এবং কনফার্ম পাসওয়ার্ড আবশ্যক।' },
        { status: 400 }
      );
    }

    if (String(newPassword).length < 6) {
      return NextResponse.json(
        { error: 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' },
        { status: 400 }
      );
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        { error: 'নতুন পাসওয়ার্ড এবং কনফার্ম পাসওয়ার্ড মিলছে না।' },
        { status: 400 }
      );
    }

    const auth = await verifyMerchantAccess(request.headers, domain || null);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { payload, user } = auth;

    // ১. বর্তমান পাসওয়ার্ড সঠিক কি না যাচাই
    try {
      await payload.login({
        collection: 'users',
        data: {
          email: String(user.email),
          password: String(currentPassword),
        },
      });
    } catch {
      return NextResponse.json(
        { error: 'আপনার বর্তমান পাসওয়ার্ডটি সঠিক নয়।' },
        { status: 400 }
      );
    }

    // ২. নতুন পাসওয়ার্ড আপডেট
    await payload.update({
      collection: 'users',
      id: String(user.id),
      data: {
        password: String(newPassword),
      },
      overrideAccess: true,
    });

    return NextResponse.json({
      success: true,
      message: 'পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে!',
    });
  } catch (error) {
    console.error('Change Password Error:', error);
    return NextResponse.json(
      { error: 'পাসওয়ার্ড পরিবর্তন করতে সমস্যা হয়েছে।' },
      { status: 500 }
    );
  }
}