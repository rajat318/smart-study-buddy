import React, { useState, useEffect, useCallback } from 'react';
import {
  LifeBuoy,
  Bug,
  Lightbulb,
  Star,
  Ticket,
  HelpCircle,
  Send,
  Paperclip,
  ShieldAlert,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Lock,
  Image as ImageIcon,
  X
} from 'lucide-react';
import {
  User,
  Degree,
  SupportTicket,
  SupportMessage,
  SupportTicketCategory,
  SupportTicketStatus,
  StudentFeedback,
  FeedbackType
} from '../types';

interface HelpFeedbackHubProps {
  user: User | null;
  selectedDegree: Degree;
  activeSemester: number;
  onOpenAuth: () => void;
  initialSubTab?: 'support' | 'report' | 'feedback' | 'tickets' | 'faq';
  initialTicketId?: string | null;
  onClearInitialTicket?: () => void;
  onNotificationsChanged?: () => void;
}

const SUPPORT_CATEGORIES: SupportTicketCategory[] = [
  'Technical issue',
  'Login or account issue',
  'Academic content issue',
  'AI-related issue',
  'PDF or PYQ issue',
  'Feature request',
  'General support'
];

const APP_MODULES = [
  'General Platform',
  'Curriculum & Subjects',
  'Coding & Practice Arena',
  'Notes & PDF Hub',
  'Previous Year Papers',
  'Adaptive AI Quiz Engine',
  'AI Academic Mentor & Tutor',
  'Learning Resources',
  'Focus Pomodoro',
  'Study To-Do Tracker',
  'Career Roadmaps',
  'Internship & Career Guidance',
  'AI Study Schedule',
  'Progress & Streak',
  'Account / Login'
];

const FAQ_ITEMS = [
  {
    q: 'How is Human Support different from the AI Academic Mentor?',
    a: 'The AI Academic Mentor helps you learn concepts, solve doubts, and prepare for exams. This Help & Feedback Center sends tickets directly to platform administrators for technical bugs, account help, broken PDFs/PYQs, or feature ideas.'
  },
  {
    q: 'How do I report an incorrect PDF note, missing subject, or PYQ issue?',
    a: 'Use the Contact Support / Report a Problem form with the "PDF or PYQ issue" or "Academic content issue" category, choose the module, and describe the subject code and semester so an administrator can inspect it.'
  },
  {
    q: 'Who can see my support tickets, screenshots, and reviews?',
    a: 'Your support tickets and uploaded screenshots are strictly private to you and authorized platform administrators. Overall reviews and feedback remain private by default unless you explicitly opt in.'
  },
  {
    q: 'Can I update my star rating or reopen a resolved ticket later?',
    a: 'Yes. Updating your overall app rating replaces your existing review rather than creating duplicate counts. If an issue returns on a Resolved or Closed ticket, open it under My Support Tickets and click Reopen Ticket.'
  },
  {
    q: 'Why does Coding Arena sometimes show that execution is unavailable?',
    a: 'Untrusted code is never executed directly on the web server. Execution requires an external isolated sandbox provider. When the configured sandbox endpoint is offline or rate-limited, execution buttons pause safely.'
  },
  {
    q: 'Are my To-Do tasks, Pomodoro sessions, and quiz results saved permanently?',
    a: 'Yes, when signed in to your student account, your tasks, focus sessions, PYQ contributions, and support tickets are stored in MongoDB linked to your authenticated user profile.'
  }
];

const statusBadgeClass = (status: SupportTicketStatus) => {
  switch (status) {
    case 'Open':
      return 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800';
    case 'In Progress':
      return 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800';
    case 'Awaiting Student Response':
      return 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800';
    case 'Resolved':
      return 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
    case 'Closed':
      return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700';
  }
};

const AuthPrivateImage: React.FC<{ fileKey: string; token?: string; alt: string }> = ({
  fileKey,
  token,
  alt
}) => {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;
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
        createdUrl = URL.createObjectURL(blob);
        setBlobUrl(createdUrl);
      })
      .catch(() => {
        if (active) setError(true);
      });

    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [fileKey, token]);

  if (error) {
    return (
      <div className="text-[11px] text-slate-500 dark:text-slate-400 italic flex items-center gap-1 mt-2">
        <Lock className="w-3.5 h-3.5" /> Screenshot unavailable
      </div>
    );
  }
  if (!blobUrl) {
    return (
      <div className="mt-2 h-24 w-40 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse flex items-center justify-center text-[11px] text-slate-400">
        Loading image...
      </div>
    );
  }
  return (
    <a
      href={blobUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-2 inline-block group relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 max-w-xs"
    >
      <img src={blobUrl} alt={alt} className="max-h-44 object-contain bg-slate-50 dark:bg-slate-950" />
      <span className="block px-2 py-1 text-[10px] font-medium text-slate-500 dark:text-slate-400 bg-white/90 dark:bg-slate-900/90">
        Open full screenshot
      </span>
    </a>
  );
};

export const HelpFeedbackHub: React.FC<HelpFeedbackHubProps> = ({
  user,
  selectedDegree,
  activeSemester,
  onOpenAuth,
  initialSubTab = 'support',
  initialTicketId,
  onClearInitialTicket,
  onNotificationsChanged
}) => {
  const [subTab, setSubTab] = useState<'support' | 'report' | 'feedback' | 'tickets' | 'faq'>(
    initialTicketId ? 'tickets' : initialSubTab
  );

  // Ticket Form State
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<SupportTicketCategory>(
    initialSubTab === 'report' ? 'Technical issue' : 'General support'
  );
  const [relatedModule, setRelatedModule] = useState('General Platform');
  const [description, setDescription] = useState('');
  const [ticketScreenshot, setTicketScreenshot] = useState<File | null>(null);
  const [submittingTicket, setSubmittingTicket] = useState(false);
  const [ticketBanner, setTicketBanner] = useState<{ type: 'success' | 'error'; text: string; ticketNumber?: string } | null>(null);

  // Tickets List & Conversation State
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [ticketsLoading, setTicketsLoading] = useState(false);
  const [ticketStatusFilter, setTicketStatusFilter] = useState<string>('all');
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [threadLoading, setThreadLoading] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [replyScreenshot, setReplyScreenshot] = useState<File | null>(null);
  const [sendingReply, setSendingReply] = useState(false);
  const [reopening, setReopening] = useState(false);

  // Reviews & Feedback State
  const [overallRating, setOverallRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [overallComment, setOverallComment] = useState('');
  const [allowPublicShowcase, setAllowPublicShowcase] = useState(false);
  const [existingOverallReview, setExistingOverallReview] = useState<StudentFeedback | null>(null);
  const [submittingReview, setSubmittingReview] = useState(false);

  const [fbMode, setFbMode] = useState<Exclude<FeedbackType, 'overall_review'>>('feature_request');
  const [fbTitle, setFbTitle] = useState('');
  const [fbModule, setFbModule] = useState('General Platform');
  const [fbRating, setFbRating] = useState<number>(0);
  const [fbComment, setFbComment] = useState('');
  const [fbScreenshot, setFbScreenshot] = useState<File | null>(null);
  const [submittingFb, setSubmittingFb] = useState(false);
  const [feedbackHistory, setFeedbackHistory] = useState<StudentFeedback[]>([]);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // FAQ State
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const getToken = () =>
    user?.token || JSON.parse(localStorage.getItem('smart-study-buddy-user') || 'null')?.token || '';

  const loadTickets = useCallback(async () => {
    const token = getToken();
    if (!token) return;
    setTicketsLoading(true);
    try {
      const qs = ticketStatusFilter !== 'all' ? `?status=${encodeURIComponent(ticketStatusFilter)}` : '';
      const res = await fetch(`/api/support/tickets${qs}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to load support tickets');
      const data = await res.json();
      setTickets(Array.isArray(data.tickets) ? data.tickets : []);
    } catch {
      // keep existing list
    } finally {
      setTicketsLoading(false);
    }
  }, [ticketStatusFilter, user]);

  const loadTicketThread = useCallback(async (ticketId: string) => {
    const token = getToken();
    if (!token || !ticketId) return;
    setThreadLoading(true);
    try {
      const res = await fetch(`/api/support/tickets/${encodeURIComponent(ticketId)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.ticket) {
        setSelectedTicket(data.ticket);
        setMessages(Array.isArray(data.messages) ? data.messages : []);
      }
    } catch {
      // ignore transient error
    } finally {
      setThreadLoading(false);
    }
  }, [user]);

  const loadMyFeedback = useCallback(async () => {
    const token = getToken();
    if (!token) return;
    setFeedbackLoading(true);
    try {
      const res = await fetch('/api/feedback/my', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) return;
      const data = await res.json();
      setFeedbackHistory(Array.isArray(data.items) ? data.items : []);
      if (data.overallReview) {
        setExistingOverallReview(data.overallReview);
        setOverallRating(Number(data.overallReview.rating || 0));
        setOverallComment(data.overallReview.comment || '');
        setAllowPublicShowcase(Boolean(data.overallReview.allowPublicShowcase));
      }
    } finally {
      setFeedbackLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadTickets();
      loadMyFeedback();
    }
  }, [user, loadTickets, loadMyFeedback]);

  useEffect(() => {
    if (initialTicketId && user) {
      setSubTab('tickets');
      loadTicketThread(initialTicketId);
      onClearInitialTicket?.();
    }
  }, [initialTicketId, user, loadTicketThread, onClearInitialTicket]);

  const validateClientImage = (file: File | null): string | null => {
    if (!file) return null;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      return 'Only PNG, JPEG, or WebP screenshots are accepted.';
    }
    if (file.size > 5 * 1024 * 1024) {
      return 'Screenshot size must be 5 MB or less.';
    }
    return null;
  };

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onOpenAuth();
      return;
    }
    const imgErr = validateClientImage(ticketScreenshot);
    if (imgErr) {
      setTicketBanner({ type: 'error', text: imgErr });
      return;
    }

    setSubmittingTicket(true);
    setTicketBanner(null);
    try {
      const form = new FormData();
      form.append('subject', subject.trim());
      form.append('category', category);
      form.append('relatedModule', relatedModule);
      form.append('description', description.trim());
      if (ticketScreenshot) {
        form.append('screenshot', ticketScreenshot);
      }

      const res = await fetch('/api/support/tickets', {
        method: 'POST',
        headers: { Authorization: `Bearer ${getToken()}` },
        body: form
      });
      const data = await res.json();
      if (!res.ok) {
        setTicketBanner({ type: 'error', text: data.error || 'Could not submit your support ticket.' });
        return;
      }

      setSubject('');
      setDescription('');
      setTicketScreenshot(null);
      setTicketBanner({
        type: 'success',
        text: `Support ticket ${data.ticket.ticketNumber} created successfully. Our team will review it soon.`,
        ticketNumber: data.ticket.ticketNumber
      });
      await loadTickets();
      setSelectedTicket(data.ticket);
      await loadTicketThread(data.ticket.id);
    } catch {
      setTicketBanner({ type: 'error', text: 'Network error while submitting support ticket.' });
    } finally {
      setSubmittingTicket(false);
    }
  };

  const handleSendFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;
    const imgErr = validateClientImage(replyScreenshot);
    if (imgErr) {
      setTicketBanner({ type: 'error', text: imgErr });
      return;
    }

    setSendingReply(true);
    try {
      const form = new FormData();
      form.append('message', replyText.trim());
      if (replyScreenshot) form.append('screenshot', replyScreenshot);

      const res = await fetch(`/api/support/tickets/${encodeURIComponent(selectedTicket.id)}/messages`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${getToken()}` },
        body: form
      });
      const data = await res.json();
      if (res.ok) {
        setReplyText('');
        setReplyScreenshot(null);
        setSelectedTicket(data.ticket);
        setMessages((prev) => [...prev, data.message]);
        loadTickets();
        onNotificationsChanged?.();
      } else {
        setTicketBanner({ type: 'error', text: data.error || 'Could not send reply.' });
      }
    } finally {
      setSendingReply(false);
    }
  };

  const handleReopenTicket = async () => {
    if (!selectedTicket) return;
    setReopening(true);
    try {
      const res = await fetch(`/api/support/tickets/${encodeURIComponent(selectedTicket.id)}/reopen`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`
        },
        body: JSON.stringify({ reason: 'Student reopened this ticket for additional follow-up.' })
      });
      const data = await res.json();
      if (res.ok) {
        setSelectedTicket(data.ticket);
        if (data.message) setMessages((prev) => [...prev, data.message]);
        loadTickets();
      }
    } finally {
      setReopening(false);
    }
  };

  const handleSubmitOverallReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onOpenAuth();
      return;
    }
    if (overallRating < 1 || overallRating > 5) {
      setFeedbackBanner({ type: 'error', text: 'Please select a star rating between 1 and 5.' });
      return;
    }
    setSubmittingReview(true);
    setFeedbackBanner(null);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`
        },
        body: JSON.stringify({
          feedbackType: 'overall_review',
          rating: overallRating,
          relatedModule: 'Overall Platform',
          comment: overallComment.trim(),
          allowPublicShowcase
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedbackBanner({ type: 'error', text: data.error || 'Could not save review.' });
        return;
      }
      setFeedbackBanner({
        type: 'success',
        text: data.updatedExisting
          ? 'Your overall review has been updated without duplicating statistics.'
          : 'Thank you! Your experience rating has been recorded.'
      });
      await loadMyFeedback();
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleSubmitSuggestionOrModuleFb = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onOpenAuth();
      return;
    }
    const imgErr = validateClientImage(fbScreenshot);
    if (imgErr) {
      setFeedbackBanner({ type: 'error', text: imgErr });
      return;
    }
    setSubmittingFb(true);
    setFeedbackBanner(null);
    try {
      const form = new FormData();
      form.append('feedbackType', fbMode);
      if (fbTitle.trim()) form.append('title', fbTitle.trim());
      form.append('relatedModule', fbModule);
      if (fbRating >= 1 && fbRating <= 5) form.append('rating', String(fbRating));
      form.append('comment', fbComment.trim());
      form.append('allowPublicShowcase', 'false');
      if (fbScreenshot) form.append('screenshot', fbScreenshot);

      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { Authorization: `Bearer ${getToken()}` },
        body: form
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedbackBanner({ type: 'error', text: data.error || 'Could not submit feedback.' });
        return;
      }
      setFbTitle('');
      setFbComment('');
      setFbRating(0);
      setFbScreenshot(null);
      setFeedbackBanner({
        type: 'success',
        text: fbMode === 'feature_request' ? 'Feature suggestion received!' : 'Module feedback submitted!'
      });
      await loadMyFeedback();
    } finally {
      setSubmittingFb(false);
    }
  };

  const openPresetTab = (mode: 'support' | 'report' | 'feedback' | 'tickets' | 'faq') => {
    setSubTab(mode);
    setTicketBanner(null);
    if (mode === 'report') {
      setCategory('Technical issue');
    } else if (mode === 'support') {
      setCategory('General support');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/80 dark:border-indigo-800 flex items-center justify-center shrink-0">
              <LifeBuoy className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Help, Support & Feedback Center
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                Get human support for technical or academic issues, track ticket replies, suggest features, or rate Smart Study Buddy ({selectedDegree.shortName} · Sem {activeSemester}).
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-600 dark:text-slate-300 shrink-0">
            <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Private Human Support Queue</span>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
          {[
            { id: 'support' as const, label: 'Contact Support', icon: LifeBuoy },
            { id: 'report' as const, label: 'Report a Problem', icon: Bug },
            { id: 'tickets' as const, label: `My Support Tickets (${tickets.length})`, icon: Ticket },
            { id: 'feedback' as const, label: 'Rate & Suggest Features', icon: Star },
            { id: 'faq' as const, label: 'FAQ', icon: HelpCircle }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => openPresetTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  active
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Auth Gate for Student-Owned Actions (FAQ stays open to guests) */}
      {!user && subTab !== 'faq' && (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-black text-slate-900 dark:text-white">
            Sign in to submit tickets or feedback
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Support tickets, admin replies, private screenshots, and reviews are linked strictly to your student account.
          </p>
          <button
            onClick={onOpenAuth}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all"
          >
            Sign In to Continue
          </button>
        </div>
      )}

      {/* TAB: CONTACT SUPPORT / REPORT A PROBLEM */}
      {user && (subTab === 'support' || subTab === 'report') && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleSubmitTicket}
            className="lg:col-span-2 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-4 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                {subTab === 'report' ? (
                  <>
                    <Bug className="w-5 h-5 text-rose-500" />
                    <span>Report a Technical or Content Problem</span>
                  </>
                ) : (
                  <>
                    <LifeBuoy className="w-5 h-5 text-indigo-500" />
                    <span>Need Help / Contact Support</span>
                  </>
                )}
              </h2>
            </div>

            {ticketBanner && (
              <div
                className={`p-3.5 rounded-2xl border text-xs flex items-start justify-between gap-3 ${
                  ticketBanner.type === 'success'
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                    : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
                }`}
              >
                <div className="flex items-start gap-2">
                  {ticketBanner.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="font-bold">{ticketBanner.text}</p>
                    {ticketBanner.ticketNumber && (
                      <button
                        type="button"
                        onClick={() => setSubTab('tickets')}
                        className="mt-1 underline font-bold"
                      >
                        View ticket conversation ({ticketBanner.ticketNumber})
                      </button>
                    )}
                  </div>
                </div>
                <button type="button" onClick={() => setTicketBanner(null)} aria-label="Dismiss alert">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SupportTicketCategory)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {SUPPORT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Related Module *
                </label>
                <select
                  value={relatedModule}
                  onChange={(e) => setRelatedModule(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {APP_MODULES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Subject / Short Title *
              </label>
              <input
                type="text"
                required
                minLength={4}
                maxLength={160}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Cannot preview Sem 4 OS PDF or missing subject code"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Detailed Description *
              </label>
              <textarea
                required
                minLength={12}
                maxLength={3500}
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what happened, the degree/semester, and steps to reproduce..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Privacy Warning & Optional Screenshot */}
            <div className="p-3.5 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 space-y-2.5">
              <div className="flex items-start gap-2 text-[11px] text-amber-800 dark:text-amber-300">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  <strong>Security notice:</strong> Never upload passwords, API keys, bank details, or private personal documents in screenshots or descriptions.
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800">
                  <Paperclip className="w-3.5 h-3.5" />
                  <span>{ticketScreenshot ? 'Change Screenshot' : 'Attach Screenshot (Optional)'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => setTicketScreenshot(e.target.files?.[0] || null)}
                  />
                </label>
                {ticketScreenshot && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    <ImageIcon className="w-3.5 h-3.5" />
                    {ticketScreenshot.name} ({Math.max(1, Math.round(ticketScreenshot.size / 1024))} KB)
                    <button
                      type="button"
                      onClick={() => setTicketScreenshot(null)}
                      className="text-rose-500 hover:underline ml-1"
                    >
                      Remove
                    </button>
                  </span>
                )}
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  PNG, JPEG, WebP · max 5 MB · Private to you & admins
                </span>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submittingTicket}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{submittingTicket ? 'Submitting Ticket...' : 'Submit Support Ticket'}</span>
              </button>
            </div>
          </form>

          {/* Right Help Tips Column */}
          <div className="space-y-4">
            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-3">
              <h3 className="text-sm font-black text-slate-900 dark:text-white">
                Before You Submit
              </h3>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Every ticket receives a unique reference ID (e.g. TKT-20261209-XXXX).</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>You receive an in-app bell notification whenever an admin replies or updates status.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Need help studying a subject? Use the AI Academic Mentor in the sidebar instead.</span>
                </li>
              </ul>
            </div>

            <div className="rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 p-5 space-y-2">
              <p className="text-xs font-black text-slate-800 dark:text-slate-200">
                Recent Ticket Activity
              </p>
              {tickets.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No support tickets submitted yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {tickets.slice(0, 3).map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setSubTab('tickets');
                        loadTicketThread(t.id);
                      }}
                      className="w-full text-left p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 transition-all"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                          {t.ticketNumber}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusBadgeClass(t.status)}`}>
                          {t.status}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate mt-1">
                        {t.subject}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB: MY SUPPORT TICKETS */}
      {user && subTab === 'tickets' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Ticket List */}
          <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <select
                value={ticketStatusFilter}
                onChange={(e) => setTicketStatusFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200"
              >
                <option value="all">All Statuses</option>
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Awaiting Student Response">Awaiting Student Response</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
              </select>

              <button
                onClick={loadTickets}
                className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100"
                title="Refresh Tickets"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${ticketsLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {ticketsLoading ? (
              <div className="space-y-2 py-4">
                <div className="h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
                <div className="h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
              </div>
            ) : tickets.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <Ticket className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  No support tickets found
                </p>
                <button
                  onClick={() => openPresetTab('support')}
                  className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Create your first ticket
                </button>
              </div>
            ) : (
              <div className="space-y-2 max-h-[560px] overflow-y-auto pr-1">
                {tickets.map((t) => {
                  const isSelected = selectedTicket?.id === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => loadTicketThread(t.id)}
                      className={`w-full text-left p-3.5 rounded-2xl border transition-all ${
                        isSelected
                          ? 'bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-400 dark:border-indigo-600'
                          : 'bg-slate-50/70 dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-700/80 hover:border-indigo-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[11px] font-black text-indigo-600 dark:text-indigo-400">
                          {t.ticketNumber}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusBadgeClass(t.status)}`}>
                          {t.status}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                        {t.subject}
                      </h4>
                      <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 mt-1.5">
                        <span>{t.category}</span>
                        <span>{new Date(t.lastMessageAt).toLocaleDateString()}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Ticket Conversation Detail */}
          <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 flex flex-col min-h-[420px]">
            {!selectedTicket ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-12 space-y-2">
                <Ticket className="w-9 h-9 text-slate-300 dark:text-slate-600" />
                <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  Select a ticket to inspect its conversation
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
                  View admin responses, upload follow-up screenshots, or reopen resolved tickets.
                </p>
              </div>
            ) : threadLoading ? (
              <div className="flex-1 flex items-center justify-center text-xs text-slate-500">
                Loading ticket messages...
              </div>
            ) : (
              <div className="flex-1 flex flex-col space-y-4">
                {/* Header */}
                <div className="pb-3 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-black text-indigo-600 dark:text-indigo-400">
                        {selectedTicket.ticketNumber}
                      </span>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${statusBadgeClass(selectedTicket.status)}`}>
                        {selectedTicket.status}
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        Priority: {selectedTicket.priority}
                      </span>
                    </div>
                    <h3 className="text-base font-black text-slate-900 dark:text-white mt-1">
                      {selectedTicket.subject}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {selectedTicket.category} · {selectedTicket.relatedModule} · Opened {new Date(selectedTicket.createdAt).toLocaleString()}
                    </p>
                  </div>

                  {(selectedTicket.status === 'Resolved' || selectedTicket.status === 'Closed') && (
                    <button
                      onClick={handleReopenTicket}
                      disabled={reopening}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs font-bold hover:bg-amber-100"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{reopening ? 'Reopening...' : 'Reopen Ticket'}</span>
                    </button>
                  )}
                </div>

                {/* Messages */}
                <div className="flex-1 space-y-3 max-h-[380px] overflow-y-auto pr-1">
                  {messages.map((m) => {
                    const isAdmin = m.senderRole === 'admin';
                    return (
                      <div
                        key={m.id}
                        className={`p-3.5 rounded-2xl border ${
                          isAdmin
                            ? 'bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800'
                            : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-black text-slate-900 dark:text-white">
                            {isAdmin ? 'Faculty Support Team' : m.senderName}
                          </span>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400">
                            {new Date(m.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                          {m.message}
                        </p>
                        {m.attachment?.fileKey && (
                          <AuthPrivateImage
                            fileKey={m.attachment.fileKey}
                            token={getToken()}
                            alt={m.attachment.originalName || 'Attachment'}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Reply Box */}
                {selectedTicket.status !== 'Resolved' && selectedTicket.status !== 'Closed' ? (
                  <form onSubmit={handleSendFollowUp} className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                    <textarea
                      rows={3}
                      required
                      minLength={2}
                      maxLength={3000}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Write a follow-up message or reply to support..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                        <Paperclip className="w-3.5 h-3.5" />
                        <span>{replyScreenshot ? replyScreenshot.name : 'Attach Screenshot'}</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="hidden"
                          onChange={(e) => setReplyScreenshot(e.target.files?.[0] || null)}
                        />
                      </label>

                      <button
                        type="submit"
                        disabled={sendingReply}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{sendingReply ? 'Sending...' : 'Send Reply'}</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-xs text-slate-600 dark:text-slate-400 text-center">
                    This ticket is currently <strong>{selectedTicket.status}</strong>. Click <strong>Reopen Ticket</strong> above if you need further assistance.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: RATE EXPERIENCE & SUGGEST FEATURES */}
      {user && subTab === 'feedback' && (
        <div className="space-y-6">
          {feedbackBanner && (
            <div
              className={`p-3.5 rounded-2xl border text-xs flex items-center justify-between gap-2 ${
                feedbackBanner.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                  : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
              }`}
            >
              <span className="font-bold">{feedbackBanner.text}</span>
              <button onClick={() => setFeedbackBanner(null)} aria-label="Dismiss feedback notice">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Overall Experience Review */}
            <form
              onSubmit={handleSubmitOverallReview}
              className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <Star className="w-5 h-5 text-amber-500" />
                    <span>{existingOverallReview ? 'Update Your Experience Rating' : 'Rate Your Experience'}</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {existingOverallReview
                      ? 'Updating replaces your previous overall rating so platform stats never inflate.'
                      : 'Share an honest rating of Smart Study Buddy.'}
                  </p>
                </div>
              </div>

              {/* Interactive Stars */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                  Overall Star Rating *
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = (hoverRating || overallRating) >= star;
                    return (
                      <button
                        key={star}
                        type="button"
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setOverallRating(star)}
                        aria-label={`Rate ${star} stars`}
                        className="p-1.5 rounded-xl hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-transform active:scale-95"
                      >
                        <Star
                          className={`w-7 h-7 transition-colors ${
                            active
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-300 dark:text-slate-600'
                          }`}
                        />
                      </button>
                    );
                  })}
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300 ml-2">
                    {overallRating ? `${overallRating} / 5` : 'Select rating'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Written Review *
                </label>
                <textarea
                  required
                  minLength={6}
                  maxLength={2500}
                  rows={4}
                  value={overallComment}
                  onChange={(e) => setOverallComment(e.target.value)}
                  placeholder="What helps you most in your studies, and what should we improve?"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <label className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowPublicShowcase}
                  onChange={(e) => setAllowPublicShowcase(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>
                  I consent to optionally showcasing this review without personal email/ID (kept private if unchecked).
                </span>
              </label>

              <button
                type="submit"
                disabled={submittingReview}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold"
              >
                {submittingReview
                  ? 'Saving Review...'
                  : existingOverallReview
                    ? 'Update Overall Rating'
                    : 'Submit Overall Rating'}
              </button>
            </form>

            {/* Suggest a Feature / Module Feedback */}
            <form
              onSubmit={handleSubmitSuggestionOrModuleFb}
              className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-indigo-500" />
                  <span>Suggest a Feature or Module Feedback</span>
                </h2>
              </div>

              <div className="flex gap-2">
                {[
                  { id: 'feature_request' as const, label: 'Feature Suggestion' },
                  { id: 'module_feedback' as const, label: 'Module Feedback' }
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFbMode(opt.id)}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all ${
                      fbMode === opt.id
                        ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-400 text-indigo-700 dark:text-indigo-300'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    maxLength={140}
                    value={fbTitle}
                    onChange={(e) => setFbTitle(e.target.value)}
                    placeholder={fbMode === 'feature_request' ? 'e.g., Dark mode PDF invert' : 'Short summary'}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Related Module
                  </label>
                  <select
                    value={fbModule}
                    onChange={(e) => setFbModule(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                  >
                    {APP_MODULES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {fbMode === 'module_feedback' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Module Rating (Optional)
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setFbRating(fbRating === s ? 0 : s)}
                        className="p-1"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            fbRating >= s ? 'text-amber-400 fill-amber-400' : 'text-slate-300 dark:text-slate-600'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Details *
                </label>
                <textarea
                  required
                  minLength={6}
                  maxLength={2500}
                  rows={3}
                  value={fbComment}
                  onChange={(e) => setFbComment(e.target.value)}
                  placeholder="Share your idea or module improvement suggestion..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                  <Paperclip className="w-3.5 h-3.5" />
                  <span>{fbScreenshot ? fbScreenshot.name : 'Optional Screenshot'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => setFbScreenshot(e.target.files?.[0] || null)}
                  />
                </label>
                <button
                  type="submit"
                  disabled={submittingFb}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold"
                >
                  {submittingFb ? 'Submitting...' : fbMode === 'feature_request' ? 'Submit Suggestion' : 'Send Feedback'}
                </button>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                Privacy notice: Never upload passwords, API keys, or personal contact numbers.
              </p>
            </form>
          </div>

          {/* Feedback Submission History */}
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-3">
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              My Feedback & Suggestion History ({feedbackHistory.length})
            </h3>
            {feedbackLoading ? (
              <div className="h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
            ) : feedbackHistory.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                You have not submitted any ratings, module feedback, or suggestions yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {feedbackHistory.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        {item.feedbackType.replace('_', ' ')} · {item.relatedModule}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                        {item.adminStatus || 'New'}
                      </span>
                    </div>
                    {item.title && (
                      <p className="text-xs font-bold text-slate-900 dark:text-white">{item.title}</p>
                    )}
                    {typeof item.rating === 'number' && (
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              item.rating! >= s ? 'text-amber-400 fill-amber-400' : 'text-slate-300 dark:text-slate-600'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                    <p className="text-xs text-slate-600 dark:text-slate-300">{item.comment}</p>
                    {item.adminNote && (
                      <p className="text-[11px] text-indigo-700 dark:text-indigo-300 bg-indigo-50/70 dark:bg-indigo-950/40 px-2.5 py-1.5 rounded-xl">
                        <strong>Admin note:</strong> {item.adminNote}
                      </p>
                    )}
                    <div className="text-[10px] text-slate-400 flex items-center justify-between pt-1">
                      <span>{item.allowPublicShowcase ? 'Public opt-in enabled' : 'Private'}</span>
                      <span>{new Date(item.updatedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: FAQ */}
      {subTab === 'faq' && (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-3">
          <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2 mb-2">
            <HelpCircle className="w-5 h-5 text-indigo-500" />
            <span>Frequently Asked Questions</span>
          </h2>
          {FAQ_ITEMS.map((item, idx) => {
            const open = openFaqIdx === idx;
            return (
              <div
                key={item.q}
                className="rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(open ? null : idx)}
                  className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-800/50 hover:bg-slate-100/80 dark:hover:bg-slate-800"
                >
                  <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                    {item.q}
                  </span>
                  {open ? (
                    <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                  )}
                </button>
                {open && (
                  <div className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-white dark:bg-slate-900">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
