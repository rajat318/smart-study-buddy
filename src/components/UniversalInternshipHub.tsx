import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Briefcase,
  Compass,
  CheckSquare,
  Sparkles,
  Search,
  ExternalLink,
  Plus,
  Calendar,
  MapPin,
  DollarSign,
  Building2,
  Scale,
  Palette,
  Cpu,
  Code,
  Check,
  Trash2,
  Clock,
  AlertCircle,
  Copy,
  Download,
  FileText,
  Mail,
  Bookmark,
  Eye,
  X
} from 'lucide-react';
import {
  InternshipOpportunity,
  UserApplication,
  InternshipCategory,
  ApplicationStatus,
  Degree,
  CoverLetterResponse
} from '../types';
import {
  VERIFIED_INTERNSHIPS,
  DEGREE_CAREER_PLAYBOOKS
} from '../data/internshipData';
import { InternshipGuidanceHub } from './InternshipGuidanceHub';

interface UniversalInternshipHubProps {
  selectedDegree: Degree;
  onOpenAiTutor?: () => void;
}

export const UniversalInternshipHub: React.FC<UniversalInternshipHubProps> = ({
  selectedDegree,
  onOpenAiTutor
}) => {
  // Navigation Sub-Tabs
  const [hubTab, setHubTab] = useState<'directory' | 'tracker' | 'ai-advisor' | 'playbooks' | 'ai-cover-letter'>('directory');
  const [degreeFilter, setDegreeFilter] = useState<InternshipCategory>(
    (selectedDegree.id === 'btech' || selectedDegree.id === 'bca' || selectedDegree.id === 'law' || selectedDegree.id === 'multimedia')
      ? selectedDegree.id
      : 'all'
  );

  // Directory State
  const [internships, setInternships] = useState<InternshipOpportunity[]>(VERIFIED_INTERNSHIPS);
  const [loadingDirectory, setLoadingDirectory] = useState<boolean>(true);
  const [directoryError, setDirectoryError] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [platformFilter, setPlatformFilter] = useState<string>('all');
  const [workModeFilter, setWorkModeFilter] = useState<string>('all');
  const [paidFilter, setPaidFilter] = useState<'all' | 'paid' | 'unpaid'>('all');
  const [bookmarkedOnly, setBookmarkedOnly] = useState<boolean>(false);
  const [hideExpired, setHideExpired] = useState<boolean>(false);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [selectedInternship, setSelectedInternship] = useState<InternshipOpportunity | null>(null);
  const [trackerFeedback, setTrackerFeedback] = useState<string>('');

  // Kanban Application Tracker State
  const [applications, setApplications] = useState<UserApplication[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [newAppForm, setNewAppForm] = useState({
    jobTitle: '',
    company: '',
    stipend: '',
    location: '',
    status: 'Saved' as ApplicationStatus,
    notes: '',
    interviewDate: ''
  });

  // AI Cover Letter Generator State
  const [isGeneratingCoverLetter, setIsGeneratingCoverLetter] = useState<boolean>(false);
  const [coverLetterError, setCoverLetterError] = useState<string | null>(null);
  const [coverLetterForm, setCoverLetterForm] = useState({
    targetCompany: '',
    targetRole: '',
    skills: '',
    experienceOrProjects: '',
    tone: 'confident' as 'confident' | 'enthusiastic' | 'formal-legal' | 'creative'
  });
  const [generatedLetter, setGeneratedLetter] = useState<CoverLetterResponse | null>(null);
  const [copiedSection, setCopiedSection] = useState<'email' | 'letter' | null>(null);

  const getAuthHeaders = useCallback((): Record<string, string> => {
    try {
      const token = JSON.parse(localStorage.getItem('smart-study-buddy-user') || '{}').token || '';
      return token ? { Authorization: `Bearer ${token}` } : {};
    } catch {
      return {};
    }
  }, []);

  useEffect(() => {
    setLoadingDirectory(true);
    setDirectoryError('');
    fetch('/api/internships')
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load internships.');
        if (Array.isArray(data.internships)) {
          setInternships(data.internships);
        }
      })
      .catch((err: unknown) => {
        setDirectoryError(err instanceof Error ? err.message : 'Unable to reach server; showing cached sample listings.');
      })
      .finally(() => setLoadingDirectory(false));

    const authHeaders = getAuthHeaders();
    if (!authHeaders.Authorization) {
      setApplications([]);
      setBookmarks([]);
      return;
    }

    Promise.all([
      fetch('/api/internships/applications', { headers: authHeaders }).then((r) => (r.ok ? r.json() : { applications: [] })),
      fetch('/api/internships/bookmarks', { headers: authHeaders }).then((r) => (r.ok ? r.json() : { bookmarks: [] }))
    ])
      .then(([appData, bmData]) => {
        if (Array.isArray(appData?.applications)) setApplications(appData.applications);
        if (Array.isArray(bmData?.bookmarks)) setBookmarks(bmData.bookmarks);
      })
      .catch(() => {});
  }, [getAuthHeaders]);

  useEffect(() => {
    if (selectedDegree.id === 'btech' || selectedDegree.id === 'bca' || selectedDegree.id === 'law' || selectedDegree.id === 'multimedia') {
      setDegreeFilter(selectedDegree.id as InternshipCategory);
    }
  }, [selectedDegree.id]);

  const todayIso = useMemo(() => new Date().toISOString().split('T')[0], []);
  const isInternshipExpired = (deadline: string) => /^\d{4}-\d{2}-\d{2}$/.test(deadline) && deadline < todayIso;

  const normalizeTrackerStatus = (status: ApplicationStatus): 'Saved' | 'Applied' | 'Interview' | 'Selected' | 'Rejected' => {
    if (status === 'Interviewing') return 'Interview';
    if (status === 'Accepted') return 'Selected';
    if (status === 'Saved' || status === 'Applied' || status === 'Interview' || status === 'Selected' || status === 'Rejected') {
      return status;
    }
    return 'Applied';
  };

  // Filtered Internships
  const filteredInternships = internships.filter((item) => {
    const matchesDegree = degreeFilter === 'all' || item.degreeCategory === 'all' || item.degreeCategory === degreeFilter;
    const matchesPlatform = platformFilter === 'all' || item.sourcePlatform.toLowerCase() === platformFilter.toLowerCase();
    const itemMode =
      item.workMode ||
      (item.location.toLowerCase().includes('remote')
        ? 'Remote'
        : item.location.toLowerCase().includes('hybrid')
        ? 'Hybrid'
        : 'On-site');
    const matchesWorkMode =
      workModeFilter === 'all' ||
      itemMode.toLowerCase() === workModeFilter.toLowerCase() ||
      item.location.toLowerCase().includes(workModeFilter.toLowerCase());
    const itemIsPaid = typeof item.isPaid === 'boolean' ? item.isPaid : !item.stipend.toLowerCase().includes('unpaid');
    const matchesPaid =
      paidFilter === 'all' || (paidFilter === 'paid' && itemIsPaid) || (paidFilter === 'unpaid' && !itemIsPaid);
    const matchesBookmark = !bookmarkedOnly || bookmarks.includes(item.id);
    const matchesExpired = !hideExpired || !isInternshipExpired(item.deadline);

    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.company.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.tags.some((t) => t.toLowerCase().includes(q));

    return matchesDegree && matchesPlatform && matchesWorkMode && matchesPaid && matchesBookmark && matchesExpired && matchesSearch;
  });

  const handleToggleBookmark = async (internshipId: string) => {
    const authHeaders = getAuthHeaders();
    if (!authHeaders.Authorization) {
      setTrackerFeedback('Please sign in to save bookmarks to your account.');
      return;
    }
    const isBookmarked = bookmarks.includes(internshipId);
    setBookmarks((prev) => (isBookmarked ? prev.filter((id) => id !== internshipId) : [internshipId, ...prev]));
    try {
      const res = isBookmarked
        ? await fetch(`/api/internships/bookmarks/${internshipId}`, { method: 'DELETE', headers: authHeaders })
        : await fetch('/api/internships/bookmarks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...authHeaders },
            body: JSON.stringify({ internshipId })
          });
      if (!res.ok) throw new Error('Failed to sync bookmark');
    } catch {
      setBookmarks((prev) => (isBookmarked ? [internshipId, ...prev] : prev.filter((id) => id !== internshipId)));
    }
  };

  // Add Application to Kanban
  const handleAddApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAppForm.jobTitle || !newAppForm.company) return;
    const authHeaders = getAuthHeaders();
    if (!authHeaders.Authorization) {
      setTrackerFeedback('Please sign in to persist applications in your Kanban tracker.');
      return;
    }

    try {
      const res = await fetch('/api/internships/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          ...newAppForm,
          degreeCategory: degreeFilter
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setTrackerFeedback(data.error || 'Could not save application.');
        return;
      }
      if (data.application) {
        setApplications([data.application, ...applications]);
      }
      setIsAddModalOpen(false);
      setNewAppForm({
        jobTitle: '',
        company: '',
        stipend: '',
        location: '',
        status: 'Saved',
        notes: '',
        interviewDate: ''
      });
    } catch (err) {
      console.error(err);
    }
  };

  // Move application between Kanban stages
  const handleUpdateStatus = async (appId: string, newStatus: ApplicationStatus) => {
    setApplications(applications.map((a) => (a.id === appId ? { ...a, status: newStatus } : a)));
    try {
      await fetch(`/api/internships/applications/${appId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({ status: newStatus })
      });
    } catch (err) {
      console.error(err);
    }
  };

  // Delete application
  const handleDeleteApplication = async (appId: string) => {
    setApplications(applications.filter((a) => a.id !== appId));
    try {
      await fetch(`/api/internships/applications/${appId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
    } catch (err) {
      console.error(err);
    }
  };

  // Add from Directory to Tracker (manual tracking only; never auto-submits externally)
  const handleTrackFromDirectory = async (internship: InternshipOpportunity, initialStatus: ApplicationStatus = 'Saved') => {
    const authHeaders = getAuthHeaders();
    if (!authHeaders.Authorization) {
      setTrackerFeedback('Please sign in to save and track internship applications.');
      return;
    }
    try {
      const res = await fetch('/api/internships/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          internshipId: internship.id,
          jobTitle: internship.title,
          company: internship.company,
          degreeCategory: internship.degreeCategory,
          status: initialStatus,
          stipend: internship.stipend,
          location: internship.location,
          notes: `Tracked via ${internship.sourcePlatform}. External application submitted directly by student.`
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setTrackerFeedback(data.error || 'Could not add internship to tracker.');
        return;
      }
      if (data.application) {
        setApplications((prev) => [data.application, ...prev]);
        setTrackerFeedback(`Added "${internship.title}" to your ${initialStatus} tracker.`);
        setHubTab('tracker');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Generate AI Cover Letter & Cold Email
  const handleGenerateCoverLetter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!coverLetterForm.targetCompany || !coverLetterForm.targetRole || isGeneratingCoverLetter) return;

    setIsGeneratingCoverLetter(true);
    setCoverLetterError(null);
    setGeneratedLetter(null);

    try {
      const res = await fetch('/api/ai/generate-cover-letter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          degreeName: selectedDegree.name,
          specialization: selectedDegree.category,
          targetCompany: coverLetterForm.targetCompany,
          targetRole: coverLetterForm.targetRole,
          studentSkills: coverLetterForm.skills.split(',').map((s) => s.trim()),
          experienceOrProjects: coverLetterForm.experienceOrProjects,
          tone: coverLetterForm.tone
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to draft AI cover letter.');
      }
      if (data.coverLetterData) {
        setGeneratedLetter(data.coverLetterData);
      }
    } catch (err: any) {
      setCoverLetterError(err.message || 'Unable to generate AI outreach assets.');
    } finally {
      setIsGeneratingCoverLetter(false);
    }
  };

  // Copy helper
  const handleCopy = (text: string, type: 'email' | 'letter') => {
    navigator.clipboard.writeText(text);
    setCopiedSection(type);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  // Download helper
  const handleDownload = () => {
    if (!generatedLetter) return;
    const content = `COLD EMAIL / LINKEDIN INMAIL:
Subject: ${generatedLetter.coldEmailSubject}

${generatedLetter.coldEmailBody}

==================================================
ATS FORMAL COVER LETTER:

${generatedLetter.coverLetter}

==================================================
KEY HIGHLIGHTS:
${generatedLetter.keyHighlights.map((h) => `- ${h}`).join('\n')}
`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Cover_Letter_${coverLetterForm.targetCompany.replace(/\s+/g, '_')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const getDegreeIcon = (id: string) => {
    switch (id) {
      case 'btech':
        return <Cpu className="w-4 h-4 text-blue-600" />;
      case 'bca':
        return <Code className="w-4 h-4 text-indigo-600" />;
      case 'law':
        return <Scale className="w-4 h-4 text-amber-600" />;
      case 'multimedia':
        return <Palette className="w-4 h-4 text-rose-600" />;
      default:
        return <Briefcase className="w-4 h-4 text-slate-600" />;
    }
  };

  return (
    <div className="space-y-5">
      
      {/* Top Banner Header */}
      <div className="bg-slate-900 text-white rounded-3xl p-5 sm:p-6 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-md bg-indigo-600 text-white text-[11px] font-black uppercase tracking-wider">
                Universal Career Center
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-white/10 text-slate-300 text-[11px] font-bold">
                Multi-Course Internships & Guidance
              </span>
              <span className="flex items-center gap-1 text-[11px] text-amber-400 font-bold bg-amber-950/60 px-2 py-0.5 rounded-md border border-amber-800/60">
                <Sparkles className="w-3 h-3 text-amber-400" />
                AI Outreach Architect
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              Universal Internship & Career Guidance Hub
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mt-1 leading-relaxed">
              Curated verified openings across AICTE, Internshala, Lawctopus, and LinkedIn with Kanban stage tracking, degree roadmaps, and instant AI cover letter generation.
            </p>
          </div>

          {/* Hub Navigation Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 bg-white/10 p-1.5 rounded-2xl border border-white/10 backdrop-blur-md">
            <button
              onClick={() => setHubTab('directory')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
                hubTab === 'directory'
                  ? 'bg-white text-indigo-950 shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Verified Directory</span>
            </button>

            <button
              onClick={() => setHubTab('tracker')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
                hubTab === 'tracker'
                  ? 'bg-white text-indigo-950 shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <CheckSquare className="w-3.5 h-3.5" />
              <span>Kanban Tracker</span>
              <span className="px-1.5 py-0.2 bg-indigo-600 text-white rounded-full text-[10px] font-bold">
                {applications.length}
              </span>
            </button>

            <button
              onClick={() => setHubTab('ai-advisor')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
                hubTab === 'ai-advisor'
                  ? 'bg-white text-indigo-950 shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Career Advisor</span>
            </button>

            <button
              onClick={() => setHubTab('playbooks')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
                hubTab === 'playbooks'
                  ? 'bg-white text-indigo-950 shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Degree Playbooks</span>
            </button>

            <button
              onClick={() => setHubTab('ai-cover-letter')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
                hubTab === 'ai-cover-letter'
                  ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 shadow-md'
                  : 'text-amber-300 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Cover Letter</span>
            </button>
          </div>
        </div>
      </div>

      {/* DEGREE FILTER PILLS STRIP */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-3 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Curated For Degree Track:
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: 'All Disciplines' },
              { id: 'btech', label: 'B.Tech Engineering', icon: 'btech' },
              { id: 'bca', label: 'BCA Honours', icon: 'bca' },
              { id: 'law', label: 'Law (LLB / BA LLB)', icon: 'law' },
              { id: 'multimedia', label: 'Multimedia & Animation', icon: 'multimedia' }
            ].map((deg) => (
              <button
                key={deg.id}
                onClick={() => setDegreeFilter(deg.id as InternshipCategory)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border ${
                  degreeFilter === deg.id
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                {deg.icon && getDegreeIcon(deg.icon)}
                <span>{deg.label}</span>
              </button>
            ))}
          </div>
        </div>

        {hubTab === 'tracker' && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Application</span>
          </button>
        )}
      </div>

      {/* ======================================================== */}
      {/* 1. INTERNSHIP DIRECTORY TAB                              */}
      {/* ======================================================== */}
      {hubTab === 'directory' && (
        <div className="space-y-4">
          {directoryError && (
            <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-300">
              {directoryError}
            </div>
          )}

          {trackerFeedback && (
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-2.5 text-xs text-emerald-800 dark:text-emerald-300 flex items-center justify-between">
              <span>{trackerFeedback}</span>
              <button onClick={() => setTrackerFeedback('')} className="font-bold underline">Dismiss</button>
            </div>
          )}

          {/* Search & Filters Bar */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-2xs space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search title, company, or skills..."
                  className="w-full pl-10 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              <select
                value={workModeFilter}
                onChange={(e) => setWorkModeFilter(e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200"
              >
                <option value="all">All Work Modes</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>

              <select
                value={paidFilter}
                onChange={(e) => setPaidFilter(e.target.value as 'all' | 'paid' | 'unpaid')}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200"
              >
                <option value="all">Paid & Unpaid</option>
                <option value="paid">Paid Stipend</option>
                <option value="unpaid">Unpaid / Academic Credit</option>
              </select>

              <select
                value={platformFilter}
                onChange={(e) => setPlatformFilter(e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200"
              >
                <option value="all">All Portals</option>
                <option value="aicte">AICTE Portal</option>
                <option value="internshala">Internshala</option>
                <option value="lawctopus">Lawctopus</option>
                <option value="angellist">AngelList / Wellfound</option>
                <option value="linkedin">LinkedIn Jobs</option>
                <option value="direct portal">Direct Portal</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setBookmarkedOnly((v) => !v)}
                  className={`px-3 py-1 rounded-lg font-bold border inline-flex items-center gap-1.5 ${
                    bookmarkedOnly
                      ? 'bg-amber-100 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  Bookmarked Only ({bookmarks.length})
                </button>

                <label className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hideExpired}
                    onChange={(e) => setHideExpired(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  Hide expired deadlines
                </label>
              </div>
              <span className="text-slate-500 dark:text-slate-400">
                Showing <strong>{filteredInternships.length}</strong> opportunities
              </span>
            </div>
          </div>

          {/* Internship Opportunities Grid */}
          {loadingDirectory ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500">
              Loading internship listings...
            </div>
          ) : filteredInternships.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500">
              No internships match your selected filters. Try clearing Work Mode, Paid/Unpaid, or Bookmarks filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredInternships.map((internship) => {
                const isTracked = applications.some(
                  (a) => a.internshipId === internship.id || (a.jobTitle === internship.title && a.company === internship.company)
                );
                const isBookmarked = bookmarks.includes(internship.id);
                const expired = isInternshipExpired(internship.deadline);
                const recommended = internship.degreeCategory === selectedDegree.id && !expired;

                return (
                  <div
                    key={internship.id}
                    className={`bg-white dark:bg-slate-900 rounded-2xl border p-5 shadow-xs transition-all flex flex-col justify-between space-y-4 ${
                      expired
                        ? 'border-rose-200/80 dark:border-rose-900/60 opacity-85'
                        : 'border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-md'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-800 flex items-center justify-center text-xl shrink-0">
                            {internship.companyLogo || '💼'}
                          </div>
                          <div>
                            <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white leading-tight">
                              {internship.title}
                            </h3>
                            <p className="text-xs text-slate-600 dark:text-slate-300 font-semibold flex items-center gap-1 mt-0.5">
                              <Building2 className="w-3.5 h-3.5 text-slate-400" />
                              {internship.company}
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={() => handleToggleBookmark(internship.id)}
                          className={`p-2 rounded-xl border transition-colors ${
                            isBookmarked
                              ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-600'
                              : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-amber-500'
                          }`}
                          title={isBookmarked ? 'Remove bookmark' : 'Bookmark internship'}
                        >
                          <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                        <span className="px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 uppercase">
                          {internship.sourcePlatform}
                        </span>
                        {internship.isSample ? (
                          <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                            Sample Listing
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                            Admin Verified
                          </span>
                        )}
                        {recommended && (
                          <span className="px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                            Recommended ({selectedDegree.shortName})
                          </span>
                        )}
                        {expired && (
                          <span className="px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800">
                            Deadline Expired ({internship.deadline})
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                        <span className="flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded-lg border border-emerald-200 dark:border-emerald-800">
                          <DollarSign className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          {internship.stipend}
                        </span>
                        <span className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-2 py-0.5 rounded-lg">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {internship.workMode || 'Hybrid'} • {internship.location}
                        </span>
                        <span className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-2 py-0.5 rounded-lg">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {internship.duration}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                        {internship.description}
                      </p>

                      {internship.eligibility && (
                        <div className="text-[11px] bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-600 dark:text-slate-300">
                          <strong className="text-slate-800 dark:text-slate-100">Eligibility:</strong> {internship.eligibility}
                        </div>
                      )}

                      <div className="flex flex-wrap gap-1.5">
                        {internship.tags.map((tag, idx) => (
                          <span key={idx} className="text-[10px] font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                        Deadline: <strong className={expired ? 'text-rose-600' : 'text-slate-800 dark:text-slate-200'}>{internship.deadline}</strong>
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelectedInternship(internship)}
                          className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold inline-flex items-center gap-1 hover:bg-slate-100 dark:hover:bg-slate-700"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Details
                        </button>

                        <button
                          onClick={() => handleTrackFromDirectory(internship, 'Saved')}
                          disabled={isTracked}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                            isTracked
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                              : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {isTracked ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Plus className="w-3.5 h-3.5" />}
                          <span>{isTracked ? 'Tracked' : 'Track'}</span>
                        </button>

                        <a
                          href={internship.applyUrl}
                          target="_blank"
                          rel="noreferrer"
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1 ${
                            expired
                              ? 'bg-slate-300 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                              : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                          }`}
                        >
                          <span>{expired ? 'Portal Link' : 'Apply Externally'}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. STUDENT KANBAN APPLICATION TRACKER TAB                */}
      {/* ======================================================== */}
      {hubTab === 'tracker' && (
        <div className="space-y-4">
          {trackerFeedback && (
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-2.5 text-xs text-emerald-800 dark:text-emerald-300 flex items-center justify-between">
              <span>{trackerFeedback}</span>
              <button onClick={() => setTrackerFeedback('')} className="font-bold underline">Dismiss</button>
            </div>
          )}

          {/* Kanban Board Columns: Saved | Applied | Interview | Selected | Rejected */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
            {(['Saved', 'Applied', 'Interview', 'Selected', 'Rejected'] as const).map((stage) => {
              const stageApps = applications.filter((a) => normalizeTrackerStatus(a.status) === stage);

              const getStageBadge = (st: string) => {
                switch (st) {
                  case 'Saved':
                    return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';
                  case 'Applied':
                    return 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800';
                  case 'Interview':
                    return 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800';
                  case 'Selected':
                    return 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
                  default:
                    return 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800';
                }
              };

              return (
                <div key={stage} className="bg-slate-50/80 dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-3.5 flex flex-col min-h-[420px]">
                  <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          stage === 'Saved'
                            ? 'bg-slate-400'
                            : stage === 'Applied'
                            ? 'bg-blue-500'
                            : stage === 'Interview'
                            ? 'bg-amber-500'
                            : stage === 'Selected'
                            ? 'bg-emerald-500'
                            : 'bg-rose-500'
                        }`}
                      />
                      <h3 className="font-extrabold text-xs text-slate-800 dark:text-slate-100 uppercase tracking-wider">
                        {stage}
                      </h3>
                    </div>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${getStageBadge(stage)}`}>
                      {stageApps.length}
                    </span>
                  </div>

                  <div className="space-y-3 flex-1 overflow-y-auto custom-scrollbar">
                    {stageApps.map((app) => (
                      <div
                        key={app.id}
                        className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200/90 dark:border-slate-700 p-3 shadow-2xs space-y-2.5 group"
                      >
                        <div className="flex items-start justify-between gap-1">
                          <div>
                            <h4 className="font-bold text-xs text-slate-900 dark:text-white leading-tight">
                              {app.jobTitle}
                            </h4>
                            <p className="text-[11px] text-slate-600 dark:text-slate-300 font-medium">
                              {app.company}
                            </p>
                          </div>
                          <button
                            onClick={() => handleDeleteApplication(app.id)}
                            className="text-slate-400 hover:text-rose-600 p-1"
                            title="Delete application"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold text-slate-500 dark:text-slate-300">
                          {app.stipend && (
                            <span className="bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 px-1.5 py-0.2 rounded border border-emerald-100 dark:border-emerald-800">
                              {app.stipend}
                            </span>
                          )}
                          {app.location && (
                            <span className="bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 px-1.5 py-0.2 rounded">
                              {app.location}
                            </span>
                          )}
                        </div>

                        {app.interviewDate && (
                          <div className="bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 p-1.5 rounded-lg text-[10px] font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-amber-600" />
                            <span>Interview: {app.interviewDate}</span>
                          </div>
                        )}

                        {app.notes && (
                          <p className="text-[11px] text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/60 p-2 rounded-lg leading-relaxed">
                            {app.notes}
                          </p>
                        )}

                        <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
                          <label className="text-[10px] text-slate-400 block mb-1 font-semibold">Move stage:</label>
                          <select
                            value={normalizeTrackerStatus(app.status)}
                            onChange={(e) => handleUpdateStatus(app.id, e.target.value as ApplicationStatus)}
                            className="w-full px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-200"
                          >
                            <option value="Saved">Saved</option>
                            <option value="Applied">Applied</option>
                            <option value="Interview">Interview</option>
                            <option value="Selected">Selected</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                        </div>
                      </div>
                    ))}

                    {stageApps.length === 0 && (
                      <div className="text-center py-10 text-slate-400 text-xs">
                        No applications in {stage}.
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 2B. AI CAREER ADVISOR & SEMESTER ROADMAP SUB-TAB         */}
      {/* ======================================================== */}
      {hubTab === 'ai-advisor' && (
        <InternshipGuidanceHub
          selectedDegree={selectedDegree}
          onOpenAiTutor={onOpenAiTutor}
        />
      )}

      {/* ======================================================== */}
      {/* 3. DEGREE CAREER PLAYBOOKS & ROADMAPS TAB                */}
      {/* ======================================================== */}
      {hubTab === 'playbooks' && (
        <div className="space-y-6">
          
          {/* Active Degree Playbook */}
          {(() => {
            const activePlaybookKey = degreeFilter === 'law' ? 'law' : (degreeFilter === 'multimedia' ? 'multimedia' : 'btech');
            const playbook = DEGREE_CAREER_PLAYBOOKS[activePlaybookKey as keyof typeof DEGREE_CAREER_PLAYBOOKS] || DEGREE_CAREER_PLAYBOOKS.btech;

            return (
              <div className="space-y-4">
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
                  <h2 className="text-base sm:text-lg font-black text-slate-900 mb-1 flex items-center gap-2">
                    <Compass className="w-5 h-5 text-indigo-600" />
                    {playbook.title}
                  </h2>
                  <p className="text-xs text-slate-600">
                    Comprehensive career preparation blueprint tailored for students targeting top-tier tech firms, corporate law practices, and creative studios.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {playbook.sections.map((sec, idx) => (
                    <div key={sec.id} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                          {sec.badge}
                        </span>
                        <span className="text-xs font-bold text-slate-400">Step 0{idx + 1}</span>
                      </div>

                      <h3 className="font-black text-sm text-slate-900 leading-snug">
                        {sec.heading}
                      </h3>

                      <ul className="space-y-2 text-xs text-slate-600 leading-relaxed list-disc list-inside">
                        {sec.steps.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

        </div>
      )}

      {/* ======================================================== */}
      {/* 4. AI COLD-EMAIL & COVER LETTER GENERATOR TAB             */}
      {/* ======================================================== */}
      {hubTab === 'ai-cover-letter' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          
          {/* Left Form: Inputs (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-1 text-indigo-600">
                <Sparkles className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-wider">AI Application Architect</span>
              </div>
              <h2 className="text-base font-black text-slate-900">
                Generate Cold Email & Cover Letter
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Powered by Gemini 3.6 Flash. Tailors application materials to specific recruiter expectations.
              </p>
            </div>

            <form onSubmit={handleGenerateCoverLetter} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Target Company / Organization *</label>
                <input
                  type="text"
                  required
                  value={coverLetterForm.targetCompany}
                  onChange={(e) => setCoverLetterForm({ ...coverLetterForm, targetCompany: e.target.value })}
                  placeholder="e.g. Google, Shardul Amarchand Mangaldas, DNEG..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Target Position / Internship Role *</label>
                <input
                  type="text"
                  required
                  value={coverLetterForm.targetRole}
                  onChange={(e) => setCoverLetterForm({ ...coverLetterForm, targetRole: e.target.value })}
                  placeholder="e.g. SDE Intern, Corporate Legal Trainee, 3D Animator..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Core Skills (comma separated)</label>
                <input
                  type="text"
                  value={coverLetterForm.skills}
                  onChange={(e) => setCoverLetterForm({ ...coverLetterForm, skills: e.target.value })}
                  placeholder="e.g. TypeScript, React, Docker OR Companies Act, Moot Court..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Key Projects, Moot Courts, or Portfolio Highlights</label>
                <textarea
                  rows={3}
                  value={coverLetterForm.experienceOrProjects}
                  onChange={(e) => setCoverLetterForm({ ...coverLetterForm, experienceOrProjects: e.target.value })}
                  placeholder="Briefly describe what you built, researched, or designed..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Writing Tone</label>
                <select
                  value={coverLetterForm.tone}
                  onChange={(e) => setCoverLetterForm({ ...coverLetterForm, tone: e.target.value as any })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="confident">Confident & Impact-Driven (Tech / SDE)</option>
                  <option value="formal-legal">Formal & Authoritative (Law / Judiciary)</option>
                  <option value="creative">Creative & Visionary (Multimedia / VFX)</option>
                  <option value="enthusiastic">Enthusiastic & Eager to Learn (Freshmen)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={isGeneratingCoverLetter}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Sparkles className={`w-4 h-4 ${isGeneratingCoverLetter ? 'animate-spin' : ''}`} />
                <span>{isGeneratingCoverLetter ? 'Gemini AI Drafting...' : 'Generate Assets'}</span>
              </button>
              {coverLetterError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                  {coverLetterError}
                </div>
              )}
            </form>
          </div>

          {/* Right Preview: Generated Cold Email & Cover Letter (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {generatedLetter ? (
              <div className="space-y-4">
                
                {/* Actions Toolbar */}
                <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-emerald-600" />
                    AI Outreach Draft Ready
                  </span>
                  <button
                    onClick={handleDownload}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download .TXT</span>
                  </button>
                </div>

                {/* 1. Cold Email Box */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-black text-slate-900">
                      <Mail className="w-4 h-4 text-indigo-600" />
                      <span>Cold Email / LinkedIn InMail</span>
                    </div>
                    <button
                      onClick={() => handleCopy(`Subject: ${generatedLetter.coldEmailSubject}\n\n${generatedLetter.coldEmailBody}`, 'email')}
                      className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold flex items-center gap-1 transition-all"
                    >
                      {copiedSection === 'email' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedSection === 'email' ? 'Copied' : 'Copy Email'}</span>
                    </button>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl font-mono text-xs text-slate-800 space-y-2 border border-slate-200/60">
                    <div>
                      <span className="text-slate-500 font-bold">Subject:</span> {generatedLetter.coldEmailSubject}
                    </div>
                    <div className="border-t border-slate-200 pt-2 whitespace-pre-line leading-relaxed font-sans text-xs text-slate-700">
                      {generatedLetter.coldEmailBody}
                    </div>
                  </div>
                </div>

                {/* 2. ATS Formal Cover Letter Box */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-black text-slate-900">
                      <FileText className="w-4 h-4 text-indigo-600" />
                      <span>ATS-Optimized Formal Cover Letter</span>
                    </div>
                    <button
                      onClick={() => handleCopy(generatedLetter.coverLetter, 'letter')}
                      className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold flex items-center gap-1 transition-all"
                    >
                      {copiedSection === 'letter' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedSection === 'letter' ? 'Copied' : 'Copy Cover Letter'}</span>
                    </button>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-xl text-xs text-slate-700 whitespace-pre-line leading-relaxed border border-slate-200/60 font-serif">
                    {generatedLetter.coverLetter}
                  </div>
                </div>

                {/* 3. Key Highlights */}
                {generatedLetter.keyHighlights && (
                  <div className="bg-indigo-50/80 border border-indigo-200 p-3.5 rounded-2xl text-xs text-indigo-950 space-y-1.5">
                    <span className="font-bold uppercase text-[10px] text-indigo-700 block">
                      Recruiter Impact Highlights:
                    </span>
                    <ul className="list-disc list-inside space-y-1">
                      {generatedLetter.keyHighlights.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  </div>
                )}

              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center space-y-3">
                <Sparkles className="w-10 h-10 text-indigo-400 mx-auto opacity-70" />
                <h3 className="font-bold text-sm text-slate-800">
                  Ready to draft tailored application materials
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Fill in your target organization details and let Gemini AI generate recruiter-ready cold emails and ATS cover letters.
                </p>
              </div>
            )}
          </div>

        </div>
      )}

      {/* ADD APPLICATION MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-base text-slate-900">
                Add Application to Kanban
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddApplication} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Position / Role Title *</label>
                <input
                  type="text"
                  required
                  value={newAppForm.jobTitle}
                  onChange={(e) => setNewAppForm({ ...newAppForm, jobTitle: e.target.value })}
                  placeholder="e.g. SDE Intern, Judicial Clerk..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Company / Chamber / Studio *</label>
                <input
                  type="text"
                  required
                  value={newAppForm.company}
                  onChange={(e) => setNewAppForm({ ...newAppForm, company: e.target.value })}
                  placeholder="e.g. Microsoft, Cyril Amarchand Mangaldas..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Stipend</label>
                  <input
                    type="text"
                    value={newAppForm.stipend}
                    onChange={(e) => setNewAppForm({ ...newAppForm, stipend: e.target.value })}
                    placeholder="e.g. ₹30,000 / mo"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Location</label>
                  <input
                    type="text"
                    value={newAppForm.location}
                    onChange={(e) => setNewAppForm({ ...newAppForm, location: e.target.value })}
                    placeholder="e.g. Remote, Delhi"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Initial Stage</label>
                <select
                  value={newAppForm.status}
                  onChange={(e) => setNewAppForm({ ...newAppForm, status: e.target.value as ApplicationStatus })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
                >
                  <option value="Saved">Saved</option>
                  <option value="Applied">Applied</option>
                  <option value="Interview">Interview</option>
                  <option value="Selected">Selected</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Interview Date (Optional)</label>
                <input
                  type="date"
                  value={newAppForm.interviewDate}
                  onChange={(e) => setNewAppForm({ ...newAppForm, interviewDate: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Notes / Referral</label>
                <textarea
                  rows={2}
                  value={newAppForm.notes}
                  onChange={(e) => setNewAppForm({ ...newAppForm, notes: e.target.value })}
                  placeholder="e.g. Applied via alumni referral on LinkedIn..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 shadow-xs"
                >
                  Save Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* INTERNSHIP DETAILS MODAL */}
      {selectedInternship && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                  {selectedInternship.sourcePlatform} • {selectedInternship.isSample ? 'Sample Listing' : 'Admin Verified'}
                </span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white mt-2">{selectedInternship.title}</h3>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-300">{selectedInternship.company}</p>
              </div>
              <button
                onClick={() => setSelectedInternship(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800">
                <span className="text-[10px] text-slate-400 block">Stipend</span>
                <strong className="text-slate-800 dark:text-slate-100">{selectedInternship.stipend}</strong>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800">
                <span className="text-[10px] text-slate-400 block">Mode & Location</span>
                <strong className="text-slate-800 dark:text-slate-100">
                  {selectedInternship.workMode || 'Hybrid'} • {selectedInternship.location}
                </strong>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800">
                <span className="text-[10px] text-slate-400 block">Deadline</span>
                <strong className={isInternshipExpired(selectedInternship.deadline) ? 'text-rose-600' : 'text-slate-800 dark:text-slate-100'}>
                  {selectedInternship.deadline}
                </strong>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{selectedInternship.description}</p>

            {selectedInternship.eligibility && (
              <div className="p-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs text-slate-700 dark:text-slate-200">
                <strong className="block text-[11px] uppercase text-indigo-700 dark:text-indigo-300 mb-1">Eligibility Criteria</strong>
                {selectedInternship.eligibility}
              </div>
            )}

            {selectedInternship.requirements && selectedInternship.requirements.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">Requirements</h4>
                <ul className="list-disc list-inside text-xs text-slate-600 dark:text-slate-300 space-y-1">
                  {selectedInternship.requirements.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                onClick={() => {
                  handleTrackFromDirectory(selectedInternship, 'Saved');
                  setSelectedInternship(null);
                }}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Save to Kanban
              </button>
              <a
                href={selectedInternship.applyUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                Open Official Application Portal <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
