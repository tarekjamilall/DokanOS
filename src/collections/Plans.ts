// src/collections/Plans.ts
import type { CollectionConfig } from 'payload';

export const Plans: CollectionConfig = {
  slug: 'plans',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'priceBDT', 'maxProducts', 'storageLimitMB', 'isActive'],
    hidden: ({ user }: any) => user?.role !== 'super-admin',
  },
  access: {
    read: () => true,
    create: ({ req: { user } }) => user?.role === 'super-admin',
    update: ({ req: { user } }) => user?.role === 'super-admin',
    delete: ({ req: { user } }) => user?.role === 'super-admin',
  },
  fields: [
    { name: 'name', type: 'text', required: true, label: 'Plan Name (e.g. Starter)' },
    { name: 'slug', type: 'text', required: true, unique: true, index: true, label: 'Plan Slug' },
    { name: 'priceBDT', type: 'number', required: true, defaultValue: 0, label: 'Price (BDT)' },
    {
      name: 'billingCycle',
      type: 'select',
      defaultValue: 'monthly',
      options: [
        { label: 'Monthly', value: 'monthly' },
        { label: 'Yearly', value: 'yearly' },
        { label: 'Lifetime', value: 'lifetime' },
      ],
    },
    { name: 'maxProducts', type: 'number', required: true, defaultValue: 50, label: 'Max Products' },
    { name: 'storageLimitMB', type: 'number', required: true, defaultValue: 250, label: 'Storage Limit (MB)' },
    { name: 'allowCustomDomain', type: 'checkbox', defaultValue: false, label: 'Allow Custom Domain' },
    { name: 'allowPremiumTemplates', type: 'checkbox', defaultValue: false, label: 'Allow Premium Templates' },
    { name: 'isPopular', type: 'checkbox', defaultValue: false, label: 'Highlight as Popular' },
    { name: 'isActive', type: 'checkbox', defaultValue: true, label: 'Active Plan' },
    { name: 'description', type: 'textarea', label: 'Short Description / Features' },
  ],
};