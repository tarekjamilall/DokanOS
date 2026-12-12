// src/components/super-admin/tabs/AuditLogsTab.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import { getAuditLogsAction } from '@/app/actions/super-admin';

export default function AuditLogsTab() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const data = await getAuditLogsAction();
      setLogs(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error('Failed to load audit logs:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-[#ece9f0] pb-4">
        <div>
          <h2 className="text-lg font-extrabold text-[#42216b] flex items-center gap-2">
            <ShieldCheck className="w-5 h-5" />
            <span>System Audit Logs</span>
          </h2>
          <p className="text-xs text-[#898493]">
            Timestamped administrative activity trail from MongoDB
          </p>
        </div>

        <button
          type="button"
          onClick={loadLogs}
          disabled={loading}
          className="px-3.5 py-2 rounded-xl border border-[#ece9f0] bg-white hover:bg-[#f7f6f9] text-xs font-bold text-[#42216b] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="bg-white border border-[#ece9f0] rounded-2xl p-6 shadow-2xs space-y-3">
        {loading ? (
          <div className="py-8 text-center text-xs text-[#898493]">Loading audit logs...</div>
        ) : logs.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#898493]">
            No audit events recorded yet. Status changes, quota updates, payments, and DNS checks will appear here.
          </div>
        ) : (
          logs.map((log) => (
            <div
              key={log.id}
              className="flex flex-wrap justify-between items-center gap-2 p-3.5 rounded-xl bg-[#f7f6f9] border border-[#ece9f0] text-xs font-semibold"
            >
              <div>
                <span className="font-extrabold text-[#42216b]">{log.action}: </span>
                <span className="text-[#282433]">{log.targetLabel || 'Platform'}</span>
              </div>
              <div className="text-[11px] text-[#898493] font-mono">
                {new Date(log.createdAt).toLocaleString()} by {log.actorEmail}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}