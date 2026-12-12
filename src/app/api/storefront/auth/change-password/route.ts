// src/app/api/storefront/auth/change-password/route.ts
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { getPayload } from 'payload';
import configPromise from '@/payload.config';

const JWT_SECRET = new TextEncoder().encode(
  process.env.PAYLOAD_SECRET || 'super-secret-jwt-key-for-tenant-saas'
);

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derivedKey = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.includes(':')) {
    return false;
  }
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;

  const keyBuffer = Buffer.from(keyHex, 'hex');
  const derivedBuffer = scryptSync(password, salt, 64);

  if (keyBuffer.length !== derivedBuffer.length) return false;
  return timingSafeEqual(keyBuffer, derivedBuffer);
}

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('customer-token')?.value;

    if (!token) {
      return NextResponse.json(
        { error: 'অনুগ্রহ করে প্রথমে আপনার অ্যাকাউন্টে লগইন করুন।' },
        { status: 401 }
      );
    }

    let customerId = '';
    let tenantId = '';
    try {
      const { payload: jwtPayload } = await jwtVerify(token, JWT_SECRET);
      customerId = jwtPayload.customerId ? String(jwtPayload.customerId) : '';
      tenantId = jwtPayload.tenantId ? String(jwtPayload.tenantId) : '';
    } catch {
      return NextResponse.json(
        { error: 'সেশন মেয়াদোত্তীর্ণ হয়েছে। পুনরায় লগইন করুন।' },
        { status: 401 }
      );
    }

    if (!customerId) {
      return NextResponse.json(
        { error: 'অবৈধ কাস্টমার সেশন।' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const currentPassword = String(body?.currentPassword || '');
    const newPassword = String(body?.newPassword || '');
    const confirmPassword =
      body?.confirmPassword !== undefined ? String(body.confirmPassword) : undefined;

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: 'বর্তমান পাসওয়ার্ড এবং নতুন পাসওয়ার্ড উভয়ই দিন।' },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' },
        { status: 400 }
      );
    }

    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
      return NextResponse.json(
        { error: 'নতুন পাসওয়ার্ড এবং কনফার্ম পাসওয়ার্ড মেলেনি।' },
        { status: 400 }
      );
    }

    const payload = await getPayload({ config: configPromise });
    const customer: any = await payload.findByID({
      collection: 'customers',
      id: customerId,
      overrideAccess: true,
    });

    if (!customer) {
      return NextResponse.json(
        { error: 'কাস্টমার অ্যাকাউন্ট পাওয়া যায়নি।' },
        { status: 404 }
      );
    }

    const customerTenantId =
      typeof customer.tenant === 'object' ? String(customer.tenant?.id) : String(customer.tenant);

    if (tenantId && customerTenantId !== tenantId) {
      return NextResponse.json(
        { error: 'এই স্টোরের জন্য অনুমতি নেই।' },
        { status: 403 }
      );
    }

    const isCurrentValid = verifyPassword(currentPassword, String(customer.passwordHash || ''));
    if (!isCurrentValid) {
      return NextResponse.json(
        { error: 'বর্তমান পাসওয়ার্ডটি সঠিক নয়।' },
        { status: 400 }
      );
    }

    const newHash = hashPassword(newPassword);

    await payload.update({
      collection: 'customers',
      id: customerId,
      data: {
        passwordHash: newHash,
      },
      overrideAccess: true,
    });

    return NextResponse.json({
      success: true,
      message: 'পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে!',
    });
  } catch (error: any) {
    console.error('Change Password API Error:', error);
    return NextResponse.json(
      { error: 'পাসওয়ার্ড পরিবর্তন করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।' },
      { status: 500 }
    );
  }
}