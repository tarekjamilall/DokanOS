// src/app/(frontend)/[domain]/shop/page.tsx
import React from 'react';
import { notFound } from 'next/navigation';
import { unstable_cache } from 'next/cache';
import { getPayload } from 'payload';
import configPromise from '@/payload.config';
import { getTenantByDomain } from '@/lib/tenant/getTenantByDomain';
import Navbar from '@/components/storefront/navigation/Navbar';
import Footer from '@/components/storefront/navigation/Footer';
import ShopView from '@/components/storefront/shop/ShopView';
import { ProductType } from '@/components/storefront/product/ProductCard';

type Props = {
  params: Promise<{ domain: string }>;
};

export default async function TenantShopPage({ params }: Props) {
  const { domain } = await params;
  const payload = await getPayload({ config: configPromise });

  const tenant: any = await getTenantByDomain(payload, domain);
  if (!tenant) {
    return notFound();
  }

  const tenantTag = `tenant-${tenant.slug || domain}`;

  const getCachedShopProducts = unstable_cache(
    async () => {
      const productQuery = await payload.find({
        collection: 'products',
        where: { tenant: { equals: tenant.id } },
        limit: 100,
        depth: 2,
        overrideAccess: true,
      });
      return productQuery.docs || [];
    },
    ['storefront-shop', String(tenant.id)],
    {
      revalidate: 300,
      tags: [tenantTag],
    }
  );

  const rawProducts = await getCachedShopProducts();

  const formattedProducts: ProductType[] = rawProducts.map((p: any) => {
    const firstItem = Array.isArray(p.images) && p.images.length > 0 ? p.images[0] : null;
    const firstImg = firstItem
      ? typeof firstItem === 'string'
        ? firstItem
        : firstItem?.url || '/placeholder-product.png'
      : p.featuredImage || '/placeholder-product.png';

    const inStock =
      p.inventory?.stockStatus !== 'out_of_stock' &&
      (p.inventory?.stockQuantity ?? 1) > 0;

    return {
      id: p.id,
      title: p.title || 'Untitled Product',
      slug: p.slug,
      categoryName: typeof p.category === 'object' ? p.category?.name : 'General',
      price: Number(p.salePrice || p.price || 0),
      regularPrice: p.regularPrice ? Number(p.regularPrice) : undefined,
      imageUrl: firstImg,
      inStock,
    };
  });

  const themeConfig = (tenant?.themeConfig as Record<string, any>) || {};
  const activeTemplateId = themeConfig?.templateId || tenant?.activeTemplate || 'template-01';
  const primaryColor = themeConfig?.styles?.primaryColor || tenant?.primaryColor || '#4f46e5';
  const storeName = tenant?.name || domain.toUpperCase();

  return (
    <div data-theme={activeTemplateId} className="min-h-screen aura-canvas flex flex-col justify-between">
      <div>
        <Navbar
          domain={domain}
          storeName={storeName}
          brandLogo={tenant?.brandLogo || ''}
          primaryColor={primaryColor}
          headerLinks={
            tenant?.headerLinks || [
              { label: 'হোম', url: '/' },
              { label: 'সব প্রোডাক্ট', url: '/shop' },
              { label: 'আমাদের কথা', url: '/about-us' },
              { label: 'যোগাযোগ', url: '/contact-us' },
            ]
          }
          helplinePhone={tenant?.helplinePhone || tenant?.whatsappNumber || '01700000000'}
        />
        <main className="max-w-7xl mx-auto px-4 py-8">
          <ShopView initialProducts={formattedProducts} />
        </main>
      </div>
      <Footer
        domain={domain}
        storeName={storeName}
        brandLogo={tenant?.brandLogo || ''}
        primaryColor={primaryColor}
        supportPhone={tenant?.supportPhone || tenant?.helplinePhone || '01700000000'}
        supportEmail={tenant?.supportEmail || 'support@example.com'}
        address={tenant?.address || 'ঢাকা, বাংলাদেশ'}
      />
    </div>
  );
}