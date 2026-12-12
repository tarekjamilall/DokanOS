// src/collections/Tenants.ts
import type { CollectionConfig } from 'payload';
import { createDefaultPages } from '../lib/tenant/createDefaultPages';

const superAdminOnlyUpdate = ({ req: { user } }: any) => user?.role === 'super-admin';

export const Tenants: CollectionConfig = {
  slug: 'tenants',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'customDomain', 'status', 'planSummary', 'merchantEmail', 'createdAt'],
    hidden: ({ user }: any) => user?.role !== 'super-admin',
  },
  access: {
    read: ({ req: { user } }) => {
      if (user?.role === 'super-admin') return true;
      if (user?.tenant) {
        return {
          id: {
            equals: typeof user.tenant === 'object' ? user.tenant.id : user.tenant,
          },
        };
      }
      return false;
    },
    create: ({ req: { user } }) => user?.role === 'super-admin',
    update: ({ req: { user } }) => {
      if (user?.role === 'super-admin') return true;
      if (user?.tenant) {
        return {
          id: {
            equals: typeof user.tenant === 'object' ? user.tenant.id : user.tenant,
          },
        };
      }
      return false;
    },
    delete: ({ req: { user } }) => user?.role === 'super-admin',
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (!data) return data;

        // ১. customDomain ফাঁকা থাকলে undefined করা (যাতে unique এরর না দেয়)
        if (typeof data.customDomain === 'string') {
          const cleaned = data.customDomain
            .trim()
            .toLowerCase()
            .replace(/^https?:\/\//, '')
            .replace(/^www\./, '')
            .replace(/\/+$/, '');
          data.customDomain = cleaned ? cleaned : undefined;
        } else if (data.customDomain === null) {
          data.customDomain = undefined;
        }

        // ২. ইমেইল ফিল্ডগুলো ট্রিম ও ফাঁকা হলে undefined করা
        if (typeof data.supportEmail === 'string') {
          const cleanedSupport = data.supportEmail.trim().toLowerCase();
          data.supportEmail = cleanedSupport ? cleanedSupport : undefined;
        } else if (data.supportEmail === null) {
          data.supportEmail = undefined;
        }

        if (typeof data.contactReceivingEmail === 'string') {
          const cleanedContactEmail = data.contactReceivingEmail.trim().toLowerCase();
          data.contactReceivingEmail = cleanedContactEmail ? cleanedContactEmail : undefined;
        } else if (data.contactReceivingEmail === null) {
          data.contactReceivingEmail = undefined;
        }

        if (typeof data.merchantEmail === 'string') {
          data.merchantEmail = data.merchantEmail.trim().toLowerCase();
        }

        return data;
      },
    ],
    beforeChange: [
      async ({ data, req }) => {
        if (!data?.generatedPassword) {
          data.generatedPassword = `Store@${Math.floor(100000 + Math.random() * 900000)}`;
        }

        // ডাইনামিক প্ল্যান সিলেক্ট করা থাকলে Plans কালেকশন থেকে লিমিট নেওয়া
        if (data?.planRef && req?.payload) {
          try {
            const planDoc: any = await req.payload.findByID({
              collection: 'plans',
              id: typeof data.planRef === 'object' ? data.planRef.id : data.planRef,
              overrideAccess: true,
            });
            if (planDoc) {
              data.subscriptionPlan = {
                maxProducts: planDoc.maxProducts ?? 50,
                storageLimitMB: planDoc.storageLimitMB ?? 250,
                allowCustomDomain: Boolean(planDoc.allowCustomDomain),
                allowPremiumTemplates: Boolean(planDoc.allowPremiumTemplates),
              };
              const storageText =
                planDoc.storageLimitMB >= 1024
                  ? `${(planDoc.storageLimitMB / 1024).toFixed(1)}GB`
                  : `${planDoc.storageLimitMB}MB`;
              data.planSummary = `${planDoc.name} (${planDoc.maxProducts} Prods, ${storageText})`;
              return data;
            }
          } catch {
            // fallback below
          }
        }

        if (data?.planType === 'starter') {
          data.subscriptionPlan = { maxProducts: 50, storageLimitMB: 250, allowCustomDomain: false, allowPremiumTemplates: false };
          data.planSummary = 'Starter (50 Prods, 250MB)';
        } else if (data?.planType === 'business') {
          data.subscriptionPlan = { maxProducts: 500, storageLimitMB: 2048, allowCustomDomain: true, allowPremiumTemplates: false };
          data.planSummary = 'Business (500 Prods, 2GB)';
        } else if (data?.planType === 'enterprise') {
          data.subscriptionPlan = { maxProducts: 999999, storageLimitMB: 10240, allowCustomDomain: true, allowPremiumTemplates: true };
          data.planSummary = 'Enterprise (Unlimited, 10GB)';
        } else if (data?.planType === 'custom') {
          const prods = data?.subscriptionPlan?.maxProducts ?? 0;
          const storageMB = data?.subscriptionPlan?.storageLimitMB ?? 0;
          const storageText = storageMB >= 1024 ? `${(storageMB / 1024).toFixed(1)}GB` : `${storageMB}MB`;
          data.planSummary = `Custom (${prods} Prods, ${storageText})`;
        }

        return data;
      },
    ],
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation === 'create' && doc.merchantEmail && doc.generatedPassword) {
          try {
            const existingUsers = await req.payload.find({
              collection: 'users',
              where: { email: { equals: doc.merchantEmail } },
            });

            if (existingUsers.docs.length === 0) {
              await req.payload.create({
                collection: 'users',
                data: {
                  email: doc.merchantEmail,
                  password: doc.generatedPassword,
                  role: 'tenant-admin',
                  tenant: doc.id,
                },
              });
            }
          } catch (error) {
            console.error('Error auto-creating merchant user:', error);
          }
        }

        if (operation === 'create' && doc.id) {
          try {
            await createDefaultPages({
              payload: req.payload,
              tenantId: doc.id,
              storeName: doc.name || 'আমাদের শপ',
              supportPhone: doc.contactPhone || '01700000000',
              supportEmail: doc.merchantEmail || 'support@example.com',
            });
          } catch (err) {
            console.error('Error seeding default pages:', err);
          }
        }
      },
    ],
  },
  fields: [
    {
      name: 'themeConfig',
      type: 'json',
    },
    {
      name: 'planSummary',
      type: 'text',
      label: 'Selected Plan Summary',
      admin: { readOnly: true },
      access: { update: superAdminOnlyUpdate },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Store Details & Custom Domain',
          fields: [
            { name: 'name', type: 'text', required: true, label: 'Store / Brand Name' },
            { name: 'slug', type: 'text', required: true, unique: true, label: 'Subdomain Slug' },
            { name: 'rootDomain', type: 'text', defaultValue: 'primewv.com', label: 'Platform Root Domain' },
            {
              name: 'customDomain',
              type: 'text',
              index: true,
              label: 'Custom Domain (Optional, e.g. mybrand.com)',
              validate: async (val: any, { req, id }: any) => {
                if (!val || typeof val !== 'string' || !val.trim()) return true;
                const clean = val
                  .trim()
                  .toLowerCase()
                  .replace(/^https?:\/\//, '')
                  .replace(/^www\./, '')
                  .replace(/\/+$/, '');
                if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(clean)) {
                  return 'সঠিক ডোমেইন নাম লিখুন (যেমন: mybrand.com)';
                }
                if (req?.payload) {
                  const existing = await req.payload.find({
                    collection: 'tenants',
                    where: {
                      and: [
                        { customDomain: { equals: clean } },
                        ...(id ? [{ id: { not_equals: id } }] : []),
                      ],
                    },
                    limit: 1,
                    overrideAccess: true,
                  });
                  if (existing.docs.length > 0) {
                    return 'এই কাস্টম ডোমেইনটি ইতিমধ্যে অন্য স্টোরে ব্যবহৃত হচ্ছে।';
                  }
                }
                return true;
              },
            },
            { name: 'domainVerified', type: 'checkbox', defaultValue: false, label: 'Custom Domain DNS Verified' },
            {
              type: 'row',
              fields: [
                { name: 'merchantEmail', type: 'email', required: true, label: 'Merchant Owner Email' },
                { name: 'contactPhone', type: 'text', label: 'Merchant Mobile Number' },
              ],
            },
            {
              name: 'generatedPassword',
              type: 'text',
              label: 'Merchant Initial Password',
              defaultValue: () => `Store@${Math.floor(100000 + Math.random() * 900000)}`,
              access: { update: superAdminOnlyUpdate },
            },
          ],
        },
        {
          label: 'Branding, Pixels & Theme Settings',
          fields: [
            { name: 'brandLogo', type: 'text', label: 'Store Logo Image URL' },
            { name: 'favicon', type: 'text', label: 'Store Favicon Image URL' },
            { name: 'primaryColor', type: 'text', defaultValue: '#4f46e5', label: 'Store Primary Theme Color (Hex Code)' },
            { name: 'showAnnouncement', type: 'checkbox', defaultValue: true, label: 'Show Announcement Bar' },
            { name: 'announcementText', type: 'text', defaultValue: '🎉 ক্যাশ অন ডেলিভারি (COD) সুবিধা উপলব্ধ | সারা বাংলাদেশে দ্রুত ডেলিভারি', label: 'Announcement Text' },
            { name: 'announcementBg', type: 'text', defaultValue: '#0f172a', label: 'Announcement Bar BG Color' },
            { name: 'announcementTextColor', type: 'text', defaultValue: '#ffffff', label: 'Announcement Bar Text Color' },
            { name: 'helplinePhone', type: 'text', label: 'Helpline / WhatsApp Phone' },
            { name: 'whatsappNumber', type: 'text', label: 'WhatsApp Live Chat Phone' },
            { name: 'stickyHeader', type: 'checkbox', defaultValue: true, label: 'Sticky Header Navbar' },
            { name: 'footerAboutText', type: 'textarea', label: 'Footer Short About Text' },
            { name: 'supportPhone', type: 'text', label: 'Support Phone' },
            {
              name: 'supportEmail',
              type: 'text',
              label: 'Support Email (Optional)',
              validate: (val: any) => {
                if (!val || typeof val !== 'string' || !val.trim()) return true;
                return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())
                  ? true
                  : 'সঠিক ইমেইল অ্যাড্রেস লিখুন অথবা ফাঁকা রাখুন।';
              },
            },
            {
              name: 'contactReceivingEmail',
              type: 'text',
              label: 'Contact Form Receiving Email (Optional)',
              validate: (val: any) => {
                if (!val || typeof val !== 'string' || !val.trim()) return true;
                return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())
                  ? true
                  : 'সঠিক ইমেইল অ্যাড্রেস লিখুন অথবা ফাঁকা রাখুন।';
              },
            },
            { name: 'address', type: 'text', label: 'Store Address' },
            { name: 'copyrightText', type: 'text', label: 'Footer Copyright Text' },
            { name: 'facebookUrl', type: 'text', label: 'Facebook Page URL' },
            { name: 'instagramUrl', type: 'text', label: 'Instagram Profile URL' },
            { name: 'youtubeUrl', type: 'text', label: 'YouTube Channel URL' },
            { name: 'showTrustBadges', type: 'checkbox', defaultValue: true, label: 'Show Trust Badges' },
            { name: 'maintenanceMode', type: 'checkbox', defaultValue: false, label: 'Maintenance Mode (Storefront Offline)' },
            { name: 'showTrackOrder', type: 'checkbox', defaultValue: true, label: 'Show Track Order Page' },
            { name: 'customCss', type: 'textarea', label: 'Custom CSS Styles' },
            { name: 'customScripts', type: 'textarea', label: 'Custom Header Scripts' },
            { name: 'metaPixelId', type: 'text', label: 'Meta (Facebook) Pixel ID' },
            { name: 'facebookCapiToken', type: 'text', label: 'Facebook Conversion API (CAPI) Token' },
            { name: 'gtmContainerId', type: 'text', label: 'Google Tag Manager Container ID' },
            { name: 'ga4MeasurementId', type: 'text', label: 'Google Analytics 4 Measurement ID' },
            {
              name: 'apiTokens',
              type: 'json',
              label: 'API Secret Tokens',
              access: { update: superAdminOnlyUpdate },
            },
            { name: 'headerLinks', type: 'json', label: 'Header Navigation Links' },
            { name: 'productTags', type: 'json', label: 'Product Tags' },
            { name: 'productAttributes', type: 'json', label: 'Product Attributes' },
            { name: 'headerFooterConfig', type: 'json', label: 'Header & Footer Config' },
            { name: 'shippingZones', type: 'json', label: 'Delivery & Shipping Zones' },
            { name: 'paymentMethods', type: 'json', label: 'Store Payment Methods (COD / MFS)' },
          ],
        },
        {
          label: 'Plan & Quotas',
          fields: [
            {
              name: 'planRef',
              type: 'relationship',
              relationTo: 'plans',
              label: 'Dynamic Subscription Plan',
              access: { update: superAdminOnlyUpdate },
            },
            {
              name: 'planType',
              type: 'select',
              options: [
                { label: 'Starter Plan (50 Products, 250MB)', value: 'starter' },
                { label: 'Business Plan (500 Products, 2GB)', value: 'business' },
                { label: 'Enterprise Plan (Unlimited, 10GB)', value: 'enterprise' },
                { label: 'Custom Plan (Manual Override)', value: 'custom' },
              ],
              defaultValue: 'starter',
              required: true,
              access: { update: superAdminOnlyUpdate },
            },
            {
              name: 'subscriptionPlan',
              type: 'group',
              admin: { condition: (data) => data?.planType === 'custom' },
              access: { update: superAdminOnlyUpdate },
              fields: [
                { name: 'maxProducts', type: 'number', defaultValue: 50 },
                { name: 'storageLimitMB', type: 'number', defaultValue: 250 },
                { name: 'allowCustomDomain', type: 'checkbox', defaultValue: false },
                { name: 'allowPremiumTemplates', type: 'checkbox', defaultValue: false },
              ],
            },
            {
              name: 'manualAccessUntil',
              type: 'date',
              label: 'Manual Access Override Until (Without Plan)',
              access: { update: superAdminOnlyUpdate },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'expiryDate',
                  type: 'date',
                  label: 'Subscription Expiry Date',
                  access: { update: superAdminOnlyUpdate },
                },
                {
                  name: 'gracePeriodDays',
                  type: 'number',
                  defaultValue: 3,
                  label: 'Grace Period (Days)',
                  access: { update: superAdminOnlyUpdate },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'customBillingAmount',
                  type: 'number',
                  label: 'Custom Billing Amount (BDT)',
                  access: { update: superAdminOnlyUpdate },
                },
                {
                  name: 'customBillingNote',
                  type: 'text',
                  label: 'Custom Billing Note',
                  access: { update: superAdminOnlyUpdate },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'paidAmount',
                  type: 'number',
                  defaultValue: 0,
                  label: 'Total Paid (BDT)',
                  access: { update: superAdminOnlyUpdate },
                },
                {
                  name: 'dueAmount',
                  type: 'number',
                  defaultValue: 0,
                  label: 'Total Due (BDT)',
                  access: { update: superAdminOnlyUpdate },
                },
              ],
            },
            {
              name: 'billingHistory',
              type: 'json',
              label: 'Billing & Payment Ledger',
              access: { update: superAdminOnlyUpdate },
            },
          ],
        },
      ],
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Free Trial', value: 'trial' },
        { label: 'Suspended', value: 'suspended' },
        { label: 'Expired', value: 'expired' },
      ],
      defaultValue: 'active',
      admin: { position: 'sidebar' },
      access: { update: superAdminOnlyUpdate },
    },
    {
      name: 'customLimits',
      type: 'group',
      access: { update: superAdminOnlyUpdate },
      fields: [
        { name: 'productLimit', type: 'number' },
        { name: 'storageLimitMB', type: 'number' },
      ],
    },
    {
      name: 'metrics',
      type: 'group',
      admin: { position: 'sidebar' },
      access: { update: superAdminOnlyUpdate },
      fields: [
        { name: 'productCount', type: 'number', defaultValue: 0 },
        { name: 'orderCount', type: 'number', defaultValue: 0 },
        { name: 'revenueBDT', type: 'number', defaultValue: 0 },
        { name: 'storageMB', type: 'number', defaultValue: 0 },
        { name: 'lastSyncedAt', type: 'date' },
      ],
    },
  ],
};