// src/app/(frontend)/ctrl-hq-99/layout.tsx
import React from 'react';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getPayload } from 'payload';
import configPromise from '@/payload.config';

export default async function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const payload = await getPayload({ config: configPromise });
  const headersList = await headers();
  const isServerAction = Boolean(headersList.get('next-action'));
  const { user } = await payload.auth({ headers: headersList });

  if (!user || user.role !== 'super-admin') {
    if (isServerAction) {
      return (
        <div className="p-6 text-center text-sm font-bold text-rose-600">
          Session expired. Please reload and log in again.
        </div>
      );
    }
    redirect('/hq-vault-88');
  }

  return <>{children}</>;
}