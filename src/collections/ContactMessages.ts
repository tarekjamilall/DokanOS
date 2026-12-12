// src/collections/ContactMessages.ts
import type { CollectionConfig } from 'payload';

const tenantScopedAccess = ({ req: { user } }: any) => {
  if (user?.role === 'super-admin') return true;
  if (user?.tenant) {
    const tenantId = typeof user.tenant === 'object' ? user.tenant.id : user.tenant;
    return { tenant: { equals: tenantId } };
  }
  return false;
};

export const ContactMessages: CollectionConfig = {
  slug: 'contact-messages',
  admin: {
    useAsTitle: 'senderName',
    defaultColumns: ['senderName', 'senderContact', 'subject', 'status', 'tenant', 'createdAt'],
  },
  access: {
    read: tenantScopedAccess,
    create: ({ req: { user } }) => user?.role === 'super-admin',
    update: tenantScopedAccess,
    delete: tenantScopedAccess,
  },
  fields: [
    { name: 'senderName', type: 'text', required: true },
    { name: 'senderContact', type: 'text', required: true },
    { name: 'subject', type: 'text', defaultValue: 'General Inquiry' },
    { name: 'message', type: 'textarea', required: true },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Unread', value: 'unread' },
        { label: 'Read', value: 'read' },
        { label: 'Replied', value: 'replied' },
      ],
      defaultValue: 'unread',
    },
    {
      name: 'tenant',
      type: 'relationship',
      relationTo: 'tenants',
      required: true,
      index: true,
    },
  ],
};