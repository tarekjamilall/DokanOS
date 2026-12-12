// src/app/api/super-admin/r2-metrics/route.ts
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';
import configPromise from '@/payload.config';
import { headers } from 'next/headers';
import { fetchCloudflareR2Metrics } from '@/lib/cloudflare/r2Analytics';

export const dynamic = 'force-dynamic';

export async function GET() {
  const payload = await getPayload({ config: configPromise });
  const headersList = await headers();
  const { user } = await payload.auth({ headers: headersList });

  if (!user || user.role !== 'super-admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const metrics = await fetchCloudflareR2Metrics();
  return NextResponse.json(metrics);
}