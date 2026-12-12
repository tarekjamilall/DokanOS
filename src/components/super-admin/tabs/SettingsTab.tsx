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
  Megaphone,
} from 'lucide-react';
import {
  getPlatformDomainsAction,
  addPlatformDomainAction,
  deletePlatformDomainAction,
  togglePlatformDomainWildcardAction,
} from '@/app/actions/platform-admin-actions';

interface SettingsTabProps {
  onNotify?: (msg: string, type?: 'success' | 'error') => void;
}

export default function SettingsTab({ onNotify }: SettingsTabProps) {
  const [broadcastNotice, setBroadcastNotice] = useState('');
  const [noticeActive, setNoticeActive] = useState(true);
  const [savingNotice, setSavingNotice] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const [domains, setDomains] = useState<any[]>([]);
  const [newDomain, setNewDomain] = useState('');
  const [domainNotes, setDomainNotes] = useState('');
  const [isPrimary, setIsPrimary] = useState(false);
  const [loadingDomains, setLoadingDomains] = useState(true);
  const [addingDomain, setAddingDomain] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState('');

  const loadDomains = async () => {
    setLoadingDomains(true);
    try {
      const list = await getPlatformDomainsAction();
      setDomains(Array.isArray(list) ? list : []);
    } catch (e) {
      console.error(e);
    }
    setLoadingDomains(false);
  };

  const loadGlobalNotice = async () => {
    try {
      const res = await fetch('/api/super-admin/global-notice');
      const data = await res.json();
      if (data.success) {
        setBroadcastNotice(data.broadcastNotice || '');
        setNoticeActive(Boolean(data.noticeActive));
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadDomains();
    loadGlobalNotice();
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
      onNotify?.('Platform domain added.');
    } catch (err: any) {
      onNotify?.(err.message || 'Failed to add domain.', 'error');
    }
    setAddingDomain(false);
  };

  const handleDeleteDomain = async (id: string) => {
    try {
      await deletePlatformDomainAction(id);
      setConfirmDeleteId(null);
      await loadDomains();
      onNotify?.('Root domain removed.');
    } catch {
      onNotify?.('Failed to delete domain.', 'error');
    }
  };

  const handleToggleWildcard = async (id: string, currentVal: boolean) => {
    try {
      await togglePlatformDomainWildcardAction(id, !currentVal);
      await loadDomains();
      onNotify?.('Wildcard DNS status updated.');
    } catch {
      onNotify?.('Failed to update DNS status.', 'error');
    }
  };

  const handleSaveNotice = async () => {
    setSavingNotice(true);
    try {
      const res = await fetch('/api/super-admin/global-notice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ broadcastNotice, noticeActive }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setIsSaved(true);
        onNotify?.('Global broadcast notice published!');
        setTimeout(() => setIsSaved(false), 2200);
      } else {
        onNotify?.(data.error || 'Failed to save global notice.', 'error');
      }
    } catch {
      onNotify?.('Network error while saving notice.', 'error');
    } finally {
      setSavingNotice(false);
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
          Manage root domains for merchant subdomains, wildcard DNS setup, and global merchant broadcast notices
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Platform Root Domains & DNS */}
        <div className="lg:col-span-7 bg-white border border-[#ece9f0] rounded-2xl p-6 shadow-2xs space-y-5">
          <div>
            <h3 className="text-sm font-extrabold text-[#42216b] flex items-center gap-2">
              <Globe className="w-4 h-4" />
              <span>Platform Root Domains (Subdomain Host)</span>
            </h3>
            <p className="text-[11px] text-[#898493] mt-0.5">
              Domains added here will appear as root domain options when provisioning new merchant stores.
            </p>
          </div>

          <form onSubmit={handleAddDomain} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <input
              type="text"
              value={newDomain}
              onChange={(e) => setNewDomain(e.target.value)}
              placeholder="e.g. myplatform.com"
              className="sm:col-span-5 h-10 px-3.5 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-mono font-bold outline-none focus:bg-white focus:border-[#42216b]"
            />
            <input
              type="text"
              value={domainNotes}
              onChange={(e) => setDomainNotes(e.target.value)}
              placeholder="Notes (optional, e.g. Cloudflare)"
              className="sm:col-span-4 h-10 px-3.5 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs outline-none focus:bg-white focus:border-[#42216b]"
            />
            <button
              type="submit"
              disabled={addingDomain || !newDomain.trim()}
              className="sm:col-span-3 h-10 px-4 rounded-xl bg-[#42216b] hover:bg-[#5b3488] text-[#b8e637] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
            >
              <Plus className="w-4 h-4" />
              <span>Add Domain</span>
            </button>
          </form>

          <div className="space-y-2">
            {loadingDomains ? (
              <p className="text-xs text-[#898493]">Loading domains...</p>
            ) : domains.length === 0 ? (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                No root domains configured yet. Add your primary domain (e.g. <code>yourdomain.com</code>) above.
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
                          <span>DNS Pending (Click to Verify)</span>
                        </>
                      )}
                    </button>

                    {confirmDeleteId === d.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleDeleteDomain(d.id)}
                          className="px-2 py-1 rounded-lg bg-[#d84a56] text-white text-[10px] font-bold cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 rounded-lg border border-[#ece9f0] text-[10px] font-bold text-[#898493] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(d.id)}
                        className="p-1.5 rounded-lg text-[#d84a56] hover:bg-[#d84a56]/10 cursor-pointer"
                        title="Delete Domain"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Wildcard & Custom Domain DNS Guide */}
          <div className="p-4 rounded-2xl bg-[#f0ecf6]/60 border border-[#42216b]/15 space-y-3">
            <h4 className="text-xs font-extrabold text-[#42216b]">
              Wildcard & Custom Domain DNS Setup Guide (A / CNAME Record)
            </h4>
            <p className="text-[11px] text-[#5c5768] leading-relaxed">
              Add this record in your domain registrar or Cloudflare DNS so all new store subdomains (<code>shop1.yourdomain.com</code>) and custom domains resolve automatically:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] font-mono">
              <div className="bg-white p-2.5 rounded-xl border border-[#ece9f0]">
                <span className="text-[#898493] block text-[10px]">Type</span>
                <strong className="text-[#282433]">CNAME (or A)</strong>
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
                  title="Copy Host"
                >
                  {copiedKey === 'host' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-[#ece9f0] flex items-center justify-between">
                <div className="min-w-0">
                  <span className="text-[#898493] block text-[10px]">Target</span>
                  <strong className="text-[#282433] truncate block">
                    cname.vercel-dns.com
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={() => copyText('target', 'cname.vercel-dns.com')}
                  className="text-[#42216b] cursor-pointer shrink-0 ml-1"
                  title="Copy Target"
                >
                  {copiedKey === 'target' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Global Broadcast Notice */}
        <div className="lg:col-span-5 bg-white border border-[#ece9f0] rounded-2xl p-6 shadow-2xs space-y-4 h-fit">
          <h3 className="text-sm font-extrabold text-[#42216b] flex items-center gap-2">
            <Megaphone className="w-4 h-4" />
            <span>Merchant Global Notice Board</span>
          </h3>

          <label className="flex items-center justify-between p-3 rounded-xl bg-[#f7f6f9] border border-[#ece9f0] cursor-pointer">
            <span className="text-xs font-bold text-[#282433]">
              Show Notice on Merchant Dashboards
            </span>
            <input
              type="checkbox"
              checked={noticeActive}
              onChange={(e) => setNoticeActive(e.target.checked)}
              className="w-4 h-4 accent-[#42216b] cursor-pointer"
            />
          </label>

          <div>
            <label className="block text-[11px] font-extrabold text-[#898493] uppercase mb-1.5">
              Broadcast Message
            </label>
            <textarea
              value={broadcastNotice}
              onChange={(e) => setBroadcastNotice(e.target.value)}
              rows={4}
              placeholder="Write an announcement for all store owners..."
              className="w-full p-3.5 rounded-xl border border-[#ece9f0] bg-[#f7f6f9] text-xs font-semibold outline-none focus:bg-white focus:border-[#42216b]"
            />
          </div>

          <button
            type="button"
            disabled={savingNotice}
            onClick={handleSaveNotice}
            className="h-10 px-5 rounded-xl bg-[#42216b] hover:bg-[#5b3488] text-[#b8e637] text-xs font-bold flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isSaved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            <span>
              {savingNotice
                ? 'Publishing...'
                : isSaved
                  ? 'Notice Published!'
                  : 'Publish Global Notice'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}