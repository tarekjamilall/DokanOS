// src/app/(frontend)/ctrl-hq-99/page.tsx
import { Metadata } from 'next';
import { getPayload } from 'payload';
import configPromise from '../../../payload.config'; // সঠিক রিলেটিভ পাথ
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import SuperAdminAppShell from '@/components/super-admin/SuperAdminAppShell';

export const metadata: Metadata = {
  title: 'HQ Control Room | DokanOS Core',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function SuperAdminHQPage() {
  const payload = await getPayload({ config: configPromise });
  const headersList = await headers();
  
  // ১. পে-লোড সেশন থেকে সুপার এডমিন ভেরিফিকেশন
  const { user } = await payload.auth({ headers: headersList });

  // 🛡️ ইউজার লগইন না থাকলে বা রোল 'super-admin' না হলে সাইলেন্ট ৪০৪ (Zero-Trust)
  if (!user || user.role !== 'super-admin') {
    notFound();
  }

  // ২. ডাটাবেস থেকে টেন্যান্টদের ডাটা ফেচ
  const tenantsResult = await payload.find({
    collection: 'tenants',
    depth: 1,
    limit: 100,
    sort: '-createdAt',
  });

  return (
    <div className="min-h-screen bg-[#f7f6f9]">
      <SuperAdminAppShell initialTenants={tenantsResult.docs || []} currentUser={user} />
    </div>
  );
}