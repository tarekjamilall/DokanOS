// src/context/LanguageContext.tsx
'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'en' | 'bn';

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (key: string, defaultText?: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    // Auth & Login
    login_title: 'Store Dashboard Login',
    login_subtitle: 'Enter your store account email and password',
    email_label: 'Email Address',
    password_label: 'Password',
    forgot_password: 'Forgot Password?',
    login_btn: 'Enter Dashboard',
    logging_in: 'Authenticating...',
    invalid_credentials: 'Invalid email or password.',

    // Forgot / Reset Password
    forgot_title: 'Recover Password',
    forgot_subtitle: 'Enter your registered merchant email address',
    reset_title: 'Set New Password',
    reset_subtitle: 'Create a strong new password for your account',
    send_reset_link: 'Send Reset Link',
    sending: 'Sending...',
    back_to_login: 'Back to Login',
    new_password: 'New Password',
    confirm_password: 'Confirm New Password',
    min_pw_length: 'Password must be at least 6 characters.',
    pw_mismatch: 'New password and confirm password do not match.',
    update_password: 'Update Password',
    updating: 'Updating...',

    // Dashboard Sidebar & Header Navigation
    admin_panel: 'ADMIN PANEL',
    overview: 'Overview',
    ecommerce: 'E-Commerce',
    products: 'Products',
    all_products: 'All Products',
    add_product: 'Add Product',
    categories: 'Categories',
    brands: 'Brands',
    coupons: 'Coupons',
    orders: 'Orders',
    shipping: 'Shipping & Delivery',
    payments: 'Payment Methods',
    media: 'Media Manager',
    pages: 'Pages',
    analytics: 'Analytics',
    site_builder: 'Site Builder',
    navigation: 'Navigation',
    branding: 'Branding',
    conversion: 'Conversion',
    settings: 'Settings',
    visit_storefront: 'Visit Storefront',
    view_site: 'View Site',
    logout: 'Logout',
    logout_success: 'Logged out successfully.',
    live: 'LIVE',
    management: 'Management',
    save: 'Save Changes',
    saving: 'Saving...',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    active: 'Active',
    inactive: 'Inactive',

    // Storefront Checkout
    express_checkout: '1-Click Express Checkout',
    secure_checkout: '100% Secure Checkout',
    customer_info: 'Provide Your Shipping Details',
    full_name: 'Full Name',
    phone_number: 'Mobile Phone Number',
    delivery_address: 'Full Delivery Address',
    select_delivery_zone: 'Select Delivery Zone',
    select_zone_warning: 'Please select a delivery zone',
    payment_method: 'Payment Method',
    order_summary: 'Order Summary',
    subtotal: 'Subtotal',
    delivery_charge: 'Delivery Charge',
    total_payable: 'Total Payable',
    confirm_order: 'Confirm Order',
    processing_order: 'Processing Order...',
    order_success: 'Your order has been placed successfully!',
  },
  bn: {
    // Auth & Login
    login_title: 'স্টোর ড্যাশবোর্ড লগইন',
    login_subtitle: 'আপনার স্টোর অ্যাকাউন্টের ইমেইল ও পাসওয়ার্ড দিন',
    email_label: 'ইমেইল অ্যাড্রেস',
    password_label: 'পাসওয়ার্ড',
    forgot_password: 'পাসওয়ার্ড ভুলে গেছেন?',
    login_btn: 'ড্যাশবোর্ডে প্রবেশ করুন',
    logging_in: 'যাচাই হচ্ছে...',
    invalid_credentials: 'ইমেইল বা পাসওয়ার্ড সঠিক নয়।',

    // Forgot / Reset Password
    forgot_title: 'পাসওয়ার্ড পুনরুদ্ধার',
    forgot_subtitle: 'আপনার নিবন্ধিত মার্চেন্ট ইমেইল ঠিকানা লিখুন',
    reset_title: 'নতুন পাসওয়ার্ড সেট করুন',
    reset_subtitle: 'আপনার অ্যাকাউন্টের জন্য নতুন একটি শক্তিশালী পাসওয়ার্ড দিন',
    send_reset_link: 'রিসেট রিকোয়েস্ট পাঠান',
    sending: 'পাঠানো হচ্ছে...',
    back_to_login: 'লগইন পেজে ফিরে যান',
    new_password: 'নতুন পাসওয়ার্ড',
    confirm_password: 'কনফার্ম নতুন পাসওয়ার্ড',
    min_pw_length: 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।',
    pw_mismatch: 'নতুন পাসওয়ার্ড এবং কনফার্ম পাসওয়ার্ড মিলছে না।',
    update_password: 'পাসওয়ার্ড আপডেট করুন',
    updating: 'আপডেট হচ্ছে...',

    // Dashboard Sidebar & Header Navigation
    admin_panel: 'এডমিন প্যানেল',
    overview: 'ওভারভিউ',
    ecommerce: 'ই-কমার্স',
    products: 'প্রোডাক্টস',
    all_products: 'সকল প্রোডাক্ট',
    add_product: 'নতুন প্রোডাক্ট',
    categories: 'ক্যাটাগরি',
    brands: 'ব্র্যান্ডস',
    coupons: 'কুপন',
    orders: 'অর্ডারস',
    shipping: 'শিপিং ও ডেলিভারি',
    payments: 'পেমেন্ট মেথড',
    media: 'মিডিয়া ম্যানেজার',
    pages: 'পেজসমূহ',
    analytics: 'অ্যানালিটিক্স',
    site_builder: 'সাইট বিল্ডার',
    navigation: 'ন্যাভিগেশন',
    branding: 'ব্র্যান্ডিং',
    conversion: 'কনভার্সন',
    settings: 'সেটিংস',
    visit_storefront: 'স্টোরফ্রন্ট ভিজিট',
    view_site: 'সাইট দেখুন',
    logout: 'লগআউট',
    logout_success: 'সফলভাবে লগআউট হয়েছে।',
    live: 'লাইভ',
    management: 'ম্যানেজমেন্ট',
    save: 'পরিবর্তন সেভ করুন',
    saving: 'সেভ হচ্ছে...',
    cancel: 'বাতিল',
    delete: 'ডিলিট',
    edit: 'এডিট',
    active: 'সক্রিয়',
    inactive: 'নিষ্ক্রিয়',

    // Storefront Checkout
    express_checkout: '১-ক্লিক এক্সপ্রেস চেকআউট',
    secure_checkout: '১০০% নিরাপদ চেকআউট',
    customer_info: 'আপনার শিপিং তথ্য প্রদান করুন',
    full_name: 'আপনার নাম',
    phone_number: 'মোবাইল নম্বর (COD কনফার্মেশনের জন্য)',
    delivery_address: 'সম্পূর্ণ ঠিকানা (বাসা/রোড, এলাকা, জেলা)',
    select_delivery_zone: 'ডেলিভারি এলাকা সিলেক্ট করুন',
    select_zone_warning: 'একটি এলাকা বেছে নিন',
    payment_method: 'পেমেন্ট পদ্ধতি',
    order_summary: 'অর্ডার বিবরণী',
    subtotal: 'পণ্য মূল্য',
    delivery_charge: 'ডেলিভারি চার্জ',
    total_payable: 'সর্বমোট',
    confirm_order: 'অর্ডার কনফার্ম করুন',
    processing_order: 'অর্ডার প্রসেস হচ্ছে...',
    order_success: 'আপনার অর্ডারটি সফলভাবে গ্রহণ করা হয়েছে!',
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>('en');

  useEffect(() => {
    const saved = localStorage.getItem('app_lang') as Language;
    if (saved && (saved === 'en' || saved === 'bn')) {
      setLangState(saved);
    }
  }, []);

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    localStorage.setItem('app_lang', newLang);
  };

  const toggleLang = () => {
    const next = lang === 'en' ? 'bn' : 'en';
    setLang(next);
  };

  const t = (key: string, defaultText?: string): string => {
    return translations[lang]?.[key] || defaultText || translations['en']?.[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    return {
      lang: 'en' as Language,
      setLang: () => {},
      toggleLang: () => {},
      t: (key: string, defaultText?: string) => defaultText || key,
    };
  }
  return context;
}