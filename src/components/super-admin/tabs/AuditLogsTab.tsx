'use client';

import React from 'react';
import { ShieldCheck } from 'lucide-react';

export default function AuditLogsTab() {
  const logs = [
    { action: 'Store Created', target: 'Fashion House BD', user: 'Super Admin', time: 'আজ ১২:৩০ PM' },
    { action: 'Quota Adjusted (+200)', target: 'Shoe Planet', user: 'Super Admin', time: 'গতকাল ৪:১৫ PM' },
    { action: 'Theme Changed to thm-gadgets', target: 'Gadget Pulse', user: 'Rafiqul Islam', time: '০৯ নভে ২০২৪' },
    { action: 'Store Suspended', target: 'Fitness First BD', user: 'System (Policy Violation)', time: '০৫ নভে ২০২৪' },
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-[#ece9f0] pb-4">
        <h2 className="text-lg font-extrabold text-[#42216b]">System Audit Logs</h2>
        <p className="text-xs text-[#898493]">অ্যাডমিনিস্ট্রেটিভ অ্যাক্টিভিটি ও টাইমস্ট্যাম্পড হিস্ট্রি ট্রেইল</p>
      </div>

      <div className="bg-white border border-[#ece9f0] rounded-2xl p-6 shadow-2xs space-y-3">
        {logs.map((log, idx) => (
          <div key={idx} className="flex justify-between items-center p-3.5 rounded-xl bg-[#f7f6f9] border border-[#ece9f0] text-xs font-semibold">
            <div>
              <span className="font-extrabold text-[#42216b]">{log.action}: </span>
              <span className="text-[#282433]">{log.target}</span>
            </div>
            <div className="text-[11px] text-[#898493] font-mono">{log.time} by {log.user}</div>
          </div>
        ))}
      </div>
    </div>
  );
}