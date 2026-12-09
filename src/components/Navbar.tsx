import React from 'react';
import { 
  GraduationCap, 
  Sparkles, 
  Search, 
  User as UserIcon, 
  ShieldCheck, 
  BookOpen, 
  BrainCircuit, 
  LogOut, 
  ChevronDown,
  Cpu,
  Code,
  Scale,
  Palette,
  Sun,
  Moon,
  Menu
} from 'lucide-react';
import { NotificationBell } from './NotificationBell';
import { User, Degree, Specialization } from '../types';
import { SUPPORTED_DEGREES } from '../data/degreeCatalog';
import { useTheme } from '../context/ThemeContext';

interface NavbarProps {
  user: User | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  selectedDegree: Degree;
  selectedSpecialization?: Specialization;
  activeSemester: number;
  onOpenDegreeSelector: () => void;
  onOpenAiTutor: () => void;
  onOpenAiQuiz: () => void;
  onOpenAiSummarizer: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenSidebar?: () => void;
  notificationRefreshSignal?: number;
  onOpenSupportTicket?: (ticketId?: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  onOpenAuth,
  onLogout,
  selectedDegree,
  selectedSpecialization,
  activeSemester,
  onOpenDegreeSelector,
  onOpenAiTutor,
  onOpenAiQuiz,
  onOpenAiSummarizer,
  searchQuery,
  setSearchQuery,
  activeTab,
  setActiveTab,
  onOpenSidebar,
  notificationRefreshSignal,
  onOpenSupportTicket
}) => {
  const { theme, toggleTheme } = useTheme();

  const getDegreeIcon = (id: string) => {
    switch (id) {
      case 'btech':
        return <Cpu className="w-4 h-4 text-blue-600 dark:text-blue-400" />;
      case 'bca':
        return <Code className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />;
      case 'law':
        return <Scale className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
      case 'multimedia':
        return <Palette className="w-4 h-4 text-rose-600 dark:text-rose-400" />;
      default:
        return <GraduationCap className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />;
    }
  };

  const getSearchPlaceholder = () => {
    switch (selectedDegree.id) {
      case 'btech':
        return 'Search B.Tech subjects, AI/ML algorithms, ROS 2 robotics, notes...';
      case 'law':
        return 'Search Law subjects, IPC sections, Bare Acts, Moot memorials...';
      case 'multimedia':
        return 'Search Animation, Maya 3D modeling, Unreal Engine 5, VFX...';
      case 'bca':
      default:
        return 'Search BCA subjects, C++, DBMS notes, quizzes...';
    }
  };

  return (
    <header className="sticky top-0 z-40 shrink-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 text-slate-900 dark:text-slate-100 shadow-xs transition-colors duration-200">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex min-h-16 flex-wrap items-center justify-between gap-2 py-2 sm:gap-3 lg:flex-nowrap lg:py-0">
          
          {/* Brand Logo & Dynamic Degree Track Pill */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button type="button" onClick={onOpenSidebar} aria-label="Open navigation" className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 p-2 text-slate-700 dark:text-slate-200 lg:hidden">
              <Menu className="h-5 w-5" />
            </button>
            <div 
              className="w-10 h-10 rounded-xl bg-indigo-600 shadow-md shadow-indigo-600/20 flex items-center justify-center cursor-pointer transition-transform hover:scale-105" 
              onClick={() => setActiveTab('curriculum')}
            >
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            
            <div className="hidden sm:block min-w-0">
              <div className="flex items-center gap-1.5 cursor-pointer" onClick={() => setActiveTab('curriculum')}>
                <span className="font-extrabold text-sm sm:text-base tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                  Smart Study Buddy
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium hidden xl:block truncate">
                Multi-Degree AI Learning Platform
              </p>
            </div>

            {/* Program Quick Switcher Button (Browsing Context) */}
            <button
              type="button"
              onClick={onOpenDegreeSelector}
              className="ml-1 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200/80 dark:hover:bg-slate-700/80 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition-all shadow-2xs group"
              title="Click to switch the degree, specialization, or semester you are currently browsing"
            >
              {getDegreeIcon(selectedDegree.id)}
              <span className="hidden text-[10px] font-semibold text-slate-500 dark:text-slate-400 xl:inline">Browse:</span>
              <span className="font-extrabold text-indigo-700 dark:text-indigo-300">{selectedDegree.shortName}</span>
              {selectedSpecialization && (
                <span className="hidden max-w-32 truncate text-[11px] font-semibold text-slate-600 dark:text-slate-400 sm:inline">
                  • {selectedSpecialization.shortName}
                </span>
              )}
              <span className="shrink-0 rounded-md bg-indigo-600 px-1.5 py-0.2 text-[10px] font-black text-white">
                Sem {activeSemester}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-transform group-hover:translate-y-0.5" />
            </button>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-xs xl:max-w-md hidden lg:block min-w-0">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={getSearchPlaceholder()}
                className="w-full bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-xl pl-10 pr-4 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:focus:border-indigo-400 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Fast Action Buttons & User Menu */}
          <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2.5">
            
            {/* AI Tutor Chat Launch */}
            <button
              onClick={onOpenAiTutor}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100/80 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/80 text-xs font-bold transition-all shadow-2xs active:scale-95 shrink-0"
              title="Instant Multi-Disciplinary AI Tutor"
            >
              <BrainCircuit className="w-4 h-4 shrink-0 text-indigo-600 dark:text-indigo-400 animate-pulse" />
              <span className="hidden sm:inline">AI Tutor</span>
            </button>

            {/* Quick AI Quiz Launcher */}
            <button
              onClick={onOpenAiQuiz}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100/80 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/80 text-xs font-bold transition-all shadow-2xs active:scale-95 shrink-0"
              title="Generate Adaptive AI Quiz"
            >
              <Sparkles className="w-4 h-4 shrink-0 text-blue-600 dark:text-blue-400" />
              <span className="hidden sm:inline">AI Quiz</span>
            </button>

            {/* Student Support Notifications Bell */}
            {user && user.role !== 'admin' && (
              <NotificationBell
                user={user}
                refreshSignal={notificationRefreshSignal}
                onOpenSupportTicket={(ticketId) => {
                  if (onOpenSupportTicket) {
                    onOpenSupportTicket(ticketId);
                  } else {
                    setActiveTab('help-support');
                  }
                }}
              />
            )}

            {/* Interactive Dark/Light Theme Toggle Switch */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-700/80 transition-all duration-200 shadow-2xs active:scale-95 flex items-center justify-center"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400 transition-transform duration-300 rotate-0 hover:rotate-45" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700 transition-transform duration-300 -rotate-12 hover:rotate-0" />
              )}
            </button>

            {/* User Account Button or Login */}
            {user ? (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-700">
                <div className="text-right hidden xl:block">
                  <div className="flex items-center justify-end gap-1 text-xs font-bold text-slate-800 dark:text-slate-200">
                    {user.role === 'admin' && <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
                    <span>{user.name}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                    {user.role === 'admin'
                      ? 'Faculty Admin'
                      : `Enrolled: ${SUPPORTED_DEGREES.find((d) => d.id === user.degreeId)?.shortName || selectedDegree.shortName} · Sem ${user.semester || user.bcaSemester || 1}`}
                  </span>
                </div>
                <button
                  onClick={onLogout}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 border border-slate-200/80 dark:border-slate-700 transition-all"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all active:scale-95"
              >
                <UserIcon className="w-3.5 h-3.5" />
                <span>Login</span>
              </button>
            )}

          </div>
        </div>
      </div>
    </header>
  );
};

