// src/components/storefront/pages/types.ts
import { PageKey } from '@/data/templates/theme-registry';
import { ElementKind } from '@/components/builder/Editable';

export interface PageRenderProps {
  pageKey: PageKey;
  pageCopy: Record<string, Record<string, string>>;
  isEditorMode?: boolean;
  selectedElKey?: string | null;
  onSelectElement?: (pageKey: string, elKey: string, label: string, kind: ElementKind) => void;
  onNavigatePage?: (pageKey: PageKey) => void;
  storeName?: string;
  products?: any[];
  categories?: any[];
  cart?: any[];
  searchQuery?: string;
  onAddToCart?: (product: { id: string; title: string; price: number; image?: string }) => void;
  onBuyNow?: (product: { id: string; title: string; price: number; image?: string }) => void;
  onUpdateCartQty?: (id: string, delta: number) => void;
  onRemoveFromCart?: (id: string) => void;
}