// src/components/super-admin/modals/AdjustLimitModal.tsx
'use client';

import React, { useState } from 'react';
import { StoreTenant } from '../types/super-admin';
import { X, Sliders } from 'lucide-react';

interface Props {
  store: StoreTenant;
  onClose: () => void;
  onSave: (storeId: string, newLimit: number) => void;
}

export default function AdjustLimitModal({ store, onClose, onSave }: Props) {
  const currentLimit = store.customLimits?.productLimit || store.productLimit || 500;
  const currentCount = store.metrics?.productCount || store.productCount || 0;
  const [newLimit, setNewLimit] = useState<number>(currentLimit);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(store.id, Number(newLimit) || 0);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#282433]/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-md border border-[#ece9f0] shadow-2xl overflow-hidden">
        <div className="p-4 bg-[#42216b] text-white flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-extrabold">
            <Sliders className="w-4 h-4 text-[#b8e637]" />
            <span>প্রোডাক্ট লিমিট পরিবর্তন — {store.name}</span>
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
          <div className="p-3 rounded-xl bg-[#f7f6f9] border border-[#ece9f0] space-y-1">
            <div className="flex justify-between">
              <span className="text-[#898493] font-semibold">বর্তমান প্রোডাক্ট:</span>
              <span className="font-bold text-[#282433]">{currentCount} টি</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#898493] font-semibold">বর্তমান লিমিট:</span>
              <span className="font-bold text-[#42216b]">{currentLimit} টি</span>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1.5">
              নতুন প্রোডাক্ট লিমিট (সংখ্যা)
            </label>
            <input
              type="number"
              min={1}
              value={newLimit}
              onChange={(e) => setNewLimit(Number(e.target.value))}
              className="w-full h-10 px-3.5 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] font-bold text-sm text-[#282433] outline-none focus:bg-white focus:border-[#42216b]"
              required
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#ece9f0] text-[#898493] font-bold hover:bg-[#f7f6f9] cursor-pointer"
            >
              বাতিল
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#42216b] hover:bg-[#5b3488] text-[#b8e637] font-extrabold cursor-pointer transition"
            >
              লিমিট সেভ করুন
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}