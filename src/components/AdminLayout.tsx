import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  FileArchive,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  Users,
  X
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { AdminCurriculumEditor } from './AdminCurriculumEditor';
import { AdminDirectoryPanel } from './AdminDirectoryPanel';
import { AdminNotesManager } from './AdminNotesManager';
import { AdminPyqManager } from './AdminPyqManager';

interface Analytics {
  students: number;
  courses: number;
  pdfs: number;
  pyqs: number;
  resources: number;
}

type AdminSection = 'overview' | 'curriculum' | 'notes' | 'pyqs' | 'degrees' | 'resources' | 'students';
const authHeaders = () => ({
  Authorization: `Bearer ${JSON.parse(localStorage.getItem('smart-study-buddy-user') || '{}').token || ''}`
});

export const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [section, setSection] = useState<AdminSection>('overview');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [analytics, setAnalytics] = useState<Analytics>({
    students: 0,
    courses: 0,
    pdfs: 0,
    pyqs: 0,
    resources: 0
  });
  const [analyticsError, setAnalyticsError] = useState('');

  const loadAnalytics = async () => {
    try {
      const response = await fetch('/api/admin/analytics', { headers: authHeaders() });
      const data = (await response.json()) as Partial<Analytics> & { error?: string };
      if (!response.ok) throw new Error(data.error || `Analytics request failed (${response.status}).`);
      setAnalytics({
        students: Number(data.students) || 0,
        courses: Number(data.courses) || 0,
        pdfs: Number(data.pdfs) || 0,
        pyqs: Number(data.pyqs) || 0,
        resources: Number(data.resources) || 0
      });
      setAnalyticsError('');
    } catch (error) {
      setAnalyticsError(error instanceof Error ? error.message : 'Unable to load analytics.');
    }
  };

  useEffect(() => {
    void loadAnalytics();
  }, [section]);

  const choose = (next: AdminSection) => {
    setSection(next);
    setMobileOpen(false);
  };
  const signOut = () => {
    localStorage.removeItem('smart-study-buddy-user');
    navigate('/admin/login', { replace: true });
  };
  const navItems = [
    { id: 'overview' as const, label: 'Overview / Analytics', icon: LayoutDashboard },
    { id: 'curriculum' as const, label: 'Semester & Subject Editor', icon: BookOpen },
    { id: 'notes' as const, label: 'PDF Notes Hub', icon: FileText },
    { id: 'pyqs' as const, label: 'PYQ Question Papers', icon: FileArchive },
    { id: 'degrees' as const, label: 'Degree & Branch Manager', icon: GraduationCap },
    { id: 'resources' as const, label: 'Resource & Links Manager', icon: BarChart3 },
    { id: 'students' as const, label: 'Student Directory', icon: Users }
  ];

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
        <div className="flex min-h-16 flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
              className="rounded-xl border border-slate-200 p-2 dark:border-slate-700 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-sm font-black sm:text-base">Admin Faculty Desk</h1>
              <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">Master control center</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 sm:inline-flex">
              Master Admin
            </span>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="rounded-xl border border-slate-200 p-2 dark:border-slate-700"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={signOut}
              className="flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>
      <div className="mx-auto flex max-w-[1600px]">
        {mobileOpen && (
          <button
            type="button"
            aria-label="Close admin menu"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm lg:hidden"
          />
        )}
        <aside
          className={`fixed inset-y-0 left-0 z-50 w-72 border-r border-slate-200 bg-white p-4 pt-20 shadow-2xl transition-transform dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-16 lg:z-20 lg:block lg:h-[calc(100vh-4rem)] lg:translate-x-0 lg:shadow-none ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="mb-5 flex items-center justify-between lg:hidden">
            <strong>Admin Menu</strong>
            <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close admin menu">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="space-y-1">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => choose(id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-bold transition ${
                  section === id
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>
        </aside>
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          {section === 'overview' && <Overview analytics={analytics} error={analyticsError} choose={choose} />}
          {section === 'curriculum' && (
            <AdminSection title="Semester & Subject Editor" eyebrow="Curriculum control">
              <AdminCurriculumEditor />
            </AdminSection>
          )}
          {section === 'notes' && (
            <AdminSection title="PDF Notes Hub" eyebrow="Content control">
              <AdminNotesManager />
            </AdminSection>
          )}
          {section === 'pyqs' && (
            <AdminSection title="Previous Year Question Papers" eyebrow="Examination archive">
              <AdminPyqManager />
            </AdminSection>
          )}
          {section === 'degrees' && <AdminDirectoryPanel kind="degrees" />}
          {section === 'resources' && <AdminDirectoryPanel kind="resources" />}
          {section === 'students' && <AdminDirectoryPanel kind="students" />}
        </main>
      </div>
    </div>
  );
};

const AdminSection: React.FC<{ title: string; eyebrow: string; children: React.ReactNode }> = ({
  title,
  eyebrow,
  children
}) => (
  <>
    <div className="mb-5">
      <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">{eyebrow}</p>
      <h2 className="text-2xl font-black">{title}</h2>
    </div>
    {children}
  </>
);

const Overview: React.FC<{ analytics: Analytics; error: string; choose: (section: AdminSection) => void }> = ({
  analytics,
  error,
  choose
}) => {
  const cards = [
    ['Students', analytics.students, Users, 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'],
    ['Courses', analytics.courses, BookOpen, 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'],
    ['PDF Notes', analytics.pdfs, FileText, 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'],
    ['PYQ Papers', analytics.pyqs, FileArchive, 'bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300'],
    ['Resources', analytics.resources, BarChart3, 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300']
  ] as const;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">Live platform status</p>
        <h2 className="text-2xl font-black sm:text-3xl">Overview & Analytics</h2>
        <p className="mt-1 text-sm text-slate-500">Manage the academic platform from one independent workspace.</p>
        {error && <p className="mt-3 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{error}</p>}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {cards.map(([label, value, Icon, color]) => (
          <div
            key={label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl ${color}`}>
              <Icon className="h-5 w-5" />
            </div>
            <p className="text-sm font-semibold text-slate-500">{label}</p>
            <strong className="text-3xl font-black">{value}</strong>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <button
          type="button"
          onClick={() => choose('curriculum')}
          className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-900"
        >
          <BookOpen className="mb-3 h-6 w-6 text-emerald-600" />
          <h3 className="font-black">Edit the curriculum</h3>
          <p className="mt-1 text-sm text-slate-500">Create, update, or remove subjects and syllabus metadata.</p>
        </button>
        <button
          type="button"
          onClick={() => choose('notes')}
          className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900"
        >
          <FileText className="mb-3 h-6 w-6 text-indigo-600" />
          <h3 className="font-black">Upload PDF study notes</h3>
          <p className="mt-1 text-sm text-slate-500">Upload, edit module metadata, preview, or delete PDFs.</p>
        </button>
        <button
          type="button"
          onClick={() => choose('pyqs')}
          className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm hover:border-purple-300 dark:border-slate-800 dark:bg-slate-900"
        >
          <FileArchive className="mb-3 h-6 w-6 text-purple-600" />
          <h3 className="font-black">Manage PYQ archive</h3>
          <p className="mt-1 text-sm text-slate-500">Upload real university question papers tagged by year and exam type.</p>
        </button>
      </div>
    </div>
  );
};
