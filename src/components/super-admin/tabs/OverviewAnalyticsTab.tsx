'use client';

import React, { useState } from 'react';
import { 
  Store, 
  CheckCircle2, 
  DollarSign, 
  Package, 
  AlertCircle,
  TrendingUp,
  RefreshCw,
  Clock
} from 'lucide-react';

interface Props {
  stores: any[];
  onRefresh?: () => void;
  isLoading?: boolean;
}

export default function OverviewAnalyticsTab({ stores = [], onRefresh, isLoading = false }: Props) {
  const [subTab, setSubTab] = useState<'kpi' | 'sales' | 'alerts'>('kpi');

  // ডেটাবেসের আসল মেট্রিক্স হিসাব
  const totalStores = stores.length;
  const activeStores = stores.filter(s => s.status === 'active').length;
  const expiredStores = stores.filter(s => s.status === 'expired').length;
  const totalRevenue = stores.reduce((acc, s) => acc + (s.metrics?.revenueBDT || s.revenueBDT || 0), 0);
  const totalProducts = stores.reduce((acc, s) => acc + (s.metrics?.productCount || s.productCount || 0), 0);
  const totalOrders = stores.reduce((acc, s) => acc + (s.metrics?.orderCount || s.orderCount || 0), 0);

  // ডাইনামিক অ্যালার্টস (ডেটাবেস ভিত্তিক)
  const alerts = stores.flatMap(s => {
    const list = [];
    const pCount = s.metrics?.productCount || s.productCount || 0;
    const pLimit = s.customLimits?.productLimit || s.productLimit || 500;
    if (pLimit > 0 && (pCount / pLimit) >= 0.85) {
      list.push({
        id: `limit_${s.id}`,
        text: `${s.name} উচ্চ প্রোডাক্ট কোটা সীমা স্পর্শ করেছে (${pCount}/${pLimit})`,
        type: (pCount / pLimit) >= 0.95 ? 'danger' : 'warning',
        time: 'কোটা মনিটর',
      });
    }
    if (s.status === 'expired') {
      list.push({
        id: `exp_${s.id}`,
        text: `${s.name} সাবস্ক্রিপশন মেয়াদোত্তীর্ণ অবস্থায় রয়েছে`,
        type: 'danger',
        time: 'অ্যাকাউন্ট স্ট্যাটাস',
      });
    }
    return list;
  });

  return (
    <div className="space-y-6">
      {/* শীর্ষ সাব-ট্যাব পিলস ও রিফ্রেশ কন্ট্রোল */}
      <div className="flex flex-wrap items-center justify-between border-b border-[#ece9f0] pb-4 gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-[#42216b] flex items-center gap-2">
            <span>Overview & Analytics</span>
            {isLoading && <RefreshCw className="w-4 h-4 text-[#42216b] animate-spin" />}
          </h2>
          <p className="text-xs text-[#898493]">ডেটাবেস থেকে প্রাপ্ত লাইভ ইকোসিস্টেম পারফরম্যান্স ও নোটিফিকেশন ফিড</p>
        </div>

        <div className="flex items-center gap-2">
          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={isLoading}
              className="p-2 rounded-xl border border-[#ece9f0] bg-white hover:bg-[#f7f6f9] text-[#42216b] transition cursor-pointer"
              title="ডেটাবেস রিফ্রেশ করুন"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          )}

          <div className="flex items-center gap-1.5 bg-[#f0ecf6]/70 p-1 rounded-xl border border-[#ece9f0]">
            <button
              type="button"
              onClick={() => setSubTab('kpi')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                subTab === 'kpi' ? 'bg-[#42216b] text-[#b8e637] shadow-xs' : 'text-[#898493] hover:text-[#282433]'
              }`}
            >
              KPI Overview
            </button>
            <button
              type="button"
              onClick={() => setSubTab('sales')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                subTab === 'sales' ? 'bg-[#42216b] text-[#b8e637] shadow-xs' : 'text-[#898493] hover:text-[#282433]'
              }`}
            >
              Sales & GMV Trends
            </button>
            <button
              type="button"
              onClick={() => setSubTab('alerts')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                subTab === 'alerts' ? 'bg-[#42216b] text-[#b8e637] shadow-xs' : 'text-[#898493] hover:text-[#282433]'
              }`}
            >
              Live Alerts ({alerts.length})
            </button>
          </div>
        </div>
      </div>

      {/* ১. KPI ভিউ */}
      {subTab === 'kpi' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-[#ece9f0] shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-[#898493] uppercase">মোট টেন্যান্ট স্টোর</span>
                <Store className="w-4 h-4 text-[#42216b]" />
              </div>
              <div className="text-2xl font-black text-[#42216b] mt-2">{totalStores} টি</div>
              <div className="flex items-center gap-1.5 mt-1 text-[11px] font-bold text-[#169b62]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{activeStores} টি সক্রিয় স্টোর</span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#ece9f0] shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-[#898493] uppercase">প্ল্যাটফর্ম জিএমভি</span>
                <DollarSign className="w-4 h-4 text-[#169b62]" />
              </div>
              <div className="text-2xl font-black text-[#282433] mt-2">৳ {totalRevenue.toLocaleString()}</div>
              <div className="text-[11px] font-bold text-[#42216b] mt-1">সর্বমোট মার্চেন্ট ট্রানজেকশন</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#ece9f0] shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-[#898493] uppercase">ক্যাটালগ প্রোডাক্টস</span>
                <Package className="w-4 h-4 text-[#5b3488]" />
              </div>
              <div className="text-2xl font-black text-[#282433] mt-2">{totalProducts.toLocaleString()} টি</div>
              <div className="text-[11px] font-bold text-[#898493] mt-1">{totalOrders.toLocaleString()} টি সফল অর্ডার</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#ece9f0] shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-[#898493] uppercase">মেয়াদোত্তীর্ণ স্টোর</span>
                <AlertCircle className="w-4 h-4 text-[#d84a56]" />
              </div>
              <div className="text-2xl font-black text-[#d84a56] mt-2">{expiredStores} টি</div>
              <div className="text-[11px] font-bold text-[#d98b18] mt-1">রিনিউয়াল প্রয়োজন</div>
            </div>
          </div>
        </div>
      )}

      {/* ২. সেলস ও রেভিনিউ ট্রেন্ড */}
      {subTab === 'sales' && (
        <div className="bg-white p-6 rounded-2xl border border-[#ece9f0] shadow-2xs space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-[#ece9f0]">
            <div>
              <h3 className="text-sm font-extrabold text-[#42216b]">শীর্ষ পারফর্মিং মার্চেন্ট স্টোরসমূহ</h3>
              <p className="text-xs text-[#898493]">ডাটাবেসের আসল GMV ভলিউম অনুযায়ী সাজানো</p>
            </div>
          </div>

          <div className="divide-y divide-[#ece9f0]">
            {[...stores]
              .sort((a, b) => (b.metrics?.revenueBDT || b.revenueBDT || 0) - (a.metrics?.revenueBDT || a.revenueBDT || 0))
              .slice(0, 7)
              .map((s, idx) => (
                <div key={s.id} className="py-3.5 flex items-center justify-between text-xs font-semibold">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-lg bg-[#f0ecf6] text-[#42216b] flex items-center justify-center font-bold text-xs">
                      {idx + 1}
                    </span>
                    <div>
                      <div className="font-bold text-[#282433]">{s.name}</div>
                      <div className="text-[11px] text-[#898493]">{s.slug}.dokanos.com</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold font-mono text-[#42216b]">
                      ৳ {(s.metrics?.revenueBDT || s.revenueBDT || 0).toLocaleString()}
                    </div>
                    <div className="text-[11px] text-[#898493]">
                      {(s.metrics?.orderCount || s.orderCount || 0)} টি অর্ডার
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* ৩. লাইভ অ্যালার্ট ফিড */}
      {subTab === 'alerts' && (
        <div className="bg-white p-6 rounded-2xl border border-[#ece9f0] shadow-2xs space-y-3">
          <h3 className="text-sm font-extrabold text-[#42216b] pb-2 border-b border-[#ece9f0]">
            সিস্টেমের গুরুত্বপূর্ণ অ্যালার্ট লগস
          </h3>
          {alerts.length === 0 ? (
            <div className="p-4 text-center text-xs text-[#898493]">সবকিছু স্বাভাবিক রয়েছে, কোনো ক্রিটিকাল অ্যালার্ট নেই।</div>
          ) : (
            <div className="space-y-2.5">
              {alerts.map((n) => (
                <div
                  key={n.id}
                  className={`p-3.5 rounded-xl border flex items-center justify-between text-xs font-semibold ${
                    n.type === 'danger'
                      ? 'bg-[#d84a56]/5 border-[#d84a56]/20 text-[#d84a56]'
                      : 'bg-[#d98b18]/5 border-[#d98b18]/20 text-[#d98b18]'
                  }`}
                >
                  <span>{n.text}</span>
                  <span className="text-[10px] opacity-75 font-mono">{n.time}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
