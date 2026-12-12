'use client';

import React, { useState, useEffect } from 'react';

type QuickActionToolbarProps = {
  domain?: string;
  orders?: any[];
  initialMaintenanceMode?: boolean;
  onNavigateTab?: (tab: string, sub?: string, subsub?: string) => void;
};

export default function QuickActionToolbar({
  domain = '',
  orders = [],
  initialMaintenanceMode = false,
  onNavigateTab,
}: QuickActionToolbarProps) {
  const [isStoreLive, setIsStoreLive] = useState(!initialMaintenanceMode);
  const [toggling, setToggling] = useState(false);
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('bn-BD', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      });
      const dateStr = now.toLocaleDateString('bn-BD', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
      setCurrentTime(`ঢাকা সময়: ${dateStr} • ${timeStr}`);
    };

    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleToggleMaintenance = async () => {
    if (toggling) return;
    const nextLive = !isStoreLive;
    setToggling(true);
    try {
      const res = await fetch('/api/merchant/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain,
          settings: { maintenanceMode: !nextLive },
        }),
      });
      if (res.ok) {
        setIsStoreLive(nextLive);
      }
    } catch {
      // ignore
    } finally {
      setToggling(false);
    }
  };

  const handleExportOrdersCSV = () => {
    const csvHeader = 'Order Number,Customer Name,Phone,Grand Total (BDT),Status,Date\n';
    const rows =
      orders.length > 0
        ? orders.map((o) => {
            const num = String(o.orderNumber || o.id || '').replace(/,/g, ' ');
            const name = String(o.customerName || o.shippingAddress?.name || 'Customer').replace(/,/g, ' ');
            const phone = String(o.customerPhone || o.shippingAddress?.phone || '').replace(/,/g, ' ');
            const total = Number(o.grandTotal ?? o.total ?? 0);
            const status = String(o.orderStatus || o.status || 'pending');
            const dt = o.createdAt ? new Date(o.createdAt).toISOString().slice(0, 10) : '';
            return `${num},${name},${phone},${total},${status},${dt}`;
          })
        : ['No orders yet,,,,'];

    const blob = new Blob(['\uFEFF' + csvHeader + rows.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `orders-manifest-${domain || 'store'}-${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const storePreviewHref = domain ? `/${domain}` : '/';

  return (
    <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="text-xs font-bold text-slate-600 bg-stone-100 px-3.5 py-2 rounded-xl border border-stone-200 font-mono flex items-center gap-2 w-fit">
          <span>🕒</span>
          <span>{currentTime || 'ঢাকা সময় লোড হচ্ছে...'}</span>
        </div>

        <button
          type="button"
          disabled={toggling}
          onClick={handleToggleMaintenance}
          className={`text-xs font-extrabold px-3.5 py-2 rounded-xl border transition flex items-center gap-2 w-fit cursor-pointer disabled:opacity-60 ${
            isStoreLive
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
              : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              isStoreLive ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
            }`}
          />
          <span>
            {toggling
              ? 'আপডেট হচ্ছে...'
              : isStoreLive
                ? 'স্টোর স্ট্যাটাস: লাইভ'
                : 'মেইনটেন্যান্স মোড (অফলাইন)'}
          </span>
        </button>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={handleExportOrdersCSV}
          className="bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-bold px-3 py-2 rounded-xl transition border border-indigo-200 flex items-center gap-1.5 cursor-pointer"
          title="সকল অর্ডারের ম্যানিফেস্ট CSV ডাউনলোড করুন"
        >
          <span>📥</span>
          <span>অর্ডার CSV ({orders.length})</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab && onNavigateTab('ecommerce', 'products', 'add')}
          className="bg-[#8A1538] hover:bg-rose-900 text-white text-xs font-extrabold px-3.5 py-2 rounded-xl transition shadow-2xs flex items-center gap-1.5 cursor-pointer"
        >
          <span>➕</span>
          <span>নতুন প্রোডাক্ট</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab && onNavigateTab('ecommerce', 'products', 'coupon')}
          className="bg-stone-100 hover:bg-stone-200 text-slate-800 text-xs font-bold px-3 py-2 rounded-xl transition border border-stone-300 flex items-center gap-1.5 cursor-pointer"
        >
          <span>🏷️</span>
          <span>কুপন তৈরি</span>
        </button>

        <a
          href={storePreviewHref}
          target="_blank"
          rel="noreferrer"
          className="bg-stone-100 hover:bg-stone-200 text-slate-800 text-xs font-bold px-3 py-2 rounded-xl transition border border-stone-300 flex items-center gap-1.5"
        >
          <span>🛍️</span>
          <span>স্টোর প্রিভিউ</span>
        </a>
      </div>
    </div>
  );
}