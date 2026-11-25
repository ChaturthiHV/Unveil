import React, { useEffect, useState } from 'react';
import { Shield } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function AdminPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [logs, setLogs] = useState([]);

  const loadAdmin = async () => {
    try {
      const [uRes, rRes, lRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/reports'),
        api.get('/admin/audit-logs'),
      ]);
      setUsers(uRes.data.users || []);
      setReports(rRes.data.reports || []);
      setLogs(lRes.data.logs || []);
    } catch (_) {}
  };

  useEffect(() => {
    if (user?.role === 'admin') loadAdmin();
  }, [user]);

  const toggleSuspend = async (u) => {
    await api.patch(`/admin/users/${u._id}`, { isSuspended: !u.isSuspended });
    loadAdmin();
  };

  const resolveReport = async (repId, hideTarget = false) => {
    await api.patch(`/admin/reports/${repId}`, { status: 'resolved', hideTarget });
    loadAdmin();
  };

  if (user?.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center text-sm text-slate-400">
        Admin access required.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <h1 className="flex items-center gap-2 font-display text-3xl font-bold text-white">
        <Shield className="h-7 w-7 text-amber-300" /> Admin &amp; Moderation Console
      </h1>

      <div className="rounded-2xl border border-white/10 bg-[#101224] p-6">
        <h2 className="font-display text-lg font-bold text-white mb-4">Users ({users.length})</h2>
        <div className="space-y-2">
          {users.map((u) => (
            <div key={u._id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/5 px-4 py-2.5 text-xs">
              <span>
                <strong className="text-white">{u.fullName}</strong> (@{u.username}) • Role: <span className="text-lavender">{u.role}</span>
              </span>
              <button
                type="button"
                onClick={() => toggleSuspend(u)}
                className="rounded-lg border border-white/15 px-3 py-1 text-white hover:bg-white/10"
              >
                {u.isSuspended ? 'Unsuspend' : 'Suspend'}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#101224] p-6">
        <h2 className="font-display text-lg font-bold text-white mb-4">Reports Queue ({reports.length})</h2>
        <div className="space-y-2">
          {reports.map((r) => (
            <div key={r._id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/5 px-4 py-2.5 text-xs">
              <span>
                [{r.targetType}] {r.reason} — Status: <strong className="text-amber-300">{r.status}</strong>
              </span>
              {r.status === 'pending' && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => resolveReport(r._id, true)}
                    className="rounded-lg bg-red-500/20 px-3 py-1 text-red-200"
                  >
                    Hide &amp; Resolve
                  </button>
                  <button
                    type="button"
                    onClick={() => resolveReport(r._id, false)}
                    className="rounded-lg bg-white/10 px-3 py-1 text-white"
                  >
                    Dismiss
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#101224] p-6">
        <h2 className="font-display text-lg font-bold text-white mb-4">Audit Logs ({logs.length})</h2>
        <div className="space-y-2 text-xs text-slate-300">
          {logs.map((l) => (
            <div key={l._id} className="rounded-xl bg-white/5 px-4 py-2">
              <strong className="text-amber-300">{l.action}</strong> on {l.targetType}:{l.targetId} — {l.details}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
