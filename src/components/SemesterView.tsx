import React from 'react';
import { 
  BookOpen, 
  Sparkles, 
  FileText, 
  Award, 
  Layers, 
  ChevronRight, 
  Search, 
  Download, 
  BrainCircuit, 
  CheckCircle2, 
  Code, 
  Cpu, 
  Binary, 
  Zap, 
  Database, 
  Scale, 
  Palette, 
  Briefcase, 
  Bot, 
  Flame, 
  Gamepad2, 
  Box, 
  Layout, 
  Gavel, 
  ShieldCheck 
} from 'lucide-react';
import { Semester, Subject, Note, Degree, Specialization } from '../types';
import { Breadcrumb } from './Breadcrumb';

interface SemesterViewProps {
  semesters: Semester[];
  subjects: Subject[];
  notes: Note[];
  activeSemester: number;
  selectedDegree: Degree;
  selectedSpecialization?: Specialization;
  onOpenDegreeSelector: () => void;
  onSelectSemester: (sem: number) => void;
  onSelectSubject: (subject: Subject) => void;
  onOpenAiQuizForSubject: (subject: Subject) => void;
  onOpenAiPaperForSubject: (subject: Subject) => void;
  onViewNote: (note: Note) => void;
  searchQuery: string;
}

export const SemesterView: React.FC<SemesterViewProps> = ({
  semesters,
  subjects,
  notes,
  activeSemester,
  selectedDegree,
  selectedSpecialization,
  onOpenDegreeSelector,
  onSelectSemester,
  onSelectSubject,
  onOpenAiQuizForSubject,
  onOpenAiPaperForSubject,
  onViewNote,
  searchQuery
}) => {
  const currentSem = semesters.find((s) => s.number === activeSemester) || semesters[0] || {
    number: activeSemester,
    title: `Semester ${activeSemester} Curriculum`,
    description: `Curriculum subjects and resources for Semester ${activeSemester}.`,
    subjectCount: 4,
    badge: 'Core Program'
  };
  
  // Filter subjects for current degree, specialization, semester, and search query
  const semSubjects = subjects.filter((s) => {
    if (s.degreeId && s.degreeId !== selectedDegree.id) return false;
    
    // Specialization match
    if (selectedSpecialization && s.specializationId && s.specializationId !== 'all') {
      const target = selectedSpecialization.id.toLowerCase();
      const spec = s.specializationId.toLowerCase();
      if (!spec.includes(target) && !target.includes(spec)) {
        return false;
      }
    }

    const matchesSem = s.semester === activeSemester;
    if (!searchQuery) return matchesSem;
    
    const q = searchQuery.toLowerCase();
    return (
      (s.semester === activeSemester || searchQuery.length > 2) &&
      (s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q) || s.description.toLowerCase().includes(q))
    );
  });

  const semNotes = notes.filter((n) => {
    if (n.degreeId && n.degreeId !== selectedDegree.id) return false;
    return n.semester === activeSemester;
  });

  const getSubjectIcon = (code: string, name: string) => {
    const text = (code + ' ' + name).toLowerCase();
    if (text.includes('ai') || text.includes('intelligence') || text.includes('machine learning')) return <BrainCircuit className="w-5 h-5 text-indigo-600" />;
    if (text.includes('robot') || text.includes('ros')) return <Bot className="w-5 h-5 text-blue-600" />;
    if (text.includes('math') || text.includes('calculus') || text.includes('discrete')) return <Binary className="w-5 h-5 text-purple-600" />;
    if (text.includes('data') || text.includes('dbms') || text.includes('sql')) return <Database className="w-5 h-5 text-emerald-600" />;
    if (text.includes('law') || text.includes('tort') || text.includes('constitution') || text.includes('court')) return <Scale className="w-5 h-5 text-amber-600" />;
    if (text.includes('crime') || text.includes('ipc') || text.includes('evidence')) return <Gavel className="w-5 h-5 text-rose-600" />;
    if (text.includes('anim') || text.includes('art') || text.includes('draw')) return <Palette className="w-5 h-5 text-rose-600" />;
    if (text.includes('game') || text.includes('unreal') || text.includes('unity')) return <Gamepad2 className="w-5 h-5 text-violet-600" />;
    if (text.includes('3d') || text.includes('model') || text.includes('maya')) return <Box className="w-5 h-5 text-cyan-600" />;
    if (text.includes('ui') || text.includes('ux') || text.includes('design')) return <Layout className="w-5 h-5 text-fuchsia-600" />;
    if (text.includes('thermo') || text.includes('fluid')) return <Flame className="w-5 h-5 text-orange-600" />;
    if (text.includes('hardware') || text.includes('circuit') || text.includes('micro')) return <Cpu className="w-5 h-5 text-blue-600" />;
    return <Code className="w-5 h-5 text-indigo-600" />;
  };

  return (
    <div className="space-y-6">
      
      {/* Interactive Breadcrumb */}
      <Breadcrumb
        degree={selectedDegree}
        specialization={selectedSpecialization}
        semester={activeSemester}
        onOpenDegreeSelector={onOpenDegreeSelector}
        onSelectSemester={onSelectSemester}
      />

      {/* Semester Header Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-900 border border-slate-800 p-6 md:p-8 text-white shadow-md">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {currentSem.badge || 'Core'} Stage
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs text-indigo-200 bg-white/10 font-bold border border-white/15">
                {selectedDegree.shortName} • Semester {currentSem.number} of {selectedDegree.totalSemesters}
              </span>
              {selectedSpecialization && (
                <span className="px-2.5 py-0.5 rounded-full text-xs text-white bg-indigo-600/60 font-bold border border-indigo-400/40">
                  {selectedSpecialization.name}
                </span>
              )}
              {currentSem.number >= 7 && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
                  ★ Honours & Capstone
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mb-2">
              {currentSem.title}
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              {currentSem.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 md:flex-col md:items-end">
            <div className="bg-slate-800/80 backdrop-blur border border-slate-700 px-4 py-2.5 rounded-2xl text-center shadow-inner">
              <span className="text-2xl font-black text-indigo-400 block">
                {semSubjects.length}
              </span>
              <span className="text-[10px] uppercase font-bold text-slate-300">
                Core Subjects
              </span>
            </div>

            <button
              onClick={onOpenDegreeSelector}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-white transition-all shadow-xs"
            >
              Switch Program / Branch
            </button>
          </div>
        </div>
      </div>

      {/* Semester Navigation Bar (1 to 8/10) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {Array.from({ length: selectedDegree.totalSemesters }, (_, i) => i + 1).map((semNum) => {
          const isCurrent = activeSemester === semNum;
          return (
            <button
              key={semNum}
              onClick={() => onSelectSemester(semNum)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-black transition-all shrink-0 flex items-center gap-2 border ${
                isCurrent
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-md ring-2 ring-indigo-500/20'
                  : 'bg-white dark:bg-slate-900 hover:bg-slate-100/80 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200/80 dark:border-slate-800 shadow-2xs'
              }`}
            >
              <span>Semester {semNum}</span>
              {semNum >= 7 && (
                <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-md ${
                  isCurrent ? 'bg-white/20 text-amber-200' : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                }`}>
                  Honours
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Subjects Grid */}
      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Academic Subjects & Syllabus Modules ({semSubjects.length})</span>
          </h2>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-right">
            Click any subject to generate tailored AI Quizzes or Exam Question Papers
          </span>
        </div>

        {semSubjects.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-xs">
            <BookOpen className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">No subjects matching filter</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Try switching the semester or clearing search query.</p>
            <button
              onClick={onOpenDegreeSelector}
              className="mt-4 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs"
            >
              Switch Specialization / Degree
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {semSubjects.map((sub) => (
              <div
                key={sub.id}
                className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 hover:border-indigo-300 dark:hover:border-indigo-600 hover:shadow-md transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-800 flex items-center justify-center shrink-0">
                        {getSubjectIcon(sub.code, sub.name)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-900/60 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                            {sub.code}
                          </span>
                          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500">
                            {sub.credits} Credits
                          </span>
                        </div>
                        <h3 className="text-sm font-black text-slate-900 dark:text-white mt-0.5 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {sub.name}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed mb-3">
                    {sub.description}
                  </p>

                  {/* Core Topics Pills */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {sub.topics.slice(0, 4).map((topic, i) => (
                      <span
                        key={i}
                        className="text-[10px] font-semibold bg-slate-100/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-lg border border-slate-200/60 dark:border-slate-700"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Subject Quick Actions */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onOpenAiQuizForSubject(sub)}
                      className="px-2.5 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-[11px] font-bold transition-all flex items-center gap-1 shadow-2xs"
                      title="Generate AI Quiz for this subject"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      <span>AI Quiz</span>
                    </button>

                    <button
                      onClick={() => onOpenAiPaperForSubject(sub)}
                      className="px-2.5 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-[11px] font-bold transition-all flex items-center gap-1 shadow-2xs"
                      title="Generate Model Exam Question Paper"
                    >
                      <FileText className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      <span>Model Paper</span>
                    </button>
                  </div>

                  <button
                    onClick={() => onSelectSubject(sub)}
                    className="text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-0.5 group-hover:translate-x-0.5 transition-all"
                  >
                    <span>View Notes</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

      {/* Verified Study Notes Section */}
      {semNotes.length > 0 && (
        <div className="pt-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Verified Faculty Notes for Semester {activeSemester} ({semNotes.length})</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {semNotes.map((note) => (
              <div
                key={note.id}
                onClick={() => onViewNote(note)}
                className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-600 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      {note.subjectName}
                    </span>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                      {note.createdAt}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1 hover:text-emerald-700 dark:hover:text-emerald-400">
                    {note.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {note.summary || note.content}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
                  <span>Author: {note.authorName}</span>
                  <span className="text-indigo-600 dark:text-indigo-400 font-bold flex items-center gap-1">
                    Read Markdown ➔
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
