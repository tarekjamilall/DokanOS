// src/components/storefront/pages/types.ts
import { PageKey } from '@/data/templates/theme-registry';
import { ElementKind } from '@/components/builder/Editable';

export interface CartItem {
  id: string;
  title: string;
  price: number;
  quantity: number;
  image: string;
  variantLabel?: string;
}

export interface PageRenderProps {
  pageKey: PageKey;
  pageCopy: Record<string, Record<string, string>>;
  isEditorMode?: boolean;
  selectedElKey?: string | null;
  onSelectElement?: (pageKey: string, elKey: string, label: string, kind: ElementKind) => void;
  onNavigatePage?: (pageKey: PageKey) => void;
  domain?: string;
  storeName?: string;
  products?: any[];
  categories?: any[];
  selectedProduct?: any;
  onSelectProduct?: (product: any) => void;
  activeCategory?: string;
  onSelectCategory?: (catName: string) => void;
  cart?: CartItem[];
  searchQuery?: string;
  onAddToCart?: (product: {
    id: string;
    title: string;
    price: number;
    image?: string;
    quantity?: number;
    variantLabel?: string;
  }) => void;
  onBuyNow?: (product: {
    id: string;
    title: string;
    price: number;
    image?: string;
    quantity?: number;
    variantLabel?: string;
  }) => void;
  onUpdateCartQty?: (id: string, delta: number) => void;
  onRemoveFromCart?: (id: string) => void;
  onClearCart?: () => void;
}