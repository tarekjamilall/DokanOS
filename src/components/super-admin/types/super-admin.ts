// src/components/super-admin/types/super-admin.ts

export type StoreStatus = 'active' | 'trial' | 'suspended' | 'expired';

export interface BillingHistoryEntry {
  id: string;
  date: string;
  amount: number;
  note: string;
  recordedBy: string;
}

export interface StoreTenant {
  id: string;
  name: string;
  slug: string;
  rootDomain?: string;
  customDomain?: string;
  domainVerified?: boolean;
  owner?: {
    name?: string;
    email?: string;
    phone?: string;
  };
  ownerName?: string;
  ownerEmail?: string;
  merchantEmail?: string;
  contactPhone?: string;
  plan?: string | { name?: string };
  planType?: string;
  planSummary?: string;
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
  expiryDate?: string;
  gracePeriodDays?: number;
  paidAmount?: number;
  dueAmount?: number;
  billingHistory?: BillingHistoryEntry[];
  metrics?: {
    productCount?: number;
    orderCount?: number;
    revenueBDT?: number;
    storageMB?: number;
  };
  customLimits?: {
    productLimit?: number;
    storageLimitMB?: number;
  };
  subscriptionPlan?: {
    maxProducts?: number;
    storageLimitMB?: number;
    allowCustomDomain?: boolean;
    allowPremiumTemplates?: boolean;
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

export interface AuditLogEntry {
  id: string;
  action: string;
  actorEmail: string;
  targetLabel?: string;
  details?: Record<string, any>;
  createdAt: string;
}