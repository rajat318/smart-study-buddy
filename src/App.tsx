import React, { useState, useEffect } from 'react';
import { 
  SUPPORTED_DEGREES,
  DEGREE_SEMESTERS,
  ALL_SUBJECTS, 
  ALL_NOTES, 
  ALL_CAREER_ROADMAPS, 
  ALL_RESOURCES 
} from './data/curriculumData';
import { 
  User, 
  Semester, 
  Subject, 
  Note, 
  TodoItem, 
  CareerRoadmap, 
  Resource,
  Degree,
  Specialization,
  DegreeId
} from './types';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { SemesterView } from './components/SemesterView';
import { SubjectDetailModal } from './components/SubjectDetailModal';
import { PdfViewerModal } from './components/PdfViewerModal';
import { AiQuizGeneratorModal } from './components/AiQuizGeneratorModal';
import { AiNoteSummarizerModal } from './components/AiNoteSummarizerModal';
import { AiQuestionPaperModal } from './components/AiQuestionPaperModal';
import { AiStudyPlannerModal } from './components/AiStudyPlannerModal';
import { AiTutorChatModal } from './components/AiTutorChatModal';
import { DegreeSelectorModal } from './components/DegreeSelectorModal';
import { PomodoroTimer } from './components/PomodoroTimer';
import { TodoTracker } from './components/TodoTracker';
import { CareerRoadmaps } from './components/CareerRoadmaps';
import { CodingArena } from './components/CodingArena';
import { UniversalInternshipHub } from './components/UniversalInternshipHub';
import { InternshipGuidanceHub } from './components/InternshipGuidanceHub';
import { AdminPanel } from './components/AdminPanel';
import { StudentResources } from './components/StudentResources';

import { 
  Sparkles, 
  BookOpen, 
  FileText, 
  BrainCircuit, 
  Clock, 
  CheckSquare, 
  Compass, 
  Calendar, 
  ShieldCheck, 
  Flame, 
  GraduationCap,
  Cpu,
  Layers
} from 'lucide-react';

interface AppProps {
  adminOnly?: boolean;
}

export default function App({ adminOnly = false }: AppProps) {
  // Degree & Branch Curriculum Context
  const [selectedDegree, setSelectedDegree] = useState<Degree>(SUPPORTED_DEGREES[0]); // B.Tech default
  const [selectedSpecialization, setSelectedSpecialization] = useState<Specialization>(SUPPORTED_DEGREES[0].specializations[0]); // AI & ML default
  const [activeSemester, setActiveSemester] = useState<number>(3);
  const [isDegreeSelectorOpen, setIsDegreeSelectorOpen] = useState<boolean>(false);

  // App User State
  const [user, setUser] = useState<User | null>(() => {
    const storedUser = localStorage.getItem('smart-study-buddy-user');
    return storedUser ? JSON.parse(storedUser) as User : null;
  });

  const [activeTab, setActiveTab] = useState<string>(adminOnly ? 'admin' : 'curriculum');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Datasets from API Backend (initialized with master catalog)
  const [semesters, setSemesters] = useState<Semester[]>(DEGREE_SEMESTERS['btech']);
  const [subjects, setSubjects] = useState<Subject[]>(ALL_SUBJECTS);
  const [notes, setNotes] = useState<Note[]>(ALL_NOTES);
  const [todos, setTodos] = useState<TodoItem[]>([
    {
      id: 'td-1',
      userId: 'u-student-1',
      title: 'Revise A* Heuristics & Search Space Complexity',
      subject: 'Artificial Intelligence Principles',
      dueDate: '2026-08-25',
      priority: 'high',
      completed: false
    },
    {
      id: 'td-2',
      userId: 'u-student-1',
      title: 'Complete ROS 2 Node Publisher/Subscriber Lab',
      subject: 'AI & Robotics Engineering',
      dueDate: '2026-08-28',
      priority: 'medium',
      completed: true
    }
  ]);
  const [roadmaps, setRoadmaps] = useState<CareerRoadmap[]>(ALL_CAREER_ROADMAPS);

  // Modals state
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);

  const [isAiQuizOpen, setIsAiQuizOpen] = useState<boolean>(false);
  const [isAiSummarizerOpen, setIsAiSummarizerOpen] = useState<boolean>(false);
  const [isAiPaperOpen, setIsAiPaperOpen] = useState<boolean>(false);
  const [isAiPlannerOpen, setIsAiPlannerOpen] = useState<boolean>(false);
  const [isAiTutorOpen, setIsAiTutorOpen] = useState<boolean>(false);

  // Note Summarizer Initial Data
  const [summarizerText, setSummarizerText] = useState<string>('');
  const [summarizerSubject, setSummarizerSubject] = useState<string>('Artificial Intelligence');
  const [summarizerTopic, setSummarizerTopic] = useState<string>('A* Search Algorithm');

  // Fetch and sync curriculum data when Degree or Branch changes
  useEffect(() => {
    const curSemesters = DEGREE_SEMESTERS[selectedDegree.id] || DEGREE_SEMESTERS['btech'];
    setSemesters(curSemesters);

    fetch(`/api/curriculum/subjects?degree=${selectedDegree.id}&specialization=${selectedSpecialization?.id || 'all'}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.subjects) setSubjects(data.subjects);
        if (data.notes) setNotes(data.notes);
      })
      .catch(() => {
        // Fallback to local catalog if API is offline
        const filteredSubs = ALL_SUBJECTS.filter((s) => s.degreeId === selectedDegree.id);
        setSubjects(filteredSubs.length > 0 ? filteredSubs : ALL_SUBJECTS);
      });

    // Update career roadmaps matching degree
    const matchedRoadmaps = ALL_CAREER_ROADMAPS.filter((r) => !r.degreeId || r.degreeId === selectedDegree.id);
    setRoadmaps(matchedRoadmaps.length > 0 ? matchedRoadmaps : ALL_CAREER_ROADMAPS);
  }, [selectedDegree, selectedSpecialization]);

  // Initial Todos Fetch
  useEffect(() => {
    fetch('/api/todos')
      .then((res) => res.json())
      .then((data) => {
        if (data.todos) setTodos(data.todos);
      })
      .catch(() => {});
  }, []);

  // Degree Switch Handler
  const handleApplyDegree = (deg: Degree, spec: Specialization, sem: number) => {
    setSelectedDegree(deg);
    setSelectedSpecialization(spec);
    setActiveSemester(sem);

    if (user) {
      setUser({
        ...user,
        degreeId: deg.id,
        specializationId: spec.id,
        semester: sem,
        bcaSemester: sem
      });

      fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token || ''}`
        },
        body: JSON.stringify({
          degreeId: deg.id,
          specializationId: spec.id,
          semester: sem
        })
      }).catch(() => {});
    }
  };

  // Handlers for Todos
  const handleAddTodo = async (title: string, subject: string, priority: 'low' | 'medium' | 'high', dueDate: string) => {
    try {
      const res = await fetch('/api/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id || 'u-student-1',
          title,
          subject,
          dueDate,
          priority
        })
      });
      const data = await res.json();
      if (data.todo) {
        setTodos((prev) => [data.todo, ...prev]);
      }
    } catch (err) {
      const fallback: TodoItem = {
        id: `td-${Date.now()}`,
        userId: user?.id || 'u-student-1',
        title,
        subject,
        dueDate,
        priority,
        completed: false
      };
      setTodos((prev) => [fallback, ...prev]);
    }
  };

  const handleToggleTodo = async (id: string, completed: boolean) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, completed } : t)));
    fetch(`/api/todos/${id}/toggle`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' }
    }).catch(() => {});
  };

  const handleDeleteTodo = async (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
    fetch(`/api/todos/${id}`, { method: 'DELETE' }).catch(() => {});
  };

  // Handler for Likes
  const handleLikeNote = (noteId: string) => {
    setNotes((prev) => prev.map((n) => (n.id === noteId ? { ...n, likes: n.likes + 1 } : n)));
    fetch(`/api/notes/${noteId}/like`, { method: 'POST' }).catch(() => {});
  };

  // Handler for Admin Publishing Notes
  const handleAddNote = async (noteData: Partial<Note>) => {
    const res = await fetch('/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(noteData)
    });
    const data = await res.json();
    if (data.note) {
      setNotes((prev) => [data.note, ...prev]);
    }
  };

  // Handler for Admin Creating Subjects
  const handleAddSubject = async (subjectData: Partial<Subject>) => {
    const res = await fetch('/api/subjects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(subjectData)
    });
    const data = await res.json();
    if (data.subject) {
      setSubjects((prev) => [data.subject, ...prev]);
    }
  };

  // Trigger Summarizer from PDF modal
  const handleSummarizeFromNote = (noteText: string, subject: string, topic: string) => {
    setSummarizerText(noteText);
    setSummarizerSubject(subject);
    setSummarizerTopic(topic);
    setSelectedNote(null);
    setIsAiSummarizerOpen(true);
  };

  // Filtered Subjects for active degree
  const currentDegreeSubjects = subjects.filter((s) => !s.degreeId || s.degreeId === selectedDegree.id);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans antialiased selection:bg-indigo-500 selection:text-white transition-colors duration-200">
      
      {/* Top Navigation Bar with Dynamic Degree Selector */}
      <Navbar
        user={user}
        onOpenAuth={() => {}}
        onLogout={() => {
          localStorage.removeItem('smart-study-buddy-user');
          setUser(null);
          window.location.assign('/login');
        }}
        selectedDegree={selectedDegree}
        selectedSpecialization={selectedSpecialization}
        activeSemester={activeSemester}
        onOpenDegreeSelector={() => setIsDegreeSelectorOpen(true)}
        onOpenAiTutor={() => setIsAiTutorOpen(true)}
        onOpenAiQuiz={() => setIsAiQuizOpen(true)}
        onOpenAiSummarizer={() => setIsAiSummarizerOpen(true)}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenSidebar={() => setIsSidebarOpen(true)}
      />

      {/* Main App Layout */}
      <div className="flex-1 flex flex-col lg:flex-row max-w-7xl w-full mx-auto">
        
        {/* Sidebar Navigation with Degree & Branch Context */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          activeSemester={activeSemester}
          onSelectSemester={setActiveSemester}
          selectedDegree={selectedDegree}
          selectedSpecialization={selectedSpecialization}
          onOpenDegreeSelector={() => setIsDegreeSelectorOpen(true)}
          isAdmin={user?.role === 'admin'}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* Dynamic Main Stage View */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto min-w-0">
          
          {/* TAB 1: Curriculum & Semester View */}
          {activeTab === 'curriculum' && (
            <SemesterView
              semesters={semesters}
              subjects={currentDegreeSubjects}
              notes={notes}
              activeSemester={activeSemester}
              selectedDegree={selectedDegree}
              selectedSpecialization={selectedSpecialization}
              onOpenDegreeSelector={() => setIsDegreeSelectorOpen(true)}
              onSelectSemester={setActiveSemester}
              onSelectSubject={(sub) => setSelectedSubject(sub)}
              onOpenAiQuizForSubject={(sub) => {
                setSelectedSubject(sub);
                setIsAiQuizOpen(true);
              }}
              onOpenAiPaperForSubject={(sub) => {
                setSelectedSubject(sub);
                setIsAiPaperOpen(true);
              }}
              onViewNote={(note) => setSelectedNote(note)}
              searchQuery={searchQuery}
            />
          )}

          {/* TAB 2: In-Browser Coding & Practice Arena */}
          {activeTab === 'coding-arena' && (
            <CodingArena
              selectedDegree={selectedDegree}
              onOpenAiTutor={() => setIsAiTutorOpen(true)}
            />
          )}

          {/* TAB 3: AI-Powered Internship Guidance & Academic Roadmap System */}
          {activeTab === 'internship-hub' && (
            <InternshipGuidanceHub
              selectedDegree={selectedDegree}
              onOpenAiTutor={() => setIsAiTutorOpen(true)}
            />
          )}

          {/* TAB 4: AI Quiz Engine */}
          {activeTab === 'ai-quiz' && (
            <div className="space-y-6">
              <div className="bg-slate-900 dark:bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden">
                <div className="absolute -top-10 -right-10 w-48 h-48 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
                <div className="relative z-10">
                  <span className="text-xs font-bold text-indigo-300 uppercase tracking-widest bg-indigo-500/20 px-2.5 py-1 rounded-md border border-indigo-500/30 mb-2 inline-block">
                    {selectedDegree.shortName} • Powered by Gemini 3.6 Flash
                  </span>
                  <h2 className="text-2xl font-black text-white">
                    Adaptive AI Quiz Engine
                  </h2>
                  <p className="text-xs text-slate-300 max-w-xl leading-relaxed mt-1">
                    Generate instant MCQs with explanations for {selectedDegree.name} ({selectedSpecialization?.name || 'Curriculum'}), chapters, algorithms, or case laws.
                  </p>
                </div>

                <button
                  onClick={() => setIsAiQuizOpen(true)}
                  className="px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs flex items-center gap-2 shrink-0 transition-all active:scale-95 relative z-10"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Launch Custom AI Quiz</span>
                </button>
              </div>

              {/* Pre-loaded Subjects Quizzes */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {currentDegreeSubjects.slice(0, 6).map((sub) => (
                  <div
                    key={sub.id}
                    className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-600 transition-all shadow-xs hover:shadow-md flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/80">
                          Sem {sub.semester} • {sub.code}
                        </span>
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          {sub.credits} Credits
                        </span>
                      </div>
                      <h3 className="text-base font-black text-slate-900 dark:text-white mb-1">
                        {sub.name} Quiz Practice
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-4">
                        Test your mastery on {sub.topics.join(', ')}.
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedSubject(sub);
                        setIsAiQuizOpen(true);
                      }}
                      className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-600 text-slate-700 dark:text-slate-300 dark:hover:text-white text-xs font-bold transition-all border border-slate-200/80 dark:border-slate-700 flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 group-hover:text-white" />
                      <span>Take {sub.code} AI Quiz</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: Notes & PDF Hub */}
          {activeTab === 'notes-hub' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <FileText className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    <span>{selectedDegree.shortName} Verified Notes & PDF Repository</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Comprehensive study guides, code blueprints, Bare Acts, and faculty lectures.
                  </p>
                </div>

                <button
                  onClick={() => setIsAiSummarizerOpen(true)}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all self-start sm:self-auto"
                >
                  <BrainCircuit className="w-4 h-4 text-indigo-200" />
                  <span>AI Notes Summarizer</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {notes.map((note) => (
                  <div
                    key={note.id}
                    onClick={() => setSelectedNote(note)}
                    className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-600 cursor-pointer transition-all hover:shadow-md group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/80">
                          {note.subjectName}
                        </span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-mono">
                          Sem {note.semester}
                        </span>
                      </div>
                      <h3 className="text-sm font-black text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors mb-2 line-clamp-1">
                        {note.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 mb-4 leading-relaxed">
                        {note.summary || note.content}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>By {note.authorName}</span>
                      <span className="text-indigo-600 dark:text-indigo-400 font-bold group-hover:underline">Read Note →</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'resources' && <StudentResources />}

          {/* TAB 4: AI Academic Mentor & Tutor */}
          {activeTab === 'ai-tutor' && (
            <div className="space-y-6">
              <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 text-center space-y-4 shadow-md text-white relative overflow-hidden">
                <div className="absolute top-0 right-1/2 translate-x-1/2 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="w-16 h-16 rounded-3xl bg-slate-800/80 text-indigo-300 border border-slate-700 flex items-center justify-center mx-auto relative z-10">
                  <BrainCircuit className="w-8 h-8 text-indigo-300 animate-pulse" />
                </div>
                <h2 className="text-2xl font-black text-white relative z-10">
                  Multi-Disciplinary AI Academic Mentor & Tutor
                </h2>
                <p className="text-xs text-slate-300 max-w-lg mx-auto leading-relaxed relative z-10">
                  Ask deep technical or theoretical questions across B.Tech Engineering (CSE, AI/ML, Robotics), Law (IPC, Tort, Jurisprudence), BCA Honours, and Multimedia (Maya, VFX, Unreal 5).
                </p>

                <button
                  onClick={() => setIsAiTutorOpen(true)}
                  className="px-8 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-xs inline-flex items-center gap-2 transition-all active:scale-95 relative z-10"
                >
                  <BrainCircuit className="w-4 h-4 text-indigo-200" />
                  <span>Start Live Session with AI Tutor</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 5: Focus Pomodoro Timer */}
          {activeTab === 'pomodoro' && <PomodoroTimer />}

          {/* TAB 6: To-Do Tracker */}
          {activeTab === 'todos' && (
            <TodoTracker
              todos={todos}
              onAddTodo={handleAddTodo}
              onToggleTodo={handleToggleTodo}
              onDeleteTodo={handleDeleteTodo}
            />
          )}

          {/* TAB 7: Career Roadmaps */}
          {activeTab === 'roadmaps' && <CareerRoadmaps roadmaps={roadmaps} />}

          {/* TAB 8: AI Study Schedule */}
          {activeTab === 'study-plan' && (
            <div className="space-y-6">
              <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 text-center space-y-4 shadow-md text-white relative overflow-hidden">
                <div className="absolute top-0 right-1/2 translate-x-1/2 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="w-16 h-16 rounded-3xl bg-slate-800/80 text-indigo-300 border border-slate-700 flex items-center justify-center mx-auto relative z-10">
                  <Calendar className="w-8 h-8 text-indigo-300" />
                </div>
                <h2 className="text-2xl font-black text-white relative z-10">
                  Personalized AI Exam Study Planner
                </h2>
                <p className="text-xs text-slate-300 max-w-lg mx-auto leading-relaxed relative z-10">
                  Generate a structured 4-week timetable based on {selectedDegree.shortName} Semester {activeSemester}, your target exam date, and focus subjects.
                </p>

                <button
                  onClick={() => setIsAiPlannerOpen(true)}
                  className="px-8 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-xs inline-flex items-center gap-2 transition-all active:scale-95 relative z-10"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Generate AI Timetable</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 9: Admin Faculty Desk */}
          {activeTab === 'admin' && (
            <AdminPanel
              user={user}
              subjects={subjects}
              notes={notes}
              selectedDegree={selectedDegree}
              selectedSpecialization={selectedSpecialization}
              onAddNote={handleAddNote}
              onAddSubject={handleAddSubject}
              onToggleAdminRole={() => {
                if (user) {
                  setUser({ ...user, role: user.role === 'admin' ? 'student' : 'admin' });
                }
              }}
            />
          )}

        </main>
      </div>

      {/* ALL MODAL OVERLAYS */}

      {/* Degree & Specialization Program Selector Modal */}
      <DegreeSelectorModal
        isOpen={isDegreeSelectorOpen}
        onClose={() => setIsDegreeSelectorOpen(false)}
        selectedDegree={selectedDegree}
        selectedSpecialization={selectedSpecialization}
        selectedSemester={activeSemester}
        onApply={handleApplyDegree}
      />
      
      {/* Subject Detail Modal */}
      {selectedSubject && (
        <SubjectDetailModal
          subject={selectedSubject}
          notes={notes}
          onClose={() => setSelectedSubject(null)}
          onOpenAiQuiz={(sub) => {
            setSelectedSubject(sub);
            setIsAiQuizOpen(true);
          }}
          onOpenAiPaper={(sub) => {
            setSelectedSubject(sub);
            setIsAiPaperOpen(true);
          }}
          onViewNote={(note) => {
            setSelectedSubject(null);
            setSelectedNote(note);
          }}
        />
      )}

      {/* Note PDF Viewer Modal */}
      {selectedNote && (
        <PdfViewerModal
          note={selectedNote}
          onClose={() => setSelectedNote(null)}
          onLikeNote={handleLikeNote}
          onSummarizeNoteWithAi={handleSummarizeFromNote}
        />
      )}

      {/* AI Quiz Generator Modal */}
      {isAiQuizOpen && (
        <AiQuizGeneratorModal
          initialSubject={selectedSubject}
          allSubjects={currentDegreeSubjects}
          onClose={() => setIsAiQuizOpen(false)}
        />
      )}

      {/* AI Note Summarizer Modal */}
      {isAiSummarizerOpen && (
        <AiNoteSummarizerModal
          initialText={summarizerText}
          initialSubject={summarizerSubject}
          initialTopic={summarizerTopic}
          onClose={() => setIsAiSummarizerOpen(false)}
        />
      )}

      {/* AI Question Paper Generator Modal */}
      {isAiPaperOpen && (
        <AiQuestionPaperModal
          initialSubject={selectedSubject}
          allSubjects={currentDegreeSubjects}
          onClose={() => setIsAiPaperOpen(false)}
        />
      )}

      {/* AI Study Planner Modal */}
      {isAiPlannerOpen && (
        <AiStudyPlannerModal
          activeSemester={activeSemester}
          onClose={() => setIsAiPlannerOpen(false)}
        />
      )}

      {/* AI Multi-Degree Mentor & Tutor Modal */}
      {isAiTutorOpen && (
        <AiTutorChatModal
          onClose={() => setIsAiTutorOpen(false)}
          contextSubject={`${selectedDegree.shortName} Semester ${activeSemester}`}
          selectedDegree={selectedDegree}
          selectedSpecialization={selectedSpecialization}
        />
      )}

    </div>
  );
}
