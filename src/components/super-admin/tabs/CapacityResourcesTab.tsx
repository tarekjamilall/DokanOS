// src/components/super-admin/tabs/CapacityResourcesTab.tsx
'use client';

import React, { useState } from 'react';
import { HardDrive, AlertTriangle, Cpu, Layers, Server, ShieldAlert } from 'lucide-react';
import { getStoreDisplayDomain } from '@/lib/tenant/domains';

interface Props {
  stores: any[];
  onOpenLimitModal: (store: any) => void;
}

export default function CapacityResourcesTab({ stores = [], onOpenLimitModal }: Props) {
  const [subTab, setSubTab] = useState<'overview' | 'quotas' | 'bandwidth'>('overview');

  // ডেটাবেস থেকে প্রাপ্ত আসল কোটা ও স্টোরেজ হিসাব
  const totalStorageMB = stores.reduce(
    (acc, s) => acc + (s.metrics?.storageMB || s.storageMB || 0),
    0
  );
  const totalProducts = stores.reduce(
    (acc, s) => acc + (s.metrics?.productCount || s.productCount || 0),
    0
  );

  // ৮৫% বা তার বেশি কোটা ব্যবহার করা ঝুঁকিপূর্ণ স্টোরসমূহ
  const nearLimitStores = stores.filter((s) => {
    const pCount = s.metrics?.productCount || s.productCount || 0;
    const pLimit = s.customLimits?.productLimit || s.productLimit || 500;
    return pLimit > 0 && (pCount / pLimit) >= 0.85;
  });

  return (
    <div className="space-y-6">
      {/* শীর্ষ সাব-ট্যাব পিল ফিল্টার */}
      <div className="flex flex-wrap items-center justify-between border-b border-[#ece9f0] pb-4 gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-[#42216b]">Capacity & Resources</h2>
          <p className="text-xs text-[#898493]">ক্লাউড স্টোরেজ, ডাটাবেস ক্যাপাসিটি এবং ক্যাটালগ কোটা থ্রেশহোল্ড ট্র্যাকার</p>
        </div>

        <div className="flex items-center gap-1.5 bg-[#f0ecf6]/70 p-1 rounded-xl border border-[#ece9f0]">
          <button
            type="button"
            onClick={() => setSubTab('overview')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              subTab === 'overview' ? 'bg-[#42216b] text-[#b8e637] shadow-xs' : 'text-[#898493] hover:text-[#282433]'
            }`}
          >
            Resource Overview
          </button>
          <button
            type="button"
            onClick={() => setSubTab('quotas')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              subTab === 'quotas' ? 'bg-[#42216b] text-[#b8e637] shadow-xs' : 'text-[#898493] hover:text-[#282433]'
            }`}
          >
            <span>Product Quotas</span>
            {nearLimitStores.length > 0 && (
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                subTab === 'quotas' ? 'bg-[#b8e637] text-[#42216b]' : 'bg-[#d84a56] text-white'
              }`}>
                {nearLimitStores.length}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setSubTab('bandwidth')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              subTab === 'bandwidth' ? 'bg-[#42216b] text-[#b8e637] shadow-xs' : 'text-[#898493] hover:text-[#282433]'
            }`}
          >
            Bandwidth & Storage (MB)
          </button>
        </div>
      </div>

      {/* ১. রিসোর্স ওভারভিউ */}
      {subTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-[#ece9f0] shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-[#898493] uppercase">মোট ব্যবহৃত স্টোরেজ</span>
                <HardDrive className="w-4 h-4 text-[#42216b]" />
              </div>
              <div className="text-2xl font-black text-[#42216b] mt-2">
                {(totalStorageMB / 1024).toFixed(2)} GB
              </div>
              <span className="text-[11px] font-bold text-[#898493] mt-1 block">
                Cloudflare R2 / S3 মিডিয়া স্টোরেজ বাকেট
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#ece9f0] shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-[#898493] uppercase">মোট লাইভ প্রোডাক্টস</span>
                <Layers className="w-4 h-4 text-[#169b62]" />
              </div>
              <div className="text-2xl font-black text-[#282433] mt-2">
                {totalProducts.toLocaleString()} টি
              </div>
              <span className="text-[11px] font-bold text-[#169b62] mt-1 block">
                সমগ্র প্ল্যাটফর্মের সংযুক্ত ক্যাটালগ
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#ece9f0] shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-[#898493] uppercase">কোটা সতর্কতা থ্রেশহোল্ড</span>
                <AlertTriangle className="w-4 h-4 text-[#d84a56]" />
              </div>
              <div className="text-2xl font-black text-[#d84a56] mt-2">
                {nearLimitStores.length} টি স্টোর
              </div>
              <span className="text-[11px] font-bold text-[#d98b18] mt-1 block">
                ৮৫% এর বেশি প্রোডাক্ট লিমিট অতিক্রান্ত
              </span>
            </div>
          </div>

          {/* ক্লাস্টার ও ইনফ্রাস্ট্রাকচার স্ট্যাটাস */}
          <div className="bg-white p-6 rounded-2xl border border-[#ece9f0] shadow-2xs space-y-4">
            <h3 className="text-sm font-extrabold text-[#42216b]">গ্লোবাল ইনফ্রাস্ট্রাকচার ও ইঞ্জিন পারফরম্যান্স</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#f7f6f9] border border-[#ece9f0] flex items-center justify-between text-xs font-semibold">
                <div className="flex items-center gap-3">
                  <Cpu className="w-5 h-5 text-[#42216b]" />
                  <div>
                    <div className="font-bold text-[#282433]">Node.js Runtime & Payload Core</div>
                    <div className="text-[11px] text-[#898493]">ডাটাবেস কানেকশন পুল: সক্রিয় (Healthy)</div>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-[#169b62]/10 text-[#169b62] font-mono text-[11px] font-bold">
                  99.98%
                </span>
              </div>

              <div className="p-4 rounded-xl bg-[#f7f6f9] border border-[#ece9f0] flex items-center justify-between text-xs font-semibold">
                <div className="flex items-center gap-3">
                  <Server className="w-5 h-5 text-[#169b62]" />
                  <div>
                    <div className="font-bold text-[#282433]">Edge CDN & SSL Engine</div>
                    <div className="text-[11px] text-[#898493]">ওয়াইল্ডকার্ড রাউটার লেটেন্সি: 18ms</div>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-[#169b62]/10 text-[#169b62] font-mono text-[11px] font-bold">
                  Active
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ২. প্রোডাক্ট কোটা ট্র্যাকার টেবিল */}
      {subTab === 'quotas' && (
        <div className="bg-white border border-[#ece9f0] rounded-2xl overflow-hidden shadow-2xs space-y-0">
          <div className="p-4 bg-[#f0ecf6]/40 border-b border-[#ece9f0] flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-[#42216b] font-bold">
              <ShieldAlert className="w-4 h-4 text-[#d98b18]" />
              <span>উচ্চ প্রোডাক্ট লিমিট ব্যবহারকারী স্টোরসমূহ (কোটা ৮৫%+)</span>
            </div>
            <span className="text-[11px] text-[#898493] font-semibold">
              মার্চেন্ট ব্লক হওয়ার পূর্বে কোটা বৃদ্ধি করুন
            </span>
          </div>

          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#f7f6f9] border-b border-[#ece9f0] text-[11px] font-extrabold text-[#898493] uppercase tracking-wider">
                <th className="py-3.5 px-6">স্টোর নাম ও ডোমেইন</th>
                <th className="py-3.5 px-6">প্যাকেজ</th>
                <th className="py-3.5 px-6">প্রোডাক্ট ব্যবহার</th>
                <th className="py-3.5 px-6">কোটা প্রগ্রেস</th>
                <th className="py-3.5 px-6 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ece9f0] font-semibold">
              {nearLimitStores.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#898493]">
                    কোনো স্টোর এই মুহূর্তে সতর্কবার্তা সীমায় (৮৫%+) নেই। সমস্ত স্টোর নিরাপদে চলছে।
                  </td>
                </tr>
              ) : (
                nearLimitStores.map((s) => {
                  const pCount = s.metrics?.productCount || s.productCount || 0;
                  const pLimit = s.customLimits?.productLimit || s.productLimit || 500;
                  const percent = Math.min(100, Math.round((pCount / pLimit) * 100));
                  const planName = s.plan?.name || s.plan || 'Pro';

                  return (
                    <tr key={s.id} className="hover:bg-[#f7f6f9]/60">
                      <td className="py-4 px-6">
                        <div className="font-bold text-[#282433]">{s.name}</div>
                        <div className="text-[11px] text-[#42216b] font-mono">{getStoreDisplayDomain(s)}</div>
                      </td>
                      <td className="py-4 px-6">
                        <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-[#f0ecf6] text-[#42216b]">
                          {planName}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-mono">
                        {pCount} / {pLimit} টি
                      </td>
                      <td className="py-4 px-6">
                        <div className="w-36 h-2 bg-[#ece9f0] rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${percent >= 95 ? 'bg-[#d84a56]' : 'bg-[#d98b18]'}`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <span className={`text-[10px] font-mono mt-1 block font-bold ${
                          percent >= 95 ? 'text-[#d84a56]' : 'text-[#d98b18]'
                        }`}>
                          {percent}% পূর্ণ
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <button
                          type="button"
                          onClick={() => onOpenLimitModal(s)}
                          className="px-3.5 py-1.5 rounded-xl bg-[#42216b] text-[#b8e637] font-extrabold text-[11px] cursor-pointer hover:bg-[#5b3488] transition shadow-2xs"
                        >
                          + কোটা বুস্ট
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* ৩. ব্যান্ডউইথ ও স্টোরেজ টেবিল */}
      {subTab === 'bandwidth' && (
        <div className="bg-white border border-[#ece9f0] rounded-2xl overflow-hidden shadow-2xs">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#f7f6f9] border-b border-[#ece9f0] text-[11px] font-extrabold text-[#898493] uppercase tracking-wider">
                <th className="py-3.5 px-6">দোকানের নাম</th>
                <th className="py-3.5 px-6">সাবডোমেইন</th>
                <th className="py-3.5 px-6">স্টোরেজ কোটা (MB)</th>
                <th className="py-3.5 px-6">ব্যান্ডউইথ ক্যাপাসিটি</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ece9f0] font-semibold">
              {stores.map((s) => {
                const sUsed = s.metrics?.storageMB || s.storageMB || 50;
                const sLimit = s.customLimits?.storageLimitMB || s.storageLimitMB || 2048;

                return (
                  <tr key={s.id} className="hover:bg-[#f7f6f9]/60">
                    <td className="py-4 px-6 font-bold text-[#282433]">{s.name}</td>
                    <td className="py-4 px-6 font-mono text-[#42216b]">{getStoreDisplayDomain(s)}</td>
                    <td className="py-4 px-6 font-mono">
                      {sUsed} MB / {sLimit} MB
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-[11px] font-bold text-[#169b62] bg-[#169b62]/10 px-2.5 py-0.5 rounded-lg">
                        আনলিমিটেড এজ ক্যাশিং
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}