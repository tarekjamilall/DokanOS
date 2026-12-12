// src/app/api/auth/reset-password/route.ts
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';
import configPromise from '@/payload.config';
import { checkRateLimit, getClientIp } from '@/lib/security/rateLimit';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    const limit = checkRateLimit(`reset-pw:${ip}`, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: `অতিরিক্ত চেষ্টার কারণে সাময়িকভাবে ব্লক করা হয়েছে। ${limit.retryAfterSec} সেকেন্ড পর চেষ্টা করুন।` },
        { status: 429 }
      );
    }

    const { token, newPassword, confirmPassword } = await request.json();

    if (!token || !newPassword || !confirmPassword) {
      return NextResponse.json(
        { error: 'রিসেট টোকেন এবং নতুন পাসওয়ার্ড আবশ্যক।' },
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

    const payload = await getPayload({ config: configPromise });

    await payload.resetPassword({
      collection: 'users',
      data: {
        token: String(token),
        password: String(newPassword),
      },
      overrideAccess: true,
    });

    return NextResponse.json({
      success: true,
      message: 'পাসওয়ার্ড সফলভাবে রিসেট হয়েছে! এখন নতুন পাসওয়ার্ড দিয়ে লগইন করুন।',
    });
  } catch (error) {
    console.error('Reset Password Error:', error);
    return NextResponse.json(
      { error: 'রিসেট টোকেনটি সঠিক নয় অথবা মেয়াদ শেষ হয়ে গেছে।' },
      { status: 400 }
    );
  }
}