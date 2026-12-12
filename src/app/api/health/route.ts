// src/app/api/health/route.ts
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';
import configPromise from '@/payload.config';

export const dynamic = 'force-dynamic';

export async function GET() {
  const start = Date.now();
  try {
    const payload = await getPayload({ config: configPromise });
    // সবচেয়ে হালকা ডাটাবেস পিং (কোনো ডকুমেন্ট না টেনে শুধু ১টি আইডি চেক)
    await payload.count({
      collection: 'tenants',
      overrideAccess: true,
    });

    return NextResponse.json({
      ok: true,
      database: 'connected',
      latencyMs: Date.now() - start,
      checkedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        ok: false,
        database: 'disconnected',
        error: error?.message || 'Health check failed',
        latencyMs: Date.now() - start,
      },
      { status: 503 }
    );
  }
}