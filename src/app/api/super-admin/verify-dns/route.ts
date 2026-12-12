// src/app/api/super-admin/verify-dns/route.ts
import { NextResponse } from 'next/server';
import dns from 'dns/promises';
import { getPayload } from 'payload';
import configPromise from '@/payload.config';

export async function POST(request: Request) {
  try {
    const payload = await getPayload({ config: configPromise });
    const { user } = await payload.auth({ headers: request.headers });

    if (!user || user.role !== 'super-admin') {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 403 });
    }

    const { tenantId } = await request.json();
    if (!tenantId) {
      return NextResponse.json({ error: 'Tenant ID is required.' }, { status: 400 });
    }

    const tenant: any = await payload.findByID({
      collection: 'tenants',
      id: String(tenantId),
      overrideAccess: true,
    });

    if (!tenant || !tenant.customDomain) {
      return NextResponse.json(
        { error: 'No custom domain configured for this store.' },
        { status: 400 }
      );
    }

    const domain = String(tenant.customDomain).trim().toLowerCase();
    const expectedHost = (process.env.NEXT_PUBLIC_ROOT_DOMAIN || '').toLowerCase();
    const expectedIp = (process.env.PLATFORM_SERVER_IP || '').trim();

    let verified = false;
    let recordsFound: string[] = [];

    try {
      const cnames: string[] = await dns.resolveCname(domain).catch(() => [] as string[]);
      const ips: string[] = await dns.resolve4(domain).catch(() => [] as string[]);
      recordsFound = [...cnames, ...ips];

      if (expectedHost && cnames.some((c) => c.toLowerCase().includes(expectedHost))) {
        verified = true;
      } else if (expectedIp && ips.includes(expectedIp)) {
        verified = true;
      } else if (!expectedHost && !expectedIp && recordsFound.length > 0) {
        verified = true;
      }
    } catch {
      verified = false;
    }

    await payload.update({
      collection: 'tenants',
      id: String(tenant.id),
      data: { domainVerified: verified },
      overrideAccess: true,
    });

    return NextResponse.json({
      success: true,
      verified,
      domain,
      recordsFound,
      message: verified
        ? `DNS verified for ${domain}.`
        : `DNS not pointing to platform yet for ${domain}.`,
    });
  } catch (error) {
    console.error('Verify DNS Error:', error);
    return NextResponse.json({ error: 'DNS verification failed.' }, { status: 500 });
  }
}