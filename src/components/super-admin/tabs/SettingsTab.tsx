'use client';

import React, { useState } from 'react';
import { Settings, Save, Check } from 'lucide-react';

export default function SettingsTab() {
  const [broadcastNotice, setBroadcastNotice] = useState('পেমেন্ট গেটওয়ে আপগ্রেডের কাজ চলছে। আগামী রবিবার সাময়িক বিঘ্ন ঘটতে পারে।');
  const [isSaved, setIsSaved] = useState(false);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#ece9f0] pb-4">
        <h2 className="text-lg font-extrabold text-[#42216b]">Global Settings</h2>
        <p className="text-xs text-[#898493]">প্ল্যাটফর্ম কনফিগারেশন ও নোটিশ ব্রডকাস্ট বোর্ড</p>
      </div>

      <div className="bg-white border border-[#ece9f0] rounded-2xl p-6 shadow-2xs space-y-4 max-w-2xl">
        <h3 className="text-sm font-extrabold text-[#42216b]">মার্চেন্টদের জন্য গ্লোবাল নোটিশ বোর্ড</h3>
        <div>
          <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">
            নোটিশ বার্তা (সব মার্চেন্ট প্যানেলে প্রদর্শিত হবে)
          </label>
          <textarea
            value={broadcastNotice}
            onChange={(e) => setBroadcastNotice(e.target.value)}
            rows={3}
            className="w-full p-3.5 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-semibold outline-none focus:bg-white focus:border-[#42216b]"
          />
        </div>

        <button
          onClick={() => {
            setIsSaved(true);
            setTimeout(() => setIsSaved(false), 2000);
          }}
          className="h-10 px-5 rounded-xl bg-[#42216b] text-[#b8e637] text-xs font-bold flex items-center gap-2 cursor-pointer"
        >
          {isSaved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          <span>{isSaved ? 'নোটিশ পাবলিশ হয়েছে!' : 'নোটিশ আপডেট করুন'}</span>
        </button>
      </div>
    </div>
  );
}