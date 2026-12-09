import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Bell, CheckCheck, MessageSquare, CheckCircle2, AlertCircle } from 'lucide-react';
import { StudentNotification, User } from '../types';

interface NotificationBellProps {
  user: User;
  refreshSignal?: number;
  onOpenSupportTicket: (ticketId?: string) => void;
}

export const NotificationBell: React.FC<NotificationBellProps> = ({
  user,
  refreshSignal = 0,
  onOpenSupportTicket
}) => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<StudentNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const getToken = () =>
    user?.token || JSON.parse(localStorage.getItem('smart-study-buddy-user') || 'null')?.token || '';

  const fetchNotifications = useCallback(async () => {
    const token = getToken();
    if (!token || user.role === 'admin') return;
    try {
      const res = await fetch('/api/notifications?limit=20', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) return;
      const data = await res.json();
      setNotifications(Array.isArray(data.notifications) ? data.notifications : []);
      setUnreadCount(Number(data.unreadCount) || 0);
    } catch {
      // Non-blocking notification fetch
    }
  }, [user]);

  useEffect(() => {
    fetchNotifications();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchNotifications();
      }
    }, 60000);
    return () => window.clearInterval(timer);
  }, [fetchNotifications, refreshSignal]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const handleToggle = async () => {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (nextOpen) {
      setLoading(true);
      await fetchNotifications();
      setLoading(false);
    }
  };

  const handleMarkReadAndOpen = async (item: StudentNotification) => {
    const token = getToken();
    if (!item.isRead && token) {
      try {
        const res = await fetch(`/api/notifications/${encodeURIComponent(item.id)}/read`, {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setNotifications((prev) =>
            prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n))
          );
          setUnreadCount(Number(data.unreadCount) || 0);
        }
      } catch {
        // ignore
      }
    }
    setOpen(false);
    onOpenSupportTicket(item.ticketId);
  };

  const handleMarkAllRead = async () => {
    const token = getToken();
    if (!token || unreadCount === 0) return;
    try {
      const res = await fetch('/api/notifications/read-all', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
        setUnreadCount(0);
      }
    } catch {
      // ignore
    }
  };

  if (!user || user.role === 'admin') return null;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={handleToggle}
        className="relative p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/80 transition-all shadow-2xs active:scale-95"
        aria-label={`Support notifications (${unreadCount} unread)`}
        title="Support Notifications"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center shadow-xs">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-black text-slate-900 dark:text-white">
                Support Notifications
              </h3>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                {unreadCount > 0 ? `${unreadCount} unread update(s)` : 'All caught up'}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Mark all read</span>
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {loading && notifications.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">Loading...</div>
            ) : notifications.length === 0 ? (
              <div className="p-6 text-center space-y-1">
                <Bell className="w-6 h-6 text-slate-300 dark:text-slate-600 mx-auto" />
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  No support updates yet
                </p>
                <p className="text-[11px] text-slate-400">
                  Admin replies and ticket status changes appear here.
                </p>
              </div>
            ) : (
              notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => handleMarkReadAndOpen(n)}
                  className={`w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors flex items-start gap-2.5 ${
                    !n.isRead ? 'bg-indigo-50/50 dark:bg-indigo-950/25' : ''
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {n.type === 'ticket_resolved' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    ) : n.type === 'ticket_followup' ? (
                      <AlertCircle className="w-4 h-4 text-amber-500" />
                    ) : (
                      <MessageSquare className="w-4 h-4 text-indigo-500" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {n.title}
                      </p>
                      {!n.isRead && (
                        <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2 mt-0.5">
                      {n.message}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
