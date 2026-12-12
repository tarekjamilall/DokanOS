// src/components/dashboard/overview/OverviewTab.tsx
'use client';

import React, { useMemo, useState } from 'react';

type OverviewTabProps = {
  domain?: string;
  storeName?: string;
  planName?: string;
  hasLogo?: boolean;
  productLimit?: number;
  orders?: any[];
  products?: any[];
  onNavigateTab?: (tab: string, sub?: string, subsub?: string) => void;
};

export default function OverviewTab({
  domain = '',
  productLimit = 500,
  orders = [],
  products = [],
  onNavigateTab,
}: OverviewTabProps) {
  const [dateRange, setDateRange] = useState<'1d' | '7d' | '30d' | '90d' | '1y'>('7d');
  const [chartMetric, setChartMetric] = useState<'revenue' | 'orders' | 'aov'>('revenue');
  const [dateMenuOpen, setDateMenuOpen] = useState(false);

  const rangeLabels: Record<typeof dateRange, string> = {
    '1d': 'Today (1d)',
    '7d': 'Last 7 Days',
    '30d': 'Last 30 Days',
    '90d': 'Last 90 Days',
    '1y': 'Last 1 Year',
  };

  const stats = useMemo(() => {
    const now = new Date();
    const daysMap = { '1d': 1, '7d': 7, '30d': 30, '90d': 90, '1y': 365 };
    const cutoff = new Date(now);
    cutoff.setDate(now.getDate() - daysMap[dateRange]);

    let totalRevenue = 0;
    let filteredOrdersCount = 0;
    let outOfStockCount = 0;
    const customerPhones = new Set<string>();

    const statusCounts = {
      completed: 0,
      processing: 0,
      pending: 0,
      shipped: 0,
      cancelled: 0,
    };

    const productSales = new Map<string, { title: string; price: number; sold: number }>();

    for (const ord of orders) {
      const phone = ord.customerPhone || ord.shippingAddress?.phone;
      if (phone) customerPhones.add(String(phone));

      const rawStatus = String(ord.orderStatus || ord.status || 'pending').toLowerCase();
      if (rawStatus === 'completed' || rawStatus === 'delivered') statusCounts.completed += 1;
      else if (rawStatus === 'processing' || rawStatus === 'confirmed') statusCounts.processing += 1;
      else if (rawStatus === 'shipped') statusCounts.shipped += 1;
      else if (rawStatus === 'cancelled' || rawStatus === 'failed' || rawStatus === 'refunded')
        statusCounts.cancelled += 1;
      else statusCounts.pending += 1;

      const createdAt = ord.createdAt ? new Date(ord.createdAt) : now;
      if (createdAt >= cutoff) {
        filteredOrdersCount += 1;
        const amt = Number(ord.grandTotal ?? ord.total ?? ord.amount ?? 0);
        if (rawStatus !== 'cancelled' && rawStatus !== 'failed') {
          totalRevenue += amt;
        }
      }

      if (Array.isArray(ord.items)) {
        for (const item of ord.items) {
          const title =
            (typeof item.product === 'object' ? item.product?.title : null) ||
            item.name ||
            'Product';
          const qty = Number(item.quantity || 1);
          const price = Number(item.unitPrice || item.price || 0);
          const prev = productSales.get(title);
          if (prev) prev.sold += qty;
          else productSales.set(title, { title, price, sold: qty });
        }
      }
    }

    for (const prod of products) {
      if (prod.inventory?.manageStock && Number(prod.inventory?.stockQuantity ?? 0) <= 0) {
        outOfStockCount += 1;
      }
    }

    // 7-day chart buckets
    const dayBuckets = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now);
      d.setDate(now.getDate() - (6 - i));
      return {
        key: d.toISOString().slice(0, 10),
        label: d.toLocaleDateString('en-US', { weekday: 'short' }),
        revenue: 0,
        orders: 0,
      };
    });

    for (const ord of orders) {
      const key = ord.createdAt ? new Date(ord.createdAt).toISOString().slice(0, 10) : '';
      const bucket = dayBuckets.find((b) => b.key === key);
      if (bucket) {
        bucket.orders += 1;
        bucket.revenue += Number(ord.grandTotal ?? ord.total ?? ord.amount ?? 0);
      }
    }

    const chartValues = dayBuckets.map((b) =>
      chartMetric === 'revenue'
        ? b.revenue
        : chartMetric === 'orders'
          ? b.orders
          : b.orders > 0
            ? Math.round(b.revenue / b.orders)
            : 0
    );
    const maxChartVal = Math.max(...chartValues, 1);

    const aov = filteredOrdersCount > 0 ? Math.round(totalRevenue / filteredOrdersCount) : 0;

    const totalOrdersAll = orders.length;
    const totalForDonut = Math.max(totalOrdersAll, 1);
    const circ = 314.16;
    const segCompleted = (statusCounts.completed / totalForDonut) * circ;
    const segProcessing = (statusCounts.processing / totalForDonut) * circ;
    const segPending = (statusCounts.pending / totalForDonut) * circ;
    const segShipped = (statusCounts.shipped / totalForDonut) * circ;
    const segCancelled = (statusCounts.cancelled / totalForDonut) * circ;

    const topProducts =
      productSales.size > 0
        ? Array.from(productSales.values())
            .sort((a, b) => b.sold - a.sold)
            .slice(0, 4)
        : products.slice(0, 4).map((p: any) => ({
            title: String(p.title || 'Product'),
            price: Number(p.pricing?.salePrice || p.pricing?.regularPrice || 0),
            sold: 0,
          }));

    const uploadedCount = products.length;
    const safeLimit = Math.max(productLimit, 1);
    const usagePercent = Math.min(100, Number(((uploadedCount / safeLimit) * 100).toFixed(1)));
    const remainingCount = Math.max(0, safeLimit - uploadedCount);

    return {
      totalRevenue,
      filteredOrdersCount,
      totalOrdersAll,
      aov,
      customersCount: customerPhones.size,
      productsCount: uploadedCount,
      outOfStockCount,
      statusCounts,
      donut: { segCompleted, segProcessing, segPending, segShipped, segCancelled },
      dayBuckets,
      chartValues,
      maxChartVal,
      peakVal: Math.max(...chartValues, 0),
      topProducts,
      recentOrders: orders.slice(0, 5),
      usagePercent,
      remainingCount,
      safeLimit,
    };
  }, [orders, products, dateRange, chartMetric, productLimit]);

  const storefrontHref = domain ? `/${domain}` : '/';

  const getBadgeStyle = (raw: string) => {
    const s = raw.toLowerCase();
    if (s === 'completed' || s === 'delivered') return 'bg-emerald-50 text-emerald-700';
    if (s === 'processing' || s === 'confirmed') return 'bg-blue-50 text-blue-700';
    if (s === 'shipped') return 'bg-purple-50 text-purple-700';
    if (s === 'cancelled' || s === 'failed' || s === 'refunded')
      return 'bg-rose-50 text-rose-700';
    return 'bg-amber-50 text-amber-700';
  };

  return (
    <div className="space-y-6">
      {/* ============================================================
       * DESKTOP OVERVIEW VIEW (Prime WV OS v1.1)
       * ============================================================ */}
      <div className="hidden md:block space-y-6">
        {/* 4 KPI Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {/* 1. Total Revenue */}
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex flex-col justify-between relative overflow-hidden">
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center text-[#e11d48]">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                  />
                </svg>
              </div>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-600">
                ▲ Live
              </span>
            </div>
            <div className="mt-3">
              <span className="text-xs font-semibold text-slate-500 block">Total Revenue</span>
              <div className="text-2xl font-extrabold text-slate-900 mt-0.5">
                ৳ {stats.totalRevenue.toLocaleString()}
              </div>
            </div>
            <div className="mt-3 pt-1">
              <svg className="w-full h-8" viewBox="0 0 200 40" fill="none">
                <path
                  d="M0 32C30 32 40 18 70 24C100 30 110 12 140 22C170 32 180 8 200 15"
                  stroke="#f43f5e"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          {/* 2. Total Orders */}
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex flex-col justify-between relative overflow-hidden">
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                  />
                </svg>
              </div>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-purple-50 text-purple-600">
                {stats.statusCounts.pending} pending
              </span>
            </div>
            <div className="mt-3">
              <span className="text-xs font-semibold text-slate-500 block">Total Orders</span>
              <div className="text-2xl font-extrabold text-slate-900 mt-0.5">
                {stats.totalOrdersAll}
              </div>
            </div>
            <div className="mt-3 pt-1">
              <svg className="w-full h-8" viewBox="0 0 200 40" fill="none">
                <path
                  d="M0 28C25 28 45 15 70 22C95 29 120 10 150 20C175 28 190 12 200 18"
                  stroke="#a855f7"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          {/* 3. Customers */}
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex flex-col justify-between relative overflow-hidden">
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                  />
                </svg>
              </div>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-600">
                Verified
              </span>
            </div>
            <div className="mt-3">
              <span className="text-xs font-semibold text-slate-500 block">Customers</span>
              <div className="text-2xl font-extrabold text-slate-900 mt-0.5">
                {stats.customersCount}
              </div>
            </div>
            <div className="mt-3 pt-1">
              <svg className="w-full h-8" viewBox="0 0 200 40" fill="none">
                <path
                  d="M0 30C35 30 50 18 80 24C110 30 135 15 160 25C180 32 190 18 200 22"
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          {/* 4. Active Products */}
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex flex-col justify-between relative overflow-hidden">
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                  />
                </svg>
              </div>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                {stats.outOfStockCount} out of stock
              </span>
            </div>
            <div className="mt-3">
              <span className="text-xs font-semibold text-slate-500 block">Active Products</span>
              <div className="text-2xl font-extrabold text-slate-900 mt-0.5">
                {stats.productsCount}
              </div>
            </div>
            <div className="mt-3 pt-1">
              <svg className="w-full h-8" viewBox="0 0 200 40" fill="none">
                <path
                  d="M0 34C30 34 50 20 80 28C110 34 130 18 160 26C180 32 190 20 200 24"
                  stroke="#22c55e"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Product Storage Limit Banner */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
              Product Storage Limit (Monthly Plan)
            </h2>
            <span className="px-3.5 py-1 rounded-full text-xs font-extrabold bg-[#FFE4E6] text-[#be123c] shadow-2xs">
              Max {stats.safeLimit} Products
            </span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
            <div
              className="bg-emerald-500 h-3 rounded-full transition-all duration-700"
              style={{ width: `${stats.usagePercent}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>
              {stats.productsCount} Products Uploaded ({stats.usagePercent}%)
            </span>
            <span>{stats.remainingCount} Products Remaining</span>
          </div>
        </div>

        {/* Row 2: Sales Overview (2 cols) + Order Status Donut (1 col) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Sales Overview */}
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-100 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 rounded-lg bg-rose-50 text-[#e11d48] flex items-center justify-center">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M4 9h4v11H4zm6-5h4v16h-4zm6 8h4v8h-4z" />
                  </svg>
                </div>
                <h2 className="font-extrabold text-slate-900 text-base">Sales Overview</h2>
              </div>

              <div className="flex items-center space-x-3">
                <div className="bg-slate-100 p-1 rounded-xl flex items-center text-xs font-semibold">
                  {(['revenue', 'orders', 'aov'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setChartMetric(m)}
                      className={`px-3 py-1 rounded-lg uppercase cursor-pointer transition ${
                        chartMetric === m
                          ? 'bg-[#9f1239] text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
              <div className="space-y-4 pr-2 border-b md:border-b-0 md:border-r border-slate-100 pb-4 md:pb-0">
                <div>
                  <span className="text-2xl font-extrabold text-slate-900 block">
                    ৳ {stats.totalRevenue.toLocaleString()}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">Total Revenue</span>
                </div>
                <div>
                  <span className="text-xl font-extrabold text-slate-900 block">
                    ৳ {stats.aov.toLocaleString()}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">Average Order Value</span>
                </div>
                <div>
                  <span className="text-xl font-extrabold text-slate-900 block">
                    {stats.filteredOrdersCount}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">Orders ({rangeLabels[dateRange]})</span>
                </div>
              </div>

              <div className="md:col-span-3">
                <div className="flex justify-end mb-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-[#be123c] font-bold text-xs">
                    Peak: {chartMetric === 'orders' ? stats.peakVal : `৳ ${stats.peakVal.toLocaleString()}`}
                  </span>
                </div>
                <div className="grid grid-cols-7 gap-2 items-end h-44 pt-4 border-b border-slate-100 pb-2">
                  {stats.dayBuckets.map((b, idx) => {
                    const val = stats.chartValues[idx];
                    const hPct = Math.max(8, Math.round((val / stats.maxChartVal) * 100));
                    return (
                      <div key={b.key} className="flex flex-col items-center gap-1.5 h-full justify-end">
                        <div
                          className="w-full max-w-[30px] rounded-t-lg bg-gradient-to-b from-[#fb7185] to-[#fda4af]/40 transition-all"
                          style={{ height: `${hPct}%` }}
                          title={`${b.label}: ${val}`}
                        />
                        <span className="text-[10px] font-bold text-slate-400">{b.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Order Status Donut */}
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-extrabold text-slate-900 text-base">Order Status</h2>
              <button
                type="button"
                onClick={() => onNavigateTab && onNavigateTab('ecommerce', 'orders')}
                className="text-xs font-bold text-[#e11d48] hover:underline cursor-pointer"
              >
                View All →
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-2">
              <div className="relative w-36 h-36 flex items-center justify-center shrink-0">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 140 140">
                  <circle cx="70" cy="70" r="50" fill="transparent" stroke="#f1f5f9" strokeWidth="16" />
                  <circle
                    cx="70"
                    cy="70"
                    r="50"
                    fill="transparent"
                    stroke="#10b981"
                    strokeWidth="16"
                    strokeDasharray={`${stats.donut.segCompleted} 314.16`}
                    strokeDashoffset="0"
                  />
                  <circle
                    cx="70"
                    cy="70"
                    r="50"
                    fill="transparent"
                    stroke="#3b82f6"
                    strokeWidth="16"
                    strokeDasharray={`${stats.donut.segProcessing} 314.16`}
                    strokeDashoffset={`${-stats.donut.segCompleted}`}
                  />
                  <circle
                    cx="70"
                    cy="70"
                    r="50"
                    fill="transparent"
                    stroke="#f59e0b"
                    strokeWidth="16"
                    strokeDasharray={`${stats.donut.segPending} 314.16`}
                    strokeDashoffset={`${-(stats.donut.segCompleted + stats.donut.segProcessing)}`}
                  />
                  <circle
                    cx="70"
                    cy="70"
                    r="50"
                    fill="transparent"
                    stroke="#8b5cf6"
                    strokeWidth="16"
                    strokeDasharray={`${stats.donut.segShipped} 314.16`}
                    strokeDashoffset={`${-(stats.donut.segCompleted + stats.donut.segProcessing + stats.donut.segPending)}`}
                  />
                  <circle
                    cx="70"
                    cy="70"
                    r="50"
                    fill="transparent"
                    stroke="#ef4444"
                    strokeWidth="16"
                    strokeDasharray={`${stats.donut.segCancelled} 314.16`}
                    strokeDashoffset={`${-(stats.donut.segCompleted + stats.donut.segProcessing + stats.donut.segPending + stats.donut.segShipped)}`}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-2xl font-extrabold text-slate-900">{stats.totalOrdersAll}</span>
                  <span className="text-[11px] text-slate-400 font-medium">Orders</span>
                </div>
              </div>

              <div className="space-y-2 text-xs font-semibold flex-1">
                {[
                  { label: 'Completed', count: stats.statusCounts.completed, color: 'bg-emerald-500' },
                  { label: 'Processing', count: stats.statusCounts.processing, color: 'bg-blue-500' },
                  { label: 'Pending', count: stats.statusCounts.pending, color: 'bg-amber-400' },
                  { label: 'Shipped', count: stats.statusCounts.shipped, color: 'bg-purple-500' },
                  { label: 'Cancelled', count: stats.statusCounts.cancelled, color: 'bg-rose-500' },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between gap-4">
                    <span className="flex items-center space-x-2 text-slate-600">
                      <span className={`w-2.5 h-2.5 rounded-full ${row.color}`} />
                      <span>{row.label}</span>
                    </span>
                    <span className="text-slate-900 font-bold">{row.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Row 3: Recent Orders Table + Top Selling Products */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-100 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 text-base">Recent Orders</h3>
              <button
                type="button"
                onClick={() => onNavigateTab && onNavigateTab('ecommerce', 'orders')}
                className="text-xs font-bold text-[#e11d48] hover:underline cursor-pointer"
              >
                View All →
              </button>
            </div>
            {stats.recentOrders.length === 0 ? (
              <p className="text-xs text-slate-400 font-bold py-6 text-center">
                No orders yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[11px]">
                    <tr>
                      <th className="p-3">Order</th>
                      <th className="p-3">Customer</th>
                      <th className="p-3">Total</th>
                      <th className="p-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {stats.recentOrders.map((ord: any) => (
                      <tr key={ord.id} className="hover:bg-slate-50">
                        <td className="p-3 font-mono font-bold text-slate-900">
                          #{ord.orderNumber || String(ord.id).slice(-5)}
                        </td>
                        <td className="p-3">
                          <div className="font-bold text-slate-900">
                            {ord.customerName || ord.shippingAddress?.name || 'Guest'}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {ord.customerPhone || ord.shippingAddress?.phone || 'N/A'}
                          </div>
                        </td>
                        <td className="p-3 font-extrabold text-slate-900">
                          ৳ {Number(ord.grandTotal ?? ord.total ?? 0).toLocaleString()}
                        </td>
                        <td className="p-3 text-right">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold capitalize ${getBadgeStyle(
                              String(ord.orderStatus || ord.status || 'pending')
                            )}`}
                          >
                            {ord.orderStatus || ord.status || 'pending'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 text-base">🔥 Top Selling Products</h3>
              <button
                type="button"
                onClick={() => onNavigateTab && onNavigateTab('ecommerce', 'products')}
                className="text-xs font-bold text-[#e11d48] hover:underline cursor-pointer"
              >
                View All →
              </button>
            </div>
            <div className="space-y-3">
              {stats.topProducts.length === 0 ? (
                <p className="text-xs text-slate-400 font-bold py-6 text-center">
                  No products found.
                </p>
              ) : (
                stats.topProducts.map((p, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2.5 rounded-2xl hover:bg-slate-50"
                  >
                    <div className="min-w-0 pr-2">
                      <h4 className="font-bold text-slate-900 text-xs truncate">{p.title}</h4>
                      <span className="text-slate-500 font-extrabold text-xs">
                        ৳ {p.price.toLocaleString()}
                      </span>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-600 border border-rose-100 shrink-0">
                      {p.sold > 0 ? `${p.sold} sold` : 'Catalog'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================
       * MOBILE OVERVIEW VIEW (Prime WV OS v1.1)
       * ============================================================ */}
      <div className="block md:hidden space-y-4 max-w-full">
        {/* 1. Top Sub-Actions Row */}
        <div className="flex items-center gap-2">
          <a
            href={storefrontHref}
            target="_blank"
            rel="noreferrer"
            className="flex-1 py-2 px-2.5 rounded-2xl bg-white border border-rose-300 text-rose-600 font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs"
          >
            <span>👁️</span>
            <span className="whitespace-nowrap">Visit Store</span>
          </a>

          <div className="relative flex-1">
            <button
              type="button"
              onClick={() => setDateMenuOpen((prev) => !prev)}
              className="w-full py-2 px-2.5 rounded-2xl bg-white border border-slate-200 text-slate-700 font-bold text-xs flex items-center justify-between shadow-xs cursor-pointer"
            >
              <span className="truncate font-extrabold">{rangeLabels[dateRange]}</span>
              <span className="text-slate-400 ml-1">▾</span>
            </button>
            {dateMenuOpen && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-2xl shadow-xl border border-slate-200 py-1.5 z-40 text-xs font-bold text-slate-700">
                {(['1d', '7d', '30d', '90d', '1y'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setDateRange(r);
                      setDateMenuOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 flex items-center justify-between ${
                      dateRange === r ? 'bg-rose-50 text-[#be123c]' : 'hover:bg-slate-50'
                    }`}
                  >
                    <span>{rangeLabels[r]}</span>
                    {dateRange === r && <span>✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab && onNavigateTab('ecommerce', 'products', 'add')}
            className="flex-1 py-2 px-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center justify-center gap-1 shadow-md cursor-pointer"
          >
            <span className="text-sm font-extrabold">+</span>
            <span className="whitespace-nowrap">Add Product</span>
          </button>
        </div>

        {/* 2. 4 White KPI Stat Cards (2x2 Grid with Sparklines) */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-3xl bg-white border border-slate-100 shadow-xs relative overflow-hidden flex flex-col justify-between min-h-[115px]">
            <div className="flex items-start justify-between">
              <div className="w-8 h-8 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center text-sm">
                💳
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-600">
                ▲ Live
              </span>
            </div>
            <div className="mt-2 z-10">
              <span className="text-[11px] font-semibold text-slate-400 block">Total Revenue</span>
              <div className="text-lg font-extrabold text-slate-900">
                ৳ {stats.totalRevenue.toLocaleString()}
              </div>
            </div>
            <div className="absolute inset-x-0 bottom-0 h-7 pointer-events-none">
              <svg className="w-full h-full" viewBox="0 0 160 30" fill="none" preserveAspectRatio="none">
                <path
                  d="M0 24 C 30 28, 50 18, 80 20 C 110 22, 130 10, 160 6"
                  stroke="#f43f5e"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          <div className="p-3.5 rounded-3xl bg-white border border-slate-100 shadow-xs relative overflow-hidden flex flex-col justify-between min-h-[115px]">
            <div className="flex items-start justify-between">
              <div className="w-8 h-8 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center text-sm">
                🛍️
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-50 text-purple-600">
                {stats.statusCounts.pending} pend
              </span>
            </div>
            <div className="mt-2 z-10">
              <span className="text-[11px] font-semibold text-slate-400 block">Total Orders</span>
              <div className="text-xl font-extrabold text-slate-900">{stats.totalOrdersAll}</div>
            </div>
            <div className="absolute inset-x-0 bottom-0 h-7 pointer-events-none">
              <svg className="w-full h-full" viewBox="0 0 160 30" fill="none" preserveAspectRatio="none">
                <path
                  d="M0 22 C 30 26, 60 16, 90 20 C 120 24, 140 14, 160 8"
                  stroke="#a855f7"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          <div className="p-3.5 rounded-3xl bg-white border border-slate-100 shadow-xs relative overflow-hidden flex flex-col justify-between min-h-[115px]">
            <div className="flex items-start justify-between">
              <div className="w-8 h-8 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-sm">
                👥
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-600">
                Active
              </span>
            </div>
            <div className="mt-2 z-10">
              <span className="text-[11px] font-semibold text-slate-400 block">Customers</span>
              <div className="text-xl font-extrabold text-slate-900">{stats.customersCount}</div>
            </div>
            <div className="absolute inset-x-0 bottom-0 h-7 pointer-events-none">
              <svg className="w-full h-full" viewBox="0 0 160 30" fill="none" preserveAspectRatio="none">
                <path
                  d="M0 26 C 35 28, 65 20, 100 16 C 130 12, 145 10, 160 6"
                  stroke="#3b82f6"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          <div className="p-3.5 rounded-3xl bg-white border border-slate-100 shadow-xs relative overflow-hidden flex flex-col justify-between min-h-[115px]">
            <div className="flex items-start justify-between">
              <div className="w-8 h-8 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm">
                📦
              </div>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold text-amber-700 bg-amber-50">
                {stats.outOfStockCount} out
              </span>
            </div>
            <div className="mt-2 z-10">
              <span className="text-[11px] font-semibold text-slate-400 block">Active Products</span>
              <div className="text-xl font-extrabold text-slate-900">{stats.productsCount}</div>
            </div>
            <div className="absolute inset-x-0 bottom-0 h-7 pointer-events-none">
              <svg className="w-full h-full" viewBox="0 0 160 30" fill="none" preserveAspectRatio="none">
                <path
                  d="M0 24 C 30 18, 60 26, 90 20 C 120 14, 140 18, 160 10"
                  stroke="#10b981"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* 3. Product Upload Limit Card */}
        <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-extrabold text-slate-900">Product Upload Limit</h3>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-600">
              Max {stats.safeLimit} Products
            </span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-emerald-500 h-2.5 rounded-full"
              style={{ width: `${stats.usagePercent}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
            <span>
              {stats.productsCount} Uploaded ({stats.usagePercent}%)
            </span>
            <span>{stats.remainingCount} Remaining</span>
          </div>
        </div>

        {/* 4. Mobile Order Status Donut */}
        <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900">Order Status</h3>
            <button
              type="button"
              onClick={() => onNavigateTab && onNavigateTab('ecommerce', 'orders')}
              className="text-xs font-bold text-rose-600"
            >
              View All →
            </button>
          </div>
          <div className="flex items-center justify-between gap-3">
            <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 140 140">
                <circle cx="70" cy="70" r="50" fill="transparent" stroke="#f1f5f9" strokeWidth="16" />
                <circle
                  cx="70"
                  cy="70"
                  r="50"
                  fill="transparent"
                  stroke="#10b981"
                  strokeWidth="16"
                  strokeDasharray={`${stats.donut.segCompleted} 314.16`}
                  strokeDashoffset="0"
                />
                <circle
                  cx="70"
                  cy="70"
                  r="50"
                  fill="transparent"
                  stroke="#f59e0b"
                  strokeWidth="16"
                  strokeDasharray={`${stats.donut.segPending} 314.16`}
                  strokeDashoffset={`${-stats.donut.segCompleted}`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-extrabold text-slate-900">{stats.totalOrdersAll}</span>
                <span className="text-[10px] text-slate-400">Orders</span>
              </div>
            </div>
            <div className="flex-1 space-y-1 text-xs font-semibold">
              <div className="flex justify-between">
                <span className="text-slate-600">🟢 Completed</span>
                <span className="font-extrabold">{stats.statusCounts.completed}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">🔵 Processing</span>
                <span className="font-extrabold">{stats.statusCounts.processing}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">🟡 Pending</span>
                <span className="font-extrabold">{stats.statusCounts.pending}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">🔴 Cancelled</span>
                <span className="font-extrabold">{stats.statusCounts.cancelled}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 5. Mobile Top Selling Products */}
        <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900">🔥 Top Selling Products</h3>
            <button
              type="button"
              onClick={() => onNavigateTab && onNavigateTab('ecommerce', 'products')}
              className="text-xs font-bold text-rose-600"
            >
              View All →
            </button>
          </div>
          <div className="space-y-2">
            {stats.topProducts.slice(0, 3).map((p, idx) => (
              <div key={idx} className="flex items-center justify-between p-2 rounded-2xl bg-slate-50/70">
                <div className="min-w-0 pr-2">
                  <p className="text-xs font-bold text-slate-900 truncate">{p.title}</p>
                  <span className="text-[11px] font-extrabold text-slate-500">
                    ৳ {p.price.toLocaleString()}
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-50 text-rose-600 shrink-0">
                  {p.sold > 0 ? `${p.sold} sold` : 'Active'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}