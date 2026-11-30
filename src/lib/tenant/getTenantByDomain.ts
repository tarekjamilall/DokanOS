// src/lib/tenant/getTenantByDomain.ts
import { BasePayload } from 'payload';
import { unstable_cache } from 'next/cache';

export async function getTenantByDomain(payload: BasePayload, domain: string) {
  if (!domain) return null;

  const cleanDomain = domain.replace(/^www\./, '').toLowerCase().trim();

  const fetchCachedTenant = unstable_cache(
    async () => {
      try {
        const tenantQuery = await payload.find({
          collection: 'tenants',
          where: {
            or: [
              { slug: { equals: cleanDomain } },
              { customDomain: { equals: cleanDomain } },
            ],
          },
          limit: 1,
          overrideAccess: true,
        });

        if (tenantQuery.docs && tenantQuery.docs.length > 0) {
          return tenantQuery.docs[0];
        }
        return null;
      } catch (error) {
        console.error(`Error resolving tenant for domain "${cleanDomain}":`, error);
        return null;
      }
    },
    ['tenant-by-domain', cleanDomain],
    {
      revalidate: 300,
      tags: [`tenant-${cleanDomain}`, 'tenants'],
    }
  );

  return fetchCachedTenant();
}