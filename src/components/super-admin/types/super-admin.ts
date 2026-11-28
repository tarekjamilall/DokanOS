// src/components/super-admin/types/super-admin.ts

export type StoreStatus = 'active' | 'trial' | 'suspended' | 'expired';

export interface StoreTenant {
  id: string;
  name: string;
  slug: string;
  owner?: {
    name?: string;
    email?: string;
    phone?: string;
  };
  ownerName?: string;
  ownerEmail?: string;
  plan?: string | { name?: string };
  status: StoreStatus;
  theme?: string;
  productCount?: number;
  productLimit?: number;
  storageMB?: number;
  storageLimitMB?: number;
  revenueBDT?: number;
  orderCount?: number;
  category?: string;
  createdAt?: string;
  expiresAt?: string;
  metrics?: {
    productCount?: number;
    revenueBDT?: number;
  };
  customLimits?: {
    productLimit?: number;
    storageLimitMB?: number;
  };
  [key: string]: any;
}

export interface SystemNotification {
  id: string;
  text: string;
  type: 'warning' | 'danger' | 'success' | 'info';
  time: string;
  [key: string]: any;
}