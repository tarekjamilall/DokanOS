// src/collections/AuditLogs.ts
import type { CollectionConfig } from 'payload';

export const AuditLogs: CollectionConfig = {
  slug: 'audit-logs',
  admin: {
    useAsTitle: 'action',
    defaultColumns: ['action', 'actorEmail', 'targetLabel', 'createdAt'],
    hidden: ({ user }: any) => user?.role !== 'super-admin',
  },
  access: {
    read: ({ req: { user } }) => user?.role === 'super-admin',
    create: ({ req: { user } }) => user?.role === 'super-admin',
    update: () => false,
    delete: ({ req: { user } }) => user?.role === 'super-admin',
  },
  fields: [
    { name: 'action', type: 'text', required: true, index: true },
    { name: 'actorEmail', type: 'text', required: true },
    { name: 'targetTenant', type: 'relationship', relationTo: 'tenants', index: true },
    { name: 'targetLabel', type: 'text' },
    { name: 'details', type: 'json' },
    { name: 'ipAddress', type: 'text' },
  ],
};