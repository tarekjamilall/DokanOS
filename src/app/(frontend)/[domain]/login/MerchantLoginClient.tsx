// src/app/(frontend)/[domain]/login/MerchantLoginClient.tsx
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, ArrowLeft, KeyRound, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import LanguageToggle from '@/components/common/LanguageToggle';

type Props = {
  domain: string;
  storeName: string;
  brandLogo?: string;
  resetToken?: string;
};

export default function MerchantLoginClient({
  domain,
  storeName,
  brandLogo,
  resetToken = '',
}: Props) {
  const router = useRouter();
  const { t } = useLanguage();

  const [mode, setMode] = useState<'login' | 'forgot' | 'reset'>(
    resetToken ? 'reset' : 'login'
  );

  // Login State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Reset Password State
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const res = await fetch('/api/auth/merchant-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, domain }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ? t(data.error, data.error) : t('invalid_credentials'));
        setLoading(false);
        return;
      }

      const isPathBased = window.location.pathname.startsWith(`/${domain}`);
      router.push(isPathBased ? `/${domain}/dashboard` : '/dashboard');
      router.refresh();
    } catch {
      setError(t('invalid_credentials'));
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, domain }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to send request.');
      } else {
        setSuccessMsg(data.message);
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (newPassword.length < 6) {
      setError(t('min_pw_length'));
      return;
    }

    if (newPassword !== confirmPassword) {
      setError(t('pw_mismatch'));
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: resetToken,
          newPassword,
          confirmPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to reset password.');
      } else {
        setSuccessMsg(data.message);
        setTimeout(() => {
          setMode('login');
          setSuccessMsg('');
        }, 2000);
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col items-center justify-center p-4 font-sans relative">
      {/* Top Header Language Toggle */}
      <div className="absolute top-6 right-6">
        <LanguageToggle />
      </div>

      <div className="w-full max-w-md bg-white rounded-3xl border border-stone-200 shadow-sm p-8 space-y-6">
        <div className="text-center space-y-2">
          {brandLogo ? (
            <img src={brandLogo} alt={storeName} className="h-10 w-auto mx-auto object-contain" />
          ) : (
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-400">
              {storeName}
            </span>
          )}
          <h1 className="text-xl font-black text-stone-900">
            {mode === 'login'
              ? t('login_title')
              : mode === 'forgot'
              ? t('forgot_title')
              : t('reset_title')}
          </h1>
          <p className="text-xs text-stone-500">
            {mode === 'login'
              ? t('login_subtitle')
              : mode === 'forgot'
              ? t('forgot_subtitle')
              : t('reset_subtitle')}
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-600 text-center">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-700 text-center flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* LOGIN FORM */}
        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-stone-600 mb-1.5">{t('email_label')}</label>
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
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-stone-600">{t('password_label')}</label>
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setSuccessMsg('');
                    setMode('forgot');
                  }}
                  className="text-[11px] font-bold text-[#8A1538] hover:underline cursor-pointer"
                >
                  {t('forgot_password')}
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-11 px-4 pr-11 rounded-xl border border-stone-200 bg-stone-50 text-xs font-bold outline-none focus:bg-white focus:border-stone-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-extrabold transition cursor-pointer disabled:opacity-50"
            >
              {loading ? t('logging_in') : t('login_btn')}
            </button>
          </form>
        )}

        {/* FORGOT PASSWORD FORM */}
        {mode === 'forgot' && (
          <form onSubmit={handleForgotSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-stone-600 mb-1.5">{t('email_label')}</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="merchant@store.com"
                className="w-full h-11 px-4 rounded-xl border border-stone-200 bg-stone-50 text-xs font-bold outline-none focus:bg-white focus:border-stone-900"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-xl bg-[#8A1538] hover:bg-rose-900 text-white text-xs font-extrabold transition cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <KeyRound className="w-4 h-4" />
              <span>{loading ? t('sending') : t('send_reset_link')}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setError('');
                setSuccessMsg('');
                setMode('login');
              }}
              className="w-full py-2 text-xs font-bold text-stone-500 hover:text-stone-900 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t('back_to_login')}</span>
            </button>
          </form>
        )}

        {/* RESET PASSWORD FORM */}
        {mode === 'reset' && (
          <form onSubmit={handleResetSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-stone-600 mb-1.5">{t('new_password')}</label>
              <div className="relative">
                <input
                  type={showNewPw ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full h-11 px-4 pr-11 rounded-xl border border-stone-200 bg-stone-50 text-xs font-bold outline-none focus:bg-white focus:border-stone-900"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPw((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
                >
                  {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-600 mb-1.5">{t('confirm_password')}</label>
              <div className="relative">
                <input
                  type={showConfirmPw ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-type new password"
                  className="w-full h-11 px-4 pr-11 rounded-xl border border-stone-200 bg-stone-50 text-xs font-bold outline-none focus:bg-white focus:border-stone-900"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPw((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
                >
                  {showConfirmPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-xl bg-[#8A1538] hover:bg-rose-900 text-white text-xs font-extrabold transition cursor-pointer disabled:opacity-50"
            >
              {loading ? t('updating') : t('update_password')}
            </button>

            <button
              type="button"
              onClick={() => {
                setError('');
                setSuccessMsg('');
                setMode('login');
              }}
              className="w-full py-2 text-xs font-bold text-stone-500 hover:text-stone-900 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t('back_to_login')}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}