// src/collections/Customers.ts
import type { CollectionConfig } from 'payload';

export const Customers: CollectionConfig = {
  slug: 'customers',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'phone', 'email', 'tenant', 'createdAt'],
  },
  access: {
    read: ({ req: { user } }) => {
      if (user?.role === 'super-admin') return true;
      if (user?.tenant) {
        const tenantId = typeof user.tenant === 'object' ? user.tenant.id : user.tenant;
        return { tenant: { equals: tenantId } };
      }
      return false;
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
    delete: ({ req: { user } }) => user?.role === 'super-admin',
  },
  fields: [
    { name: 'name', type: 'text', required: true, label: 'Customer Name' },
    { name: 'phone', type: 'text', required: true, index: true, label: 'Phone Number' },
    { name: 'email', type: 'email', index: true, label: 'Email (Optional)' },
    { name: 'passwordHash', type: 'text', required: true, admin: { hidden: true } },
    {
      name: 'tenant',
      type: 'relationship',
      relationTo: 'tenants',
      required: true,
      index: true,
      label: 'Merchant Store',
    },
    {
      name: 'addresses',
      type: 'array',
      label: 'Saved Delivery Addresses',
      fields: [
        { name: 'label', type: 'text', defaultValue: 'Home' },
        { name: 'fullAddress', type: 'textarea', required: true },
        { name: 'area', type: 'text' },
        { name: 'isDefault', type: 'checkbox', defaultValue: false },
      ],
    },
    { name: 'resetToken', type: 'text', admin: { hidden: true } },
    { name: 'resetTokenExpires', type: 'date', admin: { hidden: true } },
    { name: 'isActive', type: 'checkbox', defaultValue: true },
  ],
};