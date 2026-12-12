// src/app/actions/store-provision.ts
'use server';

import { getPayload } from 'payload';
import configPromise from '@/payload.config';
import { headers } from 'next/headers';
import { THEME_REGISTRY, SectionBlock } from '@/data/templates/theme-registry';

interface CreateStoreInput {
  name: string;
  slug: string;
  rootDomain?: string;
  customDomain?: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  planId?: string;
  planRef?: string;
  selectedThemeId: string;
  customBlocks?: SectionBlock[];
}

export async function provisionNewTenantStore(input: CreateStoreInput) {
  const payload = await getPayload({ config: configPromise });
  const headersList = await headers();
  const { user } = await payload.auth({ headers: headersList });

  if (!user || user.role !== 'super-admin') {
    throw new Error('অননুমোদিত অ্যাক্সেস: শুধুমাত্র সুপার অ্যাডমিন নতুন স্টোর তৈরি করতে পারেন।');
  }

  const theme = THEME_REGISTRY[input.selectedThemeId] || THEME_REGISTRY['template-01'];
  const homeBlocks = input.customBlocks?.length ? input.customBlocks : theme.pages.home;
  const cleanEmail = input.ownerEmail.trim().toLowerCase();
  const cleanPhone = input.ownerPhone?.trim() || '';
  const cleanCustomDomain = input.customDomain
    ?.trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/+$/, '');

  const newTenant = await payload.create({
    collection: 'tenants',
    data: {
      name: input.name.trim(),
      slug: input.slug.toLowerCase().trim(),
      rootDomain: input.rootDomain?.trim().toLowerCase() || 'primewv.com',
      ...(cleanCustomDomain ? { customDomain: cleanCustomDomain } : {}),
      status: 'active',
      ...(input.planRef ? { planRef: input.planRef } : {}),
      planType: (['starter', 'business', 'enterprise', 'custom'].includes(input.planId || '')
        ? input.planId
        : 'business') as 'starter' | 'business' | 'enterprise' | 'custom',
      ownerName: input.ownerName?.trim() || input.name.trim(),
      ownerPhone: cleanPhone,
      merchantEmail: cleanEmail,
      contactPhone: cleanPhone,
      helplinePhone: cleanPhone,
      whatsappNumber: cleanPhone,
      supportPhone: cleanPhone,
      supportEmail: cleanEmail,
      primaryColor: theme.styles.primaryColor,
      themeConfig: {
        templateId: theme.id,
        activeThemeId: theme.id,
        styles: theme.styles,
        pages: {
          ...theme.pages,
          home: homeBlocks,
        },
      },
      homeBlocks,
    } as any,
    overrideAccess: true,
  });

  return {
    success: true,
    tenantId: newTenant.id,
    slug: newTenant.slug,
    message: 'স্টোর ও নির্বাচিত থিম সফলভাবে ডাটাবেসে প্রভিশন করা হয়েছে!',
  };
}