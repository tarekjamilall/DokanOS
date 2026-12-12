// src/collections/Media.ts
import type { CollectionConfig } from 'payload';
import { syncTenantMetrics } from '../lib/tenant/syncTenantMetrics';

export const Media: CollectionConfig = {
  slug: 'media',
  upload: {
    // staticDir সরিয়ে রিমোট ক্লাউড স্টোরেজ ব্যবহারের উপযোগী করা হয়েছে (SVG XSS বন্ধ)
    adminThumbnail: 'card',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'],
  },
  admin: {
    useAsTitle: 'alt',
    defaultColumns: ['alt', 'mediaType', 'fileSize', 'tenant', 'createdAt'],
  },
  access: {
    read: () => true, // পাবলিক সিডিএন রিড অ্যাকসেস
    create: ({ req: { user } }) => Boolean(user?.role === 'super-admin' || user?.tenant),
    update: ({ req: { user } }) => {
      if (user?.role === 'super-admin') return true;
      if (user?.tenant) {
        const tenantId = typeof user.tenant === 'object' ? user.tenant.id : user.tenant;
        return { tenant: { equals: tenantId } };
      }
      return false;
    },
    delete: ({ req: { user } }) => {
      if (user?.role === 'super-admin') return true;
      if (user?.tenant) {
        const tenantId = typeof user.tenant === 'object' ? user.tenant.id : user.tenant;
        return { tenant: { equals: tenantId } };
      }
      return false;
    },
  },
  hooks: {
    beforeChange: [
      ({ data, req }) => {
        if (req.user && req.user.role === 'tenant-admin' && req.user.tenant) {
          data.tenant = typeof req.user.tenant === 'object' ? req.user.tenant.id : req.user.tenant;
        }
        return data;
      },
    ],
    afterChange: [
      async ({ doc, req }) => {
        if (doc?.tenant) {
          await syncTenantMetrics(req.payload, doc.tenant, 'media');
        }
        return doc;
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        if (doc?.tenant) {
          await syncTenantMetrics(req.payload, doc.tenant, 'media');
        }
        return doc;
      },
    ],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      label: 'Alt Text (SEO এর জন্য আবশ্যক)',
    },
    {
      name: 'caption',
      type: 'text',
      label: 'ইমেজ ক্যাশন / বিবরণ',
    },
    {
      name: 'mediaType',
      type: 'select',
      required: true,
      defaultValue: 'image',
      options: [
        { label: 'ইমেজ (Uploaded Image)', value: 'image' },
        { label: 'ভিডিও (Embedded Video)', value: 'video' },
      ],
      label: 'মিডিয়া ধরন',
    },
    {
      name: 'videoUrl',
      type: 'text',
      admin: {
        condition: (data) => data?.mediaType === 'video',
      },
      label: 'ইউটিউব / ভিমিও ভিডিও URL',
    },
    {
      name: 'videoPlatform',
      type: 'select',
      admin: {
        condition: (data) => data?.mediaType === 'video',
      },
      options: [
        { label: 'YouTube', value: 'youtube' },
        { label: 'Vimeo', value: 'vimeo' },
      ],
      label: 'ভিডিও প্ল্যাটফর্ম',
    },
    {
      name: 'fileSize',
      type: 'number',
      label: 'ফাইল সাইজ (Bytes)',
    },
    {
      name: 'mimeType',
      type: 'text',
      label: 'MIME Type (e.g. image/webp)',
    },
    {
      name: 'tenant',
      type: 'relationship',
      relationTo: 'tenants',
      required: true,
      index: true,
      admin: {
        position: 'sidebar',
      },
      label: 'স্টোর / টেন্যান্ট',
    },
  ],
};