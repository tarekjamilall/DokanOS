'use client';

import React, { useState } from 'react';
import { StoreTenant } from '../types/super-admin';
import { CreditCard, CheckCircle2, Clock } from 'lucide-react';

interface Props {
  stores: StoreTenant[];
}

export default function SubscriptionsBillingTab({ stores }: Props) {
  const [subTab, setSubTab] = useState<'plans' | 'trx'>('plans');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-[#ece9f0] pb-4">
        <div>
          <h2 className="text-lg font-extrabold text-[#42216b]">Subscriptions & Billing</h2>
          <p className="text-xs text-[#898493]">প্যাকেজ টায়ার, পেমেন্ট রিনিউয়াল ও TrxID ম্যানুয়াল ভেরিফিকেশন</p>
        </div>
        <div className="flex bg-[#f0ecf6]/70 p-1 rounded-xl border border-[#ece9f0]">
          <button
            onClick={() => setSubTab('plans')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              subTab === 'plans' ? 'bg-[#42216b] text-[#b8e637]' : 'text-[#898493]'
            }`}
          >
            Package Plans
          </button>
          <button
            onClick={() => setSubTab('trx')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              subTab === 'trx' ? 'bg-[#42216b] text-[#b8e637]' : 'text-[#898493]'
            }`}
          >
            Payment Requests (TrxID)
          </button>
        </div>
      </div>

      {subTab === 'plans' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { name: 'Starter Plan', price: '৳ ১,৪৯৯', limit: '৫০ প্রোডাক্টস', stores: '৩টি স্টোর সক্রিয়' },
            { name: 'Growth Pro', price: '৳ ৩,৯৯৯', limit: '৫০০ প্রোডাক্টস', stores: '৫টি স্টোর সক্রিয়' },
            { name: 'Ultra Enterprise', price: '৳ ৭,৯৯৯', limit: '২,০০০ প্রোডাক্টস', stores: '৪টি স্টোর সক্রিয়' },
          ].map((plan, i) => (
            <div key={i} className="bg-white p-6 rounded-2xl border border-[#ece9f0] shadow-2xs space-y-3">
              <span className="text-xs font-extrabold text-[#42216b] uppercase">{plan.name}</span>
              <div className="text-3xl font-black text-[#282433]">{plan.price}<span className="text-xs text-[#898493]"> /মাস</span></div>
              <div className="text-xs font-bold text-[#169b62]">{plan.limit}</div>
              <div className="pt-3 border-t border-[#ece9f0] text-xs text-[#898493]">{plan.stores}</div>
            </div>
          ))}
        </div>
      )}

      {subTab === 'trx' && (
        <div className="bg-white border border-[#ece9f0] rounded-2xl p-6 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-bold text-[#169b62] mb-4">
            <CheckCircle2 className="w-4 h-4" />
            <span>কোনো অমীমাংসিত (Pending) পেমেন্ট রিকোয়েস্ট নেই। সমস্ত ট্রানজেকশন ক্লিয়ার।</span>
          </div>
          <div className="p-4 rounded-xl bg-[#f7f6f9] border border-[#ece9f0] text-xs text-[#898493]">
            মার্চেন্ট বিকাশ/নগদ TrxID পাঠিয়ে সাবস্ক্রিপশন রিনিউ করার আবেদন জানালে এখানে তালিকা প্রদর্শিত হবে।
          </div>
        </div>
      )}
    </div>
  );
}