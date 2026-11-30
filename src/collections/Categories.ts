// src/collections/Categories.ts
import type { CollectionConfig } from 'payload';
import { revalidateTenantStorefront } from '../lib/cache/revalidate';

async function triggerCategoryRevalidation(doc: any, req: any) {
  if (!doc?.tenant) return;
  try {
    let tenantSlug = typeof doc.tenant === 'object' ? doc.tenant.slug : null;
    let customDomain = typeof doc.tenant === 'object' ? doc.tenant.customDomain : null;
    if (!tenantSlug) {
      const tenantDoc: any = await req.payload.findByID({
        collection: 'tenants',
        id: String(doc.tenant),
        overrideAccess: true,
      });
      tenantSlug = tenantDoc?.slug || null;
      customDomain = tenantDoc?.customDomain || null;
    }
    if (tenantSlug) {
      await revalidateTenantStorefront(tenantSlug, customDomain);
    }
  } catch (err) {
    console.error('Category cache revalidation error:', err);
  }
}

export const Categories: CollectionConfig = {
  slug: 'categories',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'parent', 'tenant', 'createdAt'],
  },
  access: {
    read: ({ req: { user } }) => {
      if (user?.role === 'super-admin') return true;
      if (user?.tenant) {
        const tenantId = typeof user.tenant === 'object' ? user.tenant.id : user.tenant;
        return { tenant: { equals: tenantId } };
      }
      return true;
    },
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
        await triggerCategoryRevalidation(doc, req);
        return doc;
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        await triggerCategoryRevalidation(doc, req);
        return doc;
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: 'Category Name',
      admin: { placeholder: 'e.g. Men Fashion' },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      index: true,
      label: 'Category Slug',
      admin: { placeholder: 'e.g. men-fashion' },
    },
    {
      name: 'parent',
      type: 'relationship',
      relationTo: 'categories',
      label: 'Parent Category (For Sub-categories)',
      admin: {
        description: 'Leave empty for top-level category.',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Category Description',
    },
    {
      name: 'tenant',
      type: 'relationship',
      relationTo: 'tenants',
      required: true,
      index: true,
      label: 'Merchant Store',
      admin: {
        position: 'sidebar',
      },
    },
  ],
};