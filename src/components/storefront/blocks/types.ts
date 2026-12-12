// src/components/storefront/blocks/types.ts
import { SectionBlock, PageKey } from '@/data/templates/theme-registry';
import { ElementKind } from '@/components/builder/Editable';

export interface BlockRenderProps {
  block: SectionBlock;
  isEditorMode?: boolean;
  selectedElKey?: string | null;
  onSelectElement?: (blockId: string, elKey: string, label: string, kind: ElementKind) => void;
  onNavigatePage?: (pageKey: PageKey) => void;
  products?: any[];
  categories?: any[];
  onAddToCart?: (product: { id: string; title: string; price: number; image?: string }) => void;
  onBuyNow?: (product: { id: string; title: string; price: number; image?: string }) => void;
  onSelectProduct?: (product: any) => void;
  onSelectCategory?: (categoryName: string) => void;
}