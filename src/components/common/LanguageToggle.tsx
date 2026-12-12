// src/components/common/LanguageToggle.tsx
'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';

type LanguageToggleProps = {
  className?: string;
};

export default function LanguageToggle({ className = '' }: LanguageToggleProps) {
  const { lang, setLang } = useLanguage();

  return (
    <div
      className={`inline-flex items-center bg-stone-100 p-1 rounded-full border border-stone-200 text-xs font-extrabold select-none shrink-0 ${className}`}
      aria-label="Language Selector"
    >
      <button
        type="button"
        onClick={() => setLang('en')}
        className={`px-2.5 py-1 rounded-full transition-all cursor-pointer flex items-center gap-1 ${
          lang === 'en'
            ? 'bg-[#8A1538] text-white shadow-xs font-black'
            : 'text-stone-600 hover:text-stone-900'
        }`}
      >
        <span>🌐</span>
        <span>EN</span>
      </button>

      <button
        type="button"
        onClick={() => setLang('bn')}
        className={`px-2.5 py-1 rounded-full transition-all cursor-pointer ${
          lang === 'bn'
            ? 'bg-[#8A1538] text-white shadow-xs font-black'
            : 'text-stone-600 hover:text-stone-900'
        }`}
      >
        <span>বাংলা</span>
      </button>
    </div>
  );
}