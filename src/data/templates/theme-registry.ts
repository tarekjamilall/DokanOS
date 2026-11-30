// src/data/templates/theme-registry.ts

export interface SectionBlock {
  id: string;
  type: string;
  title?: string;
  status: 'active' | 'inactive';
  settings: Record<string, any>;
}

export interface ThemeTemplate {
  id: string;
  code: string;
  name: string;
  category: 'fashion' | 'gadgets' | 'organic' | 'general';
  description: string;
  styles: {
    primaryColor: string;
    accentColor: string;
    fontFamily: string;
    backgroundColor: string;
  };
  pages: {
    home: SectionBlock[];
    shop: SectionBlock[];
    about: { title: string; content: string };
    contact: { title: string; email: string; phone: string; address: string };
    privacy: { title: string; content: string };
    terms: { title: string; content: string };
    refund: { title: string; content: string };
  };
}

const createDefaultBlocks = (heroTitle: string, heroSubtitle: string): SectionBlock[] => [
  {
    id: 'blk_hero_1',
    type: 'hero_slider',
    title: 'হিরো ব্যানার ও স্লাইডার',
    status: 'active',
    settings: {
      title: heroTitle,
      subtitle: heroSubtitle,
      button_text: 'এখনই কিনুন',
      link: '/shop',
      desktop_size: 'medium',
      mobile_size: 'medium',
      autoplay_interval: 5000,
    },
  },
  {
    id: 'blk_tax_1',
    type: 'taxonomy_loop',
    title: 'ক্যাটাগরি শোকেস',
    status: 'active',
    settings: {
      taxonomy_type: 'category',
      title: 'জনপ্রিয় ক্যাটাগরি',
      shape: 'circle',
      limit: 6,
    },
  },
  {
    id: 'blk_flash_1',
    type: 'flash_sale',
    title: 'ফ্ল্যাশ ডিল ও কাউন্টডাউন',
    status: 'active',
    settings: {
      title: 'ফ্ল্যাশ ডিল অফার',
      duration_hours: 24,
      badge_text: 'বিশেষ ছাড়',
    },
  },
  {
    id: 'blk_prod_1',
    type: 'product_grid',
    title: 'ফিচার্ড প্রোডাক্ট গ্রিড',
    status: 'active',
    settings: {
      title: 'নতুন ট্রেন্ডিং কালেকশন',
      layout: 'grid',
      limit: 8,
      columns: 4,
      show_load_more: true,
    },
  },
  {
    id: 'blk_trust_1',
    type: 'trust_badges',
    title: 'কাস্টমার ট্রাস্ট ও ডেলিভারি ব্যাজ',
    status: 'active',
    settings: {
      show_cod: true,
      show_return: true,
      show_support: true,
    },
  },
];

const createDefaultPages = (heroTitle: string, heroSubtitle: string) => ({
  home: createDefaultBlocks(heroTitle, heroSubtitle),
  shop: [
    {
      id: 'blk_shop_grid',
      type: 'product_grid',
      title: 'সম্পূর্ণ শপ ক্যাটালগ',
      status: 'active' as const,
      settings: { title: 'সব প্রোডাক্ট', layout: 'grid', limit: 16, columns: 4 },
    },
  ],
  about: { title: 'আমাদের কথা', content: 'আমাদের স্টোরে স্বাগতম।' },
  contact: { title: 'যোগাযোগ', email: '', phone: '', address: '' },
  privacy: { title: 'গোপনীয়তা নীতি', content: 'কাস্টমারের তথ্য সম্পূর্ণ নিরাপদ রাখা হয়।' },
  terms: { title: 'শর্তাবলী', content: 'অর্ডার ও ডেলিভারির সাধারণ শর্তাবলী।' },
  refund: { title: 'রিটার্ন ও রিফান্ড পলিসি', content: 'পণ্য ডেলিভারির ৭ দিনের মধ্যে রিটার্ন সুবিধা।' },
});

export const THEME_REGISTRY: Record<string, ThemeTemplate> = {
  'template-01': {
    id: 'template-01',
    code: 'T01',
    name: 'Lifestyle & Apparel',
    category: 'fashion',
    description: 'ইন্ডিগো-ভায়োলেট অরা সমৃদ্ধ আধুনিক ফ্যাশন, পোশাক ও লাইফস্টাইল স্টোর।',
    styles: {
      primaryColor: '#4f46e5',
      accentColor: '#9333ea',
      fontFamily: 'Plus Jakarta Sans, sans-serif',
      backgroundColor: '#f8fafc',
    },
    pages: createDefaultPages('নতুন লাইফস্টাইল কালেকশন', 'আধুনিক ফ্যাশন ও প্রিমিয়াম কোয়ালিটি'),
  },
  'template-02': {
    id: 'template-02',
    code: 'T02',
    name: 'Traditional Panjabi & Festive',
    category: 'fashion',
    description: 'রয়্যাল রুবি-ক্রিমসন ও গোল্ড থিম—পাঞ্জাবি, শেরওয়ানি ও উৎসবের পোশাকের জন্য।',
    styles: {
      primaryColor: '#be123c',
      accentColor: '#d97706',
      fontFamily: 'Plus Jakarta Sans, sans-serif',
      backgroundColor: '#fff1f2',
    },
    pages: createDefaultPages('উৎসবের রাজকীয় কালেকশন', 'এক্সক্লুসিভ পাঞ্জাবি ও ঐতিহ্যবাহী পোশাক'),
  },
  'template-03': {
    id: 'template-03',
    code: 'T03',
    name: "Women's Boutique & Saree",
    category: 'fashion',
    description: 'প্লাম-বেরি ও পার্ল ব্লাশ থিম—শাড়ি, বোরকা ও উইমেনস বুটিকের জন্য।',
    styles: {
      primaryColor: '#86198f',
      accentColor: '#db2777',
      fontFamily: 'Plus Jakarta Sans, sans-serif',
      backgroundColor: '#fdf4ff',
    },
    pages: createDefaultPages('এলিগ্যান্ট বুটিক কালেকশন', 'শাড়ি, থ্রি-পিস ও মডেস্ট ওয়্যার'),
  },
  'template-04': {
    id: 'template-04',
    code: 'T04',
    name: 'Aura Gild (Luxury Jewelry & Gifts)',
    category: 'general',
    description: 'শ্যাম্পেইন গোল্ড ও এসপ্রেসো-ব্রোঞ্জ লাক্সারি থিম—জুয়েলারি ও গিফট বক্সের জন্য।',
    styles: {
      primaryColor: '#9a6b26',
      accentColor: '#c59b48',
      fontFamily: 'Playfair Display, serif',
      backgroundColor: '#fbf7f0',
    },
    pages: createDefaultPages('লাক্সারি জুয়েলারি ও গিফট বক্স', 'হস্তশিল্প ও এক্সক্লুসিভ গোল্ড কালেকশন'),
  },
  'template-05': {
    id: 'template-05',
    code: 'T05',
    name: 'Veloura Care (Skincare & Attar)',
    category: 'organic',
    description: 'ডিপ ভায়োলেট ও ল্যাভেন্ডার থিম—স্কিনকেয়ার, আতর ও গ্রুমিং পণ্যের জন্য।',
    styles: {
      primaryColor: '#4c1d95',
      accentColor: '#7c3aed',
      fontFamily: 'Plus Jakarta Sans, sans-serif',
      backgroundColor: '#f4f0fa',
    },
    pages: createDefaultPages('প্রিমিয়াম স্কিনকেয়ার ও আতর', 'খাঁটি উপাদান ও দৈনন্দিন যত্ন'),
  },
};