// src/components/super-admin/modals/StoreSimulatorModal.tsx
'use client';

import React from 'react';
import { StoreTenant } from '../types/super-admin';
import { X, ExternalLink, Globe } from 'lucide-react';
import { getStoreDisplayDomain, getStoreUrl } from '@/lib/tenant/domains';

interface Props {
  store: StoreTenant;
  onClose: () => void;
}

export default function StoreSimulatorModal({ store, onClose }: Props) {
  const displayDomain = getStoreDisplayDomain(store);
  const storeUrl = getStoreUrl(store);

  return (
    <div className="fixed inset-0 z-50 bg-[#282433]/80 backdrop-blur-xs flex items-center justify-center p-6">
      <div className="bg-white rounded-3xl w-full max-w-4xl h-[85vh] border border-[#ece9f0] shadow-2xl flex flex-col overflow-hidden">
        {/* হেডার */}
        <div className="p-4 bg-[#42216b] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-xs font-bold">
            <span className="w-2.5 h-2.5 rounded-full bg-[#b8e637] animate-pulse"></span>
            <span>{store.name} — Live Storefront Preview ({store.slug}.dokanos.com)</span>
          </div>

          <div className="flex items-center gap-2">
            {/* সরাসরি ব্রাউজারে খোলার এক্সটার্নাল লিংক বাটন */}
            <a
              href={storeUrl}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-[#b8e637] flex items-center gap-1.5 transition"
            >
              <span>নতুন ট্যাবে ব্রাউজ করুন</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* প্রিভিউ সিমুলেটর কন্টেন্ট */}
        <div className="flex-1 bg-[#f7f6f9] flex items-center justify-center p-8 text-center">
          <div className="space-y-4 max-w-md">
            <div className="w-16 h-16 rounded-3xl bg-[#f0ecf6] text-[#42216b] flex items-center justify-center mx-auto text-2xl font-black">
              {store.name.charAt(0)}
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#282433]">{store.name}</h3>
              <p className="text-xs text-[#898493] mt-1 font-mono">{storeUrl}</p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-[#ece9f0] text-xs font-semibold space-y-1.5 text-left">
              <div className="flex justify-between"><span>অ্যাক্টিভ থিম:</span><span className="font-bold text-[#42216b]">{store.theme}</span></div>
              <div className="flex justify-between"><span>প্যাকেজ প্ল্যান:</span><span className="font-bold text-[#169b62]">{typeof store.plan === 'string' ? store.plan : store.plan?.name || 'Pro'}</span></div>
              <div className="flex justify-between"><span>ক্যাটালগ প্রডাক্টস:</span><span className="font-bold">{store.productCount} টি</span></div>
              <div className="flex justify-between"><span>অর্ডার সংখ্যা:</span><span className="font-bold">{store.orderCount} টি</span></div>
            </div>
            <p className="text-[11px] text-[#898493]">
              * মাল্টি-টেন্যান্ট রাউটার লোকালহোস্টে সক্রিয় থাকলে এই ফ্রেমের ভেতরেও স্টোরফ্রন্ট প্রিভিউ রেন্ডার হবে।
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}