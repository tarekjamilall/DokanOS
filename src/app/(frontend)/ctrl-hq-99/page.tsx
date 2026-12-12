// src/app/(frontend)/ctrl-hq-99/page.tsx
import { Metadata } from 'next';
import { getPayload } from 'payload';
import configPromise from '../../../payload.config';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import SuperAdminAppShell from '@/components/super-admin/SuperAdminAppShell';

export const metadata: Metadata = {
  title: 'HQ Control Room | DokanOS Core',
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = 'force-dynamic';

export default async function SuperAdminHQPage() {
  const payload = await getPayload({ config: configPromise });
  const headersList = await headers();

  const { user } = await payload.auth({ headers: headersList });

  if (!user || user.role !== 'super-admin') {
    redirect('/hq-vault-88');
  }

  // শুধুমাত্র Tenants কালেকশন থেকেই প্রস্তুত metrics পড়া হচ্ছে (Zero Collection Scan)
  const tenantsResult = await payload.find({
    collection: 'tenants',
    depth: 1,
    limit: 200,
    sort: '-createdAt',
    overrideAccess: true,
  });

  const enrichedTenants = (tenantsResult.docs || []).map((t: any) => {
    const productCount = Number(t.metrics?.productCount) || 0;
    const orderCount = Number(t.metrics?.orderCount) || 0;
    const revenueBDT = Number(t.metrics?.revenueBDT) || 0;
    const storageMB = Number(t.metrics?.storageMB) || 0;
    const productLimit = t.customLimits?.productLimit || t.subscriptionPlan?.maxProducts || 50;
    const storageLimitMB = t.customLimits?.storageLimitMB || t.subscriptionPlan?.storageLimitMB || 250;

    return {
      ...t,
      ownerName: t.ownerName || t.name || 'Merchant',
      ownerEmail: t.merchantEmail || '',
      plan: t.planSummary || (typeof t.planRef === 'object' ? t.planRef?.name : t.planType) || 'Starter',
      expiresAt: t.expiryDate || t.manualAccessUntil || null,
      productCount,
      orderCount,
      revenueBDT,
      storageMB,
      productLimit,
      storageLimitMB,
      metrics: {
        productCount,
        orderCount,
        revenueBDT,
        storageMB,
        lastSyncedAt: t.metrics?.lastSyncedAt || null,
      },
    };
  });

  return (
    <div className="min-h-screen bg-[#f7f6f9]">
      <SuperAdminAppShell initialTenants={enrichedTenants} currentUser={user} />
    </div>
  );
}