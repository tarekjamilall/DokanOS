// src/components/dashboard/analytics/AnalyticsTab.tsx
'use client';

import React, { useState, useEffect, useMemo } from 'react';

type AnalyticsTabProps = {
  domain?: string;
  orders?: any[];
  products?: any[];
};

type SubTab =
  | 'overview'
  | 'sales'
  | 'orders'
  | 'products'
  | 'customers'
  | 'marketing'
  | 'payment'
  | 'delivery'
  | 'market';

const SUB_TABS: Array<{ id: SubTab; label: string; title: string; sub: string }> = [
  { id: 'overview', label: 'Overview', title: 'Analytics Dashboard', sub: 'Complete performance insights for your store.' },
  { id: 'sales', label: 'Sales', title: 'Sales Revenue Analytics', sub: 'Daily & monthly GMV, AOV, and net revenue breakdown.' },
  { id: 'orders', label: 'Orders', title: 'Order Lifecycle Analytics', sub: 'Status distribution, fulfillment speed, and order volume.' },
  { id: 'products', label: 'Products', title: 'Product Performance', sub: 'Top-selling SKUs, stock health, and category revenue.' },
  { id: 'customers', label: 'Customers', title: 'Customer Intelligence', sub: 'Repeat buyers, unique shoppers, and lifetime spend.' },
  { id: 'marketing', label: 'Marketing', title: 'Marketing & Coupons', sub: 'Promo code usage, discounts given, and campaign ROI.' },
  { id: 'payment', label: 'Payment', title: 'Payment Channel Mix', sub: 'COD vs bKash, Nagad, and Card settlement analytics.' },
  { id: 'delivery', label: 'Delivery', title: 'Delivery & Courier Insights', sub: 'Completed vs cancelled rate and shipping fee collection.' },
  { id: 'market', label: 'Market Intel', title: 'Market Intelligence', sub: 'Track demand trends, peak order hours, and store opportunities.' },
];

export default function AnalyticsTab({ domain = '', orders = [], products = [] }: AnalyticsTabProps) {
  const [subTab, setSubTab] = useState<SubTab>('overview');
  const [range, setRange] = useState<'today' | '7d' | '30d' | 'year'>('30d');
  const [analyticsData, setAnalyticsData] = useState<any>(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await fetch(`/api/merchant/analytics?domain=${domain}&range=${range}`);
        const data = await res.json();
        if (res.ok && data.success) setAnalyticsData(data);
      } catch (err) {
        console.error('Analytics Fetch Error:', err);
      }
    };
    if (domain) fetchAnalytics();
  }, [domain, range]);

  const computed = useMemo(() => {
    let totalGMV = 0;
    let totalDiscount = 0;
    let totalShipping = 0;
    const statusCounts = { completed: 0, processing: 0, pending: 0, shipped: 0, cancelled: 0 };
    const paymentTotals: Record<string, number> = { COD: 0, bKash: 0, Nagad: 0, Card: 0 };
    const customerMap = new Map<string, { name: string; phone: string; orders: number; spent: number }>();
    const productMap = new Map<string, { name: string; qty: number; revenue: number }>();
    const hourBuckets = Array(6).fill(0); // 4-hour windows

    for (const ord of orders) {
      const amt = Number(ord.grandTotal ?? ord.total ?? ord.amount ?? 0);
      const st = String(ord.orderStatus || ord.status || 'pending').toLowerCase();

      if (st === 'completed' || st === 'delivered') statusCounts.completed += 1;
      else if (st === 'processing' || st === 'confirmed') statusCounts.processing += 1;
      else if (st === 'shipped') statusCounts.shipped += 1;
      else if (st === 'cancelled' || st === 'failed' || st === 'refunded') statusCounts.cancelled += 1;
      else statusCounts.pending += 1;

      if (st !== 'cancelled' && st !== 'failed') {
        totalGMV += amt;
        totalDiscount += Number(ord.discount || 0);
        totalShipping += Number(ord.shippingFee || 0);
      }

      const pm = String(ord.paymentMethod || 'COD').toLowerCase();
      if (pm.includes('bkash')) paymentTotals.bKash += amt;
      else if (pm.includes('nagad')) paymentTotals.Nagad += amt;
      else if (pm.includes('card')) paymentTotals.Card += amt;
      else paymentTotals.COD += amt;

      const phone = ord.customerPhone || ord.shippingAddress?.phone || 'Unknown';
      const name = ord.customerName || ord.shippingAddress?.name || 'Guest';
      const prevCust = customerMap.get(phone);
      if (prevCust) {
        prevCust.orders += 1;
        prevCust.spent += amt;
      } else {
        customerMap.set(phone, { name, phone, orders: 1, spent: amt });
      }

      if (Array.isArray(ord.items)) {
        for (const item of ord.items) {
          const pName =
            (typeof item.product === 'object' ? item.product?.title : null) || item.name || 'Product';
          const q = Number(item.quantity || 1);
          const p = Number(item.unitPrice ?? item.price ?? 0);
          const prevP = productMap.get(pName);
          if (prevP) {
            prevP.qty += q;
            prevP.revenue += q * p;
          } else {
            productMap.set(pName, { name: pName, qty: q, revenue: q * p });
          }
        }
      }

      if (ord.createdAt) {
        const h = new Date(ord.createdAt).getHours();
        hourBuckets[Math.min(5, Math.floor(h / 4))] += 1;
      }
    }

    const totalOrders = orders.length;
    const aov = totalOrders > 0 ? Math.round(totalGMV / totalOrders) : 0;
    const successRate = totalOrders > 0 ? Math.round((statusCounts.completed / totalOrders) * 100) : 0;
    const customersList = Array.from(customerMap.values()).sort((a, b) => b.spent - a.spent);
    const repeatCustomers = customersList.filter((c) => c.orders > 1).length;
    const topProducts = Array.from(productMap.values()).sort((a, b) => b.revenue - a.revenue);
    const outOfStock = products.filter(
      (p) => p.inventory?.manageStock && Number(p.inventory?.stockQuantity ?? 0) <= 0
    ).length;

    return {
      totalGMV: analyticsData?.metrics?.totalGMV ?? totalGMV,
      totalOrders: analyticsData?.metrics?.totalOrdersCount ?? totalOrders,
      aov: analyticsData?.metrics?.aov ?? aov,
      successRate: analyticsData?.metrics?.deliverySuccessRate ?? successRate,
      totalDiscount,
      totalShipping,
      statusCounts,
      paymentTotals,
      customersList,
      repeatCustomers,
      topProducts: analyticsData?.topProducts?.length ? analyticsData.topProducts : topProducts,
      outOfStock,
      hourBuckets,
    };
  }, [orders, products, analyticsData]);

  const activeMeta = SUB_TABS.find((t) => t.id === subTab) || SUB_TABS[0];

  return (
    <div className="space-y-6 font-sans text-slate-800">
      {/* Top Analytics Hero Card with 9 Sub-Tabs */}
      <div className="p-5 md:p-6 rounded-3xl border border-rose-200/70 bg-gradient-to-r from-rose-50/90 via-pink-50/60 to-purple-50/70 shadow-xs flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white text-[#e11d48] flex items-center justify-center shadow-xs border border-rose-100 shrink-0 text-xl font-bold">
              📊
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-extrabold text-slate-900">{activeMeta.title}</h1>
              <p className="text-xs text-slate-500 mt-0.5 font-medium">{activeMeta.sub}</p>
            </div>
          </div>

          <div className="flex items-center bg-white/90 p-1 rounded-xl border border-slate-200 text-xs font-bold self-start md:self-auto">
            {[
              { id: 'today', label: 'Today' },
              { id: '7d', label: '7 Days' },
              { id: '30d', label: '30 Days' },
              { id: 'year', label: '1 Year' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setRange(item.id as any)}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  range === item.id ? 'bg-[#9f1239] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* 9 Sub-Navigation Pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto p-1.5 rounded-2xl bg-white/90 border border-slate-200/80 shadow-xs text-xs font-bold">
          {SUB_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer ${
                subTab === t.id
                  ? 'bg-[#9f1239] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. OVERVIEW */}
      {subTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
              <span className="text-xs text-slate-400 font-semibold block">Total Revenue</span>
              <div className="text-xl font-extrabold text-slate-900 mt-1">
                ৳ {computed.totalGMV.toLocaleString()}
              </div>
              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full inline-block mt-2">
                ▲ Live GMV
              </span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
              <span className="text-xs text-slate-400 font-semibold block">Total Orders</span>
              <div className="text-xl font-extrabold text-slate-900 mt-1">{computed.totalOrders}</div>
              <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full inline-block mt-2">
                {computed.statusCounts.pending} pending
              </span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
              <span className="text-xs text-slate-400 font-semibold block">Unique Customers</span>
              <div className="text-xl font-extrabold text-slate-900 mt-1">
                {computed.customersList.length}
              </div>
              <span className="text-[10px] font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full inline-block mt-2">
                {computed.repeatCustomers} repeat
              </span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
              <span className="text-xs text-slate-400 font-semibold block">Average Order Value</span>
              <div className="text-xl font-extrabold text-slate-900 mt-1">
                ৳ {computed.aov.toLocaleString()}
              </div>
              <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full inline-block mt-2">
                Per Order
              </span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs col-span-2 lg:col-span-1">
              <span className="text-xs text-slate-400 font-semibold block">Delivery Success</span>
              <div className="text-xl font-extrabold text-emerald-600 mt-1">
                {computed.successRate}%
              </div>
              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full inline-block mt-2">
                Completed Ratio
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs space-y-3">
              <h3 className="font-extrabold text-slate-900 text-sm">🔥 Top Selling Products</h3>
              {computed.topProducts.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">No sales data yet.</p>
              ) : (
                <div className="space-y-2.5 text-xs">
                  {computed.topProducts.slice(0, 5).map((p: any, idx: number) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50"
                    >
                      <span className="font-bold text-slate-800 truncate pr-2">
                        {idx + 1}. {p.name}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-[#be123c] font-bold shrink-0">
                        {p.qty} sold • ৳{Number(p.revenue).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs space-y-3">
              <h3 className="font-extrabold text-slate-900 text-sm">💳 Payment Channel Breakdown</h3>
              <div className="space-y-2.5 text-xs font-bold">
                {Object.entries(computed.paymentTotals).map(([method, amount]) => {
                  const pct =
                    computed.totalGMV > 0 ? Math.round((amount / computed.totalGMV) * 100) : 0;
                  return (
                    <div key={method} className="space-y-1">
                      <div className="flex justify-between text-slate-700">
                        <span>{method}</span>
                        <span>
                          ৳ {amount.toLocaleString()} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#9f1239] rounded-full"
                          style={{ width: `${Math.min(100, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. SALES */}
      {subTab === 'sales' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs">
            <span className="text-xs text-slate-400 font-bold">Gross Sales (GMV)</span>
            <p className="text-2xl font-extrabold text-[#9f1239] mt-1">
              ৳ {computed.totalGMV.toLocaleString()}
            </p>
          </div>
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs">
            <span className="text-xs text-slate-400 font-bold">Discounts Given</span>
            <p className="text-2xl font-extrabold text-amber-600 mt-1">
              ৳ {computed.totalDiscount.toLocaleString()}
            </p>
          </div>
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs">
            <span className="text-xs text-slate-400 font-bold">Net Product Revenue</span>
            <p className="text-2xl font-extrabold text-emerald-600 mt-1">
              ৳ {Math.max(0, computed.totalGMV - computed.totalShipping).toLocaleString()}
            </p>
          </div>
        </div>
      )}

      {/* 3. ORDERS */}
      {subTab === 'orders' && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: 'Completed', val: computed.statusCounts.completed, cls: 'text-emerald-600 bg-emerald-50' },
            { label: 'Processing', val: computed.statusCounts.processing, cls: 'text-blue-600 bg-blue-50' },
            { label: 'Pending', val: computed.statusCounts.pending, cls: 'text-amber-600 bg-amber-50' },
            { label: 'Shipped', val: computed.statusCounts.shipped, cls: 'text-purple-600 bg-purple-50' },
            { label: 'Cancelled', val: computed.statusCounts.cancelled, cls: 'text-rose-600 bg-rose-50' },
          ].map((s) => (
            <div key={s.label} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${s.cls}`}>
                {s.label}
              </span>
              <p className="text-2xl font-extrabold text-slate-900 mt-2">{s.val}</p>
            </div>
          ))}
        </div>
      )}

      {/* 4. PRODUCTS */}
      {subTab === 'products' && (
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs space-y-4">
          <div className="flex flex-wrap gap-3 text-xs font-bold">
            <span className="px-3 py-1.5 rounded-xl bg-slate-100">
              Total Catalog: {products.length}
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700">
              Out of Stock: {computed.outOfStock}
            </span>
          </div>
          <div className="divide-y divide-slate-100 text-xs">
            {computed.topProducts.length === 0 ? (
              <p className="py-6 text-center text-slate-400">No product order history yet.</p>
            ) : (
              computed.topProducts.map((p: any, i: number) => (
                <div key={i} className="py-2.5 flex justify-between font-bold">
                  <span>{p.name}</span>
                  <span className="text-[#9f1239]">
                    {p.qty} units • ৳{Number(p.revenue).toLocaleString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 5. CUSTOMERS */}
      {subTab === 'customers' && (
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs space-y-3">
          <div className="flex items-center justify-between text-xs font-bold">
            <span>Total Unique Shoppers: {computed.customersList.length}</span>
            <span className="text-emerald-600">Repeat Buyers: {computed.repeatCustomers}</span>
          </div>
          <div className="divide-y divide-slate-100 text-xs">
            {computed.customersList.slice(0, 8).map((c) => (
              <div key={c.phone} className="py-2.5 flex items-center justify-between">
                <div>
                  <p className="font-extrabold text-slate-900">{c.name}</p>
                  <p className="text-[11px] font-mono text-slate-400">{c.phone}</p>
                </div>
                <div className="text-right">
                  <p className="font-extrabold text-[#9f1239]">৳ {c.spent.toLocaleString()}</p>
                  <p className="text-[10px] text-slate-500">{c.orders} orders</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. MARKETING */}
      {subTab === 'marketing' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs space-y-1">
            <span className="text-xs font-bold text-slate-400">Promotional Discounts Redeemed</span>
            <p className="text-2xl font-extrabold text-[#9f1239]">
              ৳ {computed.totalDiscount.toLocaleString()}
            </p>
            <p className="text-xs text-slate-500">Total coupon &amp; campaign deductions across orders</p>
          </div>
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs space-y-1">
            <span className="text-xs font-bold text-slate-400">Pixel &amp; CAPI Tracking</span>
            <p className="text-sm font-bold text-slate-800 mt-1">
              Configure Meta Pixel &amp; Google Analytics from Settings → Tracking &amp; Pixel.
            </p>
          </div>
        </div>
      )}

      {/* 7. PAYMENT */}
      {subTab === 'payment' && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(computed.paymentTotals).map(([method, amt]) => (
            <div key={method} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs">
              <span className="text-xs font-bold text-slate-400">{method}</span>
              <p className="text-xl font-extrabold text-slate-900 mt-1">৳ {amt.toLocaleString()}</p>
            </div>
          ))}
        </div>
      )}

      {/* 8. DELIVERY */}
      {subTab === 'delivery' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs">
            <span className="text-xs font-bold text-slate-400">Delivery Success Rate</span>
            <p className="text-2xl font-extrabold text-emerald-600 mt-1">{computed.successRate}%</p>
          </div>
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs">
            <span className="text-xs font-bold text-slate-400">Shipping Fees Collected</span>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">
              ৳ {computed.totalShipping.toLocaleString()}
            </p>
          </div>
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs">
            <span className="text-xs font-bold text-slate-400">Cancelled / Returned</span>
            <p className="text-2xl font-extrabold text-rose-600 mt-1">
              {computed.statusCounts.cancelled} orders
            </p>
          </div>
        </div>
      )}

      {/* 9. MARKET INTEL */}
      {subTab === 'market' && (
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs space-y-4">
          <h3 className="font-extrabold text-slate-900 text-sm">⏰ Peak Order Hours (24h Window)</h3>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 text-center text-xs">
            {['12am–4am', '4am–8am', '8am–12pm', '12pm–4pm', '4pm–8pm', '8pm–12am'].map(
              (slot, i) => (
                <div key={slot} className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 block">{slot}</span>
                  <span className="text-lg font-extrabold text-[#9f1239] mt-1 block">
                    {computed.hourBuckets[i]}
                  </span>
                </div>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}