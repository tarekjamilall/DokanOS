// src/app/api/super-admin/impersonate/route.ts
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';
import { SignJWT } from 'jose';
import configPromise from '@/payload.config';

const JWT_SECRET = new TextEncoder().encode(
  process.env.PAYLOAD_SECRET || 'super-secret-jwt-key-for-tenant-saas'
);

export async function POST(request: Request) {
  try {
    const payload = await getPayload({ config: configPromise });
    const { user } = await payload.auth({ headers: request.headers });

    if (!user || (user as any).role !== 'super-admin') {
      return NextResponse.json(
        { error: 'Unauthorized: Super Admin access required.' },
        { status: 403 }
      );
    }

    const { domain } = await request.json();
    if (!domain) {
      return NextResponse.json({ error: 'Tenant domain is required.' }, { status: 400 });
    }

    const tenantQuery = await payload.find({
      collection: 'tenants',
      where: { slug: { equals: domain } },
      overrideAccess: true,
    });

    if (!tenantQuery.docs || tenantQuery.docs.length === 0) {
      return NextResponse.json({ error: 'Tenant store not found' }, { status: 404 });
    }

    const tenant = tenantQuery.docs[0];

    const impersonationJwt = await new SignJWT({
      impersonatorId: String(user.id),
      impersonatorEmail: String(user.email),
      targetTenantId: String(tenant.id),
      tenantDomain: String(tenant.slug),
      isImpersonating: true,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('1h')
      .sign(JWT_SECRET);

    const redirectUrl = `/${tenant.slug}/dashboard?impersonated=true`;

    const response = NextResponse.json({
      success: true,
      redirectUrl,
      message: `Impersonation session started for ${tenant.name}`,
    });

    response.cookies.set('impersonation_token', impersonationJwt, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 3600,
      path: '/',
    });

    return response;
  } catch (error: any) {
    console.error('Impersonation Error:', error);
    return NextResponse.json(
      { error: 'Failed to start impersonation session.' },
      { status: 500 }
    );
  }
}