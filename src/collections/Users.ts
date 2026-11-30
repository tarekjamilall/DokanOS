// src/collections/Users.ts
import type { CollectionConfig } from 'payload';

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'role', 'tenant', 'createdAt'],
    hidden: ({ user }: any) => user?.role !== 'super-admin',
  },
  auth: true,
  access: {
    admin: ({ req: { user } }) => user?.role === 'super-admin',
    create: ({ req: { user } }) => user?.role === 'super-admin',
    read: ({ req: { user } }) => {
      if (user?.role === 'super-admin') return true;
      if (user?.id) return { id: { equals: user.id } };
      return false;
    },
    update: ({ req: { user } }) => {
      if (user?.role === 'super-admin') return true;
      if (user?.id) return { id: { equals: user.id } };
      return false;
    },
    delete: ({ req: { user } }) => user?.role === 'super-admin',
  },
  fields: [
    {
      name: 'role',
      type: 'select',
      options: [
        { label: 'Super Admin (Platform Owner)', value: 'super-admin' },
        { label: 'Merchant Admin (Tenant Owner)', value: 'tenant-admin' },
      ],
      defaultValue: 'tenant-admin',
      required: true,
      label: 'User Role',
      access: {
        update: ({ req: { user } }) => user?.role === 'super-admin',
      },
    },
    {
      name: 'tenant',
      type: 'relationship',
      relationTo: 'tenants',
      label: 'Assigned Merchant Tenant',
      access: {
        update: ({ req: { user } }) => user?.role === 'super-admin',
      },
      admin: {
        condition: (data) => data?.role === 'tenant-admin',
        description: 'Which store this merchant has access to manage.',
      },
    },
  ],
};