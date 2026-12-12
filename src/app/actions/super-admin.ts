// src/app/actions/super-admin.ts
'use server';

import { getPayload } from 'payload';
import configPromise from '@/payload.config';
import { headers } from 'next/headers';
import dns from 'node:dns/promises';
import { syncTenantMetrics } from '@/lib/tenant/syncTenantMetrics';

async function requireSuperAdmin() {
  const payload = await getPayload({ config: configPromise });
  const headersList = await headers();
  const { user } = await payload.auth({ headers: headersList });

  if (!user || user.role !== 'super-admin') {
    throw new Error('Unauthorized access: Super Admin privileges required.');
  }
  return { payload, user };
}

async function writeAuditLog(
  payload: any,
  entry: {
    action: string;
    actorEmail: string;
    targetTenantId?: string;
    targetLabel?: string;
    details?: Record<string, any>;
  }
) {
  try {
    await payload.create({
      collection: 'audit-logs',
      data: {
        action: entry.action,
        actorEmail: entry.actorEmail,
        ...(entry.targetTenantId ? { targetTenant: entry.targetTenantId } : {}),
        ...(entry.targetLabel ? { targetLabel: entry.targetLabel } : {}),
        ...(entry.details ? { details: entry.details } : {}),
      },
      overrideAccess: true,
    });
  } catch (err) {
    console.error('Audit log write failed:', err);
  }
}

export async function getSuperAdminDashboardData() {
  const { payload } = await requireSuperAdmin();

  const tenantsResult = await payload.find({
    collection: 'tenants',
    depth: 2,
    limit: 200,
    sort: '-createdAt',
    overrideAccess: true,
  });

  const stores = tenantsResult.docs || [];

  const totalStores = stores.length;
  const activeStores = stores.filter((s: any) => s.status === 'active').length;
  const expiredStores = stores.filter((s: any) => s.status === 'expired').length;
  const suspendedStores = stores.filter((s: any) => s.status === 'suspended').length;

  const totalRevenue = stores.reduce((sum: number, s: any) => sum + (Number(s.metrics?.revenueBDT) || 0), 0);
  const totalProducts = stores.reduce((sum: number, s: any) => sum + (Number(s.metrics?.productCount) || 0), 0);
  const totalOrders = stores.reduce((sum: number, s: any) => sum + (Number(s.metrics?.orderCount) || 0), 0);

  const systemAlerts = [];
  for (const store of stores as any[]) {
    const pCount = store.metrics?.productCount || 0;
    const pLimit = store.customLimits?.productLimit || store.subscriptionPlan?.maxProducts || 500;
    const ratio = pLimit > 0 ? pCount / pLimit : 0;

    if (ratio >= 0.9) {
      systemAlerts.push({
        id: `alert_quota_${store.id}`,
        text: `${store.name} has used ${Math.round(ratio * 100)}% of product quota (${pCount}/${pLimit})`,
        type: 'warning' as const,
        time: 'Resource Warning',
      });
    }
    if (store.status === 'expired') {
      systemAlerts.push({
        id: `alert_exp_${store.id}`,
        text: `${store.name} subscription has expired. Renewal required.`,
        type: 'danger' as const,
        time: 'Billing Alert',
      });
    }
  }

  return {
    stores,
    kpi: {
      totalStores,
      activeStores,
      expiredStores,
      suspendedStores,
      totalRevenue,
      totalProducts,
      totalOrders,
    },
    systemAlerts,
  };
}

export async function toggleTenantStatusAction(tenantId: string, currentStatus: string) {
  const nextStatus = currentStatus === 'active' ? 'suspended' : 'active';
  return updateTenantStatusAction(tenantId, nextStatus);
}

export async function updateTenantStatusAction(
  tenantId: string,
  nextStatus: 'active' | 'trial' | 'suspended' | 'expired'
) {
  const { payload, user } = await requireSuperAdmin();

  const updated: any = await payload.update({
    collection: 'tenants',
    id: tenantId,
    data: { status: nextStatus as any },
    overrideAccess: true,
  });

  await writeAuditLog(payload, {
    action: `TENANT_STATUS_${nextStatus.toUpperCase()}`,
    actorEmail: String(user.email),
    targetTenantId: tenantId,
    targetLabel: updated?.name || tenantId,
    details: { status: nextStatus },
  });

  return { success: true, updated };
}

export async function updateTenantProductLimitAction(
  tenantId: string,
  newLimit: number,
  expiryDate?: string,
  gracePeriodDays?: number,
  storageLimitMB?: number
) {
  const { payload, user } = await requireSuperAdmin();

  const existing: any = await payload.findByID({
    collection: 'tenants',
    id: tenantId,
    depth: 0,
    overrideAccess: true,
  });

  const numericLimit = Math.max(1, Math.floor(Number(newLimit) || 50));
  const numericStorage =
    storageLimitMB !== undefined
      ? Math.max(50, Math.floor(Number(storageLimitMB) || 250))
      : existing?.customLimits?.storageLimitMB;

  const updateData: any = {
    customLimits: {
      ...(existing?.customLimits || {}),
      productLimit: numericLimit,
      ...(numericStorage !== undefined ? { storageLimitMB: numericStorage } : {}),
    },
  };
  if (expiryDate) {
    updateData.expiryDate = expiryDate;
  }
  if (gracePeriodDays !== undefined) {
    updateData.gracePeriodDays = Math.max(0, Math.floor(Number(gracePeriodDays) || 3));
  }

  const updated: any = await payload.update({
    collection: 'tenants',
    id: tenantId,
    data: updateData,
    overrideAccess: true,
  });

  await writeAuditLog(payload, {
    action: 'TENANT_LIMIT_EXPIRY_UPDATED',
    actorEmail: String(user.email),
    targetTenantId: tenantId,
    targetLabel: updated?.name || tenantId,
    details: { productLimit: numericLimit, storageLimitMB: numericStorage, expiryDate, gracePeriodDays },
  });

  return { success: true, updated };
}

export async function recordTenantPaymentAction(
  tenantId: string,
  input: {
    paidDelta: number;
    dueAmount: number;
    note: string;
    newExpiryDate?: string;
  }
) {
  const { payload, user } = await requireSuperAdmin();

  const tenant: any = await payload.findByID({
    collection: 'tenants',
    id: tenantId,
    overrideAccess: true,
  });

  if (!tenant) {
    throw new Error('Tenant not found.');
  }

  const prevPaid = Number(tenant.paidAmount) || 0;
  const paidDelta = Math.max(0, Number(input.paidDelta) || 0);
  const nextPaid = prevPaid + paidDelta;
  const nextDue = Math.max(0, Number(input.dueAmount) || 0);

  const history = Array.isArray(tenant.billingHistory) ? tenant.billingHistory : [];
  const newEntry = {
    id: `pay_${Date.now()}`,
    date: new Date().toISOString(),
    amount: paidDelta,
    note: String(input.note || 'Subscription Payment').trim(),
    recordedBy: String(user.email),
  };

  const updated: any = await payload.update({
    collection: 'tenants',
    id: tenantId,
    data: {
      paidAmount: nextPaid,
      dueAmount: nextDue,
      billingHistory: [newEntry, ...history],
      ...(input.newExpiryDate ? { expiryDate: input.newExpiryDate } : {}),
    } as any,
    overrideAccess: true,
  });

  await writeAuditLog(payload, {
    action: 'TENANT_PAYMENT_RECORDED',
    actorEmail: String(user.email),
    targetTenantId: tenantId,
    targetLabel: tenant.name,
    details: { paidDelta, totalPaid: nextPaid, dueAmount: nextDue, note: newEntry.note },
  });

  return { success: true, updated };
}

export async function verifyTenantDnsAction(tenantId: string) {
  const { payload, user } = await requireSuperAdmin();

  const tenant: any = await payload.findByID({
    collection: 'tenants',
    id: tenantId,
    overrideAccess: true,
  });

  if (!tenant?.customDomain) {
    return { success: false, verified: false, message: 'No custom domain configured for this store.' };
  }

  const domain = String(tenant.customDomain).trim().toLowerCase();
  let verified = false;
  let resolvedRecords: string[] = [];

  try {
    const aRecords = await dns.resolve4(domain).catch(() => []);
    const cnameRecords = await dns.resolveCname(domain).catch(() => []);
    resolvedRecords = [...aRecords, ...cnameRecords];
    verified = resolvedRecords.length > 0;
  } catch {
    verified = false;
  }

  await payload.update({
    collection: 'tenants',
    id: tenantId,
    data: { domainVerified: verified } as any,
    overrideAccess: true,
  });

  await writeAuditLog(payload, {
    action: 'TENANT_DNS_VERIFIED',
    actorEmail: String(user.email),
    targetTenantId: tenantId,
    targetLabel: domain,
    details: { verified, resolvedRecords },
  });

  return {
    success: true,
    verified,
    records: resolvedRecords,
    message: verified
      ? `DNS verified for ${domain} (${resolvedRecords.join(', ')})`
      : `Could not resolve A/CNAME records for ${domain} yet.`,
  };
}

export async function getAuditLogsAction() {
  const { payload } = await requireSuperAdmin();
  const res = await payload.find({
    collection: 'audit-logs',
    limit: 100,
    sort: '-createdAt',
    overrideAccess: true,
  });
  return res.docs || [];
}

export async function syncAllTenantsMetricsAction() {
  const { payload, user } = await requireSuperAdmin();

  const tenants = await payload.find({
    collection: 'tenants',
    limit: 200,
    depth: 0,
    overrideAccess: true,
  });

  for (const t of tenants.docs) {
    await syncTenantMetrics(payload, t.id, 'all');
  }

  // সিঙ্ক শেষ হওয়ার পর আপডেটেড স্টোর লিস্ট রিটার্ন করা (রিফ্রেশ ছাড়া UI আপডেটের জন্য)
  const freshTenants = await payload.find({
    collection: 'tenants',
    depth: 2,
    limit: 200,
    sort: '-createdAt',
    overrideAccess: true,
  });

  await writeAuditLog(payload, {
    action: 'MANUAL_METRICS_SYNC',
    actorEmail: String(user.email),
    targetLabel: `Synced ${tenants.docs.length} stores`,
  });

  return {
    success: true,
    count: tenants.docs.length,
    stores: freshTenants.docs || [],
  };
}

  