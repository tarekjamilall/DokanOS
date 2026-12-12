// src/app/api/auth/merchant-login/route.ts
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';
import configPromise from '@/payload.config';
import { getTenantByDomain } from '@/lib/tenant/getTenantByDomain';
import { checkRateLimit, getClientIp } from '@/lib/security/rateLimit';

const INVALID_CREDENTIALS_MSG = 'Invalid email or password.';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    const ipLimit = checkRateLimit(`login-ip:${ip}`, 30, 15 * 60 * 1000);
    if (!ipLimit.allowed) {
      return NextResponse.json(
        {
          error: `Too many login attempts. Please try again in ${ipLimit.retryAfterSec} seconds.`,
        },
        { status: 429 }
      );
    }

    const { email, password, domain } = await request.json();

    if (!email || !password || !domain) {
      return NextResponse.json(
        { error: 'Email, password, and store domain are required.' },
        { status: 400 }
      );
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const limit = checkRateLimit(`login:${ip}:${cleanEmail}`, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: `Too many failed attempts. Please try again in ${limit.retryAfterSec} seconds.`,
        },
        { status: 429 }
      );
    }

    const payload = await getPayload({ config: configPromise });
    const tenant = await getTenantByDomain(payload, domain);

    if (!tenant) {
      return NextResponse.json({ error: 'Store not found.' }, { status: 404 });
    }

    const result = await payload.login({
      collection: 'users',
      data: {
        email: cleanEmail,
        password: String(password),
      },
    });

    const user: any = result.user;

    // 🔒 শুধু ওই নির্দিষ্ট স্টোরের tenant-admin-কেই অনুমতি দেওয়া হবে
    // সুপার অ্যাডমিন বা অন্য স্টোরের মার্চেন্ট হলে একই 401 জেনেরিক এরর রিটার্ন করবে (কোনো ক্লু দেবে না)
    const userTenantId =
      typeof user?.tenant === 'object' ? user.tenant?.id : user?.tenant;

    if (
      user?.role !== 'tenant-admin' ||
      !userTenantId ||
      String(userTenantId) !== String(tenant.id)
    ) {
      return NextResponse.json(
        { error: INVALID_CREDENTIALS_MSG },
        { status: 401 }
      );
    }

    const response = NextResponse.json({
      success: true,
      message: 'Login successful!',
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

    // কোনো পুরোনো ইমপারসোনেশন কুকি থাকলে তা পরিষ্কার করে দেওয়া
    response.cookies.set('super_admin_impersonating', '', {
      httpOnly: true,
      path: '/',
      maxAge: 0,
    });
    response.cookies.set('impersonation_token', '', {
      httpOnly: true,
      path: '/',
      maxAge: 0,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: INVALID_CREDENTIALS_MSG },
      { status: 401 }
    );
  }
}