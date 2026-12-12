// src/components/super-admin/tabs/CapacityResourcesTab.tsx
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  HardDrive,
  AlertTriangle,
  Layers,
  Server,
  RefreshCw,
  Activity,
  Cloud,
  ArrowUpDown,
} from 'lucide-react';
import { getStoreDisplayDomain } from '@/lib/tenant/domains';
import { syncAllTenantsMetricsAction } from '@/app/actions/super-admin';

interface Props {
  stores: any[];
  onOpenLimitModal: (store: any) => void;
  onStoresSynced?: (updatedStores: any[]) => void;
}

interface R2MetricsState {
  configured: boolean;
  bucketName: string;
  storageUsedBytes: number;
  storageLimitBytes: number;
  objectCount: number;
  classAOps: number;
  classALimit: number;
  classBOps: number;
  classBLimit: number;
  bytesUploaded: number;
  bytesDownloaded: number;
  estimatedMonthlyCostUSD: number;
  error?: string;
}

export default function CapacityResourcesTab({
  stores = [],
  onOpenLimitModal,
  onStoresSynced,
}: Props) {
  const [subTab, setSubTab] = useState<'overview' | 'quotas' | 'bandwidth'>('overview');
  const [healthStatus, setHealthStatus] = useState<{
    ok: boolean;
    latencyMs: number;
    checkedAt: string;
  }>({ ok: true, latencyMs: 0, checkedAt: 'Checking...' });
  const [r2Metrics, setR2Metrics] = useState<R2MetricsState | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const fetchDiagnostics = useCallback(async () => {
    const start = performance.now();
    const [healthRes, r2Res] = await Promise.all([
      fetch('/api/health', { cache: 'no-store' }).catch(() => null),
      fetch('/api/super-admin/r2-metrics', { cache: 'no-store' }).catch(() => null),
    ]);

    if (healthRes) {
      const data = await healthRes.json().catch(() => ({}));
      setHealthStatus({
        ok: healthRes.ok && data?.ok !== false,
        latencyMs: data?.latencyMs ?? Math.round(performance.now() - start),
        checkedAt: new Date().toLocaleTimeString(),
      });
    } else {
      setHealthStatus({
        ok: false,
        latencyMs: Math.round(performance.now() - start),
        checkedAt: new Date().toLocaleTimeString(),
      });
    }

    if (r2Res && r2Res.ok) {
      const r2Data = await r2Res.json().catch(() => null);
      if (r2Data) setR2Metrics(r2Data);
    }
  }, []);

  // শুধু ট্যাব ওপেন হলে ১ বার চেক (কোনো অটো-পোলিং নেই)
  useEffect(() => {
    fetchDiagnostics();
  }, [fetchDiagnostics]);

  const handleManualSync = async () => {
    setIsSyncing(true);
    try {
      const [, syncRes] = await Promise.all([
        fetchDiagnostics(),
        syncAllTenantsMetricsAction(),
      ]);
      if (syncRes?.success && Array.isArray(syncRes.stores)) {
        onStoresSynced?.(syncRes.stores);
      }
    } catch (e) {
      console.error('Manual sync failed:', e);
    } finally {
      setIsSyncing(false);
    }
  };

  const totalStorageMB = stores.reduce(
    (acc, s) => acc + (Number(s.metrics?.storageMB ?? s.storageMB) || 0),
    0
  );
  const totalStorageQuotaMB = stores.reduce(
    (acc, s) => acc + Number(s.customLimits?.storageLimitMB || s.storageLimitMB || 250),
    0
  );
  const storageUtilizationPct =
    totalStorageQuotaMB > 0
      ? Number(((totalStorageMB / totalStorageQuotaMB) * 100).toFixed(2))
      : 0;

  const totalProducts = stores.reduce(
    (acc, s) => acc + (Number(s.metrics?.productCount ?? s.productCount) || 0),
    0
  );
  const totalOrders = stores.reduce(
    (acc, s) => acc + (Number(s.metrics?.orderCount ?? s.orderCount) || 0),
    0
  );

  const nearLimitStores = stores.filter((s) => {
    const pCount = Number(s.metrics?.productCount ?? s.productCount) || 0;
    const pLimit = Number(s.customLimits?.productLimit || s.productLimit || 50);
    const sUsed = Number(s.metrics?.storageMB ?? s.storageMB) || 0;
    const sLimit = Number(s.customLimits?.storageLimitMB || s.storageLimitMB || 250);
    return (pLimit > 0 && pCount / pLimit >= 0.85) || (sLimit > 0 && sUsed / sLimit >= 0.85);
  });

  const formatMB = (mb: number) =>
    mb >= 1024 ? `${(mb / 1024).toFixed(2)} GB` : `${mb.toFixed(2)} MB`;

  const formatBytes = (bytes: number) => {
    if (bytes >= 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${bytes} B`;
  };

  const r2StoragePct =
    r2Metrics && r2Metrics.storageLimitBytes > 0
      ? Math.min(100, Number(((r2Metrics.storageUsedBytes / r2Metrics.storageLimitBytes) * 100).toFixed(2)))
      : 0;
  const r2ClassAPct =
    r2Metrics && r2Metrics.classALimit > 0
      ? Math.min(100, Number(((r2Metrics.classAOps / r2Metrics.classALimit) * 100).toFixed(2)))
      : 0;
  const r2ClassBPct =
    r2Metrics && r2Metrics.classBLimit > 0
      ? Math.min(100, Number(((r2Metrics.classBOps / r2Metrics.classBLimit) * 100).toFixed(2)))
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between border-b border-[#ece9f0] pb-4 gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-[#42216b]">Capacity & Resources</h2>
          <p className="text-xs text-[#898493]">
            Event-driven tenant metrics, Cloudflare R2 real bucket meter, and quota thresholds
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleManualSync}
            disabled={isSyncing}
            className="px-3 py-1.5 rounded-xl border border-[#ece9f0] bg-white hover:bg-[#f7f6f9] text-xs font-bold text-[#42216b] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : `Manual Sync (${healthStatus.checkedAt})`}</span>
          </button>

          <div className="flex items-center gap-1.5 bg-[#f0ecf6]/70 p-1 rounded-xl border border-[#ece9f0]">
            <button
              type="button"
              onClick={() => setSubTab('overview')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                subTab === 'overview'
                  ? 'bg-[#42216b] text-[#b8e637] shadow-xs'
                  : 'text-[#898493] hover:text-[#282433]'
              }`}
            >
              Resource Overview
            </button>
            <button
              type="button"
              onClick={() => setSubTab('quotas')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                subTab === 'quotas'
                  ? 'bg-[#42216b] text-[#b8e637] shadow-xs'
                  : 'text-[#898493] hover:text-[#282433]'
              }`}
            >
              <span>Product Quotas</span>
              {nearLimitStores.length > 0 && (
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                    subTab === 'quotas' ? 'bg-[#b8e637] text-[#42216b]' : 'bg-[#d84a56] text-white'
                  }`}
                >
                  {nearLimitStores.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setSubTab('bandwidth')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                subTab === 'bandwidth'
                  ? 'bg-[#42216b] text-[#b8e637] shadow-xs'
                  : 'text-[#898493] hover:text-[#282433]'
              }`}
            >
              Storage Breakdown (MB)
            </button>
          </div>
        </div>
      </div>

      {subTab === 'overview' && (
        <div className="space-y-6">
          {/* Top 3 Tenant Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-[#ece9f0] shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-[#898493] uppercase">
                  Total Tenant Media
                </span>
                <HardDrive className="w-4 h-4 text-[#42216b]" />
              </div>
              <div className="text-2xl font-black text-[#42216b] mt-2">
                {formatMB(totalStorageMB)}
              </div>
              <span className="text-[11px] font-bold text-[#898493] mt-1 block">
                Allocated to Stores: {formatMB(totalStorageQuotaMB)} ({storageUtilizationPct}% used)
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#ece9f0] shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-[#898493] uppercase">
                  Total Live Products
                </span>
                <Layers className="w-4 h-4 text-[#169b62]" />
              </div>
              <div className="text-2xl font-black text-[#282433] mt-2">
                {totalProducts.toLocaleString()}
              </div>
              <span className="text-[11px] font-bold text-[#169b62] mt-1 block">
                {totalOrders.toLocaleString()} Total Processed Orders
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#ece9f0] shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-[#898493] uppercase">
                  Quota Alert Threshold
                </span>
                <AlertTriangle className="w-4 h-4 text-[#d84a56]" />
              </div>
              <div className="text-2xl font-black text-[#d84a56] mt-2">
                {nearLimitStores.length} Stores
              </div>
              <span className="text-[11px] font-bold text-[#d98b18] mt-1 block">
                Reached 85%+ of product or storage limit
              </span>
            </div>
          </div>

          {/* Cloudflare R2 Real Account Bucket Meter */}
          <div className="bg-white p-6 rounded-2xl border border-[#ece9f0] shadow-2xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Cloud className="w-5 h-5 text-[#42216b]" />
                <div>
                  <h3 className="text-sm font-extrabold text-[#42216b]">
                    Cloudflare R2 Account Bucket Meter (Monthly Free Tier)
                  </h3>
                  <p className="text-[11px] text-[#898493]">
                    Bucket: <span className="font-mono font-bold">{r2Metrics?.bucketName || 'N/A'}</span> • Free Egress Bandwidth (Zero Transfer Fees)
                  </p>
                </div>
              </div>

              {r2Metrics?.configured && !r2Metrics?.error && (
                <span
                  className={`px-3 py-1 rounded-xl text-xs font-extrabold ${
                    r2Metrics.estimatedMonthlyCostUSD > 0
                      ? 'bg-[#d98b18]/15 text-[#d98b18]'
                      : 'bg-[#169b62]/10 text-[#169b62]'
                  }`}
                >
                  Est. Overage Bill: ${r2Metrics.estimatedMonthlyCostUSD.toFixed(2)} / mo
                </span>
              )}
            </div>

            {!r2Metrics?.configured ? (
              <div className="p-4 rounded-xl bg-[#f7f6f9] border border-dashed border-[#d6d0e0] text-xs text-[#898493]">
                Add <code className="font-mono font-bold text-[#42216b]">CLOUDFLARE_API_TOKEN</code> (with Account Analytics Read permission) in your <code className="font-mono font-bold">.env</code> to display live R2 bucket storage, Class A/B operations, and bandwidth meters.
              </div>
            ) : r2Metrics.error ? (
              <div className="p-4 rounded-xl bg-[#d84a56]/10 border border-[#d84a56]/20 text-xs font-semibold text-[#d84a56]">
                Cloudflare R2 API Error: {r2Metrics.error}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1. Storage 10 GB Free */}
                <div className="p-4 rounded-xl bg-[#f7f6f9] border border-[#ece9f0] space-y-2">
                  <div className="flex justify-between text-[11px] font-extrabold text-[#898493]">
                    <span>STORAGE (10 GB FREE)</span>
                    <span className="text-[#42216b]">{r2StoragePct}%</span>
                  </div>
                  <div className="text-base font-black text-[#282433]">
                    {formatBytes(r2Metrics.storageUsedBytes)}
                  </div>
                  <div className="w-full h-2 bg-[#ece9f0] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        r2StoragePct >= 85 ? 'bg-[#d84a56]' : 'bg-[#42216b]'
                      }`}
                      style={{ width: `${r2StoragePct}%` }}
                    />
                  </div>
                  <div className="text-[10px] text-[#898493] font-semibold">
                    {formatBytes(Math.max(0, r2Metrics.storageLimitBytes - r2Metrics.storageUsedBytes))} remaining • {r2Metrics.objectCount.toLocaleString()} objects
                  </div>
                </div>

                {/* 2. Class A Operations 1M Free */}
                <div className="p-4 rounded-xl bg-[#f7f6f9] border border-[#ece9f0] space-y-2">
                  <div className="flex justify-between text-[11px] font-extrabold text-[#898493]">
                    <span>CLASS A OPS (1M FREE)</span>
                    <span className="text-[#42216b]">{r2ClassAPct}%</span>
                  </div>
                  <div className="text-base font-black text-[#282433]">
                    {r2Metrics.classAOps.toLocaleString()}
                  </div>
                  <div className="w-full h-2 bg-[#ece9f0] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        r2ClassAPct >= 85 ? 'bg-[#d84a56]' : 'bg-[#169b62]'
                      }`}
                      style={{ width: `${r2ClassAPct}%` }}
                    />
                  </div>
                  <div className="text-[10px] text-[#898493] font-semibold">
                    Uploads / Lists ($4.50/M after 1M)
                  </div>
                </div>

                {/* 3. Class B Operations 10M Free */}
                <div className="p-4 rounded-xl bg-[#f7f6f9] border border-[#ece9f0] space-y-2">
                  <div className="flex justify-between text-[11px] font-extrabold text-[#898493]">
                    <span>CLASS B OPS (10M FREE)</span>
                    <span className="text-[#42216b]">{r2ClassBPct}%</span>
                  </div>
                  <div className="text-base font-black text-[#282433]">
                    {r2Metrics.classBOps.toLocaleString()}
                  </div>
                  <div className="w-full h-2 bg-[#ece9f0] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        r2ClassBPct >= 85 ? 'bg-[#d84a56]' : 'bg-[#169b62]'
                      }`}
                      style={{ width: `${r2ClassBPct}%` }}
                    />
                  </div>
                  <div className="text-[10px] text-[#898493] font-semibold">
                    Reads / Image Views ($0.36/M after 10M)
                  </div>
                </div>

                {/* 4. Bandwidth (Free Egress) */}
                <div className="p-4 rounded-xl bg-[#f7f6f9] border border-[#ece9f0] space-y-2">
                  <div className="flex justify-between items-center text-[11px] font-extrabold text-[#898493]">
                    <span>BANDWIDTH (EGRESS FREE)</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-[#169b62]" />
                  </div>
                  <div className="text-base font-black text-[#169b62]">
                    ↓ {formatBytes(r2Metrics.bytesDownloaded)}
                  </div>
                  <div className="text-xs font-bold text-[#282433]">
                    ↑ {formatBytes(r2Metrics.bytesUploaded)} uploaded
                  </div>
                  <div className="text-[10px] text-[#169b62] font-bold">
                    Unlimited Free Data Transfer Out
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Infrastructure & Runtime Health */}
          <div className="bg-white p-6 rounded-2xl border border-[#ece9f0] shadow-2xs space-y-4">
            <h3 className="text-sm font-extrabold text-[#42216b]">
              Infrastructure & Runtime Health
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#f7f6f9] border border-[#ece9f0] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Server className="w-5 h-5 text-[#42216b]" />
                  <div>
                    <div className="text-xs font-extrabold text-[#282433]">
                      Application & MongoDB Cluster
                    </div>
                    <div className="text-[11px] text-[#898493]">
                      Last check: {healthStatus.checkedAt}
                    </div>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold ${
                    healthStatus.ok
                      ? 'bg-[#169b62]/10 text-[#169b62]'
                      : 'bg-[#d84a56]/10 text-[#d84a56]'
                  }`}
                >
                  {healthStatus.ok ? `Healthy (${healthStatus.latencyMs}ms)` : 'Degraded'}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-[#f7f6f9] border border-[#ece9f0] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Activity className="w-5 h-5 text-[#169b62]" />
                  <div>
                    <div className="text-xs font-extrabold text-[#282433]">
                      Event-Driven Metrics Engine
                    </div>
                    <div className="text-[11px] text-[#898493]">
                      Updates automatically on store activity (Zero background polling)
                    </div>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-[#42216b]/10 text-[#42216b]">
                  {stores.filter((s) => s.status === 'active').length} Live Tenants
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'quotas' && (
        <div className="bg-white border border-[#ece9f0] rounded-2xl overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#f7f6f9] border-b border-[#ece9f0] text-[11px] font-extrabold text-[#898493] uppercase tracking-wider">
                  <th className="py-3.5 px-5">Store Name</th>
                  <th className="py-3.5 px-5">Plan</th>
                  <th className="py-3.5 px-5">Products Used</th>
                  <th className="py-3.5 px-5">Quota Usage</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ece9f0] font-semibold">
                {stores.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[#898493]">
                      No stores found.
                    </td>
                  </tr>
                ) : (
                  stores.map((s) => {
                    const pCount = Number(s.metrics?.productCount ?? s.productCount) || 0;
                    const pLimit = Number(s.customLimits?.productLimit || s.productLimit || 50);
                    const percent = pLimit > 0 ? Math.min(100, Math.round((pCount / pLimit) * 100)) : 0;
                    const planName = s.planSummary || s.plan || 'Starter';

                    return (
                      <tr key={s.id} className="hover:bg-[#f7f6f9]/60">
                        <td className="py-3.5 px-5">
                          <div className="font-bold text-[#282433]">{s.name}</div>
                          <div className="text-[11px] text-[#42216b] font-mono">
                            {getStoreDisplayDomain(s)}
                          </div>
                        </td>
                        <td className="py-3.5 px-5">
                          <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-[#f0ecf6] text-[#42216b]">
                            {planName}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 font-mono">
                          {pCount} / {pLimit}
                        </td>
                        <td className="py-3.5 px-5">
                          <div className="w-36 h-2 bg-[#ece9f0] rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                percent >= 95
                                  ? 'bg-[#d84a56]'
                                  : percent >= 85
                                    ? 'bg-[#d98b18]'
                                    : 'bg-[#169b62]'
                              }`}
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                          <span
                            className={`text-[10px] font-mono mt-1 block font-bold ${
                              percent >= 95
                                ? 'text-[#d84a56]'
                                : percent >= 85
                                  ? 'text-[#d98b18]'
                                  : 'text-[#898493]'
                            }`}
                          >
                            {percent}% used
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <button
                            type="button"
                            onClick={() => onOpenLimitModal(s)}
                            className="px-3.5 py-1.5 rounded-xl bg-[#42216b] text-[#b8e637] font-extrabold text-[11px] cursor-pointer hover:bg-[#5b3488] transition shadow-2xs whitespace-nowrap"
                          >
                            + Boost Quota
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'bandwidth' && (
        <div className="bg-white border border-[#ece9f0] rounded-2xl overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#f7f6f9] border-b border-[#ece9f0] text-[11px] font-extrabold text-[#898493] uppercase tracking-wider">
                  <th className="py-3.5 px-5">Store Name</th>
                  <th className="py-3.5 px-5">Domain</th>
                  <th className="py-3.5 px-5">Media Storage Used</th>
                  <th className="py-3.5 px-5">Storage Utilization</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ece9f0] font-semibold">
                {stores.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[#898493]">
                      No stores found.
                    </td>
                  </tr>
                ) : (
                  stores.map((s) => {
                    const sUsed = Number(s.metrics?.storageMB ?? s.storageMB) || 0;
                    const sLimit = Number(s.customLimits?.storageLimitMB || s.storageLimitMB || 250);
                    const pct = sLimit > 0 ? Math.min(100, Math.round((sUsed / sLimit) * 100)) : 0;

                    return (
                      <tr key={s.id} className="hover:bg-[#f7f6f9]/60">
                        <td className="py-3.5 px-5 font-bold text-[#282433]">{s.name}</td>
                        <td className="py-3.5 px-5 font-mono text-[#42216b]">
                          {getStoreDisplayDomain(s)}
                        </td>
                        <td className="py-3.5 px-5 font-mono">
                          {sUsed.toFixed(2)} MB / {sLimit} MB
                        </td>
                        <td className="py-3.5 px-5">
                          <div className="w-36 h-2 bg-[#ece9f0] rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                pct >= 90
                                  ? 'bg-[#d84a56]'
                                  : pct >= 75
                                    ? 'bg-[#d98b18]'
                                    : 'bg-[#169b62]'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span
                            className={`text-[10px] font-mono mt-1 block font-bold ${
                              pct >= 90 ? 'text-[#d84a56]' : 'text-[#169b62]'
                            }`}
                          >
                            {pct}% Used (R2 CDN)
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <button
                            type="button"
                            onClick={() => onOpenLimitModal(s)}
                            className="px-3.5 py-1.5 rounded-xl bg-[#42216b] text-[#b8e637] font-extrabold text-[11px] cursor-pointer hover:bg-[#5b3488] transition shadow-2xs whitespace-nowrap"
                          >
                            + Boost Storage
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}