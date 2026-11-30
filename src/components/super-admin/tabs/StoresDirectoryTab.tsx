'use client';

import React, { useState, useMemo } from 'react';
import { StoreTenant, StoreStatus } from '../types/super-admin';
import { getStoreDisplayDomain } from '@/lib/tenant/domains';
import { UserCheck, ExternalLink, Globe, AlertCircle, RefreshCw, Palette } from 'lucide-react';

interface Props {
  stores: any[];
  searchQuery: string;
  onOpenLimitModal: (store: any) => void;
  onOpenSimulator: (store: any) => void;
  onToggleStatus: (storeId: string) => void;
  onRefresh?: () => void;
}

export default function StoresDirectoryTab({
  stores = [],
  searchQuery = '',
  onOpenLimitModal,
  onOpenSimulator,
  onToggleStatus,
  onRefresh
}: Props) {
  const [statusFilter, setStatusFilter] = useState<'all' | StoreStatus>('all');
  const [selectedPlan, setSelectedPlan] = useState<string>('all');
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // ফিল্টারিং লজিক
  const filtered = useMemo(() => {
    return stores.filter((s) => {
      const q = searchQuery.toLowerCase();
      const ownerName = s.owner?.name || s.ownerName || '';
      const ownerEmail = s.owner?.email || s.ownerEmail || '';
      const customDomain = s.customDomain || '';

      const matchSearch =
        (s.name && s.name.toLowerCase().includes(q)) ||
        (s.slug && s.slug.toLowerCase().includes(q)) ||
        customDomain.toLowerCase().includes(q) ||
        ownerName.toLowerCase().includes(q) ||
        ownerEmail.toLowerCase().includes(q);

      const matchStatus = statusFilter === 'all' || s.status === statusFilter;
      const planName = s.plan?.name || s.plan || 'Pro';
      const matchPlan = selectedPlan === 'all' || planName === selectedPlan;

      return matchSearch && matchStatus && matchPlan;
    });
  }, [stores, searchQuery, statusFilter, selectedPlan]);

  // ১-ক্লিক মার্চেন্ট ইম্পার্সনেশন হ্যান্ডলার
  const handleAccessAdmin = async (store: any) => {
    setActionLoadingId(store.id);
    try {
      const targetUrl = `/${store.slug}/dashboard?impersonated=true`;
      window.open(targetUrl, '_blank');
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* শীর্ষ সাব-ট্যাব পিল ফিল্টার ও অপশনস */}
      <div className="bg-white p-4 rounded-2xl border border-[#ece9f0] shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-[#f0ecf6]/60 p-1 rounded-xl border border-[#ece9f0]">
          {(['all', 'active', 'expired', 'suspended'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition cursor-pointer ${statusFilter === st ? 'bg-[#42216b] text-[#b8e637] shadow-xs' : 'text-[#898493] hover:text-[#282433]'
                }`}
            >
              {st === 'all' ? `সব স্টোর (${stores.length})` : st}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[#898493]">প্যাকেজ ফিল্টার:</span>
          <select
            value={selectedPlan}
            onChange={(e) => setSelectedPlan(e.target.value)}
            className="h-9 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-bold text-[#282433] outline-none"
          >
            <option value="all">সব প্যাকেজ</option>
            <option value="Starter">Starter</option>
            <option value="Pro">Pro</option>
            <option value="Ultra">Ultra</option>
          </select>
        </div>
      </div>

      {/* স্টোর তালিকা টেবিল */}
      <div className="bg-white border border-[#ece9f0] rounded-2xl overflow-hidden shadow-2xs">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#f7f6f9] border-b border-[#ece9f0] text-[11px] font-extrabold text-[#898493] uppercase tracking-wider">
              <th className="py-3.5 px-6">দোকানের নাম ও ডোমেইন</th>
              <th className="py-3.5 px-6">ওনার ও মোবাইল</th>
              <th className="py-3.5 px-6">প্যাকেজ ও মেয়াদ</th>
              <th className="py-3.5 px-6">ক্যাটালগ কোটা</th>
              <th className="py-3.5 px-6">মোট রেভিনিউ</th>
              <th className="py-3.5 px-6">স্ট্যাটাস</th>
              <th className="py-3.5 px-6 text-right">অ্যাকশন</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ece9f0] text-xs font-semibold">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-[#898493]">
                  কোনো স্টোর পাওয়া যায়নি।
                </td>
              </tr>
            ) : (
              filtered.map((s) => {
                const pCount = s.metrics?.productCount || s.productCount || 0;
                const pLimit = s.customLimits?.productLimit || s.productLimit || 500;
                const quotaPercent = pLimit > 0 ? Math.min(100, Math.round((pCount / pLimit) * 100)) : 0;
                const planName = s.plan?.name || s.plan || 'Pro';
                const ownerName = s.owner?.name || s.ownerName || 'N/A';
                const ownerPhone = s.owner?.phone || s.ownerPhone || 'N/A';
                const revenue = s.metrics?.revenueBDT || s.revenueBDT || 0;

                return (
                  <tr key={s.id} className="hover:bg-[#f7f6f9]/60 transition-colors">
                    {/* দোকানের নাম ও ডোমেইন */}
                    <td className="py-4 px-6">
                      <div className="font-extrabold text-[#282433]">{s.name}</div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[11px] text-[#42216b] font-mono">
                          <span className="text-[11px] text-[#42216b] font-mono">
                            {getStoreDisplayDomain(s)}
                          </span>
                        </span>
                        {s.customDomain && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] text-[#169b62] bg-[#169b62]/10 px-1.5 py-0.2 rounded font-mono font-bold">
                            <Globe className="w-2.5 h-2.5" />
                            {s.customDomain}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* ওনার ও মোবাইল */}
                    <td className="py-4 px-6 text-[#898493]">
                      <div className="text-[#282433] font-bold">{ownerName}</div>
                      <div className="text-[11px] font-mono">{ownerPhone}</div>
                    </td>

                    {/* প্যাকেজ ও মেয়াদ */}
                    <td className="py-4 px-6">
                      <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold bg-[#f0ecf6] text-[#42216b] border border-[#ece9f0]">
                        {planName}
                      </span>
                      <div className="text-[10px] text-[#898493] font-mono mt-1">
                        Exp: {s.expiresAt ? s.expiresAt.slice(0, 10) : '২০২৫-১২-৩১'}
                      </div>
                    </td>

                    {/* ক্যাটালগ কোটা */}
                    <td className="py-4 px-6">
                      <div className="flex justify-between items-center text-[11px] font-mono mb-1">
                        <span>{pCount} / {pLimit}</span>
                        <span className={quotaPercent >= 90 ? 'text-[#d84a56] font-bold' : 'text-[#898493]'}>
                          {quotaPercent}%
                        </span>
                      </div>
                      <div className="w-28 h-1.5 bg-[#ece9f0] rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${quotaPercent >= 90 ? 'bg-[#d84a56]' : 'bg-[#169b62]'}`}
                          style={{ width: `${quotaPercent}%` }}
                        />
                      </div>
                    </td>

                    {/* মোট রেভিনিউ */}
                    <td className="py-4 px-6 font-mono font-bold text-[#282433]">
                      ৳ {revenue.toLocaleString()}
                    </td>

                    {/* স্ট্যাটাস টগল বাটন */}
                    <td className="py-4 px-6">
                      <button
                        type="button"
                        onClick={() => onToggleStatus(s.id)}
                        className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold capitalize cursor-pointer px-2 py-1 rounded-lg transition hover:bg-black/5 ${s.status === 'active' ? 'text-[#169b62]' : s.status === 'expired' ? 'text-[#d84a56]' : 'text-[#d98b18]'
                          }`}
                        title="ক্লিক করে স্ট্যাটাস সক্রিয় বা সাসপেন্ড করুন"
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${s.status === 'active' ? 'bg-[#169b62]' : s.status === 'expired' ? 'bg-[#d84a56]' : 'bg-[#d98b18]'
                          }`} />
                        {s.status || 'active'}
                      </button>
                    </td>

                    {/* অ্যাকশন কন্ট্রোলস */}
                    <td className="py-4 px-6 text-right space-x-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenLimitModal(s)}
                        className="px-2.5 py-1.5 rounded-lg border border-[#ece9f0] hover:bg-[#f7f6f9] text-[11px] font-bold text-[#282433] transition cursor-pointer"
                        title="প্রোডাক্ট লিমিট বৃদ্ধি করুন"
                      >
                        Limit +
                      </button>
                      <a
                        href={`/ctrl-hq-99/builder/${s.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1.5 rounded-lg bg-[#f0ecf6] hover:bg-[#42216b] text-[#42216b] hover:text-[#b8e637] text-[11px] font-bold transition inline-flex items-center gap-1"
                        title="আলাদা উইন্ডোতে সাইট এডিটর খুলুন"
                      >
                        <Palette className="w-3.5 h-3.5" />
                        <span>Edit Site</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => onOpenSimulator(s)}
                        className="px-2 py-1.5 rounded-lg border border-[#ece9f0] hover:bg-[#f7f6f9] text-[11px] font-bold text-[#898493] transition cursor-pointer"
                        title="স্টোরফ্রন্ট প্রিভিউ সিমুলেটর"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        disabled={actionLoadingId === s.id}
                        onClick={() => handleAccessAdmin(s)}
                        className="px-3 py-1.5 rounded-xl bg-[#42216b] text-[#b8e637] text-[11px] font-bold hover:bg-[#5b3488] transition cursor-pointer inline-flex items-center gap-1 disabled:opacity-50"
                        title="পাসওয়ার্ড ছাড়া সরাসরি মার্চেন্ট প্যানেলে এক্সেস করুন"
                      >
                        {actionLoadingId === s.id ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <UserCheck className="w-3.5 h-3.5" />
                        )}
                        <span>Access</span>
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
  );
}