// src/app/api/storefront/customer/profile/route.ts
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';
import configPromise from '@/payload.config';
import { getTenantByDomain } from '@/lib/tenant/getTenantByDomain';
import { getAuthenticatedCustomer } from '@/lib/auth/customerAuth';

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { domain, name, email, addresses } = body;

    if (!domain) {
      return NextResponse.json({ error: 'Domain is required.' }, { status: 400 });
    }

    const payload = await getPayload({ config: configPromise });
    const tenant: any = await getTenantByDomain(payload, String(domain).trim());
    if (!tenant) {
      return NextResponse.json({ error: 'Store not found.' }, { status: 404 });
    }

    const session = await getAuthenticatedCustomer(String(tenant.id));
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }

    const updateData: any = {};
    if (typeof name === 'string' && name.trim()) {
      updateData.name = name.trim().slice(0, 100);
    }
    if (typeof email === 'string') {
      updateData.email = email.trim().toLowerCase() || undefined;
    }
    if (Array.isArray(addresses)) {
      updateData.addresses = addresses
        .filter((a: any) => a && typeof a.fullAddress === 'string' && a.fullAddress.trim())
        .slice(0, 10)
        .map((a: any) => ({
          label: String(a.label || 'Home').trim().slice(0, 40),
          fullAddress: String(a.fullAddress).trim().slice(0, 400),
          area: a.area ? String(a.area).trim().slice(0, 100) : '',
          isDefault: Boolean(a.isDefault),
        }));
    }

    const updated: any = await payload.update({
      collection: 'customers',
      id: session.customerId,
      data: updateData,
      overrideAccess: true,
    });

    return NextResponse.json({
      success: true,
      customer: {
        id: updated.id,
        name: updated.name,
        phone: updated.phone,
        email: updated.email || '',
        addresses: Array.isArray(updated.addresses) ? updated.addresses : [],
      },
      message: 'Profile updated successfully!',
    });
  } catch (error) {
    console.error('Customer Profile Update Error:', error);
    return NextResponse.json({ error: 'Failed to update profile.' }, { status: 500 });
  }
}