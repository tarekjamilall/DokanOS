// src/lib/tenant/syncTenantMetrics.ts
import type { BasePayload } from 'payload';

type MetricScope = 'products' | 'orders' | 'media' | 'all';

const EXCLUDED_ORDER_STATUSES = ['cancelled', 'refunded', 'failed'];

export async function syncTenantMetrics(
  payload: BasePayload,
  tenantRef: any,
  scope: MetricScope = 'all'
): Promise<void> {
  const tenantId = typeof tenantRef === 'object' ? tenantRef?.id : tenantRef;
  if (!tenantId) return;

  try {
    const tenantDoc: any = await payload.findByID({
      collection: 'tenants',
      id: String(tenantId),
      depth: 0,
      overrideAccess: true,
    });

    if (!tenantDoc) return;

    const nextMetrics = {
      productCount: Number(tenantDoc.metrics?.productCount) || 0,
      orderCount: Number(tenantDoc.metrics?.orderCount) || 0,
      revenueBDT: Number(tenantDoc.metrics?.revenueBDT) || 0,
      storageMB: Number(tenantDoc.metrics?.storageMB) || 0,
      lastSyncedAt: new Date().toISOString(),
    };

    if (scope === 'products' || scope === 'all') {
      const countRes = await payload.count({
        collection: 'products',
        where: { tenant: { equals: tenantId } },
        overrideAccess: true,
      });
      nextMetrics.productCount = countRes.totalDocs || 0;
    }

    if (scope === 'orders' || scope === 'all') {
      const ordersRes = await payload.find({
        collection: 'orders',
        where: { tenant: { equals: tenantId } },
        limit: 5000,
        depth: 0,
        overrideAccess: true,
      });
      const orders = ordersRes.docs || [];
      nextMetrics.orderCount = orders.length;
      nextMetrics.revenueBDT = orders.reduce((sum: number, o: any) => {
        if (EXCLUDED_ORDER_STATUSES.includes(o.orderStatus)) return sum;
        return sum + (Number(o.grandTotal) || 0);
      }, 0);
    }

    if (scope === 'media' || scope === 'all') {
      const mediaRes = await payload.find({
        collection: 'media',
        where: { tenant: { equals: tenantId } },
        limit: 5000,
        depth: 0,
        overrideAccess: true,
      });
      const totalBytes = (mediaRes.docs || []).reduce(
        (sum: number, m: any) => sum + (Number(m.filesize ?? m.fileSize) || 0),
        0
      );
      nextMetrics.storageMB = Number((totalBytes / (1024 * 1024)).toFixed(2));
    }

    await payload.update({
      collection: 'tenants',
      id: String(tenantId),
      data: {
        metrics: nextMetrics,
      } as any,
      overrideAccess: true,
    });
  } catch (err) {
    console.error(`Failed to sync metrics for tenant ${tenantId}:`, err);
  }
}