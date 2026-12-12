// src/app/actions/builder-actions.ts
'use server';

import { getPayload } from 'payload';
import configPromise from '@/payload.config';
import { headers } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { SectionBlock } from '@/data/templates/theme-registry';
import { revalidateTenantStorefront } from '@/lib/cache/revalidate';

export async function getTenantThemeConfig(tenantId: string) {
  const payload = await getPayload({ config: configPromise });
  const headersList = await headers();
  const { user } = await payload.auth({ headers: headersList });

  if (!user || user.role !== 'super-admin') {
    throw new Error('Unauthorized: Super Admin role required to access Visual Builder.');
  }

  try {
    const tenant: any = await payload.findByID({
      collection: 'tenants',
      id: tenantId,
      overrideAccess: true,
    });

    if (!tenant) {
      throw new Error('Tenant store not found.');
    }

    const [productsRes, categoriesRes, mediaRes] = await Promise.all([
      payload.find({
        collection: 'products',
        where: { tenant: { equals: tenant.id } },
        limit: 30,
        depth: 1,
        overrideAccess: true,
      }),
      payload.find({
        collection: 'categories',
        where: { tenant: { equals: tenant.id } },
        limit: 30,
        depth: 1,
        overrideAccess: true,
      }),
      payload.find({
        collection: 'media',
        where: { tenant: { equals: tenant.id } },
        limit: 60,
        sort: '-createdAt',
        overrideAccess: true,
      }),
    ]);

    return {
      success: true,
      tenantName: tenant.name,
      slug: tenant.slug,
      themeConfig: (tenant.themeConfig as Record<string, any>) || null,
      branding: {
        storeName: tenant.name || '',
        brandLogo: tenant.brandLogo || '',
        favicon: tenant.favicon || '',
        showAnnouncement: tenant.showAnnouncement !== false,
        announcementText: tenant.announcementText || '',
        headerLinks: Array.isArray(tenant.headerLinks) ? tenant.headerLinks : [],
        showTrackOrder: tenant.showTrackOrder !== false,
      },
      products: productsRes.docs || [],
      categories: categoriesRes.docs || [],
      mediaItems: (mediaRes.docs || []).map((m: any) => ({
        id: m.id,
        url: m.url || m.cloudinaryUrl || '',
        alt: m.alt || m.filename || 'Media',
      })),
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Failed to load builder configuration.',
    };
  }
}

export async function saveTenantThemeBlocks({
  tenantId,
  pageKey = 'home',
  blocks,
  templateId,
  styles,
  pageCopy,
  hiddenElements,
  elementStyles,
  branding,
  mode = 'publish',
}: {
  tenantId: string;
  pageKey?: string;
  blocks: SectionBlock[];
  templateId?: string;
  styles?: {
    primaryColor?: string;
    accentColor?: string;
    backgroundColor?: string;
  };
  pageCopy?: Record<string, Record<string, string>>;
  hiddenElements?: Record<string, boolean>;
  elementStyles?: Record<string, { color?: string; fontSize?: string; lineHeight?: string; customCss?: string }>;
  branding?: {
    storeName?: string;
    brandLogo?: string;
    favicon?: string;
    showAnnouncement?: boolean;
    announcementText?: string;
    headerLinks?: Array<{ label: string; pageKey: string }>;
    showTrackOrder?: boolean;
  };
  mode?: 'draft' | 'publish';
}) {
  const payload = await getPayload({ config: configPromise });
  const headersList = await headers();
  const { user } = await payload.auth({ headers: headersList });

  if (!user || user.role !== 'super-admin') {
    throw new Error('Unauthorized: Only Super Admin can update store builder.');
  }

  try {
    const tenant: any = await payload.findByID({
      collection: 'tenants',
      id: tenantId,
      overrideAccess: true,
    });

    const currentThemeConfig = (tenant.themeConfig as Record<string, any>) || {};
    const snapshot = {
      ...(templateId ? { templateId } : { templateId: currentThemeConfig.templateId }),
      styles: { ...(currentThemeConfig.styles || {}), ...(styles || {}) },
      pageCopy: { ...(currentThemeConfig.pageCopy || {}), ...(pageCopy || {}) },
      hiddenElements: hiddenElements ?? currentThemeConfig.hiddenElements ?? {},
      elementStyles: elementStyles ?? currentThemeConfig.elementStyles ?? {},
      pages: {
        ...(currentThemeConfig.pages || {}),
        [pageKey]: blocks,
      },
    };

    const updatedThemeConfig =
      mode === 'draft'
        ? {
            ...currentThemeConfig,
            draft: snapshot,
            lastDraftAt: new Date().toISOString(),
          }
        : {
            ...currentThemeConfig,
            ...snapshot,
            draft: null,
            lastPublishedAt: new Date().toISOString(),
          };

    const tenantUpdateData: Record<string, any> = {
      themeConfig: updatedThemeConfig,
    };

    if (mode === 'publish') {
      if (styles?.primaryColor) tenantUpdateData.primaryColor = styles.primaryColor;
      if (branding) {
        if (branding.storeName) tenantUpdateData.name = branding.storeName;
        if (branding.brandLogo !== undefined) tenantUpdateData.brandLogo = branding.brandLogo;
        if (branding.favicon !== undefined) tenantUpdateData.favicon = branding.favicon;
        if (branding.showAnnouncement !== undefined)
          tenantUpdateData.showAnnouncement = branding.showAnnouncement;
        if (branding.announcementText !== undefined)
          tenantUpdateData.announcementText = branding.announcementText;
        if (branding.headerLinks !== undefined)
          tenantUpdateData.headerLinks = branding.headerLinks;
        if (branding.showTrackOrder !== undefined)
          tenantUpdateData.showTrackOrder = branding.showTrackOrder;
      }
    }

    await payload.update({
      collection: 'tenants',
      id: tenantId,
      data: tenantUpdateData,
      overrideAccess: true,
    });

    revalidatePath(`/ctrl-hq-99/builder/${tenantId}`);
    if (mode === 'publish' && tenant.slug) {
      await revalidateTenantStorefront(tenant.slug);
    }

    return {
      success: true,
      mode,
      message:
        mode === 'draft'
          ? 'Draft saved! Not live on storefront yet.'
          : 'Theme & content published live!',
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Failed to save builder changes.',
    };
  }
}