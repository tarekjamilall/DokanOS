// src/data/templates/theme-registry.ts

export interface SectionBlock {
  id: string;
  type: string;
  status: 'active' | 'inactive';
  settings: Record<string, any>;
}

export interface ThemeTemplate {
  id: string;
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

export const THEME_REGISTRY: Record<string, ThemeTemplate> = {
  'fashion-elite': {
    id: 'fashion-elite',
    name: 'Fashion Elite',
    category: 'fashion',
    description: 'পোশাক, জুতা ও লাইফস্টাইল ব্র্যান্ডের জন্য আধুনিক ক্যাটাগরি ও লুকবুক গ্রিড',
    styles: {
      primaryColor: '#42216b',
      accentColor: '#b8e637',
      fontFamily: 'Noto Sans Bengali, sans-serif',
      backgroundColor: '#ffffff',
    },
    pages: {
      home: [
        {
          id: 'blk_hero_1',
          type: 'hero_slider',
          status: 'active',
          settings: {
            desktop_size: 'medium',
            mobile_size: 'medium',
            autoplay_interval: 5000,
            slides: [
              {
                title: 'এক্সক্লুসিভ উইন্টার কালেকশন',
                subtitle: 'প্রিমিয়াম জ্যাকেট ও সোয়েটার',
                link: '/shop',
                desktop_img: '/templates/fashion/banner1-desktop.webp',
                mobile_img: '/templates/fashion/banner1-mobile.webp',
              },
            ],
          },
        },
        {
          id: 'blk_tax_1',
          type: 'taxonomy_loop',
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
          status: 'active',
          settings: {
            title: 'ফ্ল্যাশ ডিল অফার',
            duration_hours: 24,
            badge_text: '৫০% পর্যন্ত ছাড়',
          },
        },
        {
          id: 'blk_prod_1',
          type: 'product_grid',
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
          status: 'active',
          settings: {
            show_cod: true,
            show_return: true,
            show_support: true,
          },
        },
      ],
      shop: [
        {
          id: 'blk_shop_grid',
          type: 'product_grid',
          status: 'active',
          settings: {
            layout: 'grid',
            limit: 12,
            columns: 4,
            show_filters: true,
          },
        },
      ],
      about: {
        title: 'আমাদের সম্পর্কে',
        content: 'আমরা গুণগত মান ও গ্রাহক সন্তুষ্টিকে সর্বোচ্চ প্রাধান্য দিয়ে সেরা ফ্যাশন পণ্য সরবরাহ করি।',
      },
      contact: {
        title: 'যোগাযোগ করুন',
        email: 'support@dokanos.com',
        phone: '01700000000',
        address: 'ঢাকা, বাংলাদেশ',
      },
      privacy: {
        title: 'গোপনীয়তা নীতি (Privacy Policy)',
        content: 'আপনার ব্যক্তিগত তথ্যের নিরাপত্তা নিশ্চিত করা আমাদের অঙ্গীকার।',
      },
      terms: {
        title: 'শর্তাবলী (Terms & Conditions)',
        content: 'আমাদের প্ল্যাটফর্ম থেকে কেনাকাটার সাধারণ নিয়ম ও শর্তাবলী।',
      },
      refund: {
        title: 'রিটার্ন ও রিফান্ড নীতি (Return & Refund Policy)',
        content: 'পণ্য পাওয়ার ৭ দিনের মধ্যে ত্রুটিপূর্ণ পণ্য রিটার্ন ও সম্পূর্ণ রিফান্ড সুবিধা।',
      },
    },
  },
  'gadget-pulse': {
    id: 'gadget-pulse',
    name: 'Gadget & Tech Dark',
    category: 'gadgets',
    description: 'স্মার্টফোন, গ্যাজেট ও ইলেকট্রনিক্স এক্সেসরিজের জন্য হাই-কনভার্সন ডার্ক থিম',
    styles: {
      primaryColor: '#b8e637',
      accentColor: '#169b62',
      fontFamily: 'Inter, sans-serif',
      backgroundColor: '#0d0b12',
    },
    pages: {
      home: [
        {
          id: 'blk_tech_hero',
          type: 'hero_slider',
          status: 'active',
          settings: {
            desktop_size: 'large',
            mobile_size: 'medium',
            slides: [
              {
                title: 'নেক্সট-জেন স্মার্ট গ্যাজেট',
                subtitle: 'অফিসিয়াল ওয়ারেন্টি সহ সেরা দাম',
                link: '/shop',
                desktop_img: '/templates/gadgets/banner1.webp',
              },
            ],
          },
        },
        {
          id: 'blk_tech_prods',
          type: 'product_grid',
          status: 'active',
          settings: {
            title: 'হট ড্রপ গ্যাজেটস',
            layout: 'grid',
            limit: 8,
            columns: 4,
            show_load_more: true,
          },
        },
      ],
      shop: [],
      about: { title: 'আমাদের সম্পর্কে', content: '১০০% জেনুইন টেক গ্যাজেট শপ।' },
      contact: { title: 'যোগাযোগ', email: 'tech@dokanos.com', phone: '01800000000', address: 'ঢাকা' },
      privacy: { title: 'Privacy Policy', content: 'ডাটা সুরক্ষার নিয়মাবলী।' },
      terms: { title: 'Terms', content: 'ওয়ারেন্টি ও সার্ভিস শর্ত।' },
      refund: { title: 'Refund Policy', content: 'ওয়ারেন্টি ক্লেইম ও রিপ্লেসমেন্ট পলিসি।' },
    },
  },
};