// src/data/templates/theme-registry.ts

export type BlockVariant =
  | 'glass-aura-split'
  | 'crimson-gold-editorial'
  | 'boutique-bento-mosaic'
  | 'aura-gild-custom-imaged'
  | 'veloura-studio-stage'
  | 'circle-swipe'
  | 'portrait-tiles'
  | 'capsule-pill-strip'
  | 'gold-medallion-circles'
  | 'lavender-studio-tiles'
  | 'aura-card-grid'
  | 'tabbed-showcase'
  | 'boutique-filter-grid'
  | 'borderless-editorial-grid'
  | 'dual-cta-care-grid'
  | 'flash-combo-deal'
  | 'heritage-promise'
  | 'plum-signature-bundle'
  | 'reviews-swipe'
  | 'reviews-editorial-grid'
  | 'reviews-stories'
  | 'trust-4-glass'
  | 'espresso-gold-contrast-band'
  | 'docked-care-pillars';

export interface SectionBlock {
  id: string;
  type:
    | 'hero_banner'
    | 'category_grid'
    | 'product_grid'
    | 'deal_spotlight'
    | 'editorial_showcase'
    | 'promo_banner'
    | 'reviews_social'
    | 'trust_badges'
    | 'hero_slider'
    | 'taxonomy_loop'
    | 'flash_sale';
  variant: BlockVariant;
  title?: string;
  status: 'active' | 'inactive';
  settings: Record<string, any>;
}

export type PageKey =
  | 'home'
  | 'product'
  | 'about'
  | 'contact'
  | 'shop'
  | 'category'
  | 'subcategory'
  | 'search'
  | 'cart'
  | 'checkout'
  | 'thankyou'
  | 'tracking'
  | 'login'
  | 'register'
  | 'forgot'
  | 'reset'
  | 'account'
  | 'orders'
  | 'order-detail'
  | 'profile'
  | 'password'
  | 'policy-shipping'
  | 'policy-exchange'
  | 'policy-payment'
  | 'policy-privacy'
  | 'policy-terms'
  | 'policy-refund'
  | 'policy-cancel'
  | 'policy-cookie'
  | '404'
  | 'maintenance';

export interface PageMetaItem {
  key: PageKey;
  label: string;
  tier: string;
  supportsBlocks: boolean;
}

export const ALL_31_PAGES_META: PageMetaItem[] = [
  // Tier 1 (4)
  { key: 'home', label: '01. Homepage (Visual Blocks)', tier: 'Tier 1: Core Storefront', supportsBlocks: true },
  { key: 'product', label: '02. Single Product Details', tier: 'Tier 1: Core Storefront', supportsBlocks: false },
  { key: 'about', label: '03. About Us', tier: 'Tier 1: Core Storefront', supportsBlocks: false },
  { key: 'contact', label: '04. Contact Us', tier: 'Tier 1: Core Storefront', supportsBlocks: false },
  // Tier 2 (4)
  { key: 'shop', label: '05. Shop / All Products', tier: 'Tier 2: Catalog & Discovery', supportsBlocks: false },
  { key: 'category', label: '06. Category Page', tier: 'Tier 2: Catalog & Discovery', supportsBlocks: false },
  { key: 'subcategory', label: '07. Sub-Category Page', tier: 'Tier 2: Catalog & Discovery', supportsBlocks: false },
  { key: 'search', label: '08. Search Results Page', tier: 'Tier 2: Catalog & Discovery', supportsBlocks: false },
  // Tier 3 (13)
  { key: 'cart', label: '09. Shopping Cart Page', tier: 'Tier 3: Checkout & Account', supportsBlocks: false },
  { key: 'checkout', label: '10. Checkout Page', tier: 'Tier 3: Checkout & Account', supportsBlocks: false },
  { key: 'thankyou', label: '11. Order Confirmation / Thank You', tier: 'Tier 3: Checkout & Account', supportsBlocks: false },
  { key: 'tracking', label: '12. Order Tracking Page', tier: 'Tier 3: Checkout & Account', supportsBlocks: false },
  { key: 'login', label: '13. Customer Login', tier: 'Tier 3: Checkout & Account', supportsBlocks: false },
  { key: 'register', label: '14. Customer Register', tier: 'Tier 3: Checkout & Account', supportsBlocks: false },
  { key: 'forgot', label: '15. Forgot Password', tier: 'Tier 3: Checkout & Account', supportsBlocks: false },
  { key: 'reset', label: '16. Reset Password', tier: 'Tier 3: Checkout & Account', supportsBlocks: false },
  { key: 'account', label: '17. My Account Dashboard', tier: 'Tier 3: Checkout & Account', supportsBlocks: false },
  { key: 'orders', label: '18. My Orders List', tier: 'Tier 3: Checkout & Account', supportsBlocks: false },
  { key: 'order-detail', label: '19. Order Details View', tier: 'Tier 3: Checkout & Account', supportsBlocks: false },
  { key: 'profile', label: '20. Edit Profile', tier: 'Tier 3: Checkout & Account', supportsBlocks: false },
  { key: 'password', label: '21. Change Password', tier: 'Tier 3: Checkout & Account', supportsBlocks: false },
  // Tier 4 (10)
  { key: 'policy-shipping', label: '22. Shipping Policy', tier: 'Tier 4: Policy & System', supportsBlocks: false },
  { key: 'policy-exchange', label: '23. Exchange Policy', tier: 'Tier 4: Policy & System', supportsBlocks: false },
  { key: 'policy-payment', label: '24. Payment Policy', tier: 'Tier 4: Policy & System', supportsBlocks: false },
  { key: 'policy-privacy', label: '25. Privacy Policy', tier: 'Tier 4: Policy & System', supportsBlocks: false },
  { key: 'policy-terms', label: '26. Terms & Conditions', tier: 'Tier 4: Policy & System', supportsBlocks: false },
  { key: 'policy-refund', label: '27. Return & Refund Policy', tier: 'Tier 4: Policy & System', supportsBlocks: false },
  { key: 'policy-cancel', label: '28. Cancellation Policy', tier: 'Tier 4: Policy & System', supportsBlocks: false },
  { key: 'policy-cookie', label: '29. Cookie Policy', tier: 'Tier 4: Policy & System', supportsBlocks: false },
  { key: '404', label: '30. 404 Not Found Page', tier: 'Tier 4: Policy & System', supportsBlocks: false },
  { key: 'maintenance', label: '31. Maintenance / Coming Soon', tier: 'Tier 4: Policy & System', supportsBlocks: false },
];

export interface ThemeTemplate {
  id: string;
  code: string;
  name: string;
  brandSubtitle: string;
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
    [key: string]: any;
  };
}

export const DEFAULT_PAGE_COPY: Record<string, Record<string, string>> = {
  product: {
    badge: 'MENSWEAR',
    sku: 'SKU: AT-240',
    title: '240 GSM Heavyweight Supima Crew-Neck Tee',
    price: '950',
    oldPrice: '1,250',
    discountBadge: '-24%',
    cartBtnText: 'Add to Cart',
    buyBtnText: 'ORDER NOW',
  },
  about: {
    badge: 'Our Story & Philosophy',
    title: 'Redefining Everyday Menswear & Essentials in Bangladesh',
    subtitle:
      'Founded with a simple mission: to deliver export-grade Supima cotton apparel, genuine full-grain leather accessories, and minimalist footwear directly to your doorstep.',
    storyHeading: 'From Raw Combed Cotton to Tailored Perfection',
    ctaHeading: 'Ready to Upgrade Your Everyday Wardrobe?',
    ctaBtn: 'Browse All Products',
  },
  contact: {
    badge: '24/7 Customer Assistance',
    title: 'Get in Touch With Us',
    subtitle:
      'Have a question about sizing, delivery status, or bulk corporate orders? Reach out via phone, WhatsApp, or the message form below.',
    phone: '+880 1700-000000',
    email: 'support@aurathreads.com',
    address: 'House 24, Road 11, Banani Block-E, Dhaka-1213, Bangladesh',
    formBtn: 'Send Message',
  },
  shop: { title: 'All Products', sortDefault: 'Sort: Featured' },
  category: { title: 'Menswear & Tailored Apparel', breadcrumb: 'Home / Category' },
  subcategory: {
    title: 'Supima Cotton T-Shirts',
    subtitle: '240 GSM combed cotton • Bio-enzyme silicone washed',
  },
  search: {
    badge: 'Instant Catalog Search',
    headingPrefix: 'Search Results for',
    placeholder: 'Type product name, category, or style...',
  },
  cart: {
    title: 'Your Shopping Cart',
    continueText: '← Continue Shopping',
    checkoutBtn: 'Proceed to Checkout',
  },
  checkout: {
    title: 'Complete Your Order',
    step1Title: 'Delivery Information',
    step2Title: 'Payment Method',
    submitBtn: 'Place Order Now',
  },
  thankyou: {
    badge: 'Order Confirmed!',
    title: 'Thank You for Your Order!',
    subtitle: 'We have received your order and started preparing your parcel.',
    trackBtn: 'Track Your Parcel',
  },
  tracking: { badge: 'Live Parcel Status', title: 'Track Your Order', submitBtn: 'Track Now' },
  login: {
    title: 'Welcome Back',
    subtitle: 'Sign in to track your orders & manage your account',
    submitBtn: 'Sign In →',
  },
  register: {
    title: 'Create Your Account',
    subtitle: 'Get faster checkout & exclusive member offers',
    submitBtn: 'Create Account',
  },
  forgot: {
    title: 'Forgot Password?',
    subtitle: 'Enter your registered mobile number or email to receive a 6-digit verification code',
    submitBtn: 'Send Reset Code →',
  },
  reset: {
    title: 'Set New Password',
    subtitle: 'Enter the 6-digit OTP sent to your phone and choose a strong password',
    submitBtn: 'Update Password',
  },
  account: { badge: 'Verified Member', customerName: 'Tanvir Ahmed', signOutBtn: 'Sign Out' },
  orders: { title: 'My Orders', backBtn: '← Back to Dashboard' },
  'order-detail': { title: 'Order Invoice', printBtn: 'Print Invoice' },
  profile: { title: 'Edit Profile & Default Address', saveBtn: 'Save Changes' },
  password: {
    title: 'Change Account Password',
    currentLabel: 'Current Password *',
    newLabel: 'New Password *',
    confirmLabel: 'Confirm New Password *',
    submitBtn: 'Update Password',
  },
  'policy-shipping': {
    title: 'Shipping & Delivery Policy',
    body: 'We deliver across all 64 districts of Bangladesh via trusted courier partners. Inside Dhaka: 24–48 hours (৳60). Outside Dhaka: 48–72 hours (৳120).',
  },
  'policy-exchange': {
    title: '7-Day Size & Product Exchange Policy',
    body: 'Request an exchange within 7 days of receiving your parcel. Items must be unworn, unwashed, and returned with original hangtags.',
  },
  'policy-payment': {
    title: 'Payment Policy',
    body: 'Cash on Delivery (COD) available nationwide. We also accept bKash, Nagad, and major debit/credit cards.',
  },
  'policy-privacy': {
    title: 'Privacy Policy',
    body: 'Your name, phone number, and delivery address are used strictly to fulfill and deliver your orders. Zero third-party sharing.',
  },
  'policy-terms': {
    title: 'Terms & Conditions',
    body: 'All orders are subject to stock availability and phone/SMS confirmation.',
  },
  'policy-refund': {
    title: 'Return & Refund Policy',
    body: 'If you receive a damaged or incorrect item, return it immediately to the rider at zero cost. Digital refunds take 3–5 business days.',
  },
  'policy-cancel': {
    title: 'Order Cancellation Policy',
    body: 'Cancel your order free of charge anytime before courier dispatch by calling our hotline.',
  },
  'policy-cookie': {
    title: 'Cookie Policy',
    body: 'We use lightweight browser storage solely to remember items in your cart and keep you signed in smoothly.',
  },
  '404': {
    code: 'Error 404',
    title: 'Page Not Found',
    subtitle: 'The page or product link you followed may have moved or no longer exists.',
    homeBtn: '← Back to Homepage',
  },
  maintenance: {
    badge: 'Scheduled Store Upgrade',
    title: 'We Are Crafting Something Even Better',
    subtitle: 'Our store is undergoing a brief scheduled update. We will be back online shortly!',
    whatsappBtn: 'Order via WhatsApp (+880 1700-000000)',
  },
};

export const THEME_REGISTRY: Record<string, ThemeTemplate> = {
  'template-01': {
    id: 'template-01',
    code: 'T01',
    name: 'AURA THREADS — Lifestyle & Apparel',
    brandSubtitle: 'Menswear & Gear',
    category: 'fashion',
    description: 'ইন্ডিগো-ভায়োলেট গ্লাস-অরা সমৃদ্ধ আধুনিক মেনসওয়্যার ও লাইফস্টাইল স্টোর।',
    styles: {
      primaryColor: '#4f46e5',
      accentColor: '#9333ea',
      fontFamily: 'Plus Jakarta Sans, sans-serif',
      backgroundColor: '#f8fafc',
    },
    pages: {
      pageCopy: DEFAULT_PAGE_COPY,
      home: [
        {
          id: 't1_hero',
          type: 'hero_banner',
          variant: 'glass-aura-split',
          title: 'Hero Banner (Glass Aura Split)',
          status: 'active',
          settings: {
            badge_text: 'Spring / Summer 2026',
            badge_action: 'Explore →',
            title: 'Crafted for Modern Everyday Style',
            subtitle:
              'Heavyweight Supima cotton tees, tailored menswear, handcrafted leather goods, and minimalist footwear engineered for lasting comfort.',
            button_text: 'Shop New Arrivals',
            button_link: '#new-arrivals',
            secondary_btn_text: 'Signature Series',
            secondary_btn_link: '#all-products',
            rating_text: '4.9/5',
            social_proof_text: '18,500+ happy customers across BD',
            hero_img:
              'https://res.cloudinary.com/dw6tdjbzb/image/upload/v1795932427/Smiling_Man_Among_Indoor_Plants_vg8twj.png',
            card_tag: "Editor's Pick • 240 GSM",
            card_title: 'Organic Supima Crew-Neck Tee',
            card_price: '৳ 890',
          },
        },
        {
          id: 't1_cats',
          type: 'category_grid',
          variant: 'circle-swipe',
          title: 'Shop Collections (Circular Swipe)',
          status: 'active',
          settings: { title: 'Shop Collections', view_all_text: 'View All' },
        },
        {
          id: 't1_new',
          type: 'product_grid',
          variant: 'aura-card-grid',
          title: 'New Arrivals Grid',
          status: 'active',
          settings: { title: 'New Arrivals', view_all_text: 'Explore All →', mode: 'new' },
        },
        {
          id: 't1_deal',
          type: 'deal_spotlight',
          variant: 'flash-combo-deal',
          title: 'Flash Combo Offer',
          status: 'active',
          settings: {
            badge_text: 'Flash Combo Offer',
            title: 'Essential Pack: 2 Supima Tees + Leather Wallet — Save ৳450',
            subtitle: 'Packaged in a signature gift box. Limited stock available at this bundle price.',
            claimed_text: '84% Claimed',
            stock_text: 'Only 7 Bundles Left!',
            button_text: 'Claim Bundle — ৳ 2,190',
          },
        },
        {
          id: 't1_all',
          type: 'product_grid',
          variant: 'aura-card-grid',
          title: 'All Products Grid',
          status: 'active',
          settings: { title: 'All Products', view_all_text: 'View All →', mode: 'all' },
        },
        {
          id: 't1_reviews',
          type: 'reviews_social',
          variant: 'reviews-swipe',
          title: 'Customer Reviews (Swipeable)',
          status: 'active',
          settings: {
            title: 'Loved Across Bangladesh',
            subtitle: 'Real feedback from customers who experienced our craft',
          },
        },
        {
          id: 't1_trust',
          type: 'trust_badges',
          variant: 'trust-4-glass',
          title: 'Trust Guarantees (4-Column)',
          status: 'active',
          settings: {
            item1_title: 'Cash on Delivery',
            item1_desc: 'Inspect parcel before paying',
            item2_title: 'Authentic Craft',
            item2_desc: 'Strict multi-point QC check',
            item3_title: '7-Day Exchange',
            item3_desc: 'Easy size replacement',
            item4_title: 'Live Support',
            item4_desc: '10 AM – 10 PM daily',
          },
        },
      ],
    },
  },

  'template-02': {
    id: 'template-02',
    code: 'T02',
    name: 'Traditional Panjabi & Festive',
    brandSubtitle: 'Artisan Festive Wear',
    category: 'fashion',
    description: 'রয়্যাল রুবি-ক্রিমসন ও গোল্ড থিম—পাঞ্জাবি, শেরওয়ানি ও উৎসবের পোশাকের জন্য।',
    styles: {
      primaryColor: '#be123c',
      accentColor: '#d97706',
      fontFamily: 'Plus Jakarta Sans, sans-serif',
      backgroundColor: '#fff1f2',
    },
    pages: {
      pageCopy: DEFAULT_PAGE_COPY,
      home: [
        {
          id: 't2_hero',
          type: 'hero_banner',
          variant: 'crimson-gold-editorial',
          title: 'Hero Banner (Crimson & Gold)',
          status: 'active',
          settings: {
            badge_text: 'Artisan Festive & Jummah Edition',
            title: 'Regal Elegance in Handcrafted Panjabi',
            subtitle:
              'Fine combed cotton, resham collar embroidery, tailored waistcoats, and pure Arabian attar—crafted for timeless comfort.',
            button_text: 'Shop Panjabi',
            button_link: '#t2-collections',
            secondary_btn_text: 'Festive Series',
            secondary_btn_link: '#t2-craft-story',
            hero_img:
              'https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?auto=format&fit=crop&w=900&q=85',
            card_tag: 'Signature Festive',
            card_title: 'Resham Collar Cotton Panjabi',
            card_price: '৳ 1,850',
          },
        },
        {
          id: 't2_cats',
          type: 'category_grid',
          variant: 'portrait-tiles',
          title: 'Shop Collections (Portrait Tiles)',
          status: 'active',
          settings: { title: 'Shop Collections', view_all_text: 'View All' },
        },
        {
          id: 't2_prods',
          type: 'product_grid',
          variant: 'tabbed-showcase',
          title: 'Featured Arrivals (Tabbed)',
          status: 'active',
          settings: { title: 'Featured Arrivals' },
        },
        {
          id: 't2_craft',
          type: 'editorial_showcase',
          variant: 'heritage-promise',
          title: 'Atelier Standard Showcase',
          status: 'active',
          settings: {
            badge_text: 'THE ATELIER STANDARD',
            title: 'Tailored Fit, Color-Lock Dye & Signature Gift Box',
            subtitle:
              'Every panjabi and attar bottle arrives in our rigid presentation box—ready to wear or gift to loved ones.',
            hero_img:
              'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=800&q=85',
          },
        },
        {
          id: 't2_reviews',
          type: 'reviews_social',
          variant: 'reviews-swipe',
          title: 'Patron Reviews',
          status: 'active',
          settings: {
            title: 'Words From Our Patrons',
            subtitle: 'Trusted by thousands of families across Bangladesh',
          },
        },
        {
          id: 't2_trust',
          type: 'trust_badges',
          variant: 'trust-4-glass',
          title: 'Trust Guarantees',
          status: 'active',
          settings: {
            item1_title: 'Cash on Delivery',
            item1_desc: 'Inspect before paying',
            item2_title: 'Authentic Craft',
            item2_desc: 'Strict quality check',
            item3_title: '7-Day Exchange',
            item3_desc: 'Easy size replacement',
            item4_title: 'Live Support',
            item4_desc: '10 AM – 10 PM daily',
          },
        },
      ],
    },
  },

  'template-03': {
    id: 'template-03',
    code: 'T03',
    name: "Women's Boutique & Saree",
    brandSubtitle: 'Handloom & Modest Wear',
    category: 'fashion',
    description: 'প্লাম-বেরি ও পার্ল ব্লাশ থিম—শাড়ি, বোরকা ও উইমেনস বুটিকের জন্য।',
    styles: {
      primaryColor: '#86198f',
      accentColor: '#db2777',
      fontFamily: 'Plus Jakarta Sans, sans-serif',
      backgroundColor: '#fdf4ff',
    },
    pages: {
      pageCopy: DEFAULT_PAGE_COPY,
      home: [
        {
          id: 't3_hero',
          type: 'hero_banner',
          variant: 'boutique-bento-mosaic',
          title: 'Hero Banner (Boutique Bento Mosaic)',
          status: 'active',
          settings: {
            badge_text: 'HANDLOOM SAREE, BOUTIQUE & MODEST WEAR',
            title: 'Grace Woven in Every Timeless Drape',
            subtitle:
              'Authentic Tangail & Jamdani sarees, embroidered boutique three-pieces, and flowing Dubai cherry abayas.',
            button_text: 'Shop Boutique',
            secondary_btn_text: 'Abaya & Hijab',
            hero_img:
              'https://images.unsplash.com/photo-1589156280159-27698a70f29e?auto=format&fit=crop&w=1000&q=85',
            card_tag: 'Modest & Festive Edition',
            card_title: 'Graceful Hijab, Abaya & Boutique',
            card_price: 'From ৳1,450',
          },
        },
        {
          id: 't3_cats',
          type: 'category_grid',
          variant: 'capsule-pill-strip',
          title: 'Browse by Category (Capsule Pills)',
          status: 'active',
          settings: { title: 'Browse by Category' },
        },
        {
          id: 't3_prods',
          type: 'product_grid',
          variant: 'boutique-filter-grid',
          title: 'New Boutique Drop',
          status: 'active',
          settings: { title: 'New Boutique Drop' },
        },
        {
          id: 't3_reviews',
          type: 'reviews_social',
          variant: 'reviews-swipe',
          title: 'Boutique Shopper Reviews',
          status: 'active',
          settings: {
            title: 'Loved by Women Across BD',
            subtitle: 'Real reviews from verified boutique shoppers',
          },
        },
        {
          id: 't3_trust',
          type: 'trust_badges',
          variant: 'trust-4-glass',
          title: 'Trust Guarantees',
          status: 'active',
          settings: {
            item1_title: 'Open-Box COD',
            item1_desc: 'Check fabric before paying',
            item2_title: 'Color Guarantee',
            item2_desc: 'Authentic handloom & dye',
            item3_title: '7-Day Exchange',
            item3_desc: 'Hassle-free size swap',
            item4_title: 'Styling Support',
            item4_desc: '10 AM – 10 PM daily',
          },
        },
      ],
    },
  },

  'template-04': {
    id: 'template-04',
    code: 'T04',
    name: 'Aura Gild — Luxury Jewelry & Gifts',
    brandSubtitle: '18K Gold-Plated & Bespoke',
    category: 'general',
    description: 'শ্যাম্পেইন গোল্ড ও এসপ্রেসো-ব্রোঞ্জ লাক্সারি থিম—জুয়েলারি ও গিফট বক্সের জন্য।',
    styles: {
      primaryColor: '#9a6b26',
      accentColor: '#c59b48',
      fontFamily: 'Playfair Display, serif',
      backgroundColor: '#fbf7f0',
    },
    pages: {
      pageCopy: DEFAULT_PAGE_COPY,
      home: [
        {
          id: 't4_hero',
          type: 'hero_banner',
          variant: 'aura-gild-custom-imaged',
          title: 'Hero Banner (Champagne Silk)',
          status: 'active',
          settings: {
            badge_text: 'EXQUISITE 18K GOLD-PLATED JEWELRY',
            title: 'Discover Your Sparkle',
            subtitle: 'Handcrafted Luxury & Bespoke Treasures',
            button_text: 'Shop the Collection',
            secondary_btn_text: 'Explore Custom Gifts',
            hero_img:
              'https://res.cloudinary.com/dw6tdjbzb/image/upload/v1795487425/gold-hero_cab3tw.jpg',
          },
        },
        {
          id: 't4_cats',
          type: 'category_grid',
          variant: 'gold-medallion-circles',
          title: 'Gold Medallion Categories',
          status: 'active',
          settings: { title: 'Browse by Category' },
        },
        {
          id: 't4_prods',
          type: 'product_grid',
          variant: 'borderless-editorial-grid',
          title: "The Atelier's Best Grid",
          status: 'active',
          settings: { badge_text: "THE ATELIER'S BEST", title: 'Handpicked For You' },
        },
        {
          id: 't4_trust',
          type: 'trust_badges',
          variant: 'espresso-gold-contrast-band',
          title: 'Espresso Gold Trust Strip',
          status: 'active',
          settings: {
            item1_title: 'In-House Artistry',
            item1_desc: '18K anti-tarnish finish',
            item2_title: 'Bespoke Engraving',
            item2_desc: 'Custom name & wish card',
            item3_title: 'Open-Box COD',
            item3_desc: 'Inspect before paying',
            item4_title: 'Complimentary Box',
            item4_desc: 'Velvet ribbon packaging',
          },
        },
        {
          id: 't4_reviews',
          type: 'reviews_social',
          variant: 'reviews-editorial-grid',
          title: 'Editorial Testimonials',
          status: 'active',
          settings: { title: 'Testimonials' },
        },
      ],
    },
  },

  'template-05': {
    id: 'template-05',
    code: 'T05',
    name: 'Veloura Care — Skincare & Attar',
    brandSubtitle: 'Natural Care & Attar',
    category: 'organic',
    description: 'ডিপ ভায়োলেট ও ল্যাভেন্ডার থিম—স্কিনকেয়ার, আতর ও গ্রুমিং পণ্যের জন্য।',
    styles: {
      primaryColor: '#4c1d95',
      accentColor: '#7c3aed',
      fontFamily: 'Plus Jakarta Sans, sans-serif',
      backgroundColor: '#f4f0fa',
    },
    pages: {
      pageCopy: DEFAULT_PAGE_COPY,
      home: [
        {
          id: 't5_hero',
          type: 'hero_banner',
          variant: 'veloura-studio-stage',
          title: 'Hero Banner (Veloura Studio)',
          status: 'active',
          settings: {
            badge_text: 'VELOURA BEAUTY & ATTAR CARE',
            title: 'Beauty that Inspires Confidence',
            subtitle:
              'Premium natural skincare, herbal hair care & authentic alcohol-free attars—crafted for healthy, radiant skin every day.',
            button_text: 'Shop Now',
            secondary_btn_text: 'Explore Categories',
            hero_img:
              'https://res.cloudinary.com/dw6tdjbzb/image/upload/v1795489303/Skincare-hero_gpkmb1.jpg',
          },
        },
        {
          id: 't5_trust',
          type: 'trust_badges',
          variant: 'docked-care-pillars',
          title: '5-Pillar Care Guarantee Bar',
          status: 'active',
          settings: {
            item1_title: 'Lab Tested',
            item1_desc: 'Safe for all skin types',
            item2_title: 'Natural Actives',
            item2_desc: 'Pure botanical blends',
            item3_title: 'Open-Box COD',
            item3_desc: 'Check before paying',
            item4_title: 'Secure Pay',
            item4_desc: 'COD, bKash & Cards',
            item5_title: '7-Day Returns',
            item5_desc: 'Hassle-free exchange',
          },
        },
        {
          id: 't5_cats',
          type: 'category_grid',
          variant: 'lavender-studio-tiles',
          title: '6-Column Lavender Categories',
          status: 'active',
          settings: { title: 'Shop by Category' },
        },
        {
          id: 't5_promo',
          type: 'promo_banner',
          variant: 'plum-signature-bundle',
          title: 'Signature Combo Sets Banner',
          status: 'active',
          settings: {
            badge_text: 'SIGNATURE COMBO SETS',
            title: 'UP TO 30% OFF',
            subtitle: 'On Complete Skincare & Attar Gift Bundles',
            description:
              'Curated daily glow routines and luxury alcohol-free attar boxes—delivered in tamper-proof gift packaging.',
            button_text: 'Shop the Offer',
            hero_img:
              'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=85',
            card_tag: 'Limited Gift Edition',
          },
        },
        {
          id: 't5_prods',
          type: 'product_grid',
          variant: 'dual-cta-care-grid',
          title: 'Best Sellers (Dual CTA)',
          status: 'active',
          settings: { title: 'Best Sellers' },
        },
        {
          id: 't5_reviews',
          type: 'reviews_social',
          variant: 'reviews-stories',
          title: 'Customer Stories',
          status: 'active',
          settings: {
            title: 'Customer Stories',
            subtitle: 'Rated 4.9/5 by verified beauty & attar buyers',
          },
        },
      ],
    },
  },
};

const getThemeBlockSettings = (themeId: string, variant: BlockVariant): Record<string, any> => {
  const blocks = THEME_REGISTRY[themeId]?.pages?.home || [];
  return blocks.find((b: SectionBlock) => b.variant === variant)?.settings || {};
};

export interface BlockGroupCatalogItem {
  groupLabel: string;
  type: SectionBlock['type'];
  variants: {
    variant: BlockVariant;
    themeCode: string;
    name: string;
    defaultSettings: Record<string, any>;
  }[];
}

export const BLOCK_GROUPS_CATALOG: BlockGroupCatalogItem[] = [
  {
    groupLabel: 'Hero Blocks (হিরো ব্যানারসমূহ)',
    type: 'hero_banner',
    variants: [
      {
        variant: 'glass-aura-split',
        themeCode: 'T01',
        name: 'T01: Glass Aura Split Hero',
        defaultSettings: getThemeBlockSettings('template-01', 'glass-aura-split'),
      },
      {
        variant: 'crimson-gold-editorial',
        themeCode: 'T02',
        name: 'T02: Crimson & Gold Split',
        defaultSettings: getThemeBlockSettings('template-02', 'crimson-gold-editorial'),
      },
      {
        variant: 'boutique-bento-mosaic',
        themeCode: 'T03',
        name: 'T03: Boutique Bento Mosaic',
        defaultSettings: getThemeBlockSettings('template-03', 'boutique-bento-mosaic'),
      },
      {
        variant: 'aura-gild-custom-imaged',
        themeCode: 'T04',
        name: 'T04: Champagne Silk Centered',
        defaultSettings: getThemeBlockSettings('template-04', 'aura-gild-custom-imaged'),
      },
      {
        variant: 'veloura-studio-stage',
        themeCode: 'T05',
        name: 'T05: Veloura Studio Stage',
        defaultSettings: getThemeBlockSettings('template-05', 'veloura-studio-stage'),
      },
    ],
  },
  {
    groupLabel: 'Category Blocks (ক্যাটাগরি সেকশন)',
    type: 'category_grid',
    variants: [
      {
        variant: 'circle-swipe',
        themeCode: 'T01',
        name: 'T01: Circular Swipe Ring',
        defaultSettings: { title: 'Shop Collections', view_all_text: 'View All' },
      },
      {
        variant: 'portrait-tiles',
        themeCode: 'T02',
        name: 'T02: 4-Col Portrait Tiles',
        defaultSettings: { title: 'Shop Collections', view_all_text: 'View All' },
      },
      {
        variant: 'capsule-pill-strip',
        themeCode: 'T03',
        name: 'T03: Capsule Pill Strip',
        defaultSettings: { title: 'Browse by Category' },
      },
      {
        variant: 'gold-medallion-circles',
        themeCode: 'T04',
        name: 'T04: Gold SVG Medallions',
        defaultSettings: { title: 'Browse by Category' },
      },
      {
        variant: 'lavender-studio-tiles',
        themeCode: 'T05',
        name: 'T05: 6-Col Lavender Tiles',
        defaultSettings: { title: 'Shop by Category' },
      },
    ],
  },
  {
    groupLabel: 'Product Grid Blocks (প্রোডাক্ট গ্রিড)',
    type: 'product_grid',
    variants: [
      {
        variant: 'aura-card-grid',
        themeCode: 'T01',
        name: 'T01: Glass Product Grid',
        defaultSettings: { title: 'New Arrivals', view_all_text: 'Explore All →' },
      },
      {
        variant: 'tabbed-showcase',
        themeCode: 'T02',
        name: 'T02: Tabbed Filter Grid',
        defaultSettings: { title: 'Featured Arrivals' },
      },
      {
        variant: 'boutique-filter-grid',
        themeCode: 'T03',
        name: 'T03: Boutique Filter Grid',
        defaultSettings: { title: 'New Boutique Drop' },
      },
      {
        variant: 'borderless-editorial-grid',
        themeCode: 'T04',
        name: 'T04: Borderless Editorial Grid',
        defaultSettings: { badge_text: "THE ATELIER'S BEST", title: 'Handpicked For You' },
      },
      {
        variant: 'dual-cta-care-grid',
        themeCode: 'T05',
        name: 'T05: Dual CTA Care Grid',
        defaultSettings: { title: 'Best Sellers' },
      },
    ],
  },
  {
    groupLabel: 'Promo & Deal Blocks (অফার ও প্রোমো)',
    type: 'deal_spotlight',
    variants: [
      {
        variant: 'flash-combo-deal',
        themeCode: 'T01',
        name: 'T01: Flash Combo Countdown',
        defaultSettings: getThemeBlockSettings('template-01', 'flash-combo-deal'),
      },
    ],
  },
  {
    groupLabel: 'Editorial & Bundle Banners',
    type: 'promo_banner',
    variants: [
      {
        variant: 'plum-signature-bundle',
        themeCode: 'T05',
        name: 'T05: Plum Signature Bundle',
        defaultSettings: getThemeBlockSettings('template-05', 'plum-signature-bundle'),
      },
    ],
  },
  {
    groupLabel: 'Reviews & Social Proof',
    type: 'reviews_social',
    variants: [
      {
        variant: 'reviews-swipe',
        themeCode: 'T01',
        name: 'T01–T03: Swipeable Reviews',
        defaultSettings: {
          title: 'Loved Across Bangladesh',
          subtitle: 'Real feedback from verified buyers',
        },
      },
      {
        variant: 'reviews-editorial-grid',
        themeCode: 'T04',
        name: 'T04: 3-Col Editorial Quotes',
        defaultSettings: { title: 'Testimonials' },
      },
      {
        variant: 'reviews-stories',
        themeCode: 'T05',
        name: 'T05: Customer Stories',
        defaultSettings: {
          title: 'Customer Stories',
          subtitle: 'Rated 4.9/5 by verified buyers',
        },
      },
    ],
  },
  {
    groupLabel: 'Trust Badges (বিশ্বস্ততা ব্যাজ)',
    type: 'trust_badges',
    variants: [
      {
        variant: 'trust-4-glass',
        themeCode: 'T01',
        name: 'T01–T03: 4-Col Glass Trust',
        defaultSettings: getThemeBlockSettings('template-01', 'trust-4-glass'),
      },
      {
        variant: 'espresso-gold-contrast-band',
        themeCode: 'T04',
        name: 'T04: Espresso Gold Band',
        defaultSettings: getThemeBlockSettings('template-04', 'espresso-gold-contrast-band'),
      },
      {
        variant: 'docked-care-pillars',
        themeCode: 'T05',
        name: 'T05: 5-Pillar Care Bar',
        defaultSettings: getThemeBlockSettings('template-05', 'docked-care-pillars'),
      },
    ],
  },
];