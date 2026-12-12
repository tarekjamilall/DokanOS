// src/app/api/merchant/theme-settings/route.ts
import { NextResponse } from 'next/server';
import { verifyMerchantAccess } from '@/lib/auth/verifyMerchantAccess';
import { revalidateTenantStorefront } from '@/lib/cache/revalidate';

function sanitizeCustomCss(css: string): string {
  if (!css) return '';
  return css
    .replace(/<\/?style[^>]*>/gi, '')
    .replace(/expression\s*\(/gi, '')
    .replace(/javascript:/gi, '');
}

// 🔍 1. GET: টেন্যান্টের থিম, হেডার, ফুটার ও ব্রান্ডিং সেটিংস লোড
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
    const hfConfig =
      tenant.headerFooterConfig && typeof tenant.headerFooterConfig === 'object'
        ? tenant.headerFooterConfig
        : {};

    return NextResponse.json({
      success: true,
      themeSettings: {
        siteTitle: tenant.name || '',
        brandLogo: tenant.brandLogo || '',
        favicon: tenant.favicon || '',
        primaryColor: tenant.primaryColor || '#8A1538',
        headerLayout: hfConfig.headerLayout || 'layout-1',
        showSearchBar: hfConfig.showSearchBar ?? true,
        showCartIcon: hfConfig.showCartIcon ?? true,
        showTrackOrder: tenant.showTrackOrder ?? true,
        showAnnouncement: tenant.showAnnouncement ?? true,
        announcementText:
          tenant.announcementText ||
          '🎉 ক্যাশ অন ডেলিভারি (COD) সুবিধা উপলব্ধ | সারা বাংলাদেশে দ্রুত ডেলিভারি',
        announcementBg: tenant.announcementBg || '#0f172a',
        announcementTextColor: tenant.announcementTextColor || '#ffffff',
        headerLinks: Array.isArray(tenant.headerLinks) && tenant.headerLinks.length > 0
          ? tenant.headerLinks
          : [
              { label: 'হোম', url: '/' },
              { label: 'সব প্রোডাক্ট', url: '/#products' },
              { label: 'আমাদের কথা', url: '/about-us' },
              { label: 'যোগাযোগ', url: '/contact-us' },
            ],
        helplinePhone: tenant.helplinePhone || tenant.whatsappNumber || '01700000000',
        stickyHeader: tenant.stickyHeader ?? true,
        footerAboutText:
          tenant.footerAboutText ||
          'আমরা প্রিমিয়াম মানের পণ্য এবং সেরা কাস্টমার সার্ভিস প্রদান করতে প্রতিশ্রুতিবদ্ধ।',
        supportPhone: tenant.supportPhone || '01700000000',
        supportEmail: tenant.supportEmail || 'support@example.com',
        address: tenant.address || 'ঢাকা, বাংলাদেশ',
        copyrightText: tenant.copyrightText || `© 2026 ${tenant.name || domain}. All Rights Reserved.`,
        facebookUrl: tenant.facebookUrl || '',
        instagramUrl: tenant.instagramUrl || '',
        youtubeUrl: tenant.youtubeUrl || '',
        showTrustBadges: tenant.showTrustBadges ?? true,
        customCss: tenant.customCss || '',
        customScripts: tenant.customScripts || '',
      },
    });
  } catch (error: any) {
    console.error('Theme Settings Fetch Error:', error);
    return NextResponse.json({ error: 'থিম সেটিংস লোড করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}

// ➕ 2. POST: থিম, হেডার, মেনু ও ফুটার কাস্টমাইজেশন ডাটাবেসে সেভ ও পাবলিশ করা
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { domain, themeSettings } = body;

    if (!domain || !themeSettings) {
      return NextResponse.json({ error: 'ডোমেইন ও থিম সেটিংস আবশ্যক।' }, { status: 400 });
    }

    const auth = await verifyMerchantAccess(request.headers, domain);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const tenant: any = auth.tenant;

    const updateData: Record<string, any> = {
      brandLogo: themeSettings.brandLogo ?? tenant.brandLogo,
      favicon: themeSettings.favicon ?? tenant.favicon,
      primaryColor: themeSettings.primaryColor ?? tenant.primaryColor,
      showAnnouncement: themeSettings.showAnnouncement ?? tenant.showAnnouncement,
      announcementText: themeSettings.announcementText ?? tenant.announcementText,
      announcementBg: themeSettings.announcementBg ?? tenant.announcementBg,
      announcementTextColor: themeSettings.announcementTextColor ?? tenant.announcementTextColor,
      headerLinks: themeSettings.headerLinks ?? tenant.headerLinks,
      helplinePhone: themeSettings.helplinePhone ?? tenant.helplinePhone,
      stickyHeader: themeSettings.stickyHeader ?? tenant.stickyHeader,
      showTrackOrder: themeSettings.showTrackOrder ?? tenant.showTrackOrder,
      footerAboutText: themeSettings.footerAboutText ?? tenant.footerAboutText,
      supportPhone: themeSettings.supportPhone ?? tenant.supportPhone,
      supportEmail: themeSettings.supportEmail ?? tenant.supportEmail,
      address: themeSettings.address ?? tenant.address,
      copyrightText: themeSettings.copyrightText ?? tenant.copyrightText,
      facebookUrl: themeSettings.facebookUrl ?? tenant.facebookUrl,
      instagramUrl: themeSettings.instagramUrl ?? tenant.instagramUrl,
      youtubeUrl: themeSettings.youtubeUrl ?? tenant.youtubeUrl,
      showTrustBadges: themeSettings.showTrustBadges ?? tenant.showTrustBadges,
      customCss: sanitizeCustomCss(themeSettings.customCss || ''),
      headerFooterConfig: {
        headerLayout: themeSettings.headerLayout || 'layout-1',
        showSearchBar: themeSettings.showSearchBar ?? true,
        showCartIcon: themeSettings.showCartIcon ?? true,
      },
    };

    if (typeof themeSettings.siteTitle === 'string' && themeSettings.siteTitle.trim()) {
      updateData.name = themeSettings.siteTitle.trim();
    }

    // 🔒 XSS প্রতিরোধ: শুধুমাত্র সুপার অ্যাডমিন customScripts পরিবর্তন করতে পারবেন
    if (auth.user.role === 'super-admin' && themeSettings.customScripts !== undefined) {
      updateData.customScripts = themeSettings.customScripts;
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
      message: '🎉 থিম, হেডার ও ফুটার কাস্টমাইজেশন সফলভাবে সেভ ও পাবলিশ হয়েছে!',
    });
  } catch (error: any) {
    console.error('Theme Settings Update Error:', error);
    return NextResponse.json(
      { error: error.message || 'থিম সেটিংস আপডেট করতে সমস্যা হয়েছে।' },
      { status: 500 }
    );
  }
}