// src/collections/PlatformDomains.ts
import type { CollectionConfig } from 'payload';

export const PlatformDomains: CollectionConfig = {
  slug: 'platform-domains',
  admin: {
    useAsTitle: 'domain',
    defaultColumns: ['domain', 'isPrimary', 'isActive', 'wildcardVerified', 'createdAt'],
    hidden: ({ user }: any) => user?.role !== 'super-admin',
  },
  access: {
    read: ({ req: { user } }) => user?.role === 'super-admin',
    create: ({ req: { user } }) => user?.role === 'super-admin',
    update: ({ req: { user } }) => user?.role === 'super-admin',
    delete: ({ req: { user } }) => user?.role === 'super-admin',
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data?.domain && typeof data.domain === 'string') {
          data.domain = data.domain
            .trim()
            .toLowerCase()
            .replace(/^https?:\/\//, '')
            .replace(/^www\./, '')
            .replace(/\/+$/, '');
        }
        return data;
      },
    ],
  },
  fields: [
    {
      name: 'domain',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: 'Root Domain (e.g. myplatform.com)',
    },
    { name: 'isPrimary', type: 'checkbox', defaultValue: false, label: 'Primary Root Domain' },
    { name: 'isActive', type: 'checkbox', defaultValue: true, label: 'Active for Subdomains' },
    { name: 'wildcardVerified', type: 'checkbox', defaultValue: false, label: 'Wildcard DNS (*.domain) Verified' },
    { name: 'notes', type: 'text', label: 'DNS / Registrar Note' },
  ],
};