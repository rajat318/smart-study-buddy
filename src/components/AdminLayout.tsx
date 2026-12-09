import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  BookOpen,
  Code2,
  Cpu,
  FileText,
  GraduationCap,
  History,
  LifeBuoy,
  LogOut,
  Menu,
  Moon,
  ScrollText,
  ShieldCheck,
  Sun,
  Users,
  Video,
  X,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { AdminAuditLog, User } from '../types';
import { AdminAcademicManager } from './AdminAcademicManager';
import { AdminContentManager } from './AdminContentManager';
import { AdminCurriculumEditor } from './AdminCurriculumEditor';
import { AdminDirectoryPanel } from './AdminDirectoryPanel';
import { AdminGovernancePanel } from './AdminGovernancePanel';
import { AdminNotesManager } from './AdminNotesManager';
import { AdminPyqManager } from './AdminPyqManager';
import { AdminSupportManager } from './AdminSupportManager';
import { AdminStudentsPanel } from './AdminStudentsPanel';

type AdminTab =
  | 'overview'
  | 'ai-monitoring'
  | 'audit-logs'
  | 'academic'
  | 'curriculum'
  | 'notes'
  | 'pyqs'
  | 'resources'
  | 'coding-internships'
  | 'students'
  | 'support';

interface AnalyticsPayload {
  students: number;
  activeStudents?: number;
  suspendedStudents?: number;
  degrees: number;
  specializations?: number;
  courses: number;
  pdfs: number;
  notes?: number;
  pyqs: number;
  resources: number;
  problems?: number;
  internships?: number;
  roadmaps?: number;
  aiUsage?: {
    total: number;
    successful: number;
    failed: number;
    rateLimited: number;
  };
  recentStudents?: User[];
  recentActivity?: AdminAuditLog[];
}

const getAuthHeaders = (): HeadersInit => {
  try {
    const token = JSON.parse(localStorage.getItem('smart-study-buddy-user') || '{}').token || '';
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch {
    return {};
  }
};

export const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [analytics, setAnalytics] = useState<AnalyticsPayload | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [analyticsError, setAnalyticsError] = useState('');

  const [adminUser] = useState<User | null>(() => {
    try {
      const raw = localStorage.getItem('smart-study-buddy-user');
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  });

  const loadAnalytics = useCallback(async () => {
    setAnalyticsLoading(true);
    setAnalyticsError('');
    try {
      const res = await fetch('/api/admin/analytics', { headers: getAuthHeaders() });
      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem('smart-study-buddy-user');
        navigate('/admin');
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load analytics.');
      setAnalytics(data as AnalyticsPayload);
    } catch (err: unknown) {
      setAnalyticsError(err instanceof Error ? err.message : 'Unable to fetch analytics.');
    } finally {
      setAnalyticsLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    if (!adminUser || adminUser.role !== 'admin') {
      navigate('/admin');
      return;
    }
    loadAnalytics();
  }, [adminUser, navigate, loadAnalytics]);

  const handleLogout = () => {
    localStorage.removeItem('smart-study-buddy-user');
    navigate('/admin/login');
  };

  const navGroups: {
    heading: string;
    items: { id: AdminTab; label: string; icon: React.ReactNode }[];
  }[] = [
    {
      heading: 'Operations',
      items: [
        { id: 'overview', label: 'Dashboard Overview', icon: <BarChart3 className="w-4 h-4" /> },
        { id: 'ai-monitoring', label: 'AI Monitoring', icon: <Cpu className="w-4 h-4" /> },
        { id: 'audit-logs', label: 'Audit Logs', icon: <History className="w-4 h-4" /> },
      ],
    },
    {
      heading: 'Academics',
      items: [
        { id: 'academic', label: 'Degrees & Roadmaps', icon: <GraduationCap className="w-4 h-4" /> },
        { id: 'curriculum', label: 'Subjects & Modules', icon: <BookOpen className="w-4 h-4" /> },
      ],
    },
    {
      heading: 'Content Library',
      items: [
        { id: 'notes', label: 'PDF Notes', icon: <FileText className="w-4 h-4" /> },
        { id: 'pyqs', label: 'PYQ Papers', icon: <ScrollText className="w-4 h-4" /> },
        { id: 'resources', label: 'Resources', icon: <Video className="w-4 h-4" /> },
        { id: 'coding-internships', label: 'Coding Problems', icon: <Code2 className="w-4 h-4" /> },
      ],
    },
    {
      heading: 'Users & Support',
      items: [
        { id: 'students', label: 'Student Directory', icon: <Users className="w-4 h-4" /> },
        { id: 'support', label: 'Support & Feedback', icon: <LifeBuoy className="w-4 h-4" /> },
      ],
    },
  ];

  const selectTab = (id: AdminTab) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
    if (id === 'overview') {
      loadAnalytics();
    }
  };

  const statCards = [
    {
      label: 'Registered Students',
      value: analytics?.students ?? 0,
      hint: `${analytics?.activeStudents ?? 0} active • ${analytics?.suspendedStudents ?? 0} suspended`,
      color: 'text-indigo-600 dark:text-indigo-400',
    },
    {
      label: 'Degree Programs',
      value: analytics?.degrees ?? 0,
      hint: `${analytics?.specializations ?? 0} specializations`,
      color: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'Subjects & Modules',
      value: analytics?.courses ?? 0,
      hint: `${analytics?.roadmaps ?? 0} career roadmaps`,
      color: 'text-blue-600 dark:text-blue-400',
    },
    {
      label: 'PDF Notes',
      value: analytics?.pdfs ?? 0,
      hint: `${analytics?.notes ?? 0} curriculum notes`,
      color: 'text-violet-600 dark:text-violet-400',
    },
    {
      label: 'PYQ Papers',
      value: analytics?.pyqs ?? 0,
      hint: 'Verified question papers',
      color: 'text-amber-600 dark:text-amber-400',
    },
    {
      label: 'Learning Resources',
      value: analytics?.resources ?? 0,
      hint: 'Playlists, books & docs',
      color: 'text-cyan-600 dark:text-cyan-400',
    },
    {
      label: 'Coding Problems',
      value: analytics?.problems ?? 0,
      hint: 'Coding Arena bank',
      color: 'text-pink-600 dark:text-pink-400',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-4 lg:px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
            aria-label="Toggle admin menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
              Smart Study Buddy Admin
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Centralized MongoDB Academic & Platform Control
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-700"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <div className="hidden sm:block text-right pr-2 border-r border-slate-200 dark:border-slate-700">
            <div className="text-xs font-bold text-slate-800 dark:text-slate-200">{adminUser?.name || 'Admin'}</div>
            <div className="text-[11px] text-slate-500">{adminUser?.email}</div>
          </div>

          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-xs font-bold hover:bg-rose-100 dark:hover:bg-rose-900/60"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        {/* Sidebar */}
        <aside
          className={`${
            mobileMenuOpen ? 'fixed inset-y-0 left-0 z-50 w-64 pt-16 block' : 'hidden'
          } lg:static lg:block lg:w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-4 overflow-y-auto`}
        >
          <nav className="space-y-6">
            {navGroups.map((group) => (
              <div key={group.heading}>
                <div className="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {group.heading}
                </div>
                <div className="space-y-1">
                  {group.items.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => selectTab(item.id)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold transition-colors ${
                        activeTab === item.id
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </nav>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Platform Analytics Overview</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Real-time counts directly aggregated from MongoDB collections.
                  </p>
                </div>
                <button
                  onClick={loadAnalytics}
                  className="self-start sm:self-auto px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Refresh Metrics
                </button>
              </div>

              {analyticsError && (
                <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-sm">
                  {analyticsError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((card) => (
                  <div
                    key={card.label}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm"
                  >
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{card.label}</p>
                    <p className={`mt-2 text-3xl font-extrabold ${card.color}`}>
                      {analyticsLoading ? '—' : card.value}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{card.hint}</p>
                  </div>
                ))}
              </div>

              {/* AI Feature Telemetry Summary */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-indigo-600" />
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      AI Operational Telemetry (MongoDB)
                    </h3>
                  </div>
                  <button
                    onClick={() => selectTab('ai-monitoring')}
                    className="text-xs font-semibold text-indigo-600 hover:underline self-start sm:self-auto"
                  >
                    Open Detailed AI Monitoring →
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                    <div className="text-xs text-slate-500">Total Requests</div>
                    <div className="text-xl font-bold mt-1">{analytics?.aiUsage?.total ?? 0}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
                    <div className="text-xs text-emerald-700 dark:text-emerald-300">Successful</div>
                    <div className="text-xl font-bold text-emerald-700 dark:text-emerald-300 mt-1">
                      {analytics?.aiUsage?.successful ?? 0}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30">
                    <div className="text-xs text-rose-700 dark:text-rose-300">Failed</div>
                    <div className="text-xl font-bold text-rose-700 dark:text-rose-300 mt-1">
                      {analytics?.aiUsage?.failed ?? 0}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30">
                    <div className="text-xs text-amber-700 dark:text-amber-300">Rate Limited</div>
                    <div className="text-xl font-bold text-amber-700 dark:text-amber-300 mt-1">
                      {analytics?.aiUsage?.rateLimited ?? 0}
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Registrations & Audit Activity */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
                  <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <h3 className="font-bold text-slate-900 dark:text-slate-100">Recent Student Registrations</h3>
                    <button
                      onClick={() => selectTab('students')}
                      className="text-xs font-semibold text-indigo-600 hover:underline"
                    >
                      View All →
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {(analytics?.recentStudents || []).length === 0 ? (
                      <div className="p-6 text-sm text-slate-500 text-center">No registered students yet.</div>
                    ) : (
                      (analytics?.recentStudents || []).map((st) => (
                        <div key={st.id} className="px-5 py-3 flex items-center justify-between text-sm">
                          <div>
                            <div className="font-semibold text-slate-800 dark:text-slate-200">{st.name}</div>
                            <div className="text-xs text-slate-500">
                              {st.email} • {(st.degreeId || 'btech').toUpperCase()} Sem {st.semester || 1}
                            </div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                              st.status === 'suspended'
                                ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                                : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            }`}
                          >
                            {st.status || 'active'}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
                  <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <h3 className="font-bold text-slate-900 dark:text-slate-100">Recent Admin Audit Activity</h3>
                    <button
                      onClick={() => selectTab('audit-logs')}
                      className="text-xs font-semibold text-indigo-600 hover:underline"
                    >
                      View Audit Log →
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {(analytics?.recentActivity || []).length === 0 ? (
                      <div className="p-6 text-sm text-slate-500 text-center">No recent audit logs yet.</div>
                    ) : (
                      (analytics?.recentActivity || []).map((ev) => (
                        <div key={ev.id} className="px-5 py-3 flex items-center justify-between text-sm gap-3">
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                              {ev.action} • {ev.targetLabel}
                            </div>
                            <div className="text-xs text-slate-500 truncate">
                              {ev.adminEmail} • {new Date(ev.createdAt).toLocaleString()}
                            </div>
                          </div>
                          <span className="shrink-0 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold uppercase text-slate-500">
                            {ev.entityType}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'ai-monitoring' && <AdminGovernancePanel mode="ai-monitoring" />}
          {activeTab === 'audit-logs' && <AdminGovernancePanel mode="audit-logs" />}
          {activeTab === 'academic' && <AdminAcademicManager initialTab="degrees" />}
          {activeTab === 'curriculum' && <AdminCurriculumEditor />}
          {activeTab === 'notes' && <AdminNotesManager />}
          {activeTab === 'pyqs' && <AdminPyqManager />}
          {activeTab === 'resources' && <AdminDirectoryPanel kind="resources" />}
          {activeTab === 'coding-internships' && <AdminContentManager onChanged={loadAnalytics} />}
          {activeTab === 'students' && <AdminStudentsPanel />}
          {activeTab === 'support' && <AdminSupportManager />}
        </main>
      </div>
    </div>
  );
};
