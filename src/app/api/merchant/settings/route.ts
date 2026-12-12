// src/app/api/merchant/settings/route.ts
import { NextResponse } from 'next/server';
import { verifyMerchantAccess } from '@/lib/auth/verifyMerchantAccess';
import { revalidateTenantStorefront } from '@/lib/cache/revalidate';

// 🔍 1. GET: টেন্যান্টের মার্কেটিং ট্র্যাকিং, এপিআই ও ই-কমার্স সেটিংস লোড
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const domain = searchParams.get('domain');

    if (!domain) {
      return NextResponse.json({ error: 'ডোমেইন প্যারামিটার আবশ্যক।' }, { status: 400 });
    }

    const auth = await verifyMerchantAccess(request.headers, domain);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const tenant: any = auth.tenant;

    return NextResponse.json({
      success: true,
      settings: {
        metaPixelId: tenant.metaPixelId || '',
        facebookCapiToken: tenant.facebookCapiToken || '',
        gtmContainerId: tenant.gtmContainerId || '',
        ga4MeasurementId: tenant.ga4MeasurementId || '',
        apiTokens: tenant.apiTokens || [],
        maintenanceMode: Boolean(tenant.maintenanceMode),
        contactReceivingEmail: tenant.contactReceivingEmail || '',
        supportEmail: tenant.supportEmail || '',
      },
    });
  } catch (error: any) {
    console.error('Settings Fetch Error:', error);
    return NextResponse.json({ error: 'সেটিংস লোড করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}

// ➕ 2. POST: ট্র্যাকিং পিক্সেল, এপিআই ও ই-কমার্স সেটিংস ডাটাবেসে সেভ
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { domain, settings, newApiToken } = body;

    if (!domain) {
      return NextResponse.json({ error: 'ডোমেইন আবশ্যক।' }, { status: 400 });
    }

    const auth = await verifyMerchantAccess(request.headers, domain);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const tenant: any = auth.tenant;

    let updatedTokens = tenant.apiTokens || [];
    if (newApiToken) {
      updatedTokens = [newApiToken, ...updatedTokens];
    }

    const updateData: any = {};
    if (settings) {
      if (settings.metaPixelId !== undefined) updateData.metaPixelId = settings.metaPixelId;
      if (settings.facebookCapiToken !== undefined) updateData.facebookCapiToken = settings.facebookCapiToken;
      if (settings.gtmContainerId !== undefined) updateData.gtmContainerId = settings.gtmContainerId;
      if (settings.ga4MeasurementId !== undefined) updateData.ga4MeasurementId = settings.ga4MeasurementId;
      if (settings.maintenanceMode !== undefined) {
        updateData.maintenanceMode = Boolean(settings.maintenanceMode);
      }
      if (settings.contactReceivingEmail !== undefined) {
        updateData.contactReceivingEmail = String(settings.contactReceivingEmail).trim();
      }
      if (settings.supportEmail !== undefined) {
        updateData.supportEmail = String(settings.supportEmail).trim();
      }
    }
    if (newApiToken) {
      updateData.apiTokens = updatedTokens;
    }

    const updatedTenant = await auth.payload.update({
      collection: 'tenants',
      id: tenant.id,
      data: updateData,
      overrideAccess: true,
    });

    if (tenant.slug) {
      await revalidateTenantStorefront(tenant.slug);
    }

    return NextResponse.json({
      success: true,
      tenant: updatedTenant,
      message: '🎉 সেটিংস ডাটাবেসে সফলভাবে সেভ হয়েছে!',
    });
  } catch (error: any) {
    console.error('Settings Update Error:', error);
    return NextResponse.json(
      { error: error.message || 'সেটিংস সেভ করতে সমস্যা হয়েছে।' },
      { status: 500 }
    );
  }
}