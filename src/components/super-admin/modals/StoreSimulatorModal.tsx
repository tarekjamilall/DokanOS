// src/components/super-admin/modals/StoreSimulatorModal.tsx
'use client';

import React from 'react';
import { StoreTenant } from '../types/super-admin';
import { X, ExternalLink } from 'lucide-react';
import { getStoreDisplayDomain } from '@/lib/tenant/domains';

interface Props {
  store: StoreTenant;
  onClose: () => void;
}

export default function StoreSimulatorModal({ store, onClose }: Props) {
  const displayDomain = getStoreDisplayDomain(store);
  const livePath = `/${store.slug}`;
  const productCount = Number(store.metrics?.productCount ?? store.productCount) || 0;
  const orderCount = Number(store.metrics?.orderCount ?? store.orderCount) || 0;
  const revenueBDT = Number(store.metrics?.revenueBDT ?? store.revenueBDT) || 0;
  const storageMB = Number(store.metrics?.storageMB ?? store.storageMB) || 0;
  const planName =
    store.planSummary || (typeof store.plan === 'string' ? store.plan : store.plan?.name) || 'Starter';

  return (
    <div className="fixed inset-0 z-50 bg-[#282433]/80 backdrop-blur-xs flex items-center justify-center p-6">
      <div className="bg-white rounded-3xl w-full max-w-2xl border border-[#ece9f0] shadow-2xl flex flex-col overflow-hidden">
        <div className="p-4 bg-[#42216b] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-xs font-bold">
            <span className="w-2.5 h-2.5 rounded-full bg-[#b8e637] animate-pulse" />
            <span>
              {store.name} — Live Store Snapshot ({displayDomain})
            </span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={livePath}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-[#b8e637] flex items-center gap-1.5 transition"
            >
              <span>Open Live Store</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="bg-[#f7f6f9] p-8 text-center">
          <div className="space-y-4 max-w-md mx-auto">
            <div className="w-16 h-16 rounded-3xl bg-[#f0ecf6] text-[#42216b] flex items-center justify-center mx-auto text-2xl font-black">
              {store.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#282433]">{store.name}</h3>
              <p className="text-xs text-[#898493] mt-1 font-mono">{displayDomain}</p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-[#ece9f0] text-xs font-semibold space-y-2 text-left">
              <div className="flex justify-between">
                <span className="text-[#898493]">Status:</span>
                <span className="font-bold capitalize text-[#42216b]">{store.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#898493]">Active Plan:</span>
                <span className="font-bold text-[#169b62]">{planName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#898493]">Catalog Products:</span>
                <span className="font-bold">{productCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#898493]">Total Orders:</span>
                <span className="font-bold">{orderCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#898493]">Total GMV:</span>
                <span className="font-bold font-mono">৳ {revenueBDT.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#898493]">Storage Used:</span>
                <span className="font-bold font-mono">{storageMB.toFixed(2)} MB</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}