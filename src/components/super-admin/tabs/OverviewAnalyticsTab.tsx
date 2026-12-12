// src/components/super-admin/tabs/OverviewAnalyticsTab.tsx
'use client';

import React, { useState } from 'react';
import {
  Store,
  CheckCircle2,
  DollarSign,
  Package,
  AlertCircle,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import { getStoreDisplayDomain } from '@/lib/tenant/domains';

interface Props {
  stores: any[];
  onRefresh?: () => void;
  isLoading?: boolean;
}

export default function OverviewAnalyticsTab({
  stores = [],
  onRefresh,
  isLoading = false,
}: Props) {
  const [subTab, setSubTab] = useState<'kpi' | 'sales' | 'alerts'>('kpi');

  const totalStores = stores.length;
  const activeStores = stores.filter((s) => s.status === 'active').length;
  const expiredStores = stores.filter((s) => s.status === 'expired').length;
  const totalRevenue = stores.reduce(
    (acc, s) => acc + (Number(s.metrics?.revenueBDT ?? s.revenueBDT) || 0),
    0
  );
  const totalProducts = stores.reduce(
    (acc, s) => acc + (Number(s.metrics?.productCount ?? s.productCount) || 0),
    0
  );
  const totalOrders = stores.reduce(
    (acc, s) => acc + (Number(s.metrics?.orderCount ?? s.orderCount) || 0),
    0
  );

  const alerts = stores.flatMap((s) => {
    const list = [];
    const pCount = s.metrics?.productCount ?? s.productCount ?? 0;
    const pLimit = s.customLimits?.productLimit || s.productLimit || 50;
    if (pLimit > 0 && pCount / pLimit >= 0.85) {
      list.push({
        id: `limit_${s.id}`,
        text: `${s.name} has reached ${Math.round((pCount / pLimit) * 100)}% of product quota (${pCount}/${pLimit})`,
        type: pCount / pLimit >= 0.95 ? 'danger' : 'warning',
        time: 'Quota Monitor',
      });
    }
    if (s.status === 'expired') {
      list.push({
        id: `exp_${s.id}`,
        text: `${s.name} subscription is expired and needs renewal`,
        type: 'danger',
        time: 'Account Status',
      });
    }
    return list;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between border-b border-[#ece9f0] pb-4 gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-[#42216b] flex items-center gap-2">
            <span>Overview & Analytics</span>
            {isLoading && <RefreshCw className="w-4 h-4 text-[#42216b] animate-spin" />}
          </h2>
          <p className="text-xs text-[#898493]">
            Live ecosystem performance, GMV metrics, and automated alerts from MongoDB
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={isLoading}
              className="p-2 rounded-xl border border-[#ece9f0] bg-white hover:bg-[#f7f6f9] text-[#42216b] transition cursor-pointer"
              title="Refresh data"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          )}

          <div className="flex items-center gap-1.5 bg-[#f0ecf6]/70 p-1 rounded-xl border border-[#ece9f0]">
            <button
              type="button"
              onClick={() => setSubTab('kpi')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                subTab === 'kpi'
                  ? 'bg-[#42216b] text-[#b8e637] shadow-xs'
                  : 'text-[#898493] hover:text-[#282433]'
              }`}
            >
              KPI Overview
            </button>
            <button
              type="button"
              onClick={() => setSubTab('sales')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                subTab === 'sales'
                  ? 'bg-[#42216b] text-[#b8e637] shadow-xs'
                  : 'text-[#898493] hover:text-[#282433]'
              }`}
            >
              Sales & GMV Trends
            </button>
            <button
              type="button"
              onClick={() => setSubTab('alerts')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                subTab === 'alerts'
                  ? 'bg-[#42216b] text-[#b8e637] shadow-xs'
                  : 'text-[#898493] hover:text-[#282433]'
              }`}
            >
              Live Alerts ({alerts.length})
            </button>
          </div>
        </div>
      </div>

      {subTab === 'kpi' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-[#ece9f0] shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold text-[#898493] uppercase">
                Total Tenant Stores
              </span>
              <Store className="w-4 h-4 text-[#42216b]" />
            </div>
            <div className="text-2xl font-black text-[#42216b] mt-2">{totalStores}</div>
            <div className="flex items-center gap-1.5 mt-1 text-[11px] font-bold text-[#169b62]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{activeStores} Active Stores</span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#ece9f0] shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold text-[#898493] uppercase">
                Platform GMV
              </span>
              <DollarSign className="w-4 h-4 text-[#169b62]" />
            </div>
            <div className="text-2xl font-black text-[#282433] mt-2">
              ৳ {totalRevenue.toLocaleString()}
            </div>
            <div className="text-[11px] font-bold text-[#42216b] mt-1">
              Total Merchant Order Volume
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#ece9f0] shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold text-[#898493] uppercase">
                Catalog Products
              </span>
              <Package className="w-4 h-4 text-[#5b3488]" />
            </div>
            <div className="text-2xl font-black text-[#282433] mt-2">
              {totalProducts.toLocaleString()}
            </div>
            <div className="text-[11px] font-bold text-[#898493] mt-1">
              {totalOrders.toLocaleString()} Total Orders
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#ece9f0] shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold text-[#898493] uppercase">
                Expired Stores
              </span>
              <AlertCircle className="w-4 h-4 text-[#d84a56]" />
            </div>
            <div className="text-2xl font-black text-[#d84a56] mt-2">{expiredStores}</div>
            <div className="text-[11px] font-bold text-[#d98b18] mt-1">Renewal Required</div>
          </div>
        </div>
      )}

      {subTab === 'sales' && (
        <div className="bg-white p-6 rounded-2xl border border-[#ece9f0] shadow-2xs space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-[#ece9f0]">
            <div>
              <h3 className="text-sm font-extrabold text-[#42216b]">
                Top Performing Merchant Stores
              </h3>
              <p className="text-xs text-[#898493]">
                Ranked by verified database GMV volume
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#ece9f0]">
            {[...stores]
              .sort(
                (a, b) =>
                  (Number(b.metrics?.revenueBDT ?? b.revenueBDT) || 0) -
                  (Number(a.metrics?.revenueBDT ?? a.revenueBDT) || 0)
              )
              .slice(0, 7)
              .map((s, idx) => (
                <div
                  key={s.id}
                  className="py-3.5 flex items-center justify-between text-xs font-semibold gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 h-6 rounded-lg bg-[#f0ecf6] text-[#42216b] flex items-center justify-center font-bold text-xs shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="font-bold text-[#282433] truncate">{s.name}</div>
                      <a
                        href={`/${s.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] text-[#42216b] hover:underline inline-flex items-center gap-1"
                      >
                        <span>{getStoreDisplayDomain(s)}</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-bold font-mono text-[#42216b]">
                      ৳ {(Number(s.metrics?.revenueBDT ?? s.revenueBDT) || 0).toLocaleString()}
                    </div>
                    <div className="text-[11px] text-[#898493]">
                      {Number(s.metrics?.orderCount ?? s.orderCount) || 0} Orders
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {subTab === 'alerts' && (
        <div className="bg-white p-6 rounded-2xl border border-[#ece9f0] shadow-2xs space-y-3">
          <h3 className="text-sm font-extrabold text-[#42216b] pb-2 border-b border-[#ece9f0]">
            System Alert Feed
          </h3>
          {alerts.length === 0 ? (
            <div className="p-4 text-center text-xs text-[#898493]">
              All systems operational. No critical alerts at the moment.
            </div>
          ) : (
            <div className="space-y-2.5">
              {alerts.map((n) => (
                <div
                  key={n.id}
                  className={`p-3.5 rounded-xl border flex items-center justify-between text-xs font-semibold gap-3 ${
                    n.type === 'danger'
                      ? 'bg-[#d84a56]/5 border-[#d84a56]/20 text-[#d84a56]'
                      : 'bg-[#d98b18]/5 border-[#d98b18]/20 text-[#d98b18]'
                  }`}
                >
                  <span>{n.text}</span>
                  <span className="text-[10px] opacity-75 font-mono shrink-0">{n.time}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}