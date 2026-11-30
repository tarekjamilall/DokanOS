// src/app/(frontend)/[domain]/login/MerchantLoginClient.tsx
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

type Props = {
  domain: string;
  storeName: string;
  brandLogo?: string;
};

export default function MerchantLoginClient({ domain, storeName, brandLogo }: Props) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/merchant-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, domain }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'লগইন করা যায়নি।');
        setLoading(false);
        return;
      }

      const isPathBased = window.location.pathname.startsWith(`/${domain}`);
      router.push(isPathBased ? `/${domain}/dashboard` : '/dashboard');
      router.refresh();
    } catch {
      setError('নেটওয়ার্ক সমস্যা হয়েছে। আবার চেষ্টা করুন।');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-white rounded-3xl border border-stone-200 shadow-sm p-8 space-y-6">
        <div className="text-center space-y-2">
          {brandLogo ? (
            <img src={brandLogo} alt={storeName} className="h-10 w-auto mx-auto object-contain" />
          ) : (
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-400">
              {storeName}
            </span>
          )}
          <h1 className="text-xl font-black text-stone-900">স্টোর ড্যাশবোর্ড লগইন</h1>
          <p className="text-xs text-stone-500">আপনার স্টোর অ্যাকাউন্টের ইমেইল ও পাসওয়ার্ড দিন</p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-600 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-stone-600 mb-1.5">ইমেইল অ্যাড্রেস</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="merchant@store.com"
              className="w-full h-11 px-4 rounded-xl border border-stone-200 bg-stone-50 text-xs font-bold outline-none focus:bg-white focus:border-stone-900"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-600 mb-1.5">পাসওয়ার্ড</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full h-11 px-4 rounded-xl border border-stone-200 bg-stone-50 text-xs font-bold outline-none focus:bg-white focus:border-stone-900"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-extrabold transition cursor-pointer disabled:opacity-50"
          >
            {loading ? 'যাচাই হচ্ছে...' : 'ড্যাশবোর্ডে প্রবেশ করুন'}
          </button>
        </form>
      </div>
    </div>
  );
}