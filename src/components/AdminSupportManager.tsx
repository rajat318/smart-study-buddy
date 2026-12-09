import React, { useState, useEffect, useCallback } from 'react';
import {
  LifeBuoy,
  Search,
  RefreshCw,
  Send,
  Star,
  Lightbulb,
  MessageSquare,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Paperclip,
  BarChart3
} from 'lucide-react';
import {
  SupportTicket,
  SupportMessage,
  SupportTicketStatus,
  SupportTicketPriority,
  SupportTicketCategory,
  StudentFeedback
} from '../types';

const getAdminToken = (): string => {
  try {
    const raw =
      localStorage.getItem('smart-study-buddy-admin-user') ||
      localStorage.getItem('smart-study-buddy-user');
    return raw ? JSON.parse(raw)?.token || '' : '';
  } catch {
    return '';
  }
};

const TICKET_STATUSES: SupportTicketStatus[] = [
  'Open',
  'In Progress',
  'Awaiting Student Response',
  'Resolved',
  'Closed'
];

const TICKET_PRIORITIES: SupportTicketPriority[] = ['Low', 'Medium', 'High', 'Urgent'];

const TICKET_CATEGORIES: SupportTicketCategory[] = [
  'Technical issue',
  'Login or account issue',
  'Academic content issue',
  'AI-related issue',
  'PDF or PYQ issue',
  'Feature request',
  'General support'
];

const AdminPrivateScreenshot: React.FC<{ fileKey: string; alt: string }> = ({ fileKey, alt }) => {
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let objUrl: string | null = null;
    const token = getAdminToken();
    if (!token || !fileKey) return;

    fetch(`/api/support/attachments/${encodeURIComponent(fileKey)}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed');
        return res.blob();
      })
      .then((blob) => {
        if (!active) return;
        objUrl = URL.createObjectURL(blob);
        setUrl(objUrl);
      })
      .catch(() => {
        if (active) setFailed(true);
      });

    return () => {
      active = false;
      if (objUrl) URL.revokeObjectURL(objUrl);
    };
  }, [fileKey]);

  if (failed) {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 mt-1.5">
        <Lock className="w-3 h-3" /> Attachment unavailable
      </span>
    );
  }
  if (!url) return <span className="block text-[11px] text-slate-400 mt-1.5">Loading screenshot...</span>;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-2 inline-block rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 max-w-xs"
    >
      <img src={url} alt={alt} className="max-h-40 object-contain bg-slate-50 dark:bg-slate-950" />
    </a>
  );
};

interface TicketStats {
  totalTickets: number;
  openCount: number;
  inProgressCount: number;
  awaitingStudentCount: number;
  resolvedCount: number;
  closedCount: number;
  topCategories: { name: string; count: number }[];
  topModules: { name: string; count: number }[];
}

interface FeedbackAnalytics {
  totalSubmissions: number;
  overallReviewCount: number;
  featureRequestsCount: number;
  moduleFeedbackCount: number;
  averageRating: number;
  ratingDistribution: Record<number, number>;
  topFeedbackModules: { name: string; count: number }[];
}

export const AdminSupportManager: React.FC = () => {
  const [section, setSection] = useState<'tickets' | 'feedback'>('tickets');

  // Tickets Queue State
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [ticketStats, setTicketStats] = useState<TicketStats | null>(null);
  const [ticketsLoading, setTicketsLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Active Ticket Thread
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [threadLoading, setThreadLoading] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [replyStatus, setReplyStatus] = useState<SupportTicketStatus>('Awaiting Student Response');
  const [replyPriority, setReplyPriority] = useState<SupportTicketPriority>('Medium');
  const [replyScreenshot, setReplyScreenshot] = useState<File | null>(null);
  const [savingReply, setSavingReply] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  // Feedback State
  const [feedbackList, setFeedbackList] = useState<StudentFeedback[]>([]);
  const [feedbackAnalytics, setFeedbackAnalytics] = useState<FeedbackAnalytics | null>(null);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [fbTypeFilter, setFbTypeFilter] = useState('all');
  const [fbSearch, setFbSearch] = useState('');
  const [fbEdits, setFbEdits] = useState<Record<string, { adminStatus: string; adminNote: string }>>({});

  const loadTickets = useCallback(async () => {
    const token = getAdminToken();
    if (!token) return;
    setTicketsLoading(true);
    try {
      const params = new URLSearchParams();
      if (categoryFilter !== 'all') params.set('category', categoryFilter);
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (priorityFilter !== 'all') params.set('priority', priorityFilter);
      if (search.trim()) params.set('search', search.trim());
      if (dateFrom) params.set('dateFrom', dateFrom);
      if (dateTo) params.set('dateTo', dateTo);

      const res = await fetch(`/api/admin/support/tickets?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) return;
      const data = await res.json();
      setTickets(Array.isArray(data.tickets) ? data.tickets : []);
      if (data.stats) setTicketStats(data.stats);
    } finally {
      setTicketsLoading(false);
    }
  }, [categoryFilter, statusFilter, priorityFilter, search, dateFrom, dateTo]);

  const loadTicketDetail = useCallback(async (ticketId: string) => {
    const token = getAdminToken();
    if (!token || !ticketId) return;
    setThreadLoading(true);
    try {
      const res = await fetch(`/api/admin/support/tickets/${encodeURIComponent(ticketId)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.ticket) {
        setSelectedTicket(data.ticket);
        setReplyPriority(data.ticket.priority);
        setReplyStatus(
          data.ticket.status === 'Open' ? 'Awaiting Student Response' : data.ticket.status
        );
        setMessages(Array.isArray(data.messages) ? data.messages : []);
      }
    } finally {
      setThreadLoading(false);
    }
  }, []);

  const loadFeedback = useCallback(async () => {
    const token = getAdminToken();
    if (!token) return;
    setFeedbackLoading(true);
    try {
      const params = new URLSearchParams();
      if (fbTypeFilter !== 'all') params.set('feedbackType', fbTypeFilter);
      if (fbSearch.trim()) params.set('search', fbSearch.trim());
      const res = await fetch(`/api/admin/support/feedback?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) return;
      const data = await res.json();
      const items = Array.isArray(data.feedback) ? data.feedback : [];
      setFeedbackList(items);
      if (data.analytics) setFeedbackAnalytics(data.analytics);
      const draft: Record<string, { adminStatus: string; adminNote: string }> = {};
      for (const item of items) {
        draft[item.id] = {
          adminStatus: item.adminStatus || 'New',
          adminNote: item.adminNote || ''
        };
      }
      setFbEdits(draft);
    } finally {
      setFeedbackLoading(false);
    }
  }, [fbTypeFilter, fbSearch]);

  useEffect(() => {
    loadTickets();
    loadFeedback();
  }, [loadTickets, loadFeedback]);

  const handleAdminReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;
    setSavingReply(true);
    setBanner(null);
    try {
      const form = new FormData();
      form.append('message', replyText.trim());
      form.append('status', replyStatus);
      form.append('priority', replyPriority);
      if (replyScreenshot) form.append('screenshot', replyScreenshot);

      const res = await fetch(`/api/admin/support/tickets/${encodeURIComponent(selectedTicket.id)}/reply`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${getAdminToken()}` },
        body: form
      });
      const data = await res.json();
      if (res.ok) {
        setReplyText('');
        setReplyScreenshot(null);
        setSelectedTicket(data.ticket);
        setMessages((prev) => [...prev, data.message]);
        setBanner(`Reply sent & notification delivered for ${data.ticket.ticketNumber}.`);
        loadTickets();
      } else {
        setBanner(data.error || 'Failed to send reply.');
      }
    } finally {
      setSavingReply(false);
    }
  };

  const handleQuickPatchTicket = async (
    ticketId: string,
    updates: { status?: SupportTicketStatus; priority?: SupportTicketPriority }
  ) => {
    const res = await fetch(`/api/admin/support/tickets/${encodeURIComponent(ticketId)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getAdminToken()}`
      },
      body: JSON.stringify(updates)
    });
    const data = await res.json();
    if (res.ok && data.ticket) {
      setSelectedTicket(data.ticket);
      setBanner(`Ticket ${data.ticket.ticketNumber} updated.`);
      loadTickets();
    }
  };

  const handleSaveFeedbackReview = async (fbId: string) => {
    const edit = fbEdits[fbId];
    if (!edit) return;
    const res = await fetch(`/api/admin/support/feedback/${encodeURIComponent(fbId)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getAdminToken()}`
      },
      body: JSON.stringify(edit)
    });
    if (res.ok) {
      setBanner('Feedback status updated.');
      loadFeedback();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Sub-section switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <LifeBuoy className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-black text-slate-900 dark:text-white">
              Support & Student Feedback Management
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Manage student support tickets, private screenshots, ratings analytics, and feature requests.
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setSection('tickets')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              section === 'tickets'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            Support Tickets ({ticketStats?.totalTickets ?? tickets.length})
          </button>
          <button
            onClick={() => setSection('feedback')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              section === 'feedback'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            Ratings & Feedback ({feedbackAnalytics?.totalSubmissions ?? feedbackList.length})
          </button>
        </div>
      </div>

      {banner && (
        <div className="px-4 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
          <span>{banner}</span>
          <button onClick={() => setBanner(null)} className="underline">
            Dismiss
          </button>
        </div>
      )}

      {/* SECTION 1: SUPPORT TICKETS */}
      {section === 'tickets' && (
        <div className="space-y-5">
          {/* Genuine Stats Row */}
          {ticketStats && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                { label: 'Total Tickets', val: ticketStats.totalTickets, color: 'text-slate-900 dark:text-white' },
                { label: 'Open', val: ticketStats.openCount, color: 'text-blue-600 dark:text-blue-400' },
                { label: 'In Progress', val: ticketStats.inProgressCount, color: 'text-indigo-600 dark:text-indigo-400' },
                { label: 'Awaiting Student', val: ticketStats.awaitingStudentCount, color: 'text-amber-600 dark:text-amber-400' },
                { label: 'Resolved / Closed', val: ticketStats.resolvedCount + ticketStats.closedCount, color: 'text-emerald-600 dark:text-emerald-400' }
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                >
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{stat.label}</p>
                  <p className={`text-2xl font-black mt-1 ${stat.color}`}>{stat.val}</p>
                </div>
              ))}
            </div>
          )}

          {/* Frequently Reported Issues & Filters */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
              <div className="lg:col-span-2 relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search ref ID, subject, student email..."
                  className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              >
                <option value="all">All Categories</option>
                {TICKET_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              >
                <option value="all">All Statuses</option>
                {TICKET_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              >
                <option value="all">All Priorities</option>
                {TICKET_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <button
                onClick={loadTickets}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${ticketsLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="font-bold">Date range:</span>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
              <span>to</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
              {(dateFrom || dateTo) && (
                <button
                  onClick={() => {
                    setDateFrom('');
                    setDateTo('');
                  }}
                  className="text-indigo-600 dark:text-indigo-400 underline"
                >
                  Clear dates
                </button>
              )}
              {ticketStats && ticketStats.topModules.length > 0 && (
                <span className="ml-auto flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                  Top reported:{' '}
                  {ticketStats.topModules
                    .slice(0, 3)
                    .map((m) => `${m.name} (${m.count})`)
                    .join(', ')}
                </span>
              )}
            </div>
          </div>

          {/* Ticket Queue & Thread Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 space-y-2 max-h-[620px] overflow-y-auto">
              {tickets.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500">
                  No support tickets match the active filters.
                </div>
              ) : (
                tickets.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => loadTicketDetail(t.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                      selectedTicket?.id === t.id
                        ? 'bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-400'
                        : 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/80 hover:border-indigo-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-black text-indigo-600 dark:text-indigo-400">
                        {t.ticketNumber} · {t.priority}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                        {t.status}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white mt-1 line-clamp-1">
                      {t.subject}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
                      {t.userName} ({t.userEmail || t.userId}) · {t.relatedModule}
                    </p>
                  </button>
                ))
              )}
            </div>

            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col min-h-[480px]">
              {!selectedTicket ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center text-xs text-slate-500 space-y-2">
                  <MessageSquare className="w-8 h-8 text-slate-300 dark:text-slate-600" />
                  <p>Select a support ticket from the left queue to inspect, reply, or update status.</p>
                </div>
              ) : threadLoading ? (
                <div className="flex-1 flex items-center justify-center text-xs text-slate-500">
                  Loading conversation...
                </div>
              ) : (
                <div className="flex-1 flex flex-col space-y-4">
                  {/* Controls */}
                  <div className="pb-3 border-b border-slate-100 dark:border-slate-800 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-black text-indigo-600 dark:text-indigo-400">
                          {selectedTicket.ticketNumber}
                        </span>
                        <h3 className="text-base font-black text-slate-900 dark:text-white">
                          {selectedTicket.subject}
                        </h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Student: {selectedTicket.userName} ({selectedTicket.userEmail || selectedTicket.userId}) ·{' '}
                          {selectedTicket.category} · {selectedTicket.relatedModule}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={selectedTicket.priority}
                          onChange={(e) =>
                            handleQuickPatchTicket(selectedTicket.id, {
                              priority: e.target.value as SupportTicketPriority
                            })
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
                        >
                          {TICKET_PRIORITIES.map((p) => (
                            <option key={p} value={p}>
                              Priority: {p}
                            </option>
                          ))}
                        </select>
                        <select
                          value={selectedTicket.status}
                          onChange={(e) =>
                            handleQuickPatchTicket(selectedTicket.id, {
                              status: e.target.value as SupportTicketStatus
                            })
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
                        >
                          {TICKET_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        {selectedTicket.status !== 'Resolved' && (
                          <button
                            onClick={() => handleQuickPatchTicket(selectedTicket.id, { status: 'Resolved' })}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Mark Resolved</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Conversation */}
                  <div className="flex-1 space-y-3 max-h-[340px] overflow-y-auto pr-1">
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        className={`p-3.5 rounded-xl border ${
                          m.senderRole === 'admin'
                            ? 'bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800'
                            : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className="font-black text-slate-900 dark:text-white">
                            {m.senderRole === 'admin' ? 'Faculty Support Team (You)' : m.senderName}
                          </span>
                          <span className="text-slate-400">
                            {new Date(m.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700 dark:text-slate-200 whitespace-pre-wrap">
                          {m.message}
                        </p>
                        {m.attachment?.fileKey && (
                          <AdminPrivateScreenshot
                            fileKey={m.attachment.fileKey}
                            alt={m.attachment.originalName || 'Attachment'}
                          />
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Admin Reply Form */}
                  <form onSubmit={handleAdminReply} className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                    <textarea
                      required
                      rows={3}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Write a helpful response to the student (automatically creates an in-app notification)..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={replyStatus}
                          onChange={(e) => setReplyStatus(e.target.value as SupportTicketStatus)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                        >
                          {TICKET_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              Set status: {s}
                            </option>
                          ))}
                        </select>
                        <select
                          value={replyPriority}
                          onChange={(e) => setReplyPriority(e.target.value as SupportTicketPriority)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                        >
                          {TICKET_PRIORITIES.map((p) => (
                            <option key={p} value={p}>
                              {p}
                            </option>
                          ))}
                        </select>
                        <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs cursor-pointer">
                          <Paperclip className="w-3.5 h-3.5" />
                          <span>{replyScreenshot ? replyScreenshot.name : 'Attach'}</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={(e) => setReplyScreenshot(e.target.files?.[0] || null)}
                          />
                        </label>
                      </div>

                      <button
                        type="submit"
                        disabled={savingReply}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{savingReply ? 'Sending...' : 'Send Reply & Notify'}</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: STUDENT FEEDBACK & RATINGS ANALYTICS */}
      {section === 'feedback' && (
        <div className="space-y-5">
          {feedbackAnalytics && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Average Rating */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    Average Overall Rating
                  </p>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-3xl font-black text-slate-900 dark:text-white">
                      {feedbackAnalytics.overallReviewCount > 0
                        ? feedbackAnalytics.averageRating.toFixed(2)
                        : '—'}
                    </span>
                    <span className="text-xs text-slate-500">/ 5.0</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Based on {feedbackAnalytics.overallReviewCount} unique student review(s)
                  </p>
                </div>
                <Star className="w-10 h-10 text-amber-400 fill-amber-400" />
              </div>

              {/* Distribution Bars */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
                  <BarChart3 className="w-3.5 h-3.5" /> Rating Distribution
                </p>
                {[5, 4, 3, 2, 1].map((stars) => {
                  const count = feedbackAnalytics.ratingDistribution[stars] || 0;
                  const pct =
                    feedbackAnalytics.overallReviewCount > 0
                      ? Math.round((count / feedbackAnalytics.overallReviewCount) * 100)
                      : 0;
                  return (
                    <div key={stars} className="flex items-center gap-2 text-[11px]">
                      <span className="w-8 font-bold">{stars}★</span>
                      <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-amber-400 rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-8 text-right text-slate-500">{count}</span>
                    </div>
                  );
                })}
              </div>

              {/* Feature Requests & Top Modules */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-indigo-500" /> Breakdown
                </p>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Feature Suggestions: <strong>{feedbackAnalytics.featureRequestsCount}</strong> · Module Feedback:{' '}
                  <strong>{feedbackAnalytics.moduleFeedbackCount}</strong>
                </p>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Top Modules:{' '}
                  {feedbackAnalytics.topFeedbackModules.length > 0
                    ? feedbackAnalytics.topFeedbackModules
                        .slice(0, 3)
                        .map((m) => `${m.name} (${m.count})`)
                        .join(', ')
                    : 'No submissions yet'}
                </div>
              </div>
            </div>
          )}

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
            <input
              type="text"
              value={fbSearch}
              onChange={(e) => setFbSearch(e.target.value)}
              placeholder="Search student feedback or suggestions..."
              className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
            />
            <select
              value={fbTypeFilter}
              onChange={(e) => setFbTypeFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
            >
              <option value="all">All Types</option>
              <option value="overall_review">Overall Reviews</option>
              <option value="feature_request">Feature Requests</option>
              <option value="module_feedback">Module Feedback</option>
            </select>
            <button
              onClick={loadFeedback}
              className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold"
            >
              {feedbackLoading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>

          {/* Feedback Items */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {feedbackList.length === 0 ? (
              <div className="col-span-full py-10 text-center text-xs text-slate-500 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
                No feedback submissions found.
              </div>
            ) : (
              feedbackList.map((fb) => {
                const edit = fbEdits[fb.id] || {
                  adminStatus: fb.adminStatus || 'New',
                  adminNote: fb.adminNote || ''
                };
                return (
                  <div
                    key={fb.id}
                    className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        {fb.feedbackType.replace('_', ' ')} · {fb.relatedModule}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
                        {fb.allowPublicShowcase ? 'Showcase Consented' : 'Private'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-slate-900 dark:text-white">
                        {fb.userName} {fb.title ? `· ${fb.title}` : ''}
                      </p>
                      {typeof fb.rating === 'number' && (
                        <span className="text-xs font-black text-amber-500">{fb.rating} / 5 ★</span>
                      )}
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {fb.comment}
                    </p>

                    {fb.attachment?.fileKey && (
                      <AdminPrivateScreenshot
                        fileKey={fb.attachment.fileKey}
                        alt={fb.attachment.originalName || 'Feedback attachment'}
                      />
                    )}

                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
                      <select
                        value={edit.adminStatus}
                        onChange={(e) =>
                          setFbEdits((prev) => ({
                            ...prev,
                            [fb.id]: { ...edit, adminStatus: e.target.value }
                          }))
                        }
                        className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px]"
                      >
                        <option value="New">New</option>
                        <option value="Reviewed">Reviewed</option>
                        <option value="Planned">Planned</option>
                        <option value="Completed">Completed</option>
                      </select>
                      <input
                        type="text"
                        value={edit.adminNote}
                        onChange={(e) =>
                          setFbEdits((prev) => ({
                            ...prev,
                            [fb.id]: { ...edit, adminNote: e.target.value }
                          }))
                        }
                        placeholder="Optional admin note visible to student..."
                        className="flex-1 min-w-[140px] px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px]"
                      />
                      <button
                        onClick={() => handleSaveFeedbackReview(fb.id)}
                        className="px-3 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-bold"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
