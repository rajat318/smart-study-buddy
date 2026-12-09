import React from 'react';
import { 
  BookOpen, 
  Sparkles, 
  FileText, 
  BrainCircuit, 
  Clock, 
  CheckSquare, 
  Compass, 
  Calendar, 
  Layers, 
  GraduationCap,
  Zap,
  Cpu,
  Code,
  Code2,
  Scale,
  Palette,
  Briefcase,
  Terminal,
  ChevronRight,
  Youtube,
  FileArchive,
  TrendingUp,
  LifeBuoy
} from 'lucide-react';
import { Degree, Specialization } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  activeSemester: number;
  onSelectSemester: (sem: number) => void;
  selectedDegree: Degree;
  selectedSpecialization?: Specialization;
  onOpenDegreeSelector: () => void;
  isAdmin?: boolean;
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  activeSemester,
  onSelectSemester,
  selectedDegree,
  selectedSpecialization,
  onOpenDegreeSelector,
  isAdmin,
  isOpen = false,
  onClose
}) => {
  const getDegreeIcon = (id: string) => {
    switch (id) {
      case 'btech':
        return <Cpu className="w-4 h-4 shrink-0 text-blue-600 dark:text-blue-400" />;
      case 'bca':
        return <Code className="w-4 h-4 shrink-0 text-indigo-600 dark:text-indigo-400" />;
      case 'law':
        return <Scale className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />;
      case 'multimedia':
        return <Palette className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />;
      default:
        return <GraduationCap className="w-4 h-4 shrink-0 text-indigo-600 dark:text-indigo-400" />;
    }
  };

  const navItems = [
    { id: 'curriculum', label: `${selectedDegree.shortName} Curriculum`, icon: BookOpen, badge: `Sem 1-${selectedDegree.totalSemesters}` },
    { id: 'progress', label: 'Progress & Streak', icon: TrendingUp, badge: 'Stats' },
    { id: 'coding-arena', label: 'Coding & Practice Arena', icon: Terminal, badge: 'Practice' },
    { id: 'internship-hub', label: 'Internship & Career Guidance', icon: Briefcase, badge: 'Guide' },
    { id: 'ai-quiz', label: 'Adaptive AI Quiz Engine', icon: Sparkles, badge: 'MCQs' },
    { id: 'notes-hub', label: 'Notes & PDF Hub', icon: FileText, badge: 'PDFs' },
    { id: 'pyq-hub', label: 'Previous Year Papers', icon: FileArchive, badge: 'PYQs' },
    { id: 'resources', label: 'Learning Resources', icon: Youtube, badge: 'Library' },
    { id: 'ai-tutor', label: 'AI Academic Mentor & Tutor', icon: BrainCircuit, badge: 'Live 24/7' },
    { id: 'pomodoro', label: 'Focus Pomodoro', icon: Clock, badge: 'Audio' },
    { id: 'todos', label: 'Study To-Do Tracker', icon: CheckSquare, badge: 'Tasks' },
    { id: 'roadmaps', label: 'Career Roadmaps', icon: Compass, badge: 'Industry' },
    { id: 'study-plan', label: 'AI Study Schedule', icon: Calendar, badge: 'Planner' },
    { id: 'help-support', label: 'Help & Feedback', icon: LifeBuoy, badge: 'Support' },
  ];

  return (
    <>
      {isOpen && <button type="button" aria-label="Close navigation" onClick={onClose} className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-72 shrink-0 flex-col overflow-y-auto border-r border-slate-200 bg-white p-4 shadow-2xl transition-transform duration-200 dark:border-slate-800 dark:bg-slate-900 lg:static lg:z-30 lg:h-full lg:w-68 xl:w-72 lg:translate-x-0 lg:shadow-none ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      
      {/* Active Degree & Branch Context Banner */}
      <div 
        onClick={onOpenDegreeSelector}
        className="mb-4 p-3 rounded-2xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 cursor-pointer hover:border-slate-300 dark:hover:border-slate-600 transition-all shadow-2xs group"
        title="Click to switch degree or specialization"
      >
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-1.5">
            {getDegreeIcon(selectedDegree.id)}
            <span className="text-xs font-black text-slate-900 dark:text-white">{selectedDegree.shortName}</span>
          </div>
          <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold group-hover:translate-x-0.5 transition-transform flex items-center">
            Switch <ChevronRight className="w-3 h-3 ml-0.5" />
          </span>
        </div>
        <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium truncate">
          {selectedSpecialization ? selectedSpecialization.name : selectedDegree.category}
        </p>
      </div>

      {/* Semester Quick Filter Pills (1 to 8) */}
      <div className="mb-5 bg-slate-50/80 dark:bg-slate-800/60 p-3 rounded-2xl border border-slate-200/80 dark:border-slate-700/80">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <GraduationCap className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            Semesters (1-{selectedDegree.totalSemesters})
          </span>
          <span className="text-[10px] font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 px-1.5 py-0.5 rounded border border-indigo-200/80 dark:border-indigo-800/80">
            Sem {activeSemester}
          </span>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {Array.from({ length: selectedDegree.totalSemesters }, (_, i) => i + 1).map((sem) => (
            <button
              key={sem}
              onClick={() => {
                onSelectSemester(sem);
                if (activeTab !== 'curriculum') setActiveTab('curriculum');
              }}
              className={`py-1.5 text-xs font-bold rounded-xl transition-all border ${
                activeSemester === sem
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              Sem {sem}
            </button>
          ))}
        </div>
      </div>

      {/* Main Navigation List */}
      <div className="space-y-1 flex-1">
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 px-3 py-1 block">
          Academic Modules
        </span>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                onClose?.();
              }}
              className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-semibold transition-all gap-2 ${
                isActive
                  ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/80 font-bold shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </div>
              <span
                className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border shrink-0 ${
                  isActive
                    ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                }`}
              >
                {item.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* Multi-Degree AI Tip Card */}
      <div className="mt-4 p-3.5 rounded-2xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-300 relative overflow-hidden shadow-2xs">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white mb-1">
          <Zap className="w-3.5 h-3.5 text-amber-500" />
          <span>NEP 2020 Multi-Branch</span>
        </div>
        <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
          Switch freely between <strong className="text-indigo-600 dark:text-indigo-400 font-bold">B.Tech, BCA, Law & Multimedia</strong> to access cross-disciplinary verified notes & AI quizzes!
        </p>
      </div>

      </aside>
    </>
  );
};
