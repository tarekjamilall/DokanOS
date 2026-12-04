// src/components/storefront/pages/PageRenderer.tsx
'use client';

import React from 'react';
import { PageRenderProps } from './types';
import CoreStorePages from './CoreStorePages';
import CatalogPages from './CatalogPages';
import CheckoutAccountPages from './CheckoutAccountPages';
import PolicySystemPages from './PolicySystemPages';

export default function PageRenderer(props: PageRenderProps) {
  const { pageKey } = props;

  if (['product', 'about', 'contact'].includes(pageKey)) {
    return <CoreStorePages {...props} />;
  }

  if (['shop', 'category', 'subcategory', 'search'].includes(pageKey)) {
    return <CatalogPages {...props} />;
  }

  if (
    [
      'cart',
      'checkout',
      'thankyou',
      'tracking',
      'login',
      'register',
      'forgot',
      'reset',
      'account',
      'orders',
      'order-detail',
      'profile',
      'password',
    ].includes(pageKey)
  ) {
    return <CheckoutAccountPages {...props} />;
  }

  return <PolicySystemPages {...props} />;
}