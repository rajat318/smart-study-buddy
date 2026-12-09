import React, { useState, useEffect, useMemo, useRef, useCallback, Suspense, lazy } from 'react';
import { SUPPORTED_DEGREES, DEGREE_SEMESTERS } from './data/degreeCatalog';
import { 
  User, 
  Semester, 
  Subject, 
  Note, 
  TodoItem, 
  CareerRoadmap, 
  Degree,
  Specialization,
  DegreeId,
  PyqPaper
} from './types';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { SemesterView } from './components/SemesterView';

const DegreeSelectorModal = lazy(() => import('./components/DegreeSelectorModal').then((m) => ({ default: m.DegreeSelectorModal })));
const SubjectDetailModal = lazy(() => import('./components/SubjectDetailModal').then((m) => ({ default: m.SubjectDetailModal })));
const PdfViewerModal = lazy(() => import('./components/PdfViewerModal').then((m) => ({ default: m.PdfViewerModal })));
const AiQuizGeneratorModal = lazy(() => import('./components/AiQuizGeneratorModal').then((m) => ({ default: m.AiQuizGeneratorModal })));
const AiNoteSummarizerModal = lazy(() => import('./components/AiNoteSummarizerModal').then((m) => ({ default: m.AiNoteSummarizerModal })));
const AiQuestionPaperModal = lazy(() => import('./components/AiQuestionPaperModal').then((m) => ({ default: m.AiQuestionPaperModal })));
const AiStudyPlannerModal = lazy(() => import('./components/AiStudyPlannerModal').then((m) => ({ default: m.AiStudyPlannerModal })));
const AiTutorChatModal = lazy(() => import('./components/AiTutorChatModal').then((m) => ({ default: m.AiTutorChatModal })));
const PomodoroTimer = lazy(() => import('./components/PomodoroTimer').then((m) => ({ default: m.PomodoroTimer })));
const TodoTracker = lazy(() => import('./components/TodoTracker').then((m) => ({ default: m.TodoTracker })));
const CareerRoadmaps = lazy(() => import('./components/CareerRoadmaps').then((m) => ({ default: m.CareerRoadmaps })));
const CodingArena = lazy(() => import('./components/CodingArena').then((m) => ({ default: m.CodingArena })));
const UniversalInternshipHub = lazy(() => import('./components/UniversalInternshipHub').then((m) => ({ default: m.UniversalInternshipHub })));
const AdminPanel = lazy(() => import('./components/AdminPanel').then((m) => ({ default: m.AdminPanel })));
const StudentResources = lazy(() => import('./components/StudentResources').then((m) => ({ default: m.StudentResources })));
const NotesHub = lazy(() => import('./components/NotesHub').then((m) => ({ default: m.NotesHub })));
const PyqHub = lazy(() => import('./components/PyqHub').then((m) => ({ default: m.PyqHub })));
const StudyPlannerPanel = lazy(() => import('./components/StudyPlannerPanel').then((m) => ({ default: m.StudyPlannerPanel })));
const StudentProgressDashboard = lazy(() => import('./components/StudentProgressDashboard').then((m) => ({ default: m.StudentProgressDashboard })));
const HelpFeedbackHub = lazy(() => import('./components/HelpFeedbackHub').then((m) => ({ default: m.HelpFeedbackHub })));

import { Sparkles, BrainCircuit } from 'lucide-react';

const DashboardTabSkeleton = () => (
  <div className="space-y-4 animate-pulse py-4">
    <div className="h-8 w-56 rounded-xl bg-slate-200 dark:bg-slate-800" />
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <div className="h-36 rounded-2xl bg-slate-200/80 dark:bg-slate-800/80" />
      <div className="h-36 rounded-2xl bg-slate-200/80 dark:bg-slate-800/80" />
      <div className="h-36 rounded-2xl bg-slate-200/80 dark:bg-slate-800/80 hidden lg:block" />
    </div>
  </div>
);

interface AppProps {
  adminOnly?: boolean;
}

const getInitialAcademicContext = (u: User | null) => {
  const degree = SUPPORTED_DEGREES.find((d) => d.id === u?.degreeId) || SUPPORTED_DEGREES[0];
  const specialization =
    degree.specializations.find((s) => s.id === u?.specializationId) ||
    degree.specializations[0];
  const rawSem = Number(u?.semester ?? u?.bcaSemester ?? 1);
  const semester = Number.isFinite(rawSem)
    ? Math.min(Math.max(1, rawSem), degree.totalSemesters)
    : 1;
  return { degree, specialization, semester };
};

export default function App({ adminOnly = false }: AppProps) {
  // App User State
  const [user, setUser] = useState<User | null>(() => {
    const storedUser = localStorage.getItem('smart-study-buddy-user');
    if (!storedUser) return null;
    try {
      return JSON.parse(storedUser) as User;
    } catch {
      localStorage.removeItem('smart-study-buddy-user');
      return null;
    }
  });

  const initialAcademic = getInitialAcademicContext(user);

  // Degree & Branch Curriculum Context initialized from authenticated student profile
  const [selectedDegree, setSelectedDegree] = useState<Degree>(initialAcademic.degree);
  const [selectedSpecialization, setSelectedSpecialization] = useState<Specialization>(initialAcademic.specialization);
  const [activeSemester, setActiveSemester] = useState<number>(initialAcademic.semester);
  const [isDegreeSelectorOpen, setIsDegreeSelectorOpen] = useState<boolean>(false);

  const [initialCodingProblemId, setInitialCodingProblemId] = useState<string | null>(null);
  const [studyPlanRefreshKey, setStudyPlanRefreshKey] = useState<number>(0);
  const [initialSupportTicketId, setInitialSupportTicketId] = useState<string | null>(null);
  const [notificationRefreshSignal, setNotificationRefreshSignal] = useState<number>(0);

  const [activeTab, setActiveTab] = useState<string>(adminOnly ? 'admin' : 'curriculum');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Datasets from API Backend (initialized with master catalog)
  const [availableDegrees, setAvailableDegrees] = useState<Degree[]>(SUPPORTED_DEGREES);
  const [semesters, setSemesters] = useState<Semester[]>(
    DEGREE_SEMESTERS[initialAcademic.degree.id] || DEGREE_SEMESTERS['btech']
  );
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [pyqs, setPyqs] = useState<PyqPaper[]>([]);
  const [notesLoading, setNotesLoading] = useState<boolean>(true);
  const [notesError, setNotesError] = useState<string>('');
  const [pyqsLoading, setPyqsLoading] = useState<boolean>(false);
  const [pyqsError, setPyqsError] = useState<string>('');
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [roadmaps, setRoadmaps] = useState<CareerRoadmap[]>([]);
  const loadedPyqKeyRef = useRef<string>('');
  const loadedRoadmapDegreeRef = useRef<string>('');

  // Modals state
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [viewerIsPyq, setViewerIsPyq] = useState<boolean>(false);

  const [isAiQuizOpen, setIsAiQuizOpen] = useState<boolean>(false);
  const [isAiSummarizerOpen, setIsAiSummarizerOpen] = useState<boolean>(false);
  const [isAiPaperOpen, setIsAiPaperOpen] = useState<boolean>(false);
  const [isAiPlannerOpen, setIsAiPlannerOpen] = useState<boolean>(false);
  const [isAiTutorOpen, setIsAiTutorOpen] = useState<boolean>(false);

  // Note Summarizer Initial Data
  const [summarizerText, setSummarizerText] = useState<string>('');
  const [summarizerNoteUrl, setSummarizerNoteUrl] = useState<string>('');
  const [summarizerSubject, setSummarizerSubject] = useState<string>('Artificial Intelligence');
  const [summarizerTopic, setSummarizerTopic] = useState<string>('A* Search Algorithm');

  // Sync authenticated student profile with backend on mount
  useEffect(() => {
    if (!user?.token) return;
    let cancelled = false;
    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${user.token}` }
    })
      .then(async (res) => {
        if (cancelled) return;
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem('smart-study-buddy-user');
          setUser(null);
          window.location.assign('/login');
          return;
        }
        if (!res.ok) return;
        const data = (await res.json()) as { user?: User };
        if (data.user) {
          const syncedUser: User = { ...data.user, token: user.token };
          localStorage.setItem('smart-study-buddy-user', JSON.stringify(syncedUser));
          setUser(syncedUser);
          const nextContext = getInitialAcademicContext(syncedUser);
          setSelectedDegree((prev) => (prev.id === nextContext.degree.id ? prev : nextContext.degree));
          setSelectedSpecialization((prev) =>
            prev?.id === nextContext.specialization?.id ? prev : nextContext.specialization
          );
          setActiveSemester((prev) => (prev === nextContext.semester ? prev : nextContext.semester));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch degrees list once on mount (reduces redundant network calls on degree switch)
  useEffect(() => {
    fetch('/api/curriculum/degrees')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.degrees && Array.isArray(data.degrees) && data.degrees.length > 0) {
          setAvailableDegrees(data.degrees);
        }
      })
      .catch(() => {});
  }, []);

  const fetchCurriculumAndMaterials = useCallback(() => {
    const curSemesters = DEGREE_SEMESTERS[selectedDegree.id] || DEGREE_SEMESTERS['btech'];
    setSemesters(curSemesters);

    setNotesLoading(true);
    setNotesError('');
    fetch(`/api/curriculum/subjects?degree=${selectedDegree.id}&specialization=${selectedSpecialization?.id || 'all'}`, {
      headers: user?.token ? { Authorization: `Bearer ${user.token}` } : {}
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load curriculum & notes.');
        if (data.subjects) setSubjects(data.subjects);
        if (data.notes) setNotes(data.notes);
        if (Array.isArray(data.semesters) && data.semesters.length > 0) {
          setSemesters(data.semesters);
        }
      })
      .catch(async (err: any) => {
        setNotesError(err.message || 'Unable to sync study notes.');
        try {
          const fallbackMod = await import('./data/curriculumData');
          const filteredSubs = fallbackMod.ALL_SUBJECTS.filter((s) => s.degreeId === selectedDegree.id);
          setSubjects(filteredSubs.length > 0 ? filteredSubs : fallbackMod.ALL_SUBJECTS);
          setNotes(fallbackMod.ALL_NOTES.filter((n) => !n.degreeId || n.degreeId === selectedDegree.id));
        } catch {
          // ignore offline chunk error
        }
      })
      .finally(() => setNotesLoading(false));
  }, [selectedDegree.id, selectedSpecialization?.id, user?.token]);

  const fetchPyqsIfNeeded = useCallback(
    (force = false) => {
      const pyqKey = `${selectedDegree.id}:${selectedSpecialization?.id || 'all'}`;
      if (!force && loadedPyqKeyRef.current === pyqKey) return;
      loadedPyqKeyRef.current = pyqKey;
      setPyqsLoading(true);
      setPyqsError('');
      fetch(`/api/pyqs?degree=${selectedDegree.id}&specialization=${selectedSpecialization?.id || 'all'}`)
        .then(async (res) => {
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Failed to load question papers.');
          setPyqs(data.pyqs || []);
        })
        .catch((err: any) => {
          loadedPyqKeyRef.current = '';
          setPyqsError(err.message || 'Unable to load previous year question papers.');
          setPyqs([]);
        })
        .finally(() => setPyqsLoading(false));
    },
    [selectedDegree.id, selectedSpecialization?.id]
  );

  // Lazy-fetch PYQs only when viewing PYQ Hub, Subject details, or AI Practice Paper
  useEffect(() => {
    if (activeTab === 'pyq-hub' || selectedSubject !== null || isAiPaperOpen) {
      fetchPyqsIfNeeded(false);
    }
  }, [activeTab, selectedSubject, isAiPaperOpen, fetchPyqsIfNeeded]);

  // Lazy-fetch Career Roadmaps only when viewing Roadmaps or Progress tab
  useEffect(() => {
    if (activeTab !== 'roadmaps' && activeTab !== 'progress') return;
    if (loadedRoadmapDegreeRef.current === selectedDegree.id) return;
    loadedRoadmapDegreeRef.current = selectedDegree.id;
    fetch(`/api/roadmaps?degree=${selectedDegree.id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then(async (data) => {
        if (Array.isArray(data?.roadmaps) && data.roadmaps.length > 0) {
          setRoadmaps(data.roadmaps);
        } else {
          const fallbackMod = await import('./data/curriculumData');
          const filtered = fallbackMod.ALL_CAREER_ROADMAPS.filter((r) => !r.degreeId || r.degreeId === selectedDegree.id);
          setRoadmaps(filtered.length > 0 ? filtered : fallbackMod.ALL_CAREER_ROADMAPS);
        }
      })
      .catch(async () => {
        try {
          const fallbackMod = await import('./data/curriculumData');
          const filtered = fallbackMod.ALL_CAREER_ROADMAPS.filter((r) => !r.degreeId || r.degreeId === selectedDegree.id);
          setRoadmaps(filtered.length > 0 ? filtered : fallbackMod.ALL_CAREER_ROADMAPS);
        } catch {
          // ignore
        }
      });
  }, [activeTab, selectedDegree.id]);

  // Fetch and sync core curriculum & notes when Degree, Branch, or Authenticated User changes
  useEffect(() => {
    loadedPyqKeyRef.current = '';
    fetchCurriculumAndMaterials();
  }, [fetchCurriculumAndMaterials]);

  const handleOpenPyqPreview = (paper: PyqPaper) => {
    const mapped: Note = {
      id: paper.id,
      title: paper.title,
      subjectId: paper.subjectId,
      subjectName: paper.subjectName,
      degreeId: paper.degreeId,
      specializationId: paper.specializationId,
      semester: paper.semester,
      module: `${paper.examYear} · ${paper.examType}`,
      topic: `${paper.examYear} ${paper.examType} Exam Paper`,
      content: '',
      fileType: 'pdf',
      fileSize: paper.fileSize,
      likes: 0,
      downloadUrl: paper.fileUrl,
      authorName: paper.uploadedBy,
      createdAt: paper.uploadedAt?.split('T')[0] || String(paper.examYear)
    };
    setViewerIsPyq(true);
    setSelectedNote(mapped);
  };

  // Initial Todos Fetch (Authenticated & User-Scoped)
  useEffect(() => {
    if (!user?.token) return;
    fetch('/api/todos', {
      headers: { Authorization: `Bearer ${user.token}` }
    })
      .then((res) => (res.ok ? res.json() : { todos: [] }))
      .then((data) => {
        if (Array.isArray(data.todos)) setTodos(data.todos);
      })
      .catch(() => {});
  }, [user?.token]);

  // Degree Switch Handler (persists updated preferences to backend & localStorage)
  const handleApplyDegree = async (deg: Degree, spec: Specialization, sem: number) => {
    setSelectedDegree(deg);
    setSelectedSpecialization(spec);
    setActiveSemester(sem);

    if (user) {
      const optimisticUser: User = {
        ...user,
        degreeId: deg.id,
        specializationId: spec.id,
        semester: sem,
        bcaSemester: sem
      };
      setUser(optimisticUser);
      localStorage.setItem('smart-study-buddy-user', JSON.stringify(optimisticUser));

      if (!user.token) return;
      try {
        const res = await fetch('/api/auth/profile', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${user.token}`
          },
          body: JSON.stringify({
            degreeId: deg.id,
            specializationId: spec.id,
            semester: sem
          })
        });
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem('smart-study-buddy-user');
          setUser(null);
          window.location.assign('/login');
          return;
        }
        if (res.ok) {
          const data = (await res.json()) as { user?: User };
          if (data.user) {
            const syncedUser: User = { ...data.user, token: user.token };
            setUser(syncedUser);
            localStorage.setItem('smart-study-buddy-user', JSON.stringify(syncedUser));
          }
        }
      } catch {
        // Keep optimistic local update if request fails transiently
      }
    }
  };

  // Handlers for Todos (Authenticated Persistence with truthful error propagation)
  const handleAddTodo = async (
    title: string,
    subject: string,
    priority: 'low' | 'medium' | 'high',
    dueDate: string,
    category: TodoItem['category'] = 'General'
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!user?.token) {
      return { ok: false, error: 'Please sign in again to add study tasks.' };
    }
    try {
      const res = await fetch('/api/todos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`
        },
        body: JSON.stringify({
          title,
          subject,
          category,
          dueDate,
          priority
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { ok: false, error: data.error || 'Could not add task right now.' };
      }
      if (data.todo) {
        setTodos((prev) => (prev.some((t) => t.id === data.todo.id) ? prev : [data.todo, ...prev]));
        return { ok: true };
      }
      return { ok: false, error: 'Task response was incomplete. Please try again.' };
    } catch {
      return { ok: false, error: 'Unable to reach the server. Please try again.' };
    }
  };

  const handleEditTodo = async (
    id: string,
    updates: {
      title: string;
      subject: string;
      priority: 'low' | 'medium' | 'high';
      dueDate: string;
      category: NonNullable<TodoItem['category']>;
    }
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!user?.token) {
      return { ok: false, error: 'Please sign in again to edit study tasks.' };
    }
    try {
      const res = await fetch(`/api/todos/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`
        },
        body: JSON.stringify(updates)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { ok: false, error: data.error || 'Could not update task right now.' };
      }
      if (data.todo) {
        setTodos((prev) => prev.map((t) => (t.id === id ? data.todo : t)));
        return { ok: true };
      }
      return { ok: false, error: 'Task update returned an invalid response.' };
    } catch {
      return { ok: false, error: 'Unable to reach the server. Please try again.' };
    }
  };

  const handleToggleTodo = async (id: string, completed: boolean): Promise<{ ok: boolean; error?: string }> => {
    if (!user?.token) {
      return { ok: false, error: 'Please sign in again to update study tasks.' };
    }
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, completed } : t)));
    try {
      const res = await fetch(`/api/todos/${id}/toggle`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`
        }
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !completed } : t)));
        return { ok: false, error: data.error || 'Could not update task status.' };
      }
      if (data.todo) {
        setTodos((prev) => prev.map((t) => (t.id === id ? data.todo : t)));
      }
      return { ok: true };
    } catch {
      setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !completed } : t)));
      return { ok: false, error: 'Unable to update task status right now.' };
    }
  };

  const handleDeleteTodo = async (id: string): Promise<{ ok: boolean; error?: string }> => {
    if (!user?.token) {
      return { ok: false, error: 'Please sign in again to delete study tasks.' };
    }
    const prevTodos = todos;
    setTodos((prev) => prev.filter((t) => t.id !== id));
    try {
      const res = await fetch(`/api/todos/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${user.token}` }
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setTodos(prevTodos);
        return { ok: false, error: data.error || 'Could not delete task right now.' };
      }
      return { ok: true };
    } catch {
      setTodos(prevTodos);
      return { ok: false, error: 'Unable to reach the server. Please try again.' };
    }
  };

  // Handler for Likes
  const handleLikeNote = async (noteId: string) => {
    if (!user?.token) return;
    try {
      const res = await fetch(`/api/notes/${noteId}/like`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${user.token}` }
      });
      if (!res.ok) return;
      const data = await res.json();
      const updatedLikes = typeof data.likes === 'number' ? data.likes : undefined;
      const likedByMe = Boolean(data.likedByMe ?? true);
      setNotes((prev) =>
        prev.map((n) =>
          n.id === noteId
            ? { ...n, likes: updatedLikes !== undefined ? updatedLikes : n.likes + 1, likedByMe }
            : n
        )
      );
      setSelectedNote((prev) =>
        prev && prev.id === noteId
          ? { ...prev, likes: updatedLikes !== undefined ? updatedLikes : prev.likes + 1, likedByMe }
          : prev
      );
    } catch {
      // keep existing persisted likes count
    }
  };

  // Handler for Admin Publishing Notes
  const handleAddNote = async (noteData: Partial<Note>) => {
    const res = await fetch('/api/notes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(user?.token ? { Authorization: `Bearer ${user.token}` } : {})
      },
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
      headers: {
        'Content-Type': 'application/json',
        ...(user?.token ? { Authorization: `Bearer ${user.token}` } : {})
      },
      body: JSON.stringify(subjectData)
    });
    const data = await res.json();
    if (data.subject) {
      setSubjects((prev) => [data.subject, ...prev]);
    }
  };

  // Trigger Summarizer from PDF modal
  const handleSummarizeFromNote = (noteText: string, subject: string, topic: string, noteUrl?: string) => {
    setSummarizerText(noteUrl ? '' : noteText);
    setSummarizerNoteUrl(noteUrl || '');
    setSummarizerSubject(subject);
    setSummarizerTopic(topic);
    setSelectedNote(null);
    setIsAiSummarizerOpen(true);
  };

  // Filtered Subjects for active degree (memoized to prevent needless child re-renders)
  const currentDegreeSubjects = useMemo(
    () => subjects.filter((s) => !s.degreeId || s.degreeId === selectedDegree.id),
    [subjects, selectedDegree.id]
  );

  if (!user) return null;

  return (
    <div className="min-h-dvh lg:h-dvh lg:overflow-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans antialiased selection:bg-indigo-500 selection:text-white transition-colors duration-200">
      
      {/* Top Navigation Bar with Dynamic Degree Selector */}
      <Navbar
        user={user}
        onOpenAuth={() => {}}
        onLogout={() => {
          const token = user?.token;
          if (token) {
            fetch('/api/auth/logout', {
              method: 'POST',
              headers: { Authorization: `Bearer ${token}` }
            }).catch(() => {});
          }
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
        notificationRefreshSignal={notificationRefreshSignal}
        onOpenSupportTicket={(ticketId) => {
          if (ticketId) setInitialSupportTicketId(ticketId);
          setActiveTab('help-support');
        }}
      />

      {/* Main App Layout */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row max-w-[1440px] w-full mx-auto">
        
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
        <main className="flex-1 min-w-0 min-h-0 p-4 sm:p-6 lg:p-8 lg:overflow-y-auto">
          <Suspense fallback={<DashboardTabSkeleton />}>
          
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
              onViewNote={(note) => {
                setViewerIsPyq(false);
                setSelectedNote(note);
              }}
              searchQuery={searchQuery}
            />
          )}

          {/* TAB 2: In-Browser Coding & Practice Arena */}
          {activeTab === 'coding-arena' && (
            <CodingArena
              selectedDegree={selectedDegree}
              initialProblemId={initialCodingProblemId}
              onOpenAiTutor={() => setIsAiTutorOpen(true)}
            />
          )}

          {/* TAB 3: Universal Internship Directory, Bookmarks, Kanban Tracker & AI Advisor */}
          {activeTab === 'internship-hub' && (
            <UniversalInternshipHub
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
            <NotesHub
              notes={notes}
              subjects={subjects}
              selectedDegree={selectedDegree}
              activeSemester={activeSemester}
              loading={notesLoading}
              error={notesError}
              onViewNote={(note) => {
                setViewerIsPyq(false);
                setSelectedNote(note);
              }}
              onOpenAiSummarizer={() => {
                setSummarizerNoteUrl('');
                setIsAiSummarizerOpen(true);
              }}
              onRetry={fetchCurriculumAndMaterials}
            />
          )}

          {activeTab === 'pyq-hub' && (
            <PyqHub
              pyqs={pyqs}
              subjects={subjects}
              selectedDegree={selectedDegree}
              activeSemester={activeSemester}
              loading={pyqsLoading}
              error={pyqsError}
              onPreviewPyq={handleOpenPyqPreview}
              onRetry={() => fetchPyqsIfNeeded(true)}
              onOpenAiPaper={() => setIsAiPaperOpen(true)}
            />
          )}

          {activeTab === 'resources' && (
            <StudentResources
              selectedDegree={selectedDegree}
              selectedSpecialization={selectedSpecialization}
              activeSemester={activeSemester}
            />
          )}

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
              onEditTodo={handleEditTodo}
              onToggleTodo={handleToggleTodo}
              onDeleteTodo={handleDeleteTodo}
            />
          )}

          {/* TAB 6B: Consolidated Progress & Genuine Streak Dashboard */}
          {activeTab === 'progress' && (
            <StudentProgressDashboard onNavigateTab={(tab) => setActiveTab(tab)} />
          )}

          {/* TAB 7: Career Roadmaps */}
          {activeTab === 'roadmaps' && (
            <CareerRoadmaps
              roadmaps={roadmaps}
              selectedDegree={selectedDegree}
              onOpenCodingProblem={(probId) => {
                setInitialCodingProblemId(probId);
                setActiveTab('coding-arena');
              }}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          )}

          {/* TAB 8: AI Study Schedule & Saved Plans */}
          {activeTab === 'study-plan' && (
            <StudyPlannerPanel
              key={studyPlanRefreshKey}
              selectedDegree={selectedDegree}
              activeSemester={activeSemester}
              todos={todos}
              onTodoSynced={(newTodo) => {
                setTodos((prev) => (prev.some((t) => t.id === newTodo.id) ? prev : [newTodo, ...prev]));
              }}
              onOpenAiPlannerModal={() => setIsAiPlannerOpen(true)}
            />
          )}

          {/* TAB 8B: Help, Support Tickets, Reviews & Feedback Center */}
          {activeTab === 'help-support' && (
            <HelpFeedbackHub
              user={user}
              selectedDegree={selectedDegree}
              activeSemester={activeSemester}
              onOpenAuth={() => window.location.assign('/login')}
              initialTicketId={initialSupportTicketId}
              onClearInitialTicket={() => setInitialSupportTicketId(null)}
              onNotificationsChanged={() => setNotificationRefreshSignal((n) => n + 1)}
            />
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

          </Suspense>
        </main>
      </div>

      {/* ALL MODAL OVERLAYS */}
      <Suspense fallback={null}>

      {/* Degree & Specialization Program Selector Modal (mounted lazily only when open) */}
      {isDegreeSelectorOpen && (
        <DegreeSelectorModal
          isOpen={isDegreeSelectorOpen}
          onClose={() => setIsDegreeSelectorOpen(false)}
          degrees={availableDegrees}
          selectedDegree={selectedDegree}
          selectedSpecialization={selectedSpecialization}
          selectedSemester={activeSemester}
          onApply={handleApplyDegree}
        />
      )}
      
      {/* Subject Detail Modal */}
      {selectedSubject && (
        <SubjectDetailModal
          subject={selectedSubject}
          notes={notes}
          pyqs={pyqs}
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
            setViewerIsPyq(false);
            setSelectedNote(note);
          }}
          onViewPyq={(paper) => {
            setSelectedSubject(null);
            handleOpenPyqPreview(paper);
          }}
        />
      )}

      {/* Note PDF Viewer Modal */}
      {selectedNote && (
        <PdfViewerModal
          note={selectedNote}
          isPyq={viewerIsPyq}
          onClose={() => {
            setSelectedNote(null);
            setViewerIsPyq(false);
          }}
          onLikeNote={handleLikeNote}
          onSummarizeNoteWithAi={handleSummarizeFromNote}
        />
      )}

      {/* AI Quiz Generator Modal */}
      {isAiQuizOpen && (
        <AiQuizGeneratorModal
          initialSubject={selectedSubject}
          allSubjects={currentDegreeSubjects}
          selectedDegree={selectedDegree}
          selectedSpecialization={selectedSpecialization}
          onClose={() => setIsAiQuizOpen(false)}
        />
      )}

      {/* AI Note Summarizer Modal */}
      {isAiSummarizerOpen && (
        <AiNoteSummarizerModal
          initialText={summarizerText}
          initialNoteUrl={summarizerNoteUrl}
          initialSubject={summarizerSubject}
          initialTopic={summarizerTopic}
          degreeName={selectedDegree.name}
          onClose={() => setIsAiSummarizerOpen(false)}
        />
      )}

      {/* AI Question Paper Generator Modal */}
      {isAiPaperOpen && (
        <AiQuestionPaperModal
          initialSubject={selectedSubject}
          allSubjects={currentDegreeSubjects}
          degreeName={selectedDegree.name}
          onClose={() => setIsAiPaperOpen(false)}
        />
      )}

      {/* AI Study Planner Modal */}
      {isAiPlannerOpen && (
        <AiStudyPlannerModal
          activeSemester={activeSemester}
          selectedDegree={selectedDegree}
          selectedSpecialization={selectedSpecialization}
          allSubjects={currentDegreeSubjects}
          onClose={() => {
            setIsAiPlannerOpen(false);
            setStudyPlanRefreshKey((k) => k + 1);
          }}
        />
      )}

      {/* AI Multi-Degree Mentor & Tutor Modal */}
      {isAiTutorOpen && (
        <AiTutorChatModal
          onClose={() => setIsAiTutorOpen(false)}
          contextSubject={`${selectedDegree.shortName} Semester ${activeSemester}`}
          selectedDegree={selectedDegree}
          selectedSpecialization={selectedSpecialization}
          activeSemester={activeSemester}
          syllabusTopics={currentDegreeSubjects
            .filter((s) => s.semester === activeSemester)
            .flatMap((s) => s.topics || [])}
        />
      )}
      </Suspense>

    </div>
  );
}
