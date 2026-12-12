// src/app/api/storefront/auth/register/route.ts
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';
import configPromise from '@/payload.config';
import { getTenantByDomain } from '@/lib/tenant/getTenantByDomain';
import { checkRateLimit, getClientIp } from '@/lib/security/rateLimit';
import {
  CUSTOMER_COOKIE_NAME,
  hashCustomerPassword,
  signCustomerToken,
} from '@/lib/auth/customerAuth';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    const limit = checkRateLimit(`cust-reg:${ip}`, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: `Too many requests. Try again in ${limit.retryAfterSec} seconds.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { domain, name, phone, email, password } = body;

    if (!domain || !name || !phone || !password) {
      return NextResponse.json(
        { error: 'Name, phone number, and password are required.' },
        { status: 400 }
      );
    }

    const cleanPhone = String(phone).trim();
    const cleanEmail = email ? String(email).trim().toLowerCase() : undefined;

    if (String(password).length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters.' },
        { status: 400 }
      );
    }

    const payload = await getPayload({ config: configPromise });
    const tenant: any = await getTenantByDomain(payload, String(domain).trim());

    if (!tenant) {
      return NextResponse.json({ error: 'Store not found.' }, { status: 404 });
    }

    // একই স্টোরে ফোন বা ইমেইল দিয়ে আগে অ্যাকাউন্ট আছে কি না চেক
    const existing = await payload.find({
      collection: 'customers',
      where: {
        and: [
          { tenant: { equals: tenant.id } },
          {
            or: [
              { phone: { equals: cleanPhone } },
              ...(cleanEmail ? [{ email: { equals: cleanEmail } }] : []),
            ],
          },
        ],
      },
      limit: 1,
      overrideAccess: true,
    });

    if (existing.docs.length > 0) {
      return NextResponse.json(
        { error: 'An account with this phone number or email already exists.' },
        { status: 409 }
      );
    }

    const createdCustomer: any = await payload.create({
      collection: 'customers',
      data: {
        name: String(name).trim().slice(0, 100),
        phone: cleanPhone,
        ...(cleanEmail ? { email: cleanEmail } : {}),
        passwordHash: hashCustomerPassword(String(password)),
        tenant: tenant.id,
        isActive: true,
      },
      overrideAccess: true,
    });

    // এই ফোন নম্বরে আগের কোনো গেস্ট অর্ডার থাকলে অটো কাস্টমার অ্যাকাউন্টে লিংক করা
    try {
      const guestOrders = await payload.find({
        collection: 'orders',
        where: {
          and: [
            { tenant: { equals: tenant.id } },
            { customerPhone: { equals: cleanPhone } },
          ],
        },
        limit: 50,
        overrideAccess: true,
      });

      for (const ord of guestOrders.docs as any[]) {
        if (!ord.customer) {
          await payload.update({
            collection: 'orders',
            id: String(ord.id),
            data: { customer: createdCustomer.id },
            overrideAccess: true,
          });
        }
      }
    } catch (linkErr) {
      console.warn('Guest order auto-link warning:', linkErr);
    }

    const token = await signCustomerToken({
      customerId: String(createdCustomer.id),
      tenantId: String(tenant.id),
      phone: cleanPhone,
    });

    const response = NextResponse.json({
      success: true,
      customer: {
        id: createdCustomer.id,
        name: createdCustomer.name,
        phone: createdCustomer.phone,
        email: createdCustomer.email || '',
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
    console.error('Customer Register Error:', error);
    return NextResponse.json(
      { error: 'Registration failed. Please try again.' },
      { status: 500 }
    );
  }
}