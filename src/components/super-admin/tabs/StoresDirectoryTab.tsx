// src/components/super-admin/tabs/StoresDirectoryTab.tsx
'use client';

import React, { useState, useMemo } from 'react';
import { StoreStatus } from '../types/super-admin';
import { getStoreDisplayDomain } from '@/lib/tenant/domains';
import {
  UserCheck,
  ExternalLink,
  Globe,
  RefreshCw,
  Palette,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';

interface Props {
  stores: any[];
  searchQuery: string;
  onOpenLimitModal: (store: any) => void;
  onOpenSimulator: (store: any) => void;
  onChangeStatus: (storeId: string, nextStatus: StoreStatus) => void;
  onStoreUpdated?: (storeId: string, patch: Record<string, any>) => void;
  onNotify?: (msg: string, type?: 'success' | 'error') => void;
}

export default function StoresDirectoryTab({
  stores = [],
  searchQuery = '',
  onOpenLimitModal,
  onOpenSimulator,
  onChangeStatus,
  onStoreUpdated,
  onNotify,
}: Props) {
  const [statusFilter, setStatusFilter] = useState<'all' | StoreStatus>('all');
  const [selectedPlan, setSelectedPlan] = useState<string>('all');
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [verifyingDnsId, setVerifyingDnsId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return stores.filter((s) => {
      const q = searchQuery.toLowerCase();
      const ownerName = s.ownerName || s.name || '';
      const ownerEmail = s.merchantEmail || s.ownerEmail || '';
      const customDomain = s.customDomain || '';

      const matchSearch =
        (s.name && s.name.toLowerCase().includes(q)) ||
        (s.slug && s.slug.toLowerCase().includes(q)) ||
        customDomain.toLowerCase().includes(q) ||
        ownerName.toLowerCase().includes(q) ||
        ownerEmail.toLowerCase().includes(q);

      const matchStatus = statusFilter === 'all' || s.status === statusFilter;
      const planName = String(s.planSummary || s.plan || 'Starter').toLowerCase();
      const matchPlan =
        selectedPlan === 'all' || planName.includes(selectedPlan.toLowerCase());

      return matchSearch && matchStatus && matchPlan;
    });
  }, [stores, searchQuery, statusFilter, selectedPlan]);

  const handleAccessAdmin = async (store: any) => {
    setActionLoadingId(store.id);
    try {
      const res = await fetch('/api/super-admin/impersonate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain: store.slug }),
      });
      const data = await res.json();
      if (!res.ok || !data.redirectUrl) {
        onNotify?.(data.error || 'Failed to start impersonation session.', 'error');
        return;
      }
      window.open(data.redirectUrl, '_blank', 'noopener,noreferrer');
    } catch {
      onNotify?.('Network error while accessing merchant dashboard.', 'error');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleVerifyDns = async (store: any) => {
    setVerifyingDnsId(store.id);
    try {
      const res = await fetch('/api/super-admin/verify-dns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tenantId: store.id }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        onStoreUpdated?.(store.id, { domainVerified: Boolean(data.verified) });
        onNotify?.(
          data.message || 'DNS status updated.',
          data.verified ? 'success' : 'error'
        );
      } else {
        onNotify?.(data.error || 'DNS verification failed.', 'error');
      }
    } catch {
      onNotify?.('Network error during DNS verification.', 'error');
    } finally {
      setVerifyingDnsId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white p-3.5 rounded-2xl border border-[#ece9f0] shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 bg-[#f0ecf6]/60 p-1 rounded-xl border border-[#ece9f0]">
          {(['all', 'active', 'trial', 'expired', 'suspended'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#42216b] text-[#b8e637] shadow-xs'
                  : 'text-[#898493] hover:text-[#282433]'
              }`}
            >
              {st === 'all' ? `All Stores (${stores.length})` : st}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[#898493]">Plan:</span>
          <select
            value={selectedPlan}
            onChange={(e) => setSelectedPlan(e.target.value)}
            className="h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-bold text-[#282433] outline-none"
          >
            <option value="all">All Plans</option>
            <option value="starter">Starter</option>
            <option value="business">Business</option>
            <option value="enterprise">Enterprise</option>
            <option value="custom">Custom</option>
          </select>
        </div>
      </div>

      <div className="bg-white border border-[#ece9f0] rounded-2xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#f7f6f9] border-b border-[#ece9f0] text-[10px] font-extrabold text-[#898493] uppercase tracking-wider">
                <th className="py-3 px-3">Store & Domains</th>
                <th className="py-3 px-3">Owner</th>
                <th className="py-3 px-3">Plan & Expiry</th>
                <th className="py-3 px-3">Quota & GMV</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right sticky right-0 bg-[#f7f6f9] shadow-[-6px_0_12px_-6px_rgba(40,36,51,0.08)]">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ece9f0] text-xs font-semibold">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#898493]">
                    No stores matched your filter.
                  </td>
                </tr>
              ) : (
                filtered.map((s) => {
                  const pCount = s.metrics?.productCount ?? s.productCount ?? 0;
                  const pLimit = s.customLimits?.productLimit || s.productLimit || 50;
                  const quotaPercent =
                    pLimit > 0 ? Math.min(100, Math.round((pCount / pLimit) * 100)) : 0;
                  const planName = s.planSummary || s.plan || 'Starter';
                  const ownerName = s.ownerName || s.name || 'Merchant';
                  const ownerPhone = s.contactPhone || s.ownerPhone || '—';
                  const ownerEmail = s.merchantEmail || s.ownerEmail || '';
                  const revenue = Number(s.metrics?.revenueBDT ?? s.revenueBDT) || 0;
                  const expiryText = s.expiresAt
                    ? String(s.expiresAt).slice(0, 10)
                    : 'No Expiry';

                  return (
                    <tr
                      key={s.id}
                      className="group hover:bg-[#f7f6f9] transition-colors"
                    >
                      <td className="py-3 px-3 align-top max-w-[210px]">
                        <div className="font-extrabold text-[#282433] truncate">
                          {s.name}
                        </div>
                        <div className="flex flex-col items-start gap-1 mt-1">
                          <a
                            href={`/${s.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] text-[#42216b] hover:underline font-mono inline-flex items-center gap-1 max-w-full"
                          >
                            <span className="truncate">{getStoreDisplayDomain(s)}</span>
                            <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                          </a>
                          {s.customDomain && (
                            <div className="flex flex-wrap items-center gap-1">
                              <a
                                href={`https://${s.customDomain}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[10px] text-[#169b62] bg-[#169b62]/10 hover:bg-[#169b62]/20 px-1.5 py-0.5 rounded font-mono font-bold transition max-w-full"
                              >
                                <Globe className="w-2.5 h-2.5 shrink-0" />
                                <span className="truncate">{s.customDomain}</span>
                                <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                              </a>
                              <button
                                type="button"
                                disabled={verifyingDnsId === s.id}
                                onClick={() => handleVerifyDns(s)}
                                className={`inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded font-bold cursor-pointer transition ${
                                  s.domainVerified
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
                                }`}
                                title="Verify Custom Domain DNS"
                              >
                                {verifyingDnsId === s.id ? (
                                  <RefreshCw className="w-2.5 h-2.5 animate-spin" />
                                ) : s.domainVerified ? (
                                  <CheckCircle2 className="w-2.5 h-2.5" />
                                ) : (
                                  <ShieldAlert className="w-2.5 h-2.5" />
                                )}
                                <span>{s.domainVerified ? 'DNS OK' : 'Verify DNS'}</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-3 text-[#898493] align-top max-w-[155px]">
                        <div className="text-[#282433] font-bold truncate">
                          {ownerName}
                        </div>
                        <div className="text-[11px] font-mono truncate">{ownerPhone}</div>
                        {ownerEmail && (
                          <div className="text-[10px] text-[#898493] truncate">
                            {ownerEmail}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-3 align-top">
                        <span className="inline-block px-2 py-0.5 rounded-lg text-[10px] font-extrabold bg-[#f0ecf6] text-[#42216b] border border-[#ece9f0] max-w-[140px] truncate">
                          {planName}
                        </span>
                        <div className="text-[10px] text-[#898493] font-mono mt-1 whitespace-nowrap">
                          Exp: {expiryText}
                        </div>
                      </td>

                      <td className="py-3 px-3 align-top">
                        <div className="font-mono font-bold text-[#282433] whitespace-nowrap mb-1">
                          ৳ {revenue.toLocaleString()}
                        </div>
                        <div className="flex justify-between items-center text-[10px] font-mono mb-0.5 w-24">
                          <span>
                            {pCount}/{pLimit}
                          </span>
                          <span
                            className={
                              quotaPercent >= 90
                                ? 'text-[#d84a56] font-bold'
                                : 'text-[#898493]'
                            }
                          >
                            {quotaPercent}%
                          </span>
                        </div>
                        <div className="w-24 h-1.5 bg-[#ece9f0] rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              quotaPercent >= 90 ? 'bg-[#d84a56]' : 'bg-[#169b62]'
                            }`}
                            style={{ width: `${quotaPercent}%` }}
                          />
                        </div>
                      </td>

                      <td className="py-3 px-3 align-top">
                        <select
                          value={s.status || 'active'}
                          onChange={(e) =>
                            onChangeStatus(s.id, e.target.value as StoreStatus)
                          }
                          className={`h-8 px-2 rounded-lg border text-[11px] font-extrabold capitalize outline-none cursor-pointer ${
                            s.status === 'active'
                              ? 'bg-[#169b62]/10 border-[#169b62]/30 text-[#169b62]'
                              : s.status === 'expired'
                                ? 'bg-[#d84a56]/10 border-[#d84a56]/30 text-[#d84a56]'
                                : s.status === 'trial'
                                  ? 'bg-[#42216b]/10 border-[#42216b]/30 text-[#42216b]'
                                  : 'bg-[#d98b18]/10 border-[#d98b18]/30 text-[#d98b18]'
                          }`}
                        >
                          <option value="active">Active</option>
                          <option value="trial">Trial</option>
                          <option value="suspended">Suspended</option>
                          <option value="expired">Expired</option>
                        </select>
                      </td>

                      <td className="py-3 px-3 text-right whitespace-nowrap align-top sticky right-0 bg-white group-hover:bg-[#f7f6f9] transition-colors shadow-[-6px_0_12px_-6px_rgba(40,36,51,0.08)]">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => onOpenLimitModal(s)}
                            className="px-2 py-1.5 rounded-lg border border-[#ece9f0] hover:bg-white text-[11px] font-bold text-[#282433] transition cursor-pointer whitespace-nowrap"
                            title="Adjust product limit & expiry"
                          >
                            Limit +
                          </button>

                          <a
                            href={`/ctrl-hq-99/builder/${s.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2 py-1.5 rounded-lg bg-[#f0ecf6] hover:bg-[#42216b] text-[#42216b] hover:text-[#b8e637] text-[11px] font-bold transition inline-flex items-center gap-1 whitespace-nowrap"
                            title="Open Visual Site Builder"
                          >
                            <Palette className="w-3.5 h-3.5 shrink-0" />
                            <span>Edit Site</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => onOpenSimulator(s)}
                            className="px-1.5 py-1.5 rounded-lg border border-[#ece9f0] hover:bg-white text-[11px] font-bold text-[#898493] transition cursor-pointer"
                            title="Storefront Info Simulator"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            disabled={actionLoadingId === s.id}
                            onClick={() => handleAccessAdmin(s)}
                            className="px-2.5 py-1.5 rounded-xl bg-[#42216b] text-[#b8e637] text-[11px] font-bold hover:bg-[#5b3488] transition cursor-pointer inline-flex items-center gap-1 disabled:opacity-50 whitespace-nowrap"
                            title="Impersonate merchant dashboard without password"
                          >
                            {actionLoadingId === s.id ? (
                              <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0" />
                            ) : (
                              <UserCheck className="w-3.5 h-3.5 shrink-0" />
                            )}
                            <span>Access</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}