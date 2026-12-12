// src/globals/GlobalSettings.ts
import type { GlobalConfig } from 'payload';

export const GlobalSettings: GlobalConfig = {
  slug: 'global-settings',
  label: 'Global Platform Settings',
  access: {
    read: () => true,
    update: ({ req: { user } }) => user?.role === 'super-admin',
  },
  fields: [
    {
      name: 'broadcastNotice',
      type: 'textarea',
      label: 'Global Broadcast Notice',
      defaultValue: '',
    },
    {
      name: 'noticeActive',
      type: 'checkbox',
      label: 'Show Notice Banner on Merchant Dashboards',
      defaultValue: true,
    },
    {
      name: 'updatedBy',
      type: 'text',
      label: 'Last Updated By',
      admin: { readOnly: true },
    },
  ],
};