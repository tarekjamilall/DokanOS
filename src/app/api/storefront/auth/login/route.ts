// src/app/api/storefront/auth/login/route.ts
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';
import configPromise from '@/payload.config';
import { getTenantByDomain } from '@/lib/tenant/getTenantByDomain';
import { checkRateLimit, getClientIp } from '@/lib/security/rateLimit';
import {
  CUSTOMER_COOKIE_NAME,
  signCustomerToken,
  verifyCustomerPassword,
} from '@/lib/auth/customerAuth';

const INVALID_MSG = 'Invalid phone/email or password.';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    const limit = checkRateLimit(`cust-login:${ip}`, 15, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: `Too many login attempts. Try again in ${limit.retryAfterSec} seconds.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { domain, identifier, phone, email, password } = body;
    const loginKey = String(identifier || phone || email || '').trim();

    if (!domain || !loginKey || !password) {
      return NextResponse.json(
        { error: 'Phone/email, password, and store domain are required.' },
        { status: 400 }
      );
    }

    const payload = await getPayload({ config: configPromise });
    const tenant: any = await getTenantByDomain(payload, String(domain).trim());

    if (!tenant) {
      return NextResponse.json({ error: 'Store not found.' }, { status: 404 });
    }

    const found = await payload.find({
      collection: 'customers',
      where: {
        and: [
          { tenant: { equals: tenant.id } },
          {
            or: [
              { phone: { equals: loginKey } },
              { email: { equals: loginKey.toLowerCase() } },
            ],
          },
        ],
      },
      limit: 1,
      overrideAccess: true,
    });

    const customer: any = found.docs?.[0];
    if (
      !customer ||
      customer.isActive === false ||
      !verifyCustomerPassword(String(password), String(customer.passwordHash || ''))
    ) {
      return NextResponse.json({ error: INVALID_MSG }, { status: 401 });
    }

    const token = await signCustomerToken({
      customerId: String(customer.id),
      tenantId: String(tenant.id),
      phone: String(customer.phone),
    });

    const response = NextResponse.json({
      success: true,
      customer: {
        id: customer.id,
        name: customer.name,
        phone: customer.phone,
        email: customer.email || '',
        addresses: customer.addresses || [],
      },
    });

    response.cookies.set(CUSTOMER_COOKIE_NAME, token, {
      httpOnly: true,
      path: '/',
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30,
    });

    return response;
  } catch (error) {
    console.error('Customer Login Error:', error);
    return NextResponse.json({ error: INVALID_MSG }, { status: 401 });
  }
}