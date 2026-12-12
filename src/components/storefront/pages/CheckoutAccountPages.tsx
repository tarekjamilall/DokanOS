// src/components/storefront/pages/CheckoutAccountPages.tsx
'use client';

import React, { useState, useEffect } from 'react';
import {
  Trash2,
  ArrowRight,
  CheckCircle2,
  Truck,
  Package,
  MapPin,
  Lock,
  User,
  LogOut,
  KeyRound,
  ShieldCheck,
  Search,
  Tag,
  AlertCircle,
} from 'lucide-react';
import { DEFAULT_PAGE_COPY, PageKey } from '@/data/templates/theme-registry';
import { Editable, ElementKind } from '@/components/builder/Editable';
import { CartItem, PageRenderProps } from './types';

const DEFAULT_CART_ITEM: CartItem = {
  id: 'sc1',
  title: '240 GSM Heavyweight Supima Crew-Neck Tee',
  price: 950,
  quantity: 1,
  image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=300&q=80',
};

const SHIPPING_ZONES = [
  { id: 'inside-dhaka', label: 'Inside Dhaka (24h)', charge: 60 },
  { id: 'suburbs', label: 'Dhaka Suburbs (24-48h)', charge: 100 },
  { id: 'outside-dhaka', label: 'Outside Dhaka (48-72h)', charge: 130 },
  { id: 'express', label: 'Express Air / Same Day', charge: 200 },
] as const;

export default function CheckoutAccountPages({
  pageKey,
  pageCopy,
  isEditorMode = false,
  selectedElKey,
  onSelectElement,
  onNavigatePage,
  domain = '',
  cart,
  onUpdateCartQty,
  onRemoveFromCart,
  onClearCart,
}: PageRenderProps) {
  const c = { ...(DEFAULT_PAGE_COPY[pageKey] || {}), ...(pageCopy?.[pageKey] || {}) };

  const [shippingZone, setShippingZone] = useState<string>('inside-dhaka');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bkash' | 'nagad'>('cod');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [lastOrder, setLastOrder] = useState<{
    orderNumber: string;
    grandTotal: number;
    discountAmount?: number;
  } | null>(null);

  // Track Order State
  const [trackInput, setTrackInput] = useState('');
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackedOrders, setTrackedOrders] = useState<any[] | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);

  // Customer Portal State
  const [customerProfile, setCustomerProfile] = useState<{
    name: string;
    phone: string;
    address: string;
  } | null>(null);

  useEffect(() => {
    try {
      const savedOrder = sessionStorage.getItem('dokanos_last_order');
      if (savedOrder) setLastOrder(JSON.parse(savedOrder));
      const savedCustomer = localStorage.getItem(`dokanos_customer_${domain || 'default'}`);
      if (savedCustomer) setCustomerProfile(JSON.parse(savedCustomer));
    } catch {
      // ignore storage errors
    }
  }, [domain]);

  const handleSelect = (elKey: string, label: string, kind: ElementKind) => {
    onSelectElement?.(pageKey, elKey, label, kind);
  };
  const isSel = (elKey: string) => selectedElKey === `${pageKey}:${elKey}`;

  const activeCart =
    cart && cart.length > 0 ? cart : isEditorMode ? [DEFAULT_CART_ITEM] : [];
  const subtotal = activeCart.reduce(
    (acc, item) => acc + Number(item.price || 0) * Number(item.quantity || 1),
    0
  );
  const selectedZoneObj =
    SHIPPING_ZONES.find((z) => z.id === shippingZone) || SHIPPING_ZONES.at(0)!;
  const shippingFee = activeCart.length > 0 ? selectedZoneObj.charge : 0;
  const grandTotal = subtotal + shippingFee;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditorMode) return;
    if (activeCart.length === 0) {
      setCheckoutError('Your cart is empty. Please add a product first.');
      return;
    }

    setSubmittingOrder(true);
    setCheckoutError(null);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain,
          items: activeCart.map((item) => ({
            productId: String(item.id).split('__').at(0) || String(item.id),
            quantity: item.quantity,
            selectedVariant: item.variantLabel || undefined,
          })),
          customerName,
          customerPhone,
          deliveryAddress,
          shippingZone,
          customerNote,
          couponCode: couponCode.trim() || undefined,
          paymentMethod,
          transactionId: paymentMethod !== 'cod' ? transactionId : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setCheckoutError(data.error || 'Failed to place order. Please check your details.');
        setSubmittingOrder(false);
        return;
      }

      const orderSummary = {
        orderNumber: data.orderNumber,
        grandTotal: data.grandTotal,
        discountAmount: data.discountAmount || 0,
      };
      setLastOrder(orderSummary);
      try {
        sessionStorage.setItem('dokanos_last_order', JSON.stringify(orderSummary));
      } catch {
        // ignore
      }
      onClearCart?.();
      onNavigatePage?.('thankyou');
    } catch {
      setCheckoutError('Network error while placing order. Please try again.');
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handleTrackOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditorMode || !trackInput.trim()) return;
    setTrackLoading(true);
    setTrackError(null);
    setTrackedOrders(null);
    try {
      const res = await fetch('/api/track-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain, searchQuery: trackInput.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setTrackedOrders(data.orders || []);
      } else {
        setTrackError(data.error || 'No matching order found.');
      }
    } catch {
      setTrackError('Network error. Please try again.');
    } finally {
      setTrackLoading(false);
    }
  };

  /* =========================================================================
   * CART PAGE
   * ========================================================================= */
  if (pageKey === 'cart') {
    return (
      <section className="sec-pad px-4 sm:px-8 py-6 sm:py-10 max-w-6xl mx-auto w-full space-y-6">
        <Editable
          elKey="title"
          label="Cart Heading"
          kind="text"
          isEditorMode={isEditorMode}
          isSelected={isSel('title')}
          onSelect={handleSelect}
        >
          <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900">
            {c.title || 'Your Shopping Bag'}
          </h1>
        </Editable>

        {activeCart.length === 0 ? (
          <div className="glass-card rounded-2xl p-12 text-center space-y-3">
            <p className="text-sm font-bold text-slate-600">Your shopping bag is currently empty.</p>
            <button
              type="button"
              onClick={() => onNavigatePage?.('shop')}
              className="btn-grad-buy px-6 py-2.5 rounded-full text-white text-xs font-bold cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-3">
              {activeCart.map((item) => (
                <div key={item.id} className="glass-card rounded-2xl p-4 flex items-center gap-4">
                  <img
                    src={item.image || DEFAULT_CART_ITEM.image}
                    alt={item.title}
                    className="w-20 h-20 rounded-xl object-cover shrink-0 bg-slate-100"
                  />
                  <div className="flex-1 min-w-0 space-y-1">
                    <h3 className="font-extrabold text-sm text-slate-900 truncate">{item.title}</h3>
                    <span className="text-sm font-black text-brand block">
                      ৳ {Number(item.price).toLocaleString()}
                    </span>
                    <div className="flex items-center gap-2 pt-1">
                      <div className="inline-flex items-center border border-slate-200 rounded-full bg-white px-2 h-8 text-xs font-bold">
                        <button
                          type="button"
                          onClick={() => !isEditorMode && onUpdateCartQty?.(item.id, -1)}
                          className="px-2 cursor-pointer"
                        >
                          −
                        </button>
                        <span className="px-2">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => !isEditorMode && onUpdateCartQty?.(item.id, 1)}
                          className="px-2 cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => !isEditorMode && onRemoveFromCart?.(item.id)}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-full transition cursor-pointer"
                        title="Remove"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4 glass-card rounded-2xl p-5 sm:p-6 space-y-4 h-fit">
              <h2 className="text-base font-extrabold text-slate-900 border-b border-slate-200/70 pb-3">
                Order Summary
              </h2>
              <div className="space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <strong className="text-slate-900">৳ {subtotal.toLocaleString()}</strong>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Estimated Delivery</span>
                  <strong className="text-slate-900">৳ {shippingFee}</strong>
                </div>
                <div className="flex justify-between text-base font-black text-slate-900 pt-2 border-t border-slate-200/70">
                  <span>Total</span>
                  <span className="text-brand">৳ {grandTotal.toLocaleString()}</span>
                </div>
              </div>

              <Editable
                elKey="checkoutBtn"
                label="Checkout Button"
                kind="button"
                isEditorMode={isEditorMode}
                isSelected={isSel('checkoutBtn')}
                onSelect={handleSelect}
              >
                <button
                  type="button"
                  onClick={() => !isEditorMode && onNavigatePage?.('checkout')}
                  className="w-full py-3 rounded-full btn-grad-buy text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{c.checkoutBtn || 'Proceed to Checkout'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Editable>
            </div>
          </div>
        )}
      </section>
    );
  }

  /* =========================================================================
   * CHECKOUT PAGE (Wired to POST /api/checkout)
   * ========================================================================= */
  if (pageKey === 'checkout') {
    return (
      <section className="sec-pad px-4 sm:px-8 py-6 sm:py-10 max-w-6xl mx-auto w-full space-y-6">
        <div className="space-y-1">
          <Editable
            elKey="title"
            label="Checkout Heading"
            kind="text"
            isEditorMode={isEditorMode}
            isSelected={isSel('title')}
            onSelect={handleSelect}
          >
            <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900">
              {c.title || 'Express Cash on Delivery Checkout'}
            </h1>
          </Editable>
          <Editable
            elKey="subtitle"
            label="Checkout Subtitle"
            kind="text"
            isEditorMode={isEditorMode}
            isSelected={isSel('subtitle')}
            onSelect={handleSelect}
          >
            <p className="text-xs sm:text-sm text-slate-600">
              {c.subtitle || 'Complete your order in 30 seconds — no account required.'}
            </p>
          </Editable>
        </div>

        {checkoutError && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{checkoutError}</span>
          </div>
        )}

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 glass-card rounded-2xl p-5 sm:p-7 space-y-4">
            <h2 className="text-base font-extrabold text-slate-900">1. Delivery Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Full Name *"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm"
              />
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Mobile Number (01XXX...) *"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm"
              />
            </div>
            <textarea
              rows={2}
              required
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="Full Delivery Address (House, Road, Area, Thana) *"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm"
            />
            <input
              type="text"
              value={customerNote}
              onChange={(e) => setCustomerNote(e.target.value)}
              placeholder="Delivery Note (Optional)"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm"
            />

            <div className="space-y-2 pt-2">
              <strong className="text-xs font-extrabold uppercase tracking-wider text-slate-700 block">
                2. Delivery Zone
              </strong>
              <div className="grid grid-cols-2 gap-2.5">
                {SHIPPING_ZONES.map((z) => (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => setShippingZone(z.id)}
                    className={`p-3 rounded-xl border text-left text-xs transition cursor-pointer ${
                      shippingZone === z.id
                        ? 'border-brand bg-brand-soft font-bold text-slate-900'
                        : 'border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    <span className="block">{z.label}</span>
                    <strong className="text-brand">৳ {z.charge}</strong>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <strong className="text-xs font-extrabold uppercase tracking-wider text-slate-700 block">
                3. Payment Method
              </strong>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { id: 'cod', label: 'Cash on Delivery' },
                  { id: 'bkash', label: 'bKash (Manual)' },
                  { id: 'nagad', label: 'Nagad (Manual)' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id as 'cod' | 'bkash' | 'nagad')}
                    className={`py-2.5 px-3 rounded-xl border text-[11px] sm:text-xs font-bold transition cursor-pointer ${
                      paymentMethod === m.id
                        ? 'border-brand bg-brand-soft text-brand'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              {paymentMethod !== 'cod' && (
                <input
                  type="text"
                  required
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder={`Enter ${paymentMethod.toUpperCase()} TrxID (e.g. 9A7B6C5D)`}
                  className="w-full px-4 py-2.5 rounded-xl border border-amber-300 bg-amber-50/50 text-xs sm:text-sm mt-2"
                />
              )}
            </div>
          </div>

          <div className="lg:col-span-5 glass-card rounded-2xl p-5 sm:p-7 space-y-4 h-fit">
            <h2 className="text-base font-extrabold text-slate-900 border-b border-slate-200/70 pb-3">
              Your Order
            </h2>
            <div className="space-y-2.5 max-h-56 overflow-y-auto">
              {activeCart.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={item.image || DEFAULT_CART_ITEM.image}
                      alt={item.title}
                      className="w-10 h-10 rounded-lg object-cover shrink-0"
                    />
                    <span className="font-bold text-slate-800 truncate">
                      {item.title} × {item.quantity}
                    </span>
                  </div>
                  <strong className="shrink-0">
                    ৳ {(Number(item.price) * Number(item.quantity)).toLocaleString()}
                  </strong>
                </div>
              ))}
            </div>

            {/* Coupon Code Input */}
            <div className="flex items-center gap-2 pt-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="Promo / Coupon Code (Optional)"
                  className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs uppercase"
                />
              </div>
            </div>

            <div className="space-y-2 text-xs sm:text-sm pt-3 border-t border-slate-200/70">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <strong>৳ {subtotal.toLocaleString()}</strong>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery Charge ({selectedZoneObj.label})</span>
                <strong>৳ {shippingFee}</strong>
              </div>
              <div className="flex justify-between text-base font-black text-slate-900 pt-2 border-t border-slate-200/70">
                <span>Payable Total</span>
                <span className="text-brand">৳ {grandTotal.toLocaleString()}</span>
              </div>
            </div>

            <Editable
              elKey="placeOrderBtn"
              label="Place Order Button"
              kind="button"
              isEditorMode={isEditorMode}
              isSelected={isSel('placeOrderBtn')}
              onSelect={handleSelect}
            >
              <button
                type="submit"
                disabled={submittingOrder || activeCart.length === 0}
                className="w-full py-3.5 rounded-full btn-grad-buy text-white font-extrabold text-xs sm:text-sm shadow-lg cursor-pointer disabled:opacity-50"
              >
                {submittingOrder
                  ? 'Placing Order...'
                  : `${c.placeOrderBtn || 'Confirm Order'} — ৳ ${grandTotal.toLocaleString()}`}
              </button>
            </Editable>
          </div>
        </form>
      </section>
    );
  }

  /* =========================================================================
   * THANK YOU PAGE
   * ========================================================================= */
  if (pageKey === 'thankyou') {
    return (
      <section className="sec-pad px-4 sm:px-8 py-10 sm:py-16 max-w-2xl mx-auto w-full text-center">
        <div className="glass-card rounded-3xl p-6 sm:p-10 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <Editable
            elKey="badge"
            label="Order Badge"
            kind="text"
            isEditorMode={isEditorMode}
            isSelected={isSel('badge')}
            onSelect={handleSelect}
          >
            <span className="inline-block px-3.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-extrabold uppercase">
              {c.badge || 'Order Confirmed'}
            </span>
          </Editable>
          <Editable
            elKey="title"
            label="Thank You Heading"
            kind="text"
            isEditorMode={isEditorMode}
            isSelected={isSel('title')}
            onSelect={handleSelect}
          >
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {c.title || 'Thank You for Your Order!'}
            </h1>
          </Editable>
          <p className="text-xs sm:text-sm text-slate-600">
            {lastOrder
              ? `Order ID: #${lastOrder.orderNumber} • Payable Total: ৳ ${Number(
                  lastOrder.grandTotal
                ).toLocaleString()}`
              : c.subtitle || 'Your parcel is being packed. Order ID: #ORD-94821'}
          </p>
          <div className="pt-3 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (!isEditorMode) {
                  if (lastOrder?.orderNumber) setTrackInput(lastOrder.orderNumber);
                  onNavigatePage?.('tracking');
                }
              }}
              className="px-5 py-2.5 rounded-full bg-brand-soft text-brand font-bold text-xs sm:text-sm cursor-pointer"
            >
              Track Order
            </button>
            <button
              type="button"
              onClick={() => !isEditorMode && onNavigatePage?.('shop')}
              className="btn-grad-buy px-6 py-2.5 rounded-full text-white font-bold text-xs sm:text-sm cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </section>
    );
  }

  /* =========================================================================
   * TRACK ORDER PAGE (Wired to POST /api/track-order)
   * ========================================================================= */
  if (pageKey === 'tracking') {
    const statusMap: Record<string, number> = {
      pending: 0,
      confirmed: 1,
      processing: 1,
      shipped: 2,
      delivered: 3,
    };

    return (
      <section className="sec-pad px-4 sm:px-8 py-8 sm:py-12 max-w-3xl mx-auto w-full space-y-6">
        <div className="glass-card rounded-3xl p-6 sm:p-8 text-center space-y-4">
          <Editable
            elKey="title"
            label="Track Heading"
            kind="text"
            isEditorMode={isEditorMode}
            isSelected={isSel('title')}
            onSelect={handleSelect}
          >
            <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900">
              {c.title || 'Track Your Parcel'}
            </h1>
          </Editable>
          <Editable
            elKey="subtitle"
            label="Track Subtitle"
            kind="text"
            isEditorMode={isEditorMode}
            isSelected={isSel('subtitle')}
            onSelect={handleSelect}
          >
            <p className="text-xs sm:text-sm text-slate-600">
              {c.subtitle || 'Enter your Order ID or phone number to see live courier status.'}
            </p>
          </Editable>

          <form onSubmit={handleTrackOrder} className="flex items-center gap-2 max-w-md mx-auto pt-1">
            <input
              type="text"
              required
              value={trackInput}
              onChange={(e) => setTrackInput(e.target.value)}
              placeholder="Order ID (e.g. ORD-94821) or Phone"
              className="flex-1 px-4 py-2.5 rounded-full border border-slate-200 bg-white text-xs sm:text-sm"
            />
            <button
              type="submit"
              disabled={trackLoading}
              className="btn-grad-buy px-5 py-2.5 rounded-full text-white font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Search className="w-4 h-4" />
              <span>{trackLoading ? 'Checking...' : 'Track'}</span>
            </button>
          </form>

          {trackError && (
            <div className="p-3 rounded-xl bg-rose-50 text-rose-600 text-xs font-bold max-w-md mx-auto">
              {trackError}
            </div>
          )}

          {trackedOrders && trackedOrders.length > 0 && (
            <div className="space-y-4 pt-4 text-left">
              {trackedOrders.map((ord) => {
                const stepIdx = statusMap[ord.orderStatus] ?? 0;
                return (
                  <div
                    key={ord.orderNumber}
                    className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <div>
                        <strong className="text-sm font-black text-slate-900 block">
                          #{ord.orderNumber}
                        </strong>
                        <span className="text-[11px] text-slate-500">
                          {ord.customerName} • {ord.customerPhone}
                        </span>
                      </div>
                      <div className="text-right">
                        <strong className="text-sm font-black text-brand block">
                          ৳ {Number(ord.grandTotal || 0).toLocaleString()}
                        </strong>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-brand-soft text-brand">
                          {ord.orderStatus}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-2 text-center text-[11px] font-bold">
                      {['Placed', 'Confirmed', 'Shipped', 'Delivered'].map((lbl, idx) => (
                        <div key={lbl} className="space-y-1.5">
                          <div
                            className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center ${
                              idx <= stepIdx
                                ? 'btn-grad-buy text-white'
                                : 'bg-slate-200 text-slate-500'
                            }`}
                          >
                            <Truck className="w-4 h-4" />
                          </div>
                          <span className={idx <= stepIdx ? 'text-slate-900 block' : 'text-slate-400 block'}>
                            {lbl}
                          </span>
                        </div>
                      ))}
                    </div>

                    {ord.trackingCode && (
                      <div className="text-xs font-semibold text-slate-600 bg-slate-50 p-2.5 rounded-xl">
                        Courier: <strong>{ord.courierName || 'Assigned'}</strong> • Tracking Code:{' '}
                        <span className="font-mono text-brand">{ord.trackingCode}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    );
  }

  /* =========================================================================
   * AUTH PAGES (LOGIN, REGISTER, FORGOT, RESET)
   * ========================================================================= */
  if (pageKey === 'login' || pageKey === 'register' || pageKey === 'forgot' || pageKey === 'reset') {
    return (
      <section className="sec-pad px-4 sm:px-8 py-10 sm:py-16 max-w-md mx-auto w-full">
        <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="text-center space-y-1.5">
            <div className="w-12 h-12 rounded-2xl bg-brand-soft text-brand flex items-center justify-center mx-auto">
              {pageKey === 'reset' ? <KeyRound className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
            </div>
            <Editable
              elKey="title"
              label="Auth Heading"
              kind="text"
              isEditorMode={isEditorMode}
              isSelected={isSel('title')}
              onSelect={handleSelect}
            >
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                {c.title ||
                  (pageKey === 'login'
                    ? 'Sign In to Your Account'
                    : pageKey === 'register'
                      ? 'Create Account'
                      : pageKey === 'forgot'
                        ? 'Forgot Password'
                        : 'Reset Password')}
              </h1>
            </Editable>
            <Editable
              elKey="subtitle"
              label="Auth Subtitle"
              kind="text"
              isEditorMode={isEditorMode}
              isSelected={isSel('subtitle')}
              onSelect={handleSelect}
            >
              <p className="text-xs text-slate-600">
                {c.subtitle || 'Fast & secure access to your orders and account.'}
              </p>
            </Editable>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (isEditorMode) return;
              const formData = new FormData(e.currentTarget);
              if (pageKey === 'login' || pageKey === 'register') {
                const profile = {
                  name: String(formData.get('name') || 'Valued Customer'),
                  phone: String(formData.get('phone') || ''),
                  address: 'Dhaka, Bangladesh',
                };
                setCustomerProfile(profile);
                try {
                  localStorage.setItem(
                    `dokanos_customer_${domain || 'default'}`,
                    JSON.stringify(profile)
                  );
                } catch {
                  // ignore
                }
                onNavigatePage?.('account');
              } else if (pageKey === 'forgot') {
                onNavigatePage?.('reset');
              } else {
                onNavigatePage?.('login');
              }
            }}
            className="space-y-3"
          >
            {pageKey === 'register' && (
              <input
                name="name"
                type="text"
                required
                placeholder="Full Name"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm"
              />
            )}
            {(pageKey === 'login' || pageKey === 'register' || pageKey === 'forgot') && (
              <input
                name="phone"
                type="text"
                required
                placeholder="Phone Number or Email"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm"
              />
            )}
            {(pageKey === 'login' || pageKey === 'register' || pageKey === 'reset') && (
              <input
                name="password"
                type="password"
                required
                placeholder={pageKey === 'reset' ? 'New Password' : 'Password'}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm"
              />
            )}

            <Editable
              elKey="submitBtn"
              label="Submit Button"
              kind="button"
              isEditorMode={isEditorMode}
              isSelected={isSel('submitBtn')}
              onSelect={handleSelect}
            >
              <button
                type="submit"
                className="w-full py-3 rounded-full btn-grad-buy text-white font-bold text-xs sm:text-sm cursor-pointer"
              >
                {c.submitBtn ||
                  (pageKey === 'login'
                    ? 'Sign In'
                    : pageKey === 'register'
                      ? 'Create Account'
                      : 'Continue')}
              </button>
            </Editable>
          </form>

          <div className="flex items-center justify-between text-[11px] font-bold text-brand pt-1">
            {pageKey === 'login' && (
              <>
                <button
                  type="button"
                  onClick={() => !isEditorMode && onNavigatePage?.('forgot')}
                  className="cursor-pointer"
                >
                  Forgot Password?
                </button>
                <button
                  type="button"
                  onClick={() => !isEditorMode && onNavigatePage?.('register')}
                  className="cursor-pointer"
                >
                  Create Account
                </button>
              </>
            )}
            {pageKey === 'register' && (
              <button
                type="button"
                onClick={() => !isEditorMode && onNavigatePage?.('login')}
                className="mx-auto cursor-pointer"
              >
                Already have an account? Sign In
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  /* =========================================================================
   * CUSTOMER ACCOUNT PORTAL (ACCOUNT, ORDERS, ORDER-DETAIL, PROFILE, PASSWORD)
   * ========================================================================= */
  return (
    <section className="sec-pad px-4 sm:px-8 py-6 sm:py-10 max-w-6xl mx-auto w-full">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-3 glass-card rounded-2xl p-4 space-y-1.5 h-fit">
          {(
            [
              { key: 'account', label: 'Dashboard', icon: User },
              { key: 'orders', label: 'My Orders', icon: Package },
              { key: 'profile', label: 'Profile & Addresses', icon: MapPin },
              { key: 'password', label: 'Change Password', icon: ShieldCheck },
            ] as { key: PageKey; label: string; icon: React.ComponentType<{ className?: string }> }[]
          ).map((nav) => {
            const Icon = nav.icon;
            const active =
              pageKey === nav.key || (nav.key === 'orders' && pageKey === 'order-detail');
            return (
              <button
                key={nav.key}
                type="button"
                onClick={() => !isEditorMode && onNavigatePage?.(nav.key)}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  active ? 'btn-grad-buy text-white' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{nav.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              if (isEditorMode) return;
              setCustomerProfile(null);
              try {
                localStorage.removeItem(`dokanos_customer_${domain || 'default'}`);
              } catch {
                // ignore
              }
              onNavigatePage?.('login');
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </aside>

        <div className="lg:col-span-9 glass-card rounded-2xl p-6 sm:p-8 space-y-5">
          <Editable
            elKey="title"
            label="Section Title"
            kind="text"
            isEditorMode={isEditorMode}
            isSelected={isSel('title')}
            onSelect={handleSelect}
          >
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              {c.title ||
                (pageKey === 'orders' || pageKey === 'order-detail'
                  ? 'My Orders'
                  : pageKey === 'profile'
                    ? 'Profile & Delivery Addresses'
                    : pageKey === 'password'
                      ? 'Update Password'
                      : `Welcome${customerProfile?.name ? `, ${customerProfile.name}` : ''}`)}
            </h1>
          </Editable>

          {pageKey === 'account' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl bg-brand-soft p-4">
                <span className="text-xs font-bold text-slate-600 block">Recent Order</span>
                <strong className="text-lg font-black text-brand">
                  {lastOrder ? `#${lastOrder.orderNumber}` : 'None yet'}
                </strong>
              </div>
              <div className="rounded-2xl bg-emerald-50 p-4">
                <span className="text-xs font-bold text-slate-600 block">Account Status</span>
                <strong className="text-lg font-black text-emerald-700">Active</strong>
              </div>
              <div className="rounded-2xl bg-amber-50 p-4">
                <span className="text-xs font-bold text-slate-600 block">Default Zone</span>
                <strong className="text-lg font-black text-amber-700">Dhaka</strong>
              </div>
            </div>
          )}

          {(pageKey === 'orders' || pageKey === 'order-detail') && (
            <div className="space-y-3">
              {lastOrder ? (
                <div className="rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 bg-white/80">
                  <div>
                    <strong className="text-sm font-extrabold text-slate-900 block">
                      #{lastOrder.orderNumber}
                    </strong>
                    <span className="text-xs text-slate-500">Placed in this session</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setTrackInput(lastOrder.orderNumber);
                        onNavigatePage?.('tracking');
                      }}
                      className="px-3 py-1 rounded-full bg-brand-soft text-brand text-[11px] font-bold cursor-pointer"
                    >
                      Track Live
                    </button>
                    <strong className="text-sm font-black text-brand">
                      ৳ {Number(lastOrder.grandTotal).toLocaleString()}
                    </strong>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  Use the{' '}
                  <button
                    type="button"
                    onClick={() => onNavigatePage?.('tracking')}
                    className="text-brand font-bold underline cursor-pointer"
                  >
                    Track Order
                  </button>{' '}
                  page with your phone number to view past orders.
                </p>
              )}
            </div>
          )}

          {pageKey === 'profile' && (
            <div className="rounded-2xl border border-slate-200 p-4 bg-white/80 space-y-1 text-xs">
              <strong className="text-sm font-extrabold text-slate-900 block">
                {customerProfile?.name || 'Guest Customer'}
              </strong>
              <p className="text-slate-600">
                {customerProfile?.address || 'Dhaka, Bangladesh'} •{' '}
                {customerProfile?.phone || 'Not set'}
              </p>
            </div>
          )}

          {pageKey === 'password' && (
            <form onSubmit={(e) => e.preventDefault()} className="max-w-md space-y-3">
              <input
                type="password"
                required
                placeholder="Current Password"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm"
              />
              <input
                type="password"
                required
                placeholder="New Password"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm"
              />
              <input
                type="password"
                required
                placeholder="Confirm New Password"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm"
              />
              <Editable
                elKey="saveBtn"
                label="Save Password Button"
                kind="button"
                isEditorMode={isEditorMode}
                isSelected={isSel('saveBtn')}
                onSelect={handleSelect}
              >
                <button
                  type="submit"
                  className="btn-grad-buy px-6 py-2.5 rounded-full text-white font-bold text-xs sm:text-sm cursor-pointer"
                >
                  {c.saveBtn || 'Update Password'}
                </button>
              </Editable>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}