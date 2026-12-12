// src/components/dashboard/products/ProductList.tsx
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import ProductDeleteModal from './ProductDeleteModal';
import ProductCsvModal from './ProductCsvModal';
import ProductQuickEditModal from './ProductQuickEditModal';
import { exportProductsToCSV } from './csvEngine';

export type ProductType = 'simple' | 'variable' | 'digital' | 'external';
export type StockStatus = 'instock' | 'outofstock' | 'onbackorder';

export type Product = {
  id: string;
  numericId?: number | string;
  name?: string;
  title?: string;
  slug?: string;
  sku?: string;
  type?: ProductType | string;
  featuredImage?: string;
  images?: string[] | string;
  shortDescription?: string;
  description?: string;
  weight?: string | number;
  videoUrl?: string;
  regularPrice?: number;
  salePrice?: number;
  price?: number;
  pricing?: { regularPrice?: number; salePrice?: number };
  inventory?: { sku?: string; manageStock?: boolean; stockQuantity?: number; stockStatus?: string };
  stockStatus?: StockStatus | string;
  stockQuantity?: number;
  categories?: any[];
  tags?: string[];
  brand?: string;
  status?: 'published' | 'draft' | 'trash' | string;
  createdAt?: string;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
};

export type Brand = {
  id: string;
  name: string;
  slug: string;
};

type ProductListProps = {
  initialProducts?: Product[];
  categories?: Category[];
  brands?: Brand[];
  onAddNew?: () => void;
  onEditProduct?: (product: Product) => void;
  onViewProduct?: (product: Product) => void;
};

const safeNum = (val: any): number => {
  if (val === undefined || val === null || val === '') return 0;
  const num = Number(val);
  return isNaN(num) ? 0 : num;
};

const formatBSTDate = (rawDate?: string): string => {
  if (!rawDate) return '—';
  try {
    const dateObj = new Date(rawDate);
    if (isNaN(dateObj.getTime())) return String(rawDate);
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Dhaka',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(dateObj);
  } catch {
    return String(rawDate);
  }
};

const normalizeProduct = (p: Product, index: number = 0) => {
  const numericId = p.numericId ?? (String(p.id || '').replace(/[^0-9]/g, '') || 101 + index);
  const id = p.id || `prod-${numericId}`;
  const name = String(p.name || p.title || 'Untitled Product').trim();
  const sku = String(p.sku || p.inventory?.sku || '').trim();
  const type = (p.type || 'simple') as ProductType;
  const regularPrice = safeNum(p.regularPrice ?? p.pricing?.regularPrice ?? p.price);
  const rawSale = p.salePrice ?? p.pricing?.salePrice;
  const salePrice = rawSale !== undefined && rawSale !== null && Number(rawSale) > 0 ? safeNum(rawSale) : undefined;
  const stockQuantity = safeNum(p.stockQuantity ?? p.inventory?.stockQuantity);
  const rawStockStatus = p.stockStatus || p.inventory?.stockStatus;
  const stockStatus = (rawStockStatus || (stockQuantity > 0 ? 'instock' : 'outofstock')) as StockStatus;
  const categories = Array.isArray(p.categories) && p.categories.length > 0
    ? p.categories.map((c: any) => (typeof c === 'object' ? c?.name || c?.title || 'Category' : String(c))).filter(Boolean)
    : ['Uncategorized'];
  const tags = Array.isArray(p.tags) ? p.tags.filter(Boolean) : [];
  const brand = String(p.brand || '').trim();
  const status = p.status || 'published';
  const createdAt = p.createdAt || new Date().toISOString();
  const featuredImage =
    p.featuredImage ||
    (Array.isArray(p.images) && p.images[0]
      ? typeof p.images[0] === 'object'
        ? (p.images[0] as any)?.url || ''
        : String(p.images[0])
      : '');

  return {
    ...p,
    id,
    numericId,
    name,
    sku,
    type,
    regularPrice,
    salePrice,
    stockQuantity,
    stockStatus,
    categories,
    tags,
    brand,
    status,
    createdAt,
    featuredImage,
  };
};

export default function ProductList({
  initialProducts = [],
  categories = [],
  onAddNew,
  onEditProduct,
  onViewProduct,
}: ProductListProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [filterStockStatus, setFilterStockStatus] = useState<string>('ALL');
  const [bulkAction, setBulkAction] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [quickEditProduct, setQuickEditProduct] = useState<Product | null>(null);
  const [importModalOpen, setImportModalOpen] = useState(false);

  const [toast, setToast] = useState<{
    show: boolean;
    msg: string;
    type: 'success' | 'info' | 'error';
  }>({
    show: false,
    msg: '',
    type: 'success',
  });

  const showToast = (msg: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: '', type: 'success' }), 3000);
  };

  useEffect(() => {
    setProducts(initialProducts || []);
  }, [initialProducts]);

  const handleEditProductClick = (product: Product) => {
    if (onEditProduct) onEditProduct(product);
    else showToast(`Editing: ${product.name || product.title}`, 'info');
  };

  const handleViewProductClick = (product: Product) => {
    if (onViewProduct) onViewProduct(product);
    else window.open(`/product/${product.slug || product.id}`, '_blank');
  };

  const handleConfirmDelete = async () => {
    if (!deletingProduct) return;
    try {
      const res = await fetch(`/api/merchant/products/${deletingProduct.id}`, { method: 'DELETE' });
      if (res.ok || deletingProduct.id.startsWith('prod-')) {
        setProducts((prev) => prev.filter((p) => p.id !== deletingProduct.id));
        showToast(`Deleted "${deletingProduct.name || deletingProduct.title}"`, 'success');
      } else {
        showToast('প্রোডাক্ট ডিলিট করতে সমস্যা হয়েছে!', 'error');
      }
    } catch {
      setProducts((prev) => prev.filter((p) => p.id !== deletingProduct.id));
      showToast('Product removed from view.', 'info');
    } finally {
      setDeletingProduct(null);
    }
  };

  const handleApplyBulkAction = async () => {
    if (!bulkAction) return showToast('Please select a bulk action', 'error');
    if (selectedIds.length === 0) return showToast('No products selected', 'error');

    if (bulkAction === 'delete') {
      await Promise.all(
        selectedIds.map((id) => fetch(`/api/merchant/products/${id}`, { method: 'DELETE' }).catch(() => null))
      );
      setProducts((prev) => prev.filter((p) => !selectedIds.includes(p.id)));
      showToast(`${selectedIds.length} products deleted!`, 'success');
    } else if (bulkAction === 'instock' || bulkAction === 'outofstock') {
      setProducts((prev) =>
        prev.map((p) => (selectedIds.includes(p.id) ? { ...p, stockStatus: bulkAction } : p))
      );
      showToast(`${selectedIds.length} products updated to ${bulkAction}!`, 'success');
    }
    setSelectedIds([]);
    setBulkAction('');
  };

  const handleExportCSV = () => {
    exportProductsToCSV(products);
    showToast('Full Product Catalog CSV exported!', 'success');
  };

  const categoryOptions = useMemo(() => {
    const names = new Set<string>();
    categories.forEach((c) => names.add(c.name));
    products.forEach((p) => {
      normalizeProduct(p).categories.forEach((c) => names.add(c));
    });
    return Array.from(names);
  }, [categories, products]);

  const filteredProducts = useMemo(() => {
    return products
      .map((raw, idx) => normalizeProduct(raw, idx))
      .filter((p) => {
        const q = searchQuery.toLowerCase().trim();
        const matchesSearch =
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          String(p.numericId).includes(q);

        const matchesCat =
          filterCategory === 'ALL' ||
          p.categories.some((c) => c.toLowerCase() === filterCategory.toLowerCase());

        const matchesStock =
          filterStockStatus === 'ALL' ||
          (filterStockStatus === 'instock' && p.stockStatus === 'instock') ||
          (filterStockStatus === 'outofstock' && p.stockStatus !== 'instock');

        return matchesSearch && matchesCat && matchesStock;
      });
  }, [products, searchQuery, filterCategory, filterStockStatus]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage) || 1;
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) setSelectedIds(paginatedProducts.map((p) => p.id));
    else setSelectedIds([]);
  };

  const handleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-4 font-sans text-slate-800 relative">
      {/* Toast */}
      {toast.show && (
        <div className="fixed bottom-20 md:bottom-6 right-5 z-50 animate-bounce">
          <div
            className={`px-4 py-3 rounded-2xl shadow-xl text-xs font-bold flex items-center gap-2 text-white ${
              toast.type === 'success'
                ? 'bg-[#9f1239]'
                : toast.type === 'error'
                  ? 'bg-rose-700'
                  : 'bg-slate-800'
            }`}
          >
            <span>{toast.type === 'success' ? '✅' : toast.type === 'error' ? '⚠️' : 'ℹ️'}</span>
            <span>{toast.msg}</span>
          </div>
        </div>
      )}

      {/* =========================================================
       * 1. MOBILE PRODUCTS CONTROLS (5-Row Prime WV OS v1.1)
       * ========================================================= */}
      <div className="md:hidden space-y-2.5">
        {/* Row 1: Full-width + Add Product */}
        <button
          type="button"
          onClick={() => onAddNew && onAddNew()}
          className="w-full py-3.5 px-4 rounded-2xl text-white font-extrabold text-sm tracking-wide shadow-md flex items-center justify-center space-x-2 active:scale-[0.98] transition cursor-pointer"
          style={{
            background: 'linear-gradient(90deg, #E11D48 0%, #BE123C 55%, #881337 100%)',
            boxShadow: '0 4px 14px -1px rgba(190, 18, 60, 0.35)',
          }}
        >
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
          <span>Add Product</span>
        </button>

        {/* Row 2: Import CSV & Export CSV */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setImportModalOpen(true)}
            className="w-full py-2.5 px-3 rounded-2xl font-bold text-xs flex items-center justify-center space-x-1.5 transition shadow-xs active:scale-[0.98] cursor-pointer"
            style={{
              background: 'linear-gradient(135deg, #EDE9FE 0%, #DDD6FE 60%, #C4B5FD 100%)',
              border: '1px solid rgba(196, 181, 253, 0.8)',
              color: '#5B21B6',
            }}
          >
            <svg className="w-4 h-4 text-[#6D28D9]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-5l-3 3m0 0l-3-3m3 3V4"
              />
            </svg>
            <span>Import CSV</span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="w-full py-2.5 px-3 rounded-2xl font-bold text-xs flex items-center justify-center space-x-1.5 transition shadow-xs active:scale-[0.98] cursor-pointer"
            style={{
              background: 'linear-gradient(135deg, #E0F2FE 0%, #BAE6FD 60%, #7DD3FC 100%)',
              border: '1px solid rgba(186, 230, 253, 0.9)',
              color: '#0369A1',
            }}
          >
            <svg className="w-4 h-4 text-[#0284C7]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-7l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
            <span>Export CSV</span>
          </button>
        </div>

        {/* Row 3: Bulk Actions & Apply */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="relative flex items-center bg-white px-3.5 py-2.5 rounded-2xl border border-slate-200 shadow-xs">
            <select
              value={bulkAction}
              onChange={(e) => setBulkAction(e.target.value)}
              className="appearance-none bg-transparent font-bold text-slate-800 text-xs pr-6 cursor-pointer focus:outline-none w-full"
            >
              <option value="">Bulk Actions</option>
              <option value="delete">Delete Selected</option>
              <option value="instock">Mark In Stock</option>
              <option value="outofstock">Mark Out of Stock</option>
            </select>
            <span className="text-slate-600 pointer-events-none absolute right-3 text-xs">▾</span>
          </div>

          <button
            type="button"
            onClick={handleApplyBulkAction}
            className="w-full py-2.5 px-4 rounded-2xl text-white font-bold text-xs transition flex items-center justify-center space-x-1.5 shadow-xs active:scale-95 cursor-pointer"
            style={{ background: 'linear-gradient(90deg, #E11D48 0%, #9F1239 100%)' }}
          >
            <span>✓</span>
            <span>Apply</span>
          </button>
        </div>

        {/* Row 4: All Categories & All Stock Status */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="relative flex items-center bg-white px-3.5 py-2.5 rounded-2xl border border-slate-200 shadow-xs">
            <select
              value={filterCategory}
              onChange={(e) => {
                setFilterCategory(e.target.value);
                setCurrentPage(1);
              }}
              className="appearance-none bg-transparent font-bold text-slate-800 text-xs pr-6 cursor-pointer focus:outline-none w-full"
            >
              <option value="ALL">All Categories</option>
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <span className="text-slate-600 pointer-events-none absolute right-3 text-xs">▾</span>
          </div>

          <div className="relative flex items-center bg-white px-3.5 py-2.5 rounded-2xl border border-slate-200 shadow-xs">
            <select
              value={filterStockStatus}
              onChange={(e) => {
                setFilterStockStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="appearance-none bg-transparent font-bold text-slate-800 text-xs pr-6 cursor-pointer focus:outline-none w-full"
            >
              <option value="ALL">All Stock Status</option>
              <option value="instock">In Stock</option>
              <option value="outofstock">Out of Stock</option>
            </select>
            <span className="text-slate-600 pointer-events-none absolute right-3 text-xs">▾</span>
          </div>
        </div>

        {/* Row 5: Search Products */}
        <div className="relative bg-white rounded-2xl border border-slate-200 shadow-xs p-1">
          <svg
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search products..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-transparent text-xs text-slate-800 placeholder-slate-400 font-medium focus:outline-none"
          />
        </div>
      </div>

      {/* =========================================================
       * 2. DESKTOP PRODUCTS CONTROLS
       * ========================================================= */}
      <div className="hidden md:block space-y-4">
        <div className="p-2.5 rounded-3xl bg-white border border-rose-100/80 shadow-xs flex items-center gap-3">
          <button
            type="button"
            onClick={() => onAddNew && onAddNew()}
            className="flex-[1.8] px-6 py-3.5 rounded-2xl text-white font-bold text-sm tracking-wide transition shadow-md flex items-center justify-center space-x-2 cursor-pointer"
            style={{
              background: 'linear-gradient(90deg, #E11D48 0%, #BE123C 55%, #881337 100%)',
              boxShadow: '0 4px 14px -1px rgba(190, 18, 60, 0.35)',
            }}
          >
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
            <span>Add Product</span>
          </button>

          <div className="flex-1 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setImportModalOpen(true)}
              className="w-full px-5 py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center space-x-2 transition shadow-xs cursor-pointer"
              style={{
                background: 'linear-gradient(135deg, #EDE9FE 0%, #DDD6FE 60%, #C4B5FD 100%)',
                border: '1px solid rgba(196, 181, 253, 0.8)',
                color: '#5B21B6',
              }}
            >
              <span>📥</span>
              <span>Import CSV</span>
            </button>
            <button
              type="button"
              onClick={handleExportCSV}
              className="w-full px-5 py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center space-x-2 transition shadow-xs cursor-pointer"
              style={{
                background: 'linear-gradient(135deg, #E0F2FE 0%, #BAE6FD 60%, #7DD3FC 100%)',
                border: '1px solid rgba(186, 230, 253, 0.9)',
                color: '#0369A1',
              }}
            >
              <span>📤</span>
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        <div className="bg-white p-3 rounded-3xl border border-slate-200/80 shadow-xs flex items-center justify-between gap-2.5 text-xs">
          <div className="flex items-center gap-3">
            <select
              value={bulkAction}
              onChange={(e) => setBulkAction(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-800 bg-white focus:outline-none cursor-pointer"
            >
              <option value="">Bulk Actions</option>
              <option value="delete">Delete Selected</option>
              <option value="instock">Mark In Stock</option>
              <option value="outofstock">Mark Out of Stock</option>
            </select>

            <button
              type="button"
              onClick={handleApplyBulkAction}
              className="px-4 py-2.5 rounded-xl text-white font-bold shadow-xs cursor-pointer"
              style={{ background: 'linear-gradient(90deg, #E11D48 0%, #9F1239 100%)' }}
            >
              ✓ Apply
            </button>

            <div className="h-6 w-px bg-slate-200" />

            <select
              value={filterCategory}
              onChange={(e) => {
                setFilterCategory(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-800 bg-white focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Categories</option>
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={filterStockStatus}
              onChange={(e) => {
                setFilterStockStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-800 bg-white focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Stock Status</option>
              <option value="instock">In Stock</option>
              <option value="outofstock">Out of Stock</option>
            </select>
          </div>

          <div className="relative flex-1 max-w-xs">
            <svg
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search products..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl text-xs bg-slate-50 border border-slate-200 focus:outline-none focus:border-[#e11d48] focus:bg-white transition text-slate-800 font-medium"
            />
          </div>
        </div>
      </div>

      {/* =========================================================
       * 3. DESKTOP PRODUCTS TABLE (#1E293B Header)
       * ========================================================= */}
      <div className="hidden md:block bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-[#1E293B] text-slate-200 font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3.5 pl-4 w-10">
                  <input
                    type="checkbox"
                    checked={
                      paginatedProducts.length > 0 &&
                      paginatedProducts.every((p) => selectedIds.includes(p.id))
                    }
                    onChange={handleSelectAll}
                    className="rounded border-slate-500"
                  />
                </th>
                <th className="py-3.5">PRODUCT TITLE &amp; ACTIONS</th>
                <th className="py-3.5">SKU</th>
                <th className="py-3.5">STOCK</th>
                <th className="py-3.5">PRICE</th>
                <th className="py-3.5">CATEGORIES</th>
                <th className="py-3.5 pr-4">DATE CREATED</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400 font-bold">
                    No products found.
                  </td>
                </tr>
              ) : (
                paginatedProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition group">
                    <td className="py-3.5 pl-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(p.id)}
                        onChange={() => handleSelectOne(p.id)}
                        className="rounded border-slate-300"
                      />
                    </td>
                    <td className="py-3.5">
                      <div className="flex items-center space-x-3">
                        <div className="w-11 h-11 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                          {p.featuredImage ? (
                            <img
                              src={p.featuredImage}
                              alt={p.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-lg">🖼️</span>
                          )}
                        </div>
                        <div>
                          <button
                            type="button"
                            onClick={() => handleEditProductClick(p)}
                            className="font-extrabold text-slate-900 hover:text-[#9f1239] text-left cursor-pointer"
                          >
                            {p.name}
                          </button>
                          <div className="flex items-center gap-2 mt-1 text-[10px] font-bold">
                            <span className="text-slate-400 font-mono">ID: #{p.numericId}</span>
                            <button
                              type="button"
                              onClick={() => handleEditProductClick(p)}
                              className="text-blue-600 hover:underline cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setQuickEditProduct(p)}
                              className="text-amber-600 hover:underline cursor-pointer"
                            >
                              Quick Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingProduct(p)}
                              className="text-rose-600 hover:underline cursor-pointer"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => handleViewProductClick(p)}
                              className="text-emerald-600 hover:underline cursor-pointer"
                            >
                              View
                            </button>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 font-mono text-slate-500">{p.sku || '—'}</td>
                    <td className="py-3.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                          p.stockStatus === 'instock'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {p.stockStatus === 'instock' ? 'In Stock' : 'Out of Stock'}
                      </span>
                    </td>
                    <td className="py-3.5 font-extrabold text-slate-900">
                      {p.salePrice ? (
                        <div>
                          <span className="text-[#9f1239]">৳ {p.salePrice.toLocaleString()}</span>
                          <span className="text-[10px] text-slate-400 line-through ml-1">
                            ৳ {p.regularPrice.toLocaleString()}
                          </span>
                        </div>
                      ) : (
                        <span>৳ {p.regularPrice.toLocaleString()}</span>
                      )}
                    </td>
                    <td className="py-3.5">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold text-[10px]">
                        {p.categories.join(', ')}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 text-slate-400 font-mono text-[11px]">
                      {formatBSTDate(p.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* =========================================================
       * 4. MOBILE PRODUCTS CARD LIST (4-Button Action Row)
       * ========================================================= */}
      <div className="md:hidden space-y-3">
        {paginatedProducts.length === 0 ? (
          <div className="p-8 text-center text-slate-400 bg-white rounded-2xl border border-slate-100 text-xs font-bold">
            No products found.
          </div>
        ) : (
          paginatedProducts.map((p) => (
            <div
              key={p.id}
              className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs space-y-3"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200/60 overflow-hidden flex items-center justify-center shrink-0 text-2xl shadow-2xs">
                    {p.featuredImage ? (
                      <img src={p.featuredImage} alt={p.name} className="w-full h-full object-cover" />
                    ) : (
                      <span>🖼️</span>
                    )}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-sm leading-snug">{p.name}</h3>
                    <span className="text-[11px] text-slate-400 font-mono block mt-0.5">
                      ID: #{p.numericId}
                    </span>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="font-extrabold text-slate-900 text-sm">
                        ৳ {(p.salePrice || p.regularPrice).toLocaleString()}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                        {p.categories[0]}
                      </span>
                    </div>
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                    p.stockStatus === 'instock'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {p.stockStatus === 'instock' ? 'In Stock' : 'Out of Stock'}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1.5 pt-2 border-t border-slate-50 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => handleEditProductClick(p)}
                  className="py-1.5 rounded-xl border border-blue-200 bg-blue-50/60 text-blue-700 hover:bg-blue-100 transition flex items-center justify-center gap-1 text-[11px]"
                >
                  <span>✏️</span> Edit
                </button>
                <button
                  type="button"
                  onClick={() => setQuickEditProduct(p)}
                  className="py-1.5 rounded-xl border border-amber-200 bg-amber-50/60 text-amber-700 hover:bg-amber-100 transition flex items-center justify-center gap-1 text-[11px]"
                >
                  <span>⚡</span> Quick
                </button>
                <button
                  type="button"
                  onClick={() => setDeletingProduct(p)}
                  className="py-1.5 rounded-xl border border-rose-200 bg-rose-50/60 text-rose-700 hover:bg-rose-100 transition flex items-center justify-center gap-1 text-[11px]"
                >
                  <span>🗑️</span> Delete
                </button>
                <button
                  type="button"
                  onClick={() => handleViewProductClick(p)}
                  className="py-1.5 rounded-xl border border-emerald-200 bg-emerald-50/60 text-emerald-700 hover:bg-emerald-100 transition flex items-center justify-center gap-1 text-[11px]"
                >
                  <span>👁</span> View
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="bg-white p-3.5 rounded-2xl border border-slate-100 flex items-center justify-between text-xs font-bold text-slate-600">
          <span>
            Page {currentPage} of {totalPages} ({filteredProducts.length} products)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl disabled:opacity-40 cursor-pointer"
            >
              ◀ Prev
            </button>
            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl disabled:opacity-40 cursor-pointer"
            >
              Next ▶
            </button>
          </div>
        </div>
      )}

      <ProductDeleteModal
        isOpen={!!deletingProduct}
        product={deletingProduct}
        onClose={() => setDeletingProduct(null)}
        onConfirm={handleConfirmDelete}
      />

      <ProductCsvModal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        onImportSuccess={(newProducts) => setProducts((prev) => [...newProducts, ...prev])}
        showToast={showToast}
      />

      <ProductQuickEditModal
        isOpen={!!quickEditProduct}
        product={quickEditProduct}
        onClose={() => setQuickEditProduct(null)}
        onSave={(updated) => {
          setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
          setQuickEditProduct(null);
          showToast('Product updated successfully!', 'success');
        }}
      />
    </div>
  );
}