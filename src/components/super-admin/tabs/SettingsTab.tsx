// src/components/super-admin/tabs/SettingsTab.tsx
'use client';

import React, { useState, useEffect } from 'react';
import {
  Save,
  Check,
  Globe,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Copy,
} from 'lucide-react';
import {
  getPlatformDomainsAction,
  addPlatformDomainAction,
  deletePlatformDomainAction,
  togglePlatformDomainWildcardAction,
} from '@/app/actions/platform-admin-actions';

export default function SettingsTab() {
  const [broadcastNotice, setBroadcastNotice] = useState(
    'পেমেন্ট গেটওয়ে আপগ্রেডের কাজ চলছে। আগামী রবিবার সাময়িক বিঘ্ন ঘটতে পারে।'
  );
  const [isSaved, setIsSaved] = useState(false);

  // ডাইনামিক ডোমেইন স্টেট
  const [domains, setDomains] = useState<any[]>([]);
  const [newDomain, setNewDomain] = useState('');
  const [domainNotes, setDomainNotes] = useState('');
  const [isPrimary, setIsPrimary] = useState(false);
  const [loadingDomains, setLoadingDomains] = useState(true);
  const [addingDomain, setAddingDomain] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');

  const loadDomains = async () => {
    setLoadingDomains(true);
    try {
      const list = await getPlatformDomainsAction();
      setDomains(list);
    } catch (e) {
      console.error(e);
    }
    setLoadingDomains(false);
  };

  useEffect(() => {
    loadDomains();
  }, []);

  const handleAddDomain = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDomain.trim()) return;
    setAddingDomain(true);
    try {
      await addPlatformDomainAction({
        domain: newDomain,
        isPrimary,
        notes: domainNotes,
      });
      setNewDomain('');
      setDomainNotes('');
      setIsPrimary(false);
      await loadDomains();
    } catch (err: any) {
      alert(err.message || 'ডোমেইন যোগ করতে সমস্যা হয়েছে।');
    }
    setAddingDomain(false);
  };

  const handleDeleteDomain = async (id: string) => {
    if (!confirm('এই রুট ডোমেইনটি মুছে ফেলতে চান?')) return;
    try {
      await deletePlatformDomainAction(id);
      await loadDomains();
    } catch {
      alert('ডোমেইন মুছতে সমস্যা হয়েছে।');
    }
  };

  const handleToggleWildcard = async (id: string, currentVal: boolean) => {
    try {
      await togglePlatformDomainWildcardAction(id, !currentVal);
      await loadDomains();
    } catch {
      alert('স্ট্যাটাস আপডেট করতে সমস্যা হয়েছে।');
    }
  };

  const copyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#ece9f0] pb-4">
        <h2 className="text-lg font-extrabold text-[#42216b]">
          Global Settings & Platform Domains
        </h2>
        <p className="text-xs text-[#898493]">
          কাস্টমার সাবডোমেইনের জন্য রুট ডোমেইন ম্যানেজমেন্ট, Wildcard DNS সেটআপ এবং গ্লোবাল নোটিশ বোর্ড
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* বাম পাশে: ডাইনামিক ডোমেইন ও Wildcard DNS সেটআপ */}
        <div className="lg:col-span-7 bg-white border border-[#ece9f0] rounded-2xl p-6 shadow-2xs space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-[#42216b] flex items-center gap-2">
                <Globe className="w-4 h-4" />
                <span>প্ল্যাটফর্ম রুট ডোমেইনসমূহ (Subdomain Host)</span>
              </h3>
              <p className="text-[11px] text-[#898493] mt-0.5">
                এখানে যে ডোমেইনগুলো যোগ করবেন, নতুন স্টোর তৈরির সময় সেগুলোই রুট ডোমেইন হিসেবে দেখাবে।
              </p>
            </div>
          </div>

          {/* নতুন ডোমেইন যোগ করার ফর্ম */}
          <form onSubmit={handleAddDomain} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <input
              type="text"
              value={newDomain}
              onChange={(e) => setNewDomain(e.target.value)}
              placeholder="যেমন: myplatform.com"
              className="sm:col-span-5 h-10 px-3.5 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-mono font-bold outline-none focus:bg-white focus:border-[#42216b]"
            />
            <input
              type="text"
              value={domainNotes}
              onChange={(e) => setDomainNotes(e.target.value)}
              placeholder="নোট (ঐচ্ছিক, যেমন: Cloudflare)"
              className="sm:col-span-4 h-10 px-3.5 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs outline-none focus:bg-white focus:border-[#42216b]"
            />
            <button
              type="submit"
              disabled={addingDomain || !newDomain.trim()}
              className="sm:col-span-3 h-10 px-4 rounded-xl bg-[#42216b] hover:bg-[#5b3488] text-[#b8e637] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
            >
              <Plus className="w-4 h-4" />
              <span>যোগ করুন</span>
            </button>
          </form>

          {/* সেভ করা ডোমেইন লিস্ট */}
          <div className="space-y-2">
            {loadingDomains ? (
              <p className="text-xs text-[#898493]">ডোমেইন তালিকা লোড হচ্ছে...</p>
            ) : domains.length === 0 ? (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                এখনো কোনো রুট ডোমেইন যোগ করা হয়নি। উপরে আপনার ডোমেইন (যেমন: <code>yourdomain.com</code>) যোগ করুন।
              </div>
            ) : (
              domains.map((d) => (
                <div
                  key={d.id}
                  className="p-3.5 rounded-xl border border-[#ece9f0] bg-[#f7f6f9]/60 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-extrabold text-[#282433]">
                        *.{d.domain}
                      </span>
                      {d.isPrimary && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#42216b] text-[#b8e637]">
                          Primary
                        </span>
                      )}
                    </div>
                    {d.notes && <span className="text-[11px] text-[#898493]">{d.notes}</span>}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleWildcard(d.id, Boolean(d.wildcardVerified))}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer transition ${
                        d.wildcardVerified
                          ? 'bg-[#169b62]/15 text-[#169b62]'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {d.wildcardVerified ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Wildcard Active</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>DNS Pending (ক্লিক করে ভেরিফাই করুন)</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteDomain(d.id)}
                      className="p-1.5 rounded-lg text-[#d84a56] hover:bg-[#d84a56]/10 cursor-pointer"
                      title="ডোমেইন মুছুন"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Wildcard Subdomain CNAME / DNS গাইড */}
          <div className="p-4 rounded-2xl bg-[#f0ecf6]/60 border border-[#42216b]/15 space-y-3">
            <h4 className="text-xs font-extrabold text-[#42216b]">
              যেকোনো সাবডোমেইন অটো চালানোর জন্য Wildcard DNS সেটআপ (একবারই করবেন)
            </h4>
            <p className="text-[11px] text-[#5c5768] leading-relaxed">
              আপনার ডোমেইন রেজিস্ট্রার বা Cloudflare DNS-এ নিচের রেকর্ডটি বসালে যেকোনো স্টোরের নতুন সাবডোমেইন (<code>shop1.yourdomain.com</code>, <code>shop2.yourdomain.com</code>) আলাদা সেটআপ ছাড়াই সরাসরি লাইভ হয়ে যাবে:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] font-mono">
              <div className="bg-white p-2.5 rounded-xl border border-[#ece9f0]">
                <span className="text-[#898493] block text-[10px]">Type</span>
                <strong className="text-[#282433]">CNAME (অথবা A)</strong>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-[#ece9f0] flex items-center justify-between">
                <div>
                  <span className="text-[#898493] block text-[10px]">Name / Host</span>
                  <strong className="text-[#282433]">*</strong>
                </div>
                <button
                  type="button"
                  onClick={() => copyText('host', '*')}
                  className="text-[#42216b] cursor-pointer"
                  title="কপি করুন"
                >
                  {copiedKey === 'host' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-[#ece9f0] flex items-center justify-between">
                <div className="min-w-0">
                  <span className="text-[#898493] block text-[10px]">Target (Vercel)</span>
                  <strong className="text-[#282433] truncate block">cname.vercel-dns.com</strong>
                </div>
                <button
                  type="button"
                  onClick={() => copyText('target', 'cname.vercel-dns.com')}
                  className="text-[#42216b] cursor-pointer shrink-0 ml-1"
                  title="কপি করুন"
                >
                  {copiedKey === 'target' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ডান পাশে: গ্লোবাল নোটিশ বোর্ড */}
        <div className="lg:col-span-5 bg-white border border-[#ece9f0] rounded-2xl p-6 shadow-2xs space-y-4 h-fit">
          <h3 className="text-sm font-extrabold text-[#42216b]">
            মার্চেন্টদের জন্য গ্লোবাল নোটিশ বোর্ড
          </h3>
          <div>
            <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1">
              নোটিশ বার্তা (সব মার্চেন্ট প্যানেলে প্রদর্শিত হবে)
            </label>
            <textarea
              value={broadcastNotice}
              onChange={(e) => setBroadcastNotice(e.target.value)}
              rows={4}
              className="w-full p-3.5 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-semibold outline-none focus:bg-white focus:border-[#42216b]"
            />
          </div>

          <button
            onClick={() => {
              setIsSaved(true);
              setTimeout(() => setIsSaved(false), 2000);
            }}
            className="h-10 px-5 rounded-xl bg-[#42216b] text-[#b8e637] text-xs font-bold flex items-center gap-2 cursor-pointer"
          >
            {isSaved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            <span>{isSaved ? 'নোটিশ পাবলিশ হয়েছে!' : 'নোটিশ আপডেট করুন'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}