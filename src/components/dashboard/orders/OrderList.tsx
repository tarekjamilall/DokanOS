// src/components/dashboard/orders/OrderList.tsx
'use client';

import React, { useState, useEffect, useMemo } from 'react';

export type OrderItem = {
  id?: string;
  name?: string;
  product?: { title?: string } | string;
  quantity?: number;
  price?: number;
  unitPrice?: number;
  image?: string;
  variant?: string;
};

export type OrderStatus =
  | 'pending'
  | 'processing'
  | 'on-hold'
  | 'shipped'
  | 'completed'
  | 'cancelled'
  | 'refunded';

export type Order = {
  id: string;
  orderNumber?: string;
  createdAt?: string;
  date?: string;
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
  deliveryAddress?: string;
  shippingAddress?: {
    fullName?: string;
    name?: string;
    phone?: string;
    address?: string;
    fullAddress?: string;
    street?: string;
    city?: string;
  };
  paymentMethod?: 'COD' | 'bKash' | 'Nagad' | 'Card' | string;
  trxId?: string;
  items?: OrderItem[];
  subtotal?: number;
  shippingFee?: number;
  discount?: number;
  total?: number;
  grandTotal?: number;
  amount?: number;
  status?: OrderStatus;
  orderStatus?: OrderStatus;
  merchantNote?: string;
  note?: string;
};

type OrderListProps = {
  initialOrders?: Order[];
  storeName?: string;
  storeLogo?: string;
  onOrderChange?: (orders: Order[]) => void;
};

const safeNum = (val: any): number => {
  if (val === undefined || val === null || val === '') return 0;
  const num = Number(val);
  return isNaN(num) ? 0 : num;
};

const formatBSTDate = (rawDate?: string | Date): string => {
  if (!rawDate) {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Dhaka',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
      .format(new Date())
      .replace(',', ' •');
  }

  try {
    const dateObj = typeof rawDate === 'string' ? new Date(rawDate) : rawDate;
    if (isNaN(dateObj.getTime())) return String(rawDate);

    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Dhaka',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
      .format(dateObj)
      .replace(',', ' •');
  } catch {
    return String(rawDate);
  }
};

const getOrderFields = (ord: Order) => {
  const orderNumber = ord.orderNumber || String(ord.id || '').replace('ord-', '') || '1001';
  const customerName =
    ord.customerName || ord.shippingAddress?.fullName || ord.shippingAddress?.name || 'Guest Customer';
  const customerPhone = ord.customerPhone || ord.shippingAddress?.phone || 'N/A';

  const addressParts = [
    ord.deliveryAddress,
    ord.customerAddress,
    ord.shippingAddress?.address,
    ord.shippingAddress?.fullAddress,
    ord.shippingAddress?.street,
    ord.shippingAddress?.city,
  ].filter(Boolean);

  const customerAddress = addressParts.length > 0 ? addressParts.join(', ') : 'No Address Provided';

  const total = safeNum(ord.grandTotal ?? ord.total ?? ord.amount);
  const subtotal = safeNum(ord.subtotal ?? (total > 0 ? total : 0));
  const shippingFee = safeNum(ord.shippingFee);
  const discount = safeNum(ord.discount);
  const createdAt = formatBSTDate(ord.createdAt || ord.date);
  const merchantNote = ord.merchantNote || ord.note || '';
  const status = (ord.orderStatus || ord.status || 'pending') as OrderStatus;
  const paymentMethod = ord.paymentMethod || 'COD';

  return {
    orderNumber,
    customerName,
    customerPhone,
    customerAddress,
    total,
    subtotal,
    shippingFee,
    discount,
    createdAt,
    merchantNote,
    status,
    paymentMethod,
  };
};

export default function OrderList({
  initialOrders = [],
  storeName = 'Storefront',
  storeLogo,
  onOrderChange,
}: OrderListProps) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatusTab, setSelectedStatusTab] = useState<string>('all');
  const [paymentFilter, setPaymentFilter] = useState<string>('ALL');
  const [dateRange, setDateRange] = useState<'all' | '1d' | '7d' | '30d' | '60d' | '90d' | '1y'>('all');
  const [mobileDateMenuOpen, setMobileDateMenuOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // 5 Modals State (Prime WV OS v1.1)
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);
  const [detailsOrder, setDetailsOrder] = useState<Order | null>(null);
  const [noteEditOrder, setNoteEditOrder] = useState<Order | null>(null);
  const [quickActionOrder, setQuickActionOrder] = useState<Order | null>(null);
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [tempNoteText, setTempNoteText] = useState('');

  // Temporary states inside Advanced Filter Bottom Sheet
  const [draftStatus, setDraftStatus] = useState<string>('all');
  const [draftPayment, setDraftPayment] = useState<string>('ALL');
  const [draftDate, setDraftDate] = useState<typeof dateRange>('all');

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
    setOrders(initialOrders || []);
  }, [initialOrders]);

  // Real API: Status Change
  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    try {
      const res = await fetch(`/api/merchant/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        const updated = orders.map((ord) =>
          ord.id === orderId ? { ...ord, status: newStatus, orderStatus: newStatus } : ord
        );
        setOrders(updated);
        if (onOrderChange) onOrderChange(updated);
        showToast(`Order status updated to ${newStatus.toUpperCase()}`, 'success');
      } else {
        showToast('স্ট্যাটাস আপডেট করতে সমস্যা হয়েছে!', 'error');
      }
    } catch {
      showToast('নেটওয়ার্ক এরর!', 'error');
    }
  };

  // Real API: Save Merchant Note
  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteEditOrder) return;

    try {
      const res = await fetch(`/api/merchant/orders/${noteEditOrder.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ merchantNote: tempNoteText.trim() }),
      });

      if (res.ok) {
        const updated = orders.map((ord) =>
          ord.id === noteEditOrder.id ? { ...ord, merchantNote: tempNoteText.trim() } : ord
        );
        setOrders(updated);
        if (onOrderChange) onOrderChange(updated);

        if (detailsOrder && detailsOrder.id === noteEditOrder.id) {
          setDetailsOrder({ ...detailsOrder, merchantNote: tempNoteText.trim() });
        }

        setNoteEditOrder(null);
        showToast('মার্চেন্ট নোট ডাটাবেসে সেভ হয়েছে!', 'success');
      } else {
        showToast('নোট সেভ করতে সমস্যা হয়েছে!', 'error');
      }
    } catch {
      showToast('নেটওয়ার্ক এরর!', 'error');
    }
  };

  const handleCopyCustomerInfo = (order: Order) => {
    const fields = getOrderFields(order);
    const textToCopy = `Customer: ${fields.customerName}\nPhone: ${fields.customerPhone}\nAddress: ${fields.customerAddress}\nNote: ${fields.merchantNote || 'N/A'}\nCollect: ৳${fields.total}`;
    navigator.clipboard.writeText(textToCopy);
    showToast('Customer details copied to clipboard!', 'info');
  };

  const getCustomerOrderCount = (phone?: string) => {
    if (!phone || phone === 'N/A') return 1;
    return orders.filter((o) => (o.customerPhone || o.shippingAddress?.phone) === phone).length;
  };

  const handlePrintInvoice = (order: Order) => {
    const fields = getOrderFields(order);
    const originalTitle = document.title;
    document.title = `Invoice-${fields.orderNumber}`;
    window.print();
    document.title = originalTitle;
  };

  // Steadfast / Pathao Compatible CSV Export
  const handleExportOrdersCsv = () => {
    const headers = ['Invoice', 'Name', 'Address', 'Phone', 'Amount', 'Note', 'Status', 'Payment', 'Date'];
    const escapeCsv = (val: any) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    const rows = filteredOrders.map((ord) => {
      const f = getOrderFields(ord);
      return [
        escapeCsv(f.orderNumber),
        escapeCsv(f.customerName),
        escapeCsv(f.customerAddress),
        escapeCsv(f.customerPhone),
        escapeCsv(f.paymentMethod.toLowerCase() === 'cod' ? f.total : 0),
        escapeCsv(f.merchantNote || `Total: ${f.total} (${f.paymentMethod})`),
        escapeCsv(f.status),
        escapeCsv(f.paymentMethod),
        escapeCsv(f.createdAt),
      ].join(',');
    });

    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orders-export-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`${filteredOrders.length} orders exported to CSV!`, 'success');
  };

  const statusCounts = useMemo(() => {
    const counts = { all: orders.length, pending: 0, processing: 0, shipped: 0, completed: 0, cancelled: 0 };
    for (const o of orders) {
      const st = String(o.orderStatus || o.status || 'pending').toLowerCase();
      if (st === 'pending' || st === 'on-hold') counts.pending += 1;
      else if (st === 'processing') counts.processing += 1;
      else if (st === 'shipped') counts.shipped += 1;
      else if (st === 'completed') counts.completed += 1;
      else if (st === 'cancelled' || st === 'refunded') counts.cancelled += 1;
    }
    return counts;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const now = new Date();
    const daysMap: Record<string, number> = {
      '1d': 1,
      '7d': 7,
      '30d': 30,
      '60d': 60,
      '90d': 90,
      '1y': 365,
    };

    return orders.filter((ord) => {
      const fields = getOrderFields(ord);
      const query = searchQuery.toLowerCase();

      const matchesSearch =
        !query ||
        fields.orderNumber.toLowerCase().includes(query) ||
        fields.customerName.toLowerCase().includes(query) ||
        fields.customerPhone.includes(query) ||
        fields.customerAddress.toLowerCase().includes(query) ||
        fields.merchantNote.toLowerCase().includes(query);

      const matchesStatus =
        selectedStatusTab === 'all' || fields.status.toLowerCase() === selectedStatusTab.toLowerCase();

      const matchesPayment =
        paymentFilter === 'ALL' ||
        fields.paymentMethod.toLowerCase().includes(paymentFilter.toLowerCase());

      let matchesDate = true;
      if (dateRange !== 'all' && ord.createdAt) {
        const cutoff = new Date(now);
        cutoff.setDate(now.getDate() - daysMap[dateRange]);
        matchesDate = new Date(ord.createdAt) >= cutoff;
      }

      return matchesSearch && matchesStatus && matchesPayment && matchesDate;
    });
  }, [orders, searchQuery, selectedStatusTab, paymentFilter, dateRange]);

  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage) || 1;
  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getStatusBadgeClass = (status: OrderStatus) => {
    switch (status) {
      case 'completed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'processing':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'shipped':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'pending':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'on-hold':
        return 'bg-slate-100 text-slate-600 border-slate-200';
      case 'cancelled':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'refunded':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const dateLabels: Record<typeof dateRange, string> = {
    all: 'All Time',
    '1d': '1 Day (Today)',
    '7d': 'Last 7 Days',
    '30d': 'Last 30 Days',
    '60d': 'Last 60 Days',
    '90d': 'Last 90 Days',
    '1y': 'Last 1 Year',
  };

  const openFilterDrawer = () => {
    setDraftStatus(selectedStatusTab);
    setDraftPayment(paymentFilter);
    setDraftDate(dateRange);
    setFilterModalOpen(true);
  };

  return (
    <div className="space-y-4 font-sans text-slate-800 relative">
      {/* PRINT CSS */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-invoice-modal,
          #printable-invoice-modal * {
            visibility: visible;
          }
          #printable-invoice-modal {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 0;
            box-shadow: none !important;
            border: none !important;
            background: white !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Toast */}
      {toast.show && (
        <div className="fixed bottom-20 md:bottom-6 right-5 z-50 animate-bounce no-print">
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

      {/* 1. MOBILE COMPACT CONTROLS BOX */}
      <div className="md:hidden bg-white p-2.5 rounded-2xl border border-slate-100 shadow-xs space-y-2 no-print">
        <div className="grid grid-cols-2 gap-2 relative">
          <div className="relative">
            <button
              type="button"
              onClick={() => setMobileDateMenuOpen((prev) => !prev)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 flex items-center justify-between shadow-2xs cursor-pointer"
            >
              <span className="truncate">📅 {dateLabels[dateRange]}</span>
              <span className="text-slate-400 ml-1">▾</span>
            </button>
            {mobileDateMenuOpen && (
              <div className="absolute left-0 top-full mt-1.5 w-48 bg-white rounded-2xl shadow-xl border border-slate-200 py-1.5 z-40 text-xs font-bold text-slate-700">
                {(['all', '1d', '7d', '30d', '60d', '90d', '1y'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setDateRange(r);
                      setMobileDateMenuOpen(false);
                      setCurrentPage(1);
                    }}
                    className={`w-full text-left px-3.5 py-2 flex items-center justify-between ${
                      dateRange === r ? 'bg-rose-50 text-[#9f1239]' : 'hover:bg-slate-50'
                    }`}
                  >
                    <span>{dateLabels[r]}</span>
                    {dateRange === r && <span>✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={openFilterDrawer}
            className="w-full px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 flex items-center justify-center space-x-1.5 shadow-2xs cursor-pointer"
          >
            <svg className="w-3.5 h-3.5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
              />
            </svg>
            <span>Filter</span>
          </button>
        </div>
      </div>

      {/* 2. FILTER PILLS (3x2 Mobile Grid) + SEARCH + ALL ORDERS CSV */}
      <div className="bg-white p-3 rounded-2xl border border-slate-100 shadow-xs flex flex-col gap-2.5 no-print">
        <div className="grid grid-cols-3 md:flex md:flex-wrap gap-1.5 w-full text-xs font-semibold">
          {[
            { id: 'all', label: `All Orders (${statusCounts.all})` },
            { id: 'pending', label: `Pending (${statusCounts.pending})` },
            { id: 'processing', label: `Processing (${statusCounts.processing})` },
            { id: 'shipped', label: `Shipped (${statusCounts.shipped})` },
            { id: 'completed', label: `Completed (${statusCounts.completed})` },
            { id: 'cancelled', label: `Cancelled (${statusCounts.cancelled})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setSelectedStatusTab(tab.id);
                setCurrentPage(1);
              }}
              className={`px-2.5 py-2 rounded-xl text-center text-xs transition cursor-pointer whitespace-nowrap ${
                selectedStatusTab === tab.id
                  ? 'bg-[#9f1239] text-white font-bold shadow-xs'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full">
          <div className="relative flex-1">
            <svg
              className="w-4 h-4 text-slate-400 absolute left-3 top-2.5"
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
              placeholder="Search by Order ID, Customer, Phone..."
              className="w-full pl-9 pr-9 py-2 rounded-xl text-xs bg-slate-50 border border-slate-200 focus:outline-none focus:border-[#e11d48] focus:bg-white transition text-slate-700"
            />
            <button
              type="button"
              onClick={openFilterDrawer}
              title="Advanced Order Filters"
              className="absolute right-2 top-1.5 p-1 text-slate-400 hover:text-[#e11d48] transition cursor-pointer rounded-lg hover:bg-slate-100"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
                />
              </svg>
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportOrdersCsv}
            title="Download Steadfast / Pathao Compatible CSV"
            className="px-4 py-2 rounded-xl font-bold text-xs flex items-center justify-center space-x-1.5 transition shadow-xs active:scale-95 whitespace-nowrap cursor-pointer shrink-0"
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
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-7l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
            <span>All Orders CSV</span>
          </button>
        </div>
      </div>

      {/* 3. DESKTOP ORDERS TABLE */}
      <div className="hidden md:block bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden no-print">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50/70 text-slate-400 font-semibold border-b border-slate-100">
              <tr>
                <th className="py-3.5 pl-4 w-12">SL</th>
                <th className="py-3.5">Order ID</th>
                <th className="py-3.5">Customer &amp; Contact</th>
                <th className="py-3.5">Amount &amp; Payment</th>
                <th className="py-3.5">Merchant Note</th>
                <th className="py-3.5">Status</th>
                <th className="py-3.5 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400 font-bold">
                    No orders match your filter criteria.
                  </td>
                </tr>
              ) : (
                paginatedOrders.map((ord, idx) => {
                  const fields = getOrderFields(ord);
                  const orderCount = getCustomerOrderCount(fields.customerPhone);
                  return (
                    <tr key={ord.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 pl-4 font-mono text-slate-400 font-bold">
                        {(currentPage - 1) * itemsPerPage + idx + 1}
                      </td>
                      <td className="py-3.5">
                        <button
                          type="button"
                          onClick={() => setDetailsOrder(ord)}
                          className="font-mono font-extrabold text-[#9f1239] hover:underline block cursor-pointer"
                        >
                          #{fields.orderNumber}
                        </button>
                        <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                          {fields.createdAt}
                        </span>
                      </td>
                      <td className="py-3.5">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-900">{fields.customerName}</span>
                          {orderCount > 1 && (
                            <span className="px-1.5 py-0.5 bg-amber-100 text-amber-800 text-[9px] font-extrabold rounded">
                              👑 {orderCount}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[11px] font-mono text-slate-600 font-semibold">
                            {fields.customerPhone}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyCustomerInfo(ord)}
                            className="text-[10px] text-[#e11d48] hover:underline font-bold cursor-pointer"
                          >
                            Copy
                          </button>
                        </div>
                        <p className="text-[10px] text-slate-400 truncate max-w-[220px] mt-0.5">
                          {fields.customerAddress}
                        </p>
                      </td>
                      <td className="py-3.5">
                        <span className="font-extrabold text-slate-900 block">
                          ৳ {fields.total.toLocaleString()}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-500">
                          {fields.paymentMethod} {ord.trxId ? `(${ord.trxId})` : ''}
                        </span>
                      </td>
                      <td className="py-3.5">
                        {fields.merchantNote ? (
                          <button
                            type="button"
                            onClick={() => {
                              setNoteEditOrder(ord);
                              setTempNoteText(fields.merchantNote);
                            }}
                            className="text-left max-w-[180px] truncate bg-amber-50 px-2 py-1 rounded-lg border border-amber-200 text-[10px] text-amber-900 font-semibold cursor-pointer"
                          >
                            💬 {fields.merchantNote}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setNoteEditOrder(ord);
                              setTempNoteText('');
                            }}
                            className="text-[10px] text-slate-400 hover:text-[#9f1239] font-bold cursor-pointer"
                          >
                            + Add Note
                          </button>
                        )}
                      </td>
                      <td className="py-3.5">
                        <select
                          value={fields.status}
                          onChange={(e) => handleStatusChange(ord.id, e.target.value as OrderStatus)}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border uppercase cursor-pointer focus:outline-none ${getStatusBadgeClass(
                            fields.status
                          )}`}
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="on-hold">On Hold</option>
                          <option value="shipped">Shipped</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                          <option value="refunded">Refunded</option>
                        </select>
                      </td>
                      <td className="py-3.5 pr-4 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setInvoiceOrder(ord)}
                          className="px-2.5 py-1.5 bg-[#9f1239] hover:bg-[#881337] text-white font-bold rounded-xl text-[10px] cursor-pointer"
                        >
                          📄 Invoice
                        </button>
                        <button
                          type="button"
                          onClick={() => setQuickActionOrder(ord)}
                          className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-[10px] cursor-pointer"
                        >
                          ⚡ Actions
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. MOBILE ORDERS CARD LIST */}
      <div className="md:hidden space-y-3 no-print">
        {paginatedOrders.length === 0 ? (
          <div className="bg-white p-8 rounded-3xl border border-slate-100 text-center text-slate-400 font-bold text-xs">
            No orders match your filter criteria.
          </div>
        ) : (
          paginatedOrders.map((ord) => {
            const fields = getOrderFields(ord);
            const orderCount = getCustomerOrderCount(fields.customerPhone);

            return (
              <div
                key={ord.id}
                className="bg-white p-4 rounded-3xl border border-slate-100 shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <button
                      type="button"
                      onClick={() => setDetailsOrder(ord)}
                      className="font-mono font-extrabold text-sm text-[#9f1239] hover:underline"
                    >
                      #{fields.orderNumber}
                    </button>
                    <span className="text-[10px] text-slate-400 block font-mono">
                      {fields.createdAt}
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border uppercase ${getStatusBadgeClass(
                      fields.status
                    )}`}
                  >
                    {fields.status}
                  </span>
                </div>

                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-slate-900 text-xs">
                      {fields.customerName}
                    </span>
                    {orderCount > 1 && (
                      <span className="px-1.5 py-0.5 bg-amber-100 text-amber-800 text-[9px] font-extrabold rounded">
                        👑 {orderCount}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] font-mono font-bold text-slate-600">
                    {fields.customerPhone}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">📍 {fields.customerAddress}</p>
                </div>

                <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-2xl text-xs font-bold">
                  <span>
                    Total:{' '}
                    <strong className="text-[#9f1239]">৳ {fields.total.toLocaleString()}</strong>
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-[10px] text-slate-600">
                    {fields.paymentMethod}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleCopyCustomerInfo(ord)}
                    className="px-3 py-1.5 bg-slate-100 text-slate-700 font-bold rounded-xl text-[11px]"
                  >
                    📋 Copy
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setInvoiceOrder(ord)}
                      className="px-3 py-1.5 bg-rose-50 text-[#9f1239] font-bold rounded-xl text-[11px]"
                    >
                      🧾 Invoice
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuickActionOrder(ord)}
                      className="px-3 py-1.5 bg-[#9f1239] text-white font-bold rounded-xl text-[11px]"
                    >
                      ⚡ Actions
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="bg-white p-3.5 rounded-2xl border border-slate-100 flex items-center justify-between text-xs font-bold text-slate-600 no-print">
          <span>
            Page {currentPage} of {totalPages} ({filteredOrders.length} orders)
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

      {/* =======================================================
       * MODAL 1: ORDER QUICK ACTION MODAL (Prime WV OS v1.1)
       * ======================================================= */}
      {quickActionOrder && (() => {
        const fields = getOrderFields(quickActionOrder);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 no-print">
            <div
              onClick={() => setQuickActionOrder(null)}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs"
            />
            <div className="relative w-full max-w-[360px] sm:max-w-[440px] bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden z-10">
              <div className="p-4 border-b border-slate-100 bg-gradient-to-r from-rose-50/80 via-pink-50/50 to-slate-50 flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#be123c] to-rose-500 text-white flex items-center justify-center text-sm shadow-xs">
                    ⚡
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-xs sm:text-sm">
                      Order #{fields.orderNumber}
                    </h4>
                    <span className="text-[10px] text-slate-400 font-medium">
                      Quick order management actions
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setQuickActionOrder(null)}
                  className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center text-xs font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="p-3 sm:p-4 space-y-1.5 text-xs font-semibold text-slate-700">
                <button
                  type="button"
                  onClick={() => {
                    const o = quickActionOrder;
                    setQuickActionOrder(null);
                    setDetailsOrder(o);
                  }}
                  className="w-full p-2.5 rounded-2xl hover:bg-blue-50/60 flex items-center space-x-3 text-left cursor-pointer"
                >
                  <span className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-base">
                    👁️
                  </span>
                  <div>
                    <div className="font-bold text-slate-900">View Full Order Details</div>
                    <div className="text-[10px] text-slate-400">Customer info, notes &amp; status</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const o = quickActionOrder;
                    setQuickActionOrder(null);
                    setInvoiceOrder(o);
                  }}
                  className="w-full p-2.5 rounded-2xl hover:bg-rose-50/60 flex items-center space-x-3 text-left cursor-pointer"
                >
                  <span className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center text-base">
                    🧾
                  </span>
                  <div>
                    <div className="font-bold text-slate-900">View &amp; Print Invoice</div>
                    <div className="text-[10px] text-slate-400">Printable cash memo &amp; receipt</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleStatusChange(quickActionOrder.id, 'shipped');
                    setQuickActionOrder(null);
                  }}
                  className="w-full p-2.5 rounded-2xl hover:bg-purple-50/60 flex items-center space-x-3 text-left cursor-pointer"
                >
                  <span className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center text-base">
                    🚚
                  </span>
                  <div>
                    <div className="font-bold text-slate-900">Mark as Shipped</div>
                    <div className="text-[10px] text-slate-400">Parcel handed over to courier</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleStatusChange(quickActionOrder.id, 'completed');
                    setQuickActionOrder(null);
                  }}
                  className="w-full p-2.5 rounded-2xl hover:bg-emerald-50/60 flex items-center space-x-3 text-left cursor-pointer"
                >
                  <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-base">
                    ✅
                  </span>
                  <div>
                    <div className="font-bold text-slate-900">Mark as Completed</div>
                    <div className="text-[10px] text-slate-400">Customer received &amp; paid</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleStatusChange(quickActionOrder.id, 'cancelled');
                    setQuickActionOrder(null);
                  }}
                  className="w-full p-2.5 rounded-2xl hover:bg-rose-50 text-rose-700 flex items-center space-x-3 text-left cursor-pointer"
                >
                  <span className="w-9 h-9 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center text-base">
                    ✕
                  </span>
                  <div>
                    <div className="font-bold text-rose-700">Cancel Order</div>
                    <div className="text-[10px] text-rose-400">Void order &amp; restore stock</div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* =======================================================
       * MODAL 2: ADVANCED ORDER FILTERS (iOS Bottom Sheet)
       * ======================================================= */}
      {filterModalOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end no-print">
          <div
            onClick={() => setFilterModalOpen(false)}
            className="absolute inset-0 bg-slate-950/40"
          />
          <div className="relative w-full max-w-lg mx-auto bg-white rounded-t-[32px] border-t border-slate-200 shadow-2xl flex flex-col max-h-[85vh] overflow-hidden z-10">
            <div className="w-10 h-1 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0" />
            <div className="px-4 pb-3 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span>⚡</span>
                <h4 className="font-extrabold text-slate-900 text-sm">Filter Orders</h4>
              </div>
              <button
                type="button"
                onClick={() => setFilterModalOpen(false)}
                className="w-7 h-7 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-4 space-y-4 overflow-y-auto text-xs text-slate-700">
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Order Status</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['all', 'pending', 'processing', 'shipped', 'completed', 'cancelled'] as const).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setDraftStatus(st)}
                        className={`p-2 rounded-xl border text-center font-bold capitalize cursor-pointer ${
                          draftStatus === st
                            ? 'border-[#e11d48] bg-rose-50 text-[#9f1239]'
                            : 'border-slate-200 text-slate-600'
                        }`}
                      >
                        {st}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Payment Method</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {['ALL', 'COD', 'bKash', 'Nagad'].map((pm) => (
                    <button
                      key={pm}
                      type="button"
                      onClick={() => setDraftPayment(pm)}
                      className={`p-2 rounded-xl border text-center font-bold cursor-pointer ${
                        draftPayment === pm
                          ? 'border-[#e11d48] bg-rose-50 text-[#9f1239]'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {pm}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Date Range</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['all', '1d', '7d', '30d', '90d', '1y'] as const).map((dr) => (
                    <button
                      key={dr}
                      type="button"
                      onClick={() => setDraftDate(dr)}
                      className={`p-2 rounded-xl border text-center font-bold cursor-pointer ${
                        draftDate === dr
                          ? 'border-[#e11d48] bg-rose-50 text-[#9f1239]'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {dateLabels[dr]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-3.5 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-3 pb-6">
              <button
                type="button"
                onClick={() => {
                  setDraftStatus('all');
                  setDraftPayment('ALL');
                  setDraftDate('all');
                }}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs cursor-pointer"
              >
                Reset All
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedStatusTab(draftStatus);
                  setPaymentFilter(draftPayment);
                  setDateRange(draftDate);
                  setCurrentPage(1);
                  setFilterModalOpen(false);
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#9f1239] text-white font-extrabold text-xs shadow-md cursor-pointer"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =======================================================
       * MODAL 3: PRINTABLE INVOICE MODAL
       * ======================================================= */}
      {invoiceOrder && (() => {
        const fields = getOrderFields(invoiceOrder);
        return (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div
              id="printable-invoice-modal"
              className="bg-white rounded-3xl max-w-xl w-full p-6 space-y-5 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto"
            >
              <button
                type="button"
                onClick={() => setInvoiceOrder(null)}
                className="absolute top-4 right-4 w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs flex items-center justify-center no-print cursor-pointer"
              >
                ✕
              </button>

              <div className="flex justify-between items-start border-b pb-4">
                <div className="flex items-center gap-3">
                  {storeLogo ? (
                    <img
                      src={storeLogo}
                      alt={storeName}
                      className="w-10 h-10 object-contain rounded-lg border border-slate-200"
                    />
                  ) : (
                    <div className="w-10 h-10 bg-[#9f1239] text-white font-black text-lg rounded-xl flex items-center justify-center">
                      {(storeName || 'S').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <h1 className="text-base font-black text-[#9f1239] uppercase">{storeName}</h1>
                    <p className="text-[10px] text-slate-500 font-mono">
                      Official Cash Memo &amp; Delivery Order
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-black font-mono text-slate-900 block">
                    INVOICE #{fields.orderNumber}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono block">
                    Date: {fields.createdAt}
                  </span>
                </div>
              </div>

              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-1 text-xs">
                <span className="text-[10px] font-black text-[#9f1239] uppercase block">
                  Customer Information
                </span>
                <p className="font-extrabold text-slate-900">{fields.customerName}</p>
                <p className="font-mono text-slate-700 font-bold">{fields.customerPhone}</p>
                <p className="text-slate-600 text-[11px]">{fields.customerAddress}</p>
              </div>

              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b bg-slate-100 text-slate-700 font-extrabold uppercase text-[10px]">
                    <th className="py-2 px-2">Item Description</th>
                    <th className="py-2 px-2 text-center">Qty</th>
                    <th className="py-2 px-2 text-right">Price</th>
                    <th className="py-2 px-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y font-medium text-slate-800">
                  {(invoiceOrder.items || []).map((item, i) => {
                    const qty = safeNum(item.quantity || 1);
                    const price = safeNum(item.unitPrice ?? item.price);
                    const itemName =
                      (typeof item.product === 'object' ? item.product?.title : null) ||
                      item.name ||
                      'Product';
                    return (
                      <tr key={item.id || i}>
                        <td className="py-2.5 px-2 font-bold">{itemName}</td>
                        <td className="py-2.5 px-2 text-center font-mono">{qty}</td>
                        <td className="py-2.5 px-2 text-right font-mono">৳{price}</td>
                        <td className="py-2.5 px-2 text-right font-mono font-bold">৳{qty * price}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div className="border-t pt-3 space-y-1.5 text-xs text-slate-700 font-bold">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="font-mono">৳{fields.subtotal}</span>
                </div>
                {fields.discount > 0 && (
                  <div className="flex justify-between text-rose-600">
                    <span>Discount:</span>
                    <span className="font-mono">-৳{fields.discount}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping Fee:</span>
                  <span className="font-mono">৳{fields.shippingFee}</span>
                </div>
                <div className="flex justify-between text-sm font-black text-slate-900 border-t pt-2">
                  <span>Total Payable ({fields.paymentMethod}):</span>
                  <span className="font-mono text-[#9f1239]">৳{fields.total}</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t no-print">
                <button
                  type="button"
                  onClick={() => setInvoiceOrder(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => handlePrintInvoice(invoiceOrder)}
                  className="px-5 py-2 bg-[#9f1239] text-white text-xs font-bold rounded-xl shadow cursor-pointer"
                >
                  🖨️ Print / Save PDF
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* =======================================================
       * MODAL 4: ORDER DETAILS MODAL
       * ======================================================= */}
      {detailsOrder && (() => {
        const fields = getOrderFields(detailsOrder);
        return (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print">
            <div className="bg-white rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto">
              <button
                type="button"
                onClick={() => setDetailsOrder(null)}
                className="absolute top-4 right-4 w-7 h-7 rounded-full bg-slate-100 text-slate-600 font-bold text-xs flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>

              <div className="border-b pb-3 flex items-center justify-between pr-8">
                <div>
                  <h3 className="font-black text-sm text-slate-900">
                    📦 Order #{fields.orderNumber}
                  </h3>
                  <p className="text-[10px] text-slate-400 font-mono">BST: {fields.createdAt}</p>
                </div>
                <select
                  value={fields.status}
                  onChange={(e) => {
                    const newStatus = e.target.value as OrderStatus;
                    handleStatusChange(detailsOrder.id, newStatus);
                    setDetailsOrder({ ...detailsOrder, status: newStatus, orderStatus: newStatus });
                  }}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border uppercase ${getStatusBadgeClass(
                    fields.status
                  )}`}
                >
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="on-hold">On Hold</option>
                  <option value="shipped">Shipped</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="refunded">Refunded</option>
                </select>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-2xl space-y-1 text-xs border border-slate-200">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-[#9f1239] uppercase text-[10px]">
                    Customer CRM Profile
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyCustomerInfo(detailsOrder)}
                    className="text-[10px] font-bold text-[#9f1239] underline cursor-pointer"
                  >
                    📋 Copy Info
                  </button>
                </div>
                <p className="font-extrabold text-slate-900">{fields.customerName}</p>
                <p className="font-mono font-bold text-slate-600">{fields.customerPhone}</p>
                <p className="text-slate-600">📍 {fields.customerAddress}</p>
              </div>

              <div>
                <span className="font-extrabold text-xs text-slate-800 block mb-1.5">
                  Purchased Items
                </span>
                <div className="divide-y border border-slate-200 rounded-2xl p-3 bg-white space-y-1 text-xs">
                  {(detailsOrder.items || []).map((item, i) => {
                    const itemName =
                      (typeof item.product === 'object' ? item.product?.title : null) ||
                      item.name ||
                      'Product';
                    const qty = safeNum(item.quantity || 1);
                    const price = safeNum(item.unitPrice ?? item.price);
                    return (
                      <div key={item.id || i} className="py-1.5 flex justify-between">
                        <div>
                          <p className="font-bold text-slate-800">{itemName}</p>
                          <span className="text-[10px] text-slate-400 font-mono">
                            Qty: {qty} × ৳{price}
                          </span>
                        </div>
                        <span className="font-mono font-bold text-slate-900">৳{qty * price}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t">
                <button
                  type="button"
                  onClick={() => {
                    setNoteEditOrder(detailsOrder);
                    setTempNoteText(fields.merchantNote);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-amber-50 text-amber-800 text-xs font-bold cursor-pointer"
                >
                  💬 {fields.merchantNote ? 'Edit Note' : 'Add Note'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const o = detailsOrder;
                    setDetailsOrder(null);
                    setInvoiceOrder(o);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#9f1239] text-white text-xs font-bold cursor-pointer"
                >
                  📄 Open Invoice
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* =======================================================
       * MODAL 5: MERCHANT NOTE MODAL
       * ======================================================= */}
      {noteEditOrder && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 no-print">
          <form
            onSubmit={handleSaveNote}
            className="bg-white rounded-3xl max-w-md w-full p-5 space-y-4 shadow-2xl border border-slate-200"
          >
            <div className="flex items-center justify-between border-b pb-3">
              <h4 className="font-extrabold text-sm text-slate-900">
                💬 Merchant Note (#{getOrderFields(noteEditOrder).orderNumber})
              </h4>
              <button
                type="button"
                onClick={() => setNoteEditOrder(null)}
                className="text-slate-400 hover:text-slate-700 font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>
            <textarea
              rows={3}
              value={tempNoteText}
              onChange={(e) => setTempNoteText(e.target.value)}
              placeholder="Write courier instructions or internal notes..."
              className="w-full p-3 rounded-2xl border border-slate-200 text-xs focus:outline-none focus:border-[#9f1239]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNoteEditOrder(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#9f1239] text-white text-xs font-bold cursor-pointer"
              >
                Save Note
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}