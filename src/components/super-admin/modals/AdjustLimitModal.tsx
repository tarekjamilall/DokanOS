// src/components/super-admin/modals/AdjustLimitModal.tsx
'use client';

import React, { useState } from 'react';
import { StoreTenant } from '../types/super-admin';
import { X, Sliders } from 'lucide-react';

interface Props {
  store: StoreTenant;
  onClose: () => void;
  onSave: (
    storeId: string,
    newLimit: number,
    expiryDate?: string,
    gracePeriodDays?: number,
    storageLimitMB?: number
  ) => void;
}

export default function AdjustLimitModal({ store, onClose, onSave }: Props) {
  const currentLimit = store.customLimits?.productLimit || store.productLimit || 50;
  const currentCount = store.metrics?.productCount || store.productCount || 0;
  const currentStorageLimit = store.customLimits?.storageLimitMB || store.storageLimitMB || 250;
  const currentStorageUsed = Number(store.metrics?.storageMB ?? store.storageMB) || 0;

  const [newLimit, setNewLimit] = useState<number>(currentLimit);
  const [newStorageLimit, setNewStorageLimit] = useState<number>(currentStorageLimit);
  const [expiryDate, setExpiryDate] = useState<string>(
    store.expiresAt ? String(store.expiresAt).slice(0, 10) : ''
  );
  const [gracePeriodDays, setGracePeriodDays] = useState<number>(
    Number((store as any).gracePeriodDays) || 3
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(
      store.id,
      Number(newLimit) || 50,
      expiryDate || undefined,
      Number(gracePeriodDays) || 3,
      Number(newStorageLimit) || 250
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#282433]/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-md border border-[#ece9f0] shadow-2xl overflow-hidden">
        <div className="p-4 bg-[#42216b] text-white flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-extrabold">
            <Sliders className="w-4 h-4 text-[#b8e637]" />
            <span>Adjust Quotas & Expiry — {store.name}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div className="p-3 rounded-xl bg-[#f7f6f9] border border-[#ece9f0] space-y-1.5">
            <div className="flex justify-between">
              <span className="text-[#898493] font-semibold">Products Used / Limit:</span>
              <span className="font-bold text-[#282433]">
                {currentCount} / {currentLimit}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#898493] font-semibold">Storage Used / Limit:</span>
              <span className="font-bold text-[#42216b]">
                {currentStorageUsed.toFixed(2)} MB / {currentStorageLimit} MB
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1.5">
                Product Limit
              </label>
              <input
                type="number"
                min={1}
                value={newLimit}
                onChange={(e) => setNewLimit(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold text-sm text-[#282433] outline-none focus:bg-white focus:border-[#42216b]"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1.5">
                Storage Limit (MB)
              </label>
              <input
                type="number"
                min={50}
                value={newStorageLimit}
                onChange={(e) => setNewStorageLimit(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold text-sm text-[#282433] outline-none focus:bg-white focus:border-[#42216b]"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1.5">
                Expiry Date
              </label>
              <input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold text-xs text-[#282433] outline-none focus:bg-white focus:border-[#42216b]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1.5">
                Grace Period (Days)
              </label>
              <input
                type="number"
                min={0}
                max={30}
                value={gracePeriodDays}
                onChange={(e) => setGracePeriodDays(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold text-sm text-[#282433] outline-none focus:bg-white focus:border-[#42216b]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#ece9f0] text-[#898493] font-bold hover:bg-[#f7f6f9] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#42216b] hover:bg-[#5b3488] text-[#b8e637] font-extrabold cursor-pointer transition"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}