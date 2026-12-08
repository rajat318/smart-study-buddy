import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  History,
  RefreshCw,
  Search,
  ShieldAlert,
  Timer,
} from 'lucide-react';
import { AdminAuditLog, AiUsageSummary, CodeExecutionStatusResponse } from '../types';

interface AdminGovernancePanelProps {
  mode: 'audit-logs' | 'ai-monitoring';
}

const getAuthHeaders = (): HeadersInit => {
  try {
    const token = JSON.parse(localStorage.getItem('smart-study-buddy-user') || '{}').token || '';
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch {
    return {};
  }
};

export const AdminGovernancePanel: React.FC<AdminGovernancePanelProps> = ({ mode }) => {
  const [logs, setLogs] = useState<AdminAuditLog[]>([]);
  const [totalLogs, setTotalLogs] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [entityType, setEntityType] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [aiSummary, setAiSummary] = useState<AiUsageSummary | null>(null);
  const [sandboxStatus, setSandboxStatus] = useState<CodeExecutionStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAuditLogs = async (targetPage = page) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({
        page: String(targetPage),
        limit: '15',
      });
      if (entityType) params.set('entityType', entityType);
      if (searchQuery.trim()) params.set('search', searchQuery.trim());

      const res = await fetch(`/api/admin/audit-logs?${params.toString()}`, {
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load audit logs.');
      setLogs(data.logs || []);
      setTotalLogs(Number(data.total || 0));
      setPage(Number(data.page || 1));
      setTotalPages(Number(data.totalPages || 1));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to fetch audit logs.');
    } finally {
      setLoading(false);
    }
  };

  const loadAiMonitoring = async () => {
    setLoading(true);
    setError('');
    try {
      const [res, sandboxRes] = await Promise.all([
        fetch('/api/admin/ai-monitoring', { headers: getAuthHeaders() }),
        fetch('/api/code/status')
      ]);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load AI usage metrics.');
      setAiSummary(data as AiUsageSummary);
      if (sandboxRes.ok) {
        setSandboxStatus((await sandboxRes.json()) as CodeExecutionStatusResponse);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to load AI usage metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (mode === 'audit-logs') {
      loadAuditLogs(1);
    } else {
      loadAiMonitoring();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, entityType]);

  if (mode === 'ai-monitoring') {
    const summary = aiSummary || {
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      rateLimitedRequests: 0,
      cachedHits: 0,
      avgLatencyMs: 0,
      byFeature: [],
      recentEvents: [],
    };

    return (
      <div className="space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Cpu className="w-5 h-5 text-indigo-600" />
              AI Operational Monitoring
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Live MongoDB telemetry of server-side Gemini AI requests, response status, cache hits, and average latency.
            </p>
          </div>
          <button
            onClick={loadAiMonitoring}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh Telemetry
          </button>
        </div>

        {error && (
          <div className="px-4 py-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
              <span>Total Requests</span>
              <Activity className="w-4 h-4 text-indigo-500" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">{summary.totalRequests}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
              <span>Successful</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            </div>
            <p className="mt-2 text-2xl font-bold text-emerald-600">{summary.successfulRequests}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
              <span>Failed</span>
              <AlertTriangle className="w-4 h-4 text-rose-500" />
            </div>
            <p className="mt-2 text-2xl font-bold text-rose-600">{summary.failedRequests}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
              <span>Rate Limited</span>
              <ShieldAlert className="w-4 h-4 text-amber-500" />
            </div>
            <p className="mt-2 text-2xl font-bold text-amber-600">{summary.rateLimitedRequests}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
              <span>Avg Latency</span>
              <Timer className="w-4 h-4 text-cyan-500" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">{summary.avgLatencyMs} ms</p>
            <p className="text-[11px] text-slate-400 mt-0.5">{summary.cachedHits} cached hits</p>
          </div>
        </div>

        {sandboxStatus && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold text-sm text-slate-900 dark:text-slate-100">
                Code Execution Service Diagnostics ({sandboxStatus.provider})
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  sandboxStatus.available
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                }`}
              >
                {sandboxStatus.available ? 'Connected' : 'Unavailable'}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">{sandboxStatus.statusMessage}</p>
            <p className="text-[11px] text-slate-400">
              Languages: {sandboxStatus.supportedLanguages.join(', ')} • Timeout: {sandboxStatus.runTimeoutMs} ms
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 font-bold text-slate-900 dark:text-slate-100">
              Breakdown by Feature
            </div>
            {loading ? (
              <div className="p-8 text-center text-sm text-slate-500">Loading feature breakdown...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase text-slate-500">
                      <th className="py-2.5 px-4">Feature</th>
                      <th className="py-2.5 px-4">Total</th>
                      <th className="py-2.5 px-4">Success</th>
                      <th className="py-2.5 px-4">Failed / 429</th>
                      <th className="py-2.5 px-4">Latency</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {summary.byFeature.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-slate-500">
                          No recorded AI calls yet. Telemetry populates automatically as AI features are used.
                        </td>
                      </tr>
                    ) : (
                      summary.byFeature.map((row) => (
                        <tr key={row.feature}>
                          <td className="py-2.5 px-4 font-semibold text-slate-800 dark:text-slate-200">{row.feature}</td>
                          <td className="py-2.5 px-4">{row.total}</td>
                          <td className="py-2.5 px-4 text-emerald-600 font-semibold">{row.success}</td>
                          <td className="py-2.5 px-4 text-rose-600">
                            {row.failed} / {row.rateLimited}
                          </td>
                          <td className="py-2.5 px-4 text-slate-500">{row.avgLatencyMs} ms</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 font-bold text-slate-900 dark:text-slate-100">
              Recent Telemetry Events
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-96 overflow-y-auto">
              {summary.recentEvents.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">No recent AI events logged.</div>
              ) : (
                summary.recentEvents.map((ev) => (
                  <div key={ev.id} className="px-5 py-3 flex items-center justify-between text-sm">
                    <div>
                      <div className="font-semibold text-slate-800 dark:text-slate-200">{ev.feature}</div>
                      <div className="text-xs text-slate-400">
                        {new Date(ev.createdAt).toLocaleString()} {ev.cached ? '• Cached' : ''}
                      </div>
                    </div>
                    <div className="text-right">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          ev.status === 'success'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : ev.status === 'rate_limited'
                            ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                            : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                        }`}
                      >
                        {ev.status} ({ev.statusCode})
                      </span>
                      <div className="text-[11px] text-slate-400 mt-0.5">{ev.latencyMs} ms</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <History className="w-5 h-5 text-indigo-600" />
              Persistent Admin Audit Logs
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Tamper-evident MongoDB history of administrative logins, content modifications, and account status actions.
            </p>
          </div>
          <button
            onClick={() => loadAuditLogs(page)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh ({totalLogs})
          </button>
        </div>

        <div className="mt-5 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') loadAuditLogs(1);
              }}
              placeholder="Search action, target, or admin email..."
              className="admin-input pl-9"
            />
          </div>
          <select
            value={entityType}
            onChange={(e) => setEntityType(e.target.value)}
            className="admin-input sm:w-48"
          >
            <option value="">All Entities</option>
            <option value="auth">Admin Auth</option>
            <option value="degree">Degrees</option>
            <option value="specialization">Specializations</option>
            <option value="semester">Semesters</option>
            <option value="subject">Subjects</option>
            <option value="roadmap">Roadmaps</option>
            <option value="note">PDF Notes</option>
            <option value="pyq">PYQ Papers</option>
            <option value="resource">Resources</option>
            <option value="problem">Coding Problems</option>
            <option value="internship">Internships</option>
            <option value="student">Students</option>
          </select>
          <button
            onClick={() => loadAuditLogs(1)}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
          >
            Filter
          </button>
        </div>

        {error && (
          <div className="mt-4 px-4 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-sm">
            {error}
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Administrator</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Entity</th>
                <th className="py-3 px-4">Target</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    Loading audit trail...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    No matching audit records found.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-700 dark:text-slate-300">{log.adminEmail}</td>
                    <td className="py-3 px-4">
                      <span className="inline-flex px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-mono font-semibold">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 px-4 uppercase text-xs font-semibold text-slate-500">{log.entityType}</td>
                    <td className="py-3 px-4 text-slate-800 dark:text-slate-200">
                      <div className="font-medium">{log.targetLabel}</div>
                      {log.details && <div className="text-xs text-slate-500">{log.details}</div>}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
            <span>
              Page {page} of {totalPages} ({totalLogs} total logs)
            </span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => loadAuditLogs(page - 1)}
                className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => loadAuditLogs(page + 1)}
                className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
