// src/components/super-admin/tabs/CapacityResourcesTab.tsx
'use client';

import React, { useState } from 'react';
import { StoreTenant } from '../types/super-admin';
import { HardDrive, AlertTriangle, Layers, Cpu, ArrowUpRight } from 'lucide-react';

interface Props {
  stores: StoreTenant[];
  onOpenLimitModal: (store: StoreTenant) => void;
}

export default function CapacityResourcesTab({ stores, onOpenLimitModal }: Props) {
  const [subTab, setSubTab] = useState<'overview' | 'quotas' | 'bandwidth'>('overview');

  // ৯০% এর বেশি কোটা স্পর্শ করা স্টোর
  const nearLimitStores = stores.filter(s => (s.productCount / s.productLimit) >= 0.85);

  const totalStorageMB = stores.reduce((acc, s) => acc + (s.storageMB || 0), 0);
  const totalProducts = stores.reduce((acc, s) => acc + (s.productCount || 0), 0);

  return (
    <div className="space-y-6">
      {/* শীর্ষ সাব-ট্যাব পিল বাটন */}
      <div className="flex items-center justify-between border-b border-[#ece9f0] pb-4">
        <div>
          <h2 className="text-lg font-extrabold text-[#42216b]">Capacity & Resources</h2>
          <p className="text-xs text-[#898493]">ক্লাউড রিসোর্স, প্রোডাক্ট কোটা সীমা এবং ব্যান্ডউইথ ব্যবহার ট্র্যাকার</p>
        </div>
        <div className="flex items-center gap-1.5 bg-[#f0ecf6]/70 p-1 rounded-xl border border-[#ece9f0]">
          <button
            onClick={() => setSubTab('overview')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              subTab === 'overview' ? 'bg-[#42216b] text-[#b8e637] shadow-xs' : 'text-[#898493] hover:text-[#282433]'
            }`}
          >
            Resource Overview
          </button>
          <button
            onClick={() => setSubTab('quotas')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              subTab === 'quotas' ? 'bg-[#42216b] text-[#b8e637] shadow-xs' : 'text-[#898493] hover:text-[#282433]'
            }`}
          >
            Product Quotas ({nearLimitStores.length})
          </button>
          <button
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
              <span className="text-[11px] font-extrabold text-[#898493] uppercase">মোট ব্যবহৃত স্টোরেজ</span>
              <div className="text-2xl font-black text-[#42216b] mt-2">{(totalStorageMB / 1024).toFixed(2)} GB</div>
              <span className="text-[11px] font-bold text-[#898493] mt-1 block">ক্লাউডফ্লেয়ার R2 মিডিয়া বাকেট</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-[#ece9f0] shadow-2xs">
              <span className="text-[11px] font-extrabold text-[#898493] uppercase">ক্যাটালগে মোট প্রোডাক্টস</span>
              <div className="text-2xl font-black text-[#282433] mt-2">{totalProducts.toLocaleString()} টি</div>
              <span className="text-[11px] font-bold text-[#169b62] mt-1 block">সব স্টোরের কম্বাইন্ড ইনভেন্টরি</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-[#ece9f0] shadow-2xs">
              <span className="text-[11px] font-extrabold text-[#898493] uppercase">কোটা অ্যালার্ট থ্রেশহোল্ড</span>
              <div className="text-2xl font-black text-[#d84a56] mt-2">{nearLimitStores.length} টি স্টোর</div>
              <span className="text-[11px] font-bold text-[#d98b18] mt-1 block">৮৫% এর বেশি প্রোডাক্ট লিমিট পূর্ণ</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-[#ece9f0] shadow-2xs space-y-4">
            <h3 className="text-sm font-extrabold text-[#42216b]">গ্লোবাল ক্লাস্টার ও সিস্টেম হেলথ</h3>
            <div className="p-4 rounded-xl bg-[#f7f6f9] border border-[#ece9f0] flex items-center justify-between text-xs font-semibold">
              <div className="flex items-center gap-3">
                <Cpu className="w-5 h-5 text-[#42216b]" />
                <div>
                  <div className="font-bold text-[#282433]">Next.js 15 Node Runtime & SQLite Engine</div>
                  <div className="text-[11px] text-[#898493]">Memory Usage: 412 MB / 2048 MB (Healthy)</div>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-[#169b62]/10 text-[#169b62] font-mono text-[11px] font-bold">
                100% Uptime
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ২. প্রোডাক্ট কোটা ট্র্যাকার */}
      {subTab === 'quotas' && (
        <div className="bg-white border border-[#ece9f0] rounded-2xl overflow-hidden shadow-2xs">
          <div className="p-4 bg-[#f0ecf6]/40 border-b border-[#ece9f0] flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-[#42216b] font-bold">
              <AlertTriangle className="w-4 h-4 text-[#d98b18]" />
              <span>উচ্চ প্রোডাক্ট লিমিট ব্যবহারকারী স্টোরসমূহ (কোটা ৮৫%+)</span>
            </div>
          </div>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#f7f6f9] border-b border-[#ece9f0] text-[11px] font-extrabold text-[#898493] uppercase">
                <th className="py-3.5 px-6">স্টোর নাম</th>
                <th className="py-3.5 px-6">প্ল্যান</th>
                <th className="py-3.5 px-6">প্রোডাক্ট ব্যবহার</th>
                <th className="py-3.5 px-6">কোটা প্রগ্রেস</th>
                <th className="py-3.5 px-6 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ece9f0] font-semibold">
              {nearLimitStores.map((s) => {
                const percent = Math.round((s.productCount / s.productLimit) * 100);
                return (
                  <tr key={s.id} className="hover:bg-[#f7f6f9]/60">
                    <td className="py-4 px-6 font-bold text-[#282433]">{s.name}</td>
                    <td className="py-4 px-6">
                      <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-[#f0ecf6] text-[#42216b]">
                        {s.plan}
                      </span>
                    </td>
                    <td className="py-4 px-6 font-mono">{s.productCount} / {s.productLimit} টি</td>
                    <td className="py-4 px-6">
                      <div className="w-36 h-2 bg-[#ece9f0] rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${percent >= 90 ? 'bg-[#d84a56]' : 'bg-[#d98b18]'}`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-[#898493] font-mono mt-1 block">{percent}% পূর্ণ</span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => onOpenLimitModal(s)}
                        className="px-3 py-1.5 rounded-xl bg-[#42216b] text-[#b8e637] font-extrabold text-[11px] cursor-pointer hover:bg-[#5b3488] transition"
                      >
                        + কোটা বুস্ট
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ৩. ব্যান্ডউইথ ও স্টোরেজ */}
      {subTab === 'bandwidth' && (
        <div className="bg-white border border-[#ece9f0] rounded-2xl overflow-hidden shadow-2xs">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#f7f6f9] border-b border-[#ece9f0] text-[11px] font-extrabold text-[#898493] uppercase">
                <th className="py-3.5 px-6">দোকানের নাম</th>
                <th className="py-3.5 px-6">সাবডোমেইন</th>
                <th className="py-3.5 px-6">স্টোরেজ ব্যবহার (MB)</th>
                <th className="py-3.5 px-6">ব্যান্ডউইথ ক্যাপাসিটি</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ece9f0] font-semibold">
              {stores.map((s) => (
                <tr key={s.id} className="hover:bg-[#f7f6f9]/60">
                  <td className="py-4 px-6 font-bold">{s.name}</td>
                  <td className="py-4 px-6 font-mono text-[#42216b]">{s.slug}.dokanos.com</td>
                  <td className="py-4 px-6 font-mono">{s.storageMB} MB / {s.storageLimitMB} MB</td>
                  <td className="py-4 px-6">
                    <span className="text-[11px] font-bold text-[#169b62] bg-[#169b62]/10 px-2 py-0.5 rounded">
                      আনলিমিটেড ট্রান্সফার
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}