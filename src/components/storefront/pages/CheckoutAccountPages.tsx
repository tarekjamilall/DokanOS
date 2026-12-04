// src/components/storefront/pages/CheckoutAccountPages.tsx
'use client';

import React, { useState } from 'react';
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
} from 'lucide-react';
import { DEFAULT_PAGE_COPY, PageKey } from '@/data/templates/theme-registry';
import { Editable, ElementKind } from '@/components/builder/Editable';
import { PageRenderProps } from './types';

const DEFAULT_CART_ITEM = {
  id: 'sc1',
  title: '240 GSM Heavyweight Supima Crew-Neck Tee',
  price: 950,
  quantity: 1,
  image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=300&q=80',
};

const SAMPLE_CART = [DEFAULT_CART_ITEM];

export default function CheckoutAccountPages({
  pageKey,
  pageCopy,
  isEditorMode = false,
  selectedElKey,
  onSelectElement,
  onNavigatePage,
  cart,
  onUpdateCartQty,
  onRemoveFromCart,
}: PageRenderProps) {
  const c = { ...(DEFAULT_PAGE_COPY[pageKey] || {}), ...(pageCopy?.[pageKey] || {}) };
  const [deliveryZone, setDeliveryZone] = useState<'inside' | 'outside'>('inside');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bkash' | 'nagad'>('cod');
  const [trackInput, setTrackInput] = useState('ORD-94821');

  const handleSelect = (elKey: string, label: string, kind: ElementKind) => {
    onSelectElement?.(pageKey, elKey, label, kind);
  };
  const isSel = (elKey: string) => selectedElKey === `${pageKey}:${elKey}`;

  const activeCart = cart && cart.length > 0 ? cart : SAMPLE_CART;
  const subtotal = activeCart.reduce((acc, item) => acc + Number(item.price || 0) * Number(item.quantity || 1), 0);
  const shippingFee = deliveryZone === 'inside' ? 60 : 120;
  const grandTotal = subtotal + shippingFee;

  /* =========================================================================
   * CART PAGE
   * ========================================================================= */
  if (pageKey === 'cart') {
    return (
      <section className="sec-pad px-4 sm:px-8 py-6 sm:py-10 max-w-6xl mx-auto w-full space-y-6">
        <Editable elKey="title" label="Cart Heading" kind="text" isEditorMode={isEditorMode} isSelected={isSel('title')} onSelect={handleSelect}>
          <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900">{c.title || 'Your Shopping Bag'}</h1>
        </Editable>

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
                  <span className="text-sm font-black text-brand block">৳ {Number(item.price).toLocaleString()}</span>
                  <div className="flex items-center gap-2 pt-1">
                    <div className="inline-flex items-center border border-slate-200 rounded-full bg-white px-2 h-8 text-xs font-bold">
                      <button type="button" onClick={() => !isEditorMode && onUpdateCartQty?.(item.id, -1)} className="px-2">−</button>
                      <span className="px-2">{item.quantity}</span>
                      <button type="button" onClick={() => !isEditorMode && onUpdateCartQty?.(item.id, 1)} className="px-2">+</button>
                    </div>
                    <button
                      type="button"
                      onClick={() => !isEditorMode && onRemoveFromCart?.(item.id)}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-full transition"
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
            <h2 className="text-base font-extrabold text-slate-900 border-b border-slate-200/70 pb-3">Order Summary</h2>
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

            <Editable elKey="checkoutBtn" label="Checkout Button" kind="button" isEditorMode={isEditorMode} isSelected={isSel('checkoutBtn')} onSelect={handleSelect}>
              <button
                type="button"
                onClick={() => !isEditorMode && onNavigatePage?.('checkout')}
                className="w-full py-3 rounded-full btn-grad-buy text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2"
              >
                <span>{c.checkoutBtn || 'Proceed to Checkout'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </Editable>
          </div>
        </div>
      </section>
    );
  }

  /* =========================================================================
   * CHECKOUT PAGE
   * ========================================================================= */
  if (pageKey === 'checkout') {
    return (
      <section className="sec-pad px-4 sm:px-8 py-6 sm:py-10 max-w-6xl mx-auto w-full space-y-6">
        <div className="space-y-1">
          <Editable elKey="title" label="Checkout Heading" kind="text" isEditorMode={isEditorMode} isSelected={isSel('title')} onSelect={handleSelect}>
            <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900">{c.title || 'Express Cash on Delivery Checkout'}</h1>
          </Editable>
          <Editable elKey="subtitle" label="Checkout Subtitle" kind="text" isEditorMode={isEditorMode} isSelected={isSel('subtitle')} onSelect={handleSelect}>
            <p className="text-xs sm:text-sm text-slate-600">{c.subtitle || 'Complete your order in 30 seconds — no account required.'}</p>
          </Editable>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!isEditorMode) onNavigatePage?.('thankyou');
          }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          <div className="lg:col-span-7 glass-card rounded-2xl p-5 sm:p-7 space-y-4">
            <h2 className="text-base font-extrabold text-slate-900">1. Delivery Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <input type="text" required placeholder="Full Name *" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm" />
              <input type="tel" required placeholder="Mobile Number (01XXX...) *" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm" />
            </div>
            <textarea rows={2} required placeholder="Full Delivery Address (House, Road, Area, Thana) *" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm" />

            <div className="space-y-2 pt-2">
              <strong className="text-xs font-extrabold uppercase tracking-wider text-slate-700 block">2. Delivery Zone</strong>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDeliveryZone('inside')}
                  className={`p-3 rounded-xl border text-left text-xs transition ${
                    deliveryZone === 'inside' ? 'border-brand bg-brand-soft font-bold text-slate-900' : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  <span className="block">Inside Dhaka</span>
                  <strong className="text-brand">৳ 60 (24h)</strong>
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryZone('outside')}
                  className={`p-3 rounded-xl border text-left text-xs transition ${
                    deliveryZone === 'outside' ? 'border-brand bg-brand-soft font-bold text-slate-900' : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  <span className="block">Outside Dhaka</span>
                  <strong className="text-brand">৳ 120 (48-72h)</strong>
                </button>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <strong className="text-xs font-extrabold uppercase tracking-wider text-slate-700 block">3. Payment Method</strong>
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
                    className={`py-2.5 px-3 rounded-xl border text-[11px] sm:text-xs font-bold transition ${
                      paymentMethod === m.id ? 'border-brand bg-brand-soft text-brand' : 'border-slate-200 bg-white text-slate-700'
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
                  placeholder={`Enter ${paymentMethod.toUpperCase()} TrxID (e.g. 9A7B6C5D)`}
                  className="w-full px-4 py-2.5 rounded-xl border border-amber-300 bg-amber-50/50 text-xs sm:text-sm mt-2"
                />
              )}
            </div>
          </div>

          <div className="lg:col-span-5 glass-card rounded-2xl p-5 sm:p-7 space-y-4 h-fit">
            <h2 className="text-base font-extrabold text-slate-900 border-b border-slate-200/70 pb-3">Your Order</h2>
            <div className="space-y-2.5 max-h-56 overflow-y-auto">
              {activeCart.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={item.image || DEFAULT_CART_ITEM.image}
                      alt={item.title}
                      className="w-10 h-10 rounded-lg object-cover shrink-0"
                    />
                    <span className="font-bold text-slate-800 truncate">{item.title} × {item.quantity}</span>
                  </div>
                  <strong className="shrink-0">৳ {(Number(item.price) * Number(item.quantity)).toLocaleString()}</strong>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-xs sm:text-sm pt-3 border-t border-slate-200/70">
              <div className="flex justify-between text-slate-600"><span>Subtotal</span><strong>৳ {subtotal.toLocaleString()}</strong></div>
              <div className="flex justify-between text-slate-600"><span>Delivery Charge</span><strong>৳ {shippingFee}</strong></div>
              <div className="flex justify-between text-base font-black text-slate-900 pt-2 border-t border-slate-200/70">
                <span>Payable Total</span><span className="text-brand">৳ {grandTotal.toLocaleString()}</span>
              </div>
            </div>

            <Editable elKey="placeOrderBtn" label="Place Order Button" kind="button" isEditorMode={isEditorMode} isSelected={isSel('placeOrderBtn')} onSelect={handleSelect}>
              <button type="submit" className="w-full py-3.5 rounded-full btn-grad-buy text-white font-extrabold text-xs sm:text-sm shadow-lg">
                {c.placeOrderBtn || 'Confirm Order'} — ৳ {grandTotal.toLocaleString()}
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
          <Editable elKey="badge" label="Order Badge" kind="text" isEditorMode={isEditorMode} isSelected={isSel('badge')} onSelect={handleSelect}>
            <span className="inline-block px-3.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-extrabold uppercase">
              {c.badge || 'Order Confirmed'}
            </span>
          </Editable>
          <Editable elKey="title" label="Thank You Heading" kind="text" isEditorMode={isEditorMode} isSelected={isSel('title')} onSelect={handleSelect}>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{c.title || 'Thank You for Your Order!'}</h1>
          </Editable>
          <Editable elKey="subtitle" label="Confirmation Text" kind="text" isEditorMode={isEditorMode} isSelected={isSel('subtitle')} onSelect={handleSelect}>
            <p className="text-xs sm:text-sm text-slate-600">{c.subtitle || 'Your parcel is being packed. Order ID: #ORD-94821'}</p>
          </Editable>
          <div className="pt-3 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => !isEditorMode && onNavigatePage?.('tracking')} className="px-5 py-2.5 rounded-full bg-brand-soft text-brand font-bold text-xs sm:text-sm">
              Track Order
            </button>
            <button type="button" onClick={() => !isEditorMode && onNavigatePage?.('shop')} className="btn-grad-buy px-6 py-2.5 rounded-full text-white font-bold text-xs sm:text-sm">
              Continue Shopping
            </button>
          </div>
        </div>
      </section>
    );
  }

  /* =========================================================================
   * TRACK ORDER PAGE
   * ========================================================================= */
  if (pageKey === 'tracking') {
    return (
      <section className="sec-pad px-4 sm:px-8 py-8 sm:py-12 max-w-3xl mx-auto w-full space-y-6">
        <div className="glass-card rounded-3xl p-6 sm:p-8 text-center space-y-4">
          <Editable elKey="title" label="Track Heading" kind="text" isEditorMode={isEditorMode} isSelected={isSel('title')} onSelect={handleSelect}>
            <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900">{c.title || 'Track Your Parcel'}</h1>
          </Editable>
          <Editable elKey="subtitle" label="Track Subtitle" kind="text" isEditorMode={isEditorMode} isSelected={isSel('subtitle')} onSelect={handleSelect}>
            <p className="text-xs sm:text-sm text-slate-600">{c.subtitle || 'Enter your Order ID or phone number to see live courier status.'}</p>
          </Editable>

          <div className="flex items-center gap-2 max-w-md mx-auto pt-1">
            <input
              type="text"
              value={trackInput}
              onChange={(e) => setTrackInput(e.target.value)}
              placeholder="Order ID (e.g. ORD-94821)"
              className="flex-1 px-4 py-2.5 rounded-full border border-slate-200 bg-white text-xs sm:text-sm"
            />
            <button type="button" className="btn-grad-buy px-5 py-2.5 rounded-full text-white font-bold text-xs sm:text-sm inline-flex items-center gap-1.5">
              <Search className="w-4 h-4" /> Track
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2 pt-6 text-center text-[11px] font-bold">
            {[
              { label: 'Confirmed', done: true },
              { label: 'Packed', done: true },
              { label: 'In Transit', done: true },
              { label: 'Delivered', done: false },
            ].map((step) => (
              <div key={step.label} className="space-y-1.5">
                <div className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center ${step.done ? 'btn-grad-buy text-white' : 'bg-slate-200 text-slate-500'}`}>
                  <Truck className="w-4 h-4" />
                </div>
                <span className={step.done ? 'text-slate-900 block' : 'text-slate-400 block'}>{step.label}</span>
              </div>
            ))}
          </div>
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
            <Editable elKey="title" label="Auth Heading" kind="text" isEditorMode={isEditorMode} isSelected={isSel('title')} onSelect={handleSelect}>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                {c.title || (pageKey === 'login' ? 'Sign In to Your Account' : pageKey === 'register' ? 'Create Account' : pageKey === 'forgot' ? 'Forgot Password' : 'Reset Password')}
              </h1>
            </Editable>
            <Editable elKey="subtitle" label="Auth Subtitle" kind="text" isEditorMode={isEditorMode} isSelected={isSel('subtitle')} onSelect={handleSelect}>
              <p className="text-xs text-slate-600">{c.subtitle || 'Fast & secure access to your orders and account.'}</p>
            </Editable>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (isEditorMode) return;
              if (pageKey === 'forgot') onNavigatePage?.('reset');
              else onNavigatePage?.('account');
            }}
            className="space-y-3"
          >
            {pageKey === 'register' && (
              <input type="text" required placeholder="Full Name" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm" />
            )}
            {(pageKey === 'login' || pageKey === 'register' || pageKey === 'forgot') && (
              <input type="text" required placeholder="Phone Number or Email" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm" />
            )}
            {(pageKey === 'login' || pageKey === 'register' || pageKey === 'reset') && (
              <input type="password" required placeholder={pageKey === 'reset' ? 'New Password' : 'Password'} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm" />
            )}

            <Editable elKey="submitBtn" label="Submit Button" kind="button" isEditorMode={isEditorMode} isSelected={isSel('submitBtn')} onSelect={handleSelect}>
              <button type="submit" className="w-full py-3 rounded-full btn-grad-buy text-white font-bold text-xs sm:text-sm">
                {c.submitBtn || (pageKey === 'login' ? 'Sign In' : pageKey === 'register' ? 'Create Account' : 'Continue')}
              </button>
            </Editable>
          </form>

          <div className="flex items-center justify-between text-[11px] font-bold text-brand pt-1">
            {pageKey === 'login' && (
              <>
                <button type="button" onClick={() => !isEditorMode && onNavigatePage?.('forgot')}>Forgot Password?</button>
                <button type="button" onClick={() => !isEditorMode && onNavigatePage?.('register')}>Create Account</button>
              </>
            )}
            {pageKey === 'register' && (
              <button type="button" onClick={() => !isEditorMode && onNavigatePage?.('login')} className="mx-auto">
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
            const active = pageKey === nav.key || (nav.key === 'orders' && pageKey === 'order-detail');
            return (
              <button
                key={nav.key}
                type="button"
                onClick={() => !isEditorMode && onNavigatePage?.(nav.key)}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition ${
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
            onClick={() => !isEditorMode && onNavigatePage?.('login')}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </aside>

        <div className="lg:col-span-9 glass-card rounded-2xl p-6 sm:p-8 space-y-5">
          <Editable elKey="title" label="Section Title" kind="text" isEditorMode={isEditorMode} isSelected={isSel('title')} onSelect={handleSelect}>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              {c.title ||
                (pageKey === 'orders' || pageKey === 'order-detail'
                  ? 'My Orders'
                  : pageKey === 'profile'
                  ? 'Profile & Delivery Addresses'
                  : pageKey === 'password'
                  ? 'Update Password'
                  : 'Account Overview')}
            </h1>
          </Editable>

          {pageKey === 'account' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl bg-brand-soft p-4">
                <span className="text-xs font-bold text-slate-600 block">Total Orders</span>
                <strong className="text-2xl font-black text-brand">04</strong>
              </div>
              <div className="rounded-2xl bg-emerald-50 p-4">
                <span className="text-xs font-bold text-slate-600 block">Completed</span>
                <strong className="text-2xl font-black text-emerald-700">03</strong>
              </div>
              <div className="rounded-2xl bg-amber-50 p-4">
                <span className="text-xs font-bold text-slate-600 block">Saved Addresses</span>
                <strong className="text-2xl font-black text-amber-700">01</strong>
              </div>
            </div>
          )}

          {(pageKey === 'orders' || pageKey === 'order-detail') && (
            <div className="space-y-3">
              <div className="rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 bg-white/80">
                <div>
                  <strong className="text-sm font-extrabold text-slate-900 block">#ORD-94821</strong>
                  <span className="text-xs text-slate-500">Placed on Dec 01, 2026 • Cash on Delivery</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-bold">In Transit</span>
                  <strong className="text-sm font-black text-brand">৳ 1,010</strong>
                </div>
              </div>
            </div>
          )}

          {pageKey === 'profile' && (
            <div className="rounded-2xl border border-slate-200 p-4 bg-white/80 space-y-1 text-xs">
              <strong className="text-sm font-extrabold text-slate-900 block">Default Home Address</strong>
              <p className="text-slate-600">House 12, Road 04, Dhanmondi, Dhaka 1205 • +880 1700-000000</p>
            </div>
          )}

          {pageKey === 'password' && (
            <form onSubmit={(e) => e.preventDefault()} className="max-w-md space-y-3">
              <input type="password" required placeholder="Current Password" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm" />
              <input type="password" required placeholder="New Password" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm" />
              <input type="password" required placeholder="Confirm New Password" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm" />
              <Editable elKey="saveBtn" label="Save Password Button" kind="button" isEditorMode={isEditorMode} isSelected={isSel('saveBtn')} onSelect={handleSelect}>
                <button type="submit" className="btn-grad-buy px-6 py-2.5 rounded-full text-white font-bold text-xs sm:text-sm">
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