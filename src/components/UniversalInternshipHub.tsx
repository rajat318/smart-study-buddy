import React, { useState, useEffect } from 'react';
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
  Copy, 
  Check, 
  Trash2, 
  ChevronRight, 
  Clock, 
  Filter, 
  Download,
  AlertCircle,
  FileText,
  Mail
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
  INITIAL_USER_APPLICATIONS, 
  DEGREE_CAREER_PLAYBOOKS 
} from '../data/internshipData';

interface UniversalInternshipHubProps {
  selectedDegree: Degree;
  onOpenAiTutor?: () => void;
}

export const UniversalInternshipHub: React.FC<UniversalInternshipHubProps> = ({
  selectedDegree,
  onOpenAiTutor
}) => {
  // Navigation Sub-Tabs
  const [hubTab, setHubTab] = useState<'directory' | 'tracker' | 'playbooks' | 'ai-cover-letter'>('directory');
  const [degreeFilter, setDegreeFilter] = useState<InternshipCategory>(
    (selectedDegree.id === 'btech' || selectedDegree.id === 'bca' || selectedDegree.id === 'law' || selectedDegree.id === 'multimedia')
      ? selectedDegree.id
      : 'all'
  );

  // Directory State
  const [internships, setInternships] = useState<InternshipOpportunity[]>(VERIFIED_INTERNSHIPS);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [platformFilter, setPlatformFilter] = useState<string>('all');
  const [locationFilter, setLocationFilter] = useState<string>('all');

  // Kanban Application Tracker State
  const [applications, setApplications] = useState<UserApplication[]>(INITIAL_USER_APPLICATIONS);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [newAppForm, setNewAppForm] = useState({
    jobTitle: '',
    company: '',
    stipend: '',
    location: '',
    status: 'Applied' as ApplicationStatus,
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

  const getAuthHeaders = (): Record<string, string> => {
    try {
      const token = JSON.parse(localStorage.getItem('smart-study-buddy-user') || '{}').token || '';
      return token ? { Authorization: `Bearer ${token}` } : {};
    } catch {
      return {};
    }
  };

  // Fetch backend data
  useEffect(() => {
    fetch('/api/internships')
      .then((res) => res.json())
      .then((data) => {
        if (data.internships && Array.isArray(data.internships)) {
          setInternships(data.internships);
        }
      })
      .catch((err) => console.log('Using local internships:', err));

    const authHeaders = getAuthHeaders();
    if (!authHeaders.Authorization) {
      setApplications([]);
      return;
    }

    fetch('/api/internships/applications', { headers: authHeaders })
      .then((res) => (res.ok ? res.json() : { applications: [] }))
      .then((data) => {
        if (data.applications && Array.isArray(data.applications)) {
          setApplications(data.applications);
        }
      })
      .catch(() => {});
  }, []);

  // Sync degreeFilter with selectedDegree if valid
  useEffect(() => {
    if (selectedDegree.id === 'btech' || selectedDegree.id === 'bca' || selectedDegree.id === 'law' || selectedDegree.id === 'multimedia') {
      setDegreeFilter(selectedDegree.id as InternshipCategory);
    }
  }, [selectedDegree.id]);

  // Filtered Internships
  const filteredInternships = internships.filter((item) => {
    const matchesDegree = degreeFilter === 'all' || item.degreeCategory === 'all' || item.degreeCategory === degreeFilter;
    const matchesPlatform = platformFilter === 'all' || item.sourcePlatform.toLowerCase() === platformFilter.toLowerCase();
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesLocation = locationFilter === 'all' || item.location.toLowerCase().includes(locationFilter.toLowerCase());
    return matchesDegree && matchesPlatform && matchesSearch && matchesLocation;
  });

  // Add Application to Kanban
  const handleAddApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAppForm.jobTitle || !newAppForm.company) return;

    try {
      const res = await fetch('/api/internships/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({
          ...newAppForm,
          degreeCategory: degreeFilter
        })
      });
      const data = await res.json();
      if (data.application) {
        setApplications([data.application, ...applications]);
      } else {
        const localApp: UserApplication = {
          id: `app-${Date.now()}`,
          userId: 'u-student-1',
          ...newAppForm,
          degreeCategory: degreeFilter,
          appliedDate: new Date().toISOString().split('T')[0]
        };
        setApplications([localApp, ...applications]);
      }
      setIsAddModalOpen(false);
      setNewAppForm({
        jobTitle: '',
        company: '',
        stipend: '',
        location: '',
        status: 'Applied',
        notes: '',
        interviewDate: ''
      });
    } catch (err) {
      console.error(err);
    }
  };

  // Move application between Kanban stages
  const handleUpdateStatus = async (appId: string, newStatus: ApplicationStatus) => {
    setApplications(applications.map((a) => a.id === appId ? { ...a, status: newStatus } : a));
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

  // Add from Directory to Tracker
  const handleTrackFromDirectory = async (internship: InternshipOpportunity) => {
    const newApp: UserApplication = {
      id: `app-${Date.now()}`,
      userId: 'u-student-1',
      internshipId: internship.id,
      jobTitle: internship.title,
      company: internship.company,
      degreeCategory: internship.degreeCategory,
      appliedDate: new Date().toISOString().split('T')[0],
      status: 'Applied',
      stipend: internship.stipend,
      location: internship.location,
      notes: `Applied through verified portal (${internship.sourcePlatform}).`
    };

    setApplications([newApp, ...applications]);
    setHubTab('tracker');

    try {
      await fetch('/api/internships/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify(newApp)
      });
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
      {/* 1. VERIFIED INTERNSHIP DIRECTORY TAB                     */}
      {/* ======================================================== */}
      {hubTab === 'directory' && (
        <div className="space-y-4">
          
          {/* Search & Filters Bar */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search roles, skills (e.g. ROS 2, Due Diligence, Maya)..."
                className="w-full pl-10 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500">Source:</span>
              <select
                value={platformFilter}
                onChange={(e) => setPlatformFilter(e.target.value)}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">All Verified Portals</option>
                <option value="aicte">AICTE Government Portal</option>
                <option value="internshala">Internshala</option>
                <option value="lawctopus">Lawctopus (Legal)</option>
                <option value="angellist">AngelList / Wellfound</option>
                <option value="linkedin">LinkedIn Jobs</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500">Mode:</span>
              <select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">All Locations</option>
                <option value="remote">Remote (Work from Home)</option>
                <option value="bengaluru">Bengaluru</option>
                <option value="delhi">New Delhi / NCR</option>
                <option value="mumbai">Mumbai</option>
                <option value="hyderabad">Hyderabad</option>
              </select>
            </div>
          </div>

          {/* Internship Opportunities Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredInternships.map((internship) => {
              const isTracked = applications.some((a) => a.internshipId === internship.id || (a.jobTitle === internship.title && a.company === internship.company));

              return (
                <div
                  key={internship.id}
                  className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:border-indigo-300 hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    
                    {/* Card Header: Company, Category & Platform */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-xl shadow-2xs shrink-0">
                          {internship.companyLogo || '💼'}
                        </div>
                        <div>
                          <h3 className="font-extrabold text-sm sm:text-base text-slate-900 leading-tight">
                            {internship.title}
                          </h3>
                          <p className="text-xs text-slate-600 font-semibold flex items-center gap-1 mt-0.5">
                            <Building2 className="w-3.5 h-3.5 text-slate-400" />
                            {internship.company}
                          </p>
                        </div>
                      </div>

                      <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-black uppercase tracking-wider shrink-0">
                        {internship.sourcePlatform}
                      </span>
                    </div>

                    {/* Metadata Chips: Stipend, Location, Duration */}
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600">
                      <span className="flex items-center gap-1 bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-lg border border-emerald-200">
                        <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                        {internship.stipend}
                      </span>
                      <span className="flex items-center gap-1 bg-slate-100 text-slate-700 px-2 py-0.5 rounded-lg">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {internship.location}
                      </span>
                      <span className="flex items-center gap-1 bg-slate-100 text-slate-700 px-2 py-0.5 rounded-lg">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {internship.duration}
                      </span>
                    </div>

                    {/* Description */}
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {internship.description}
                    </p>

                    {/* Key Requirements List */}
                    {internship.requirements && (
                      <div className="space-y-1 bg-slate-50/80 p-2.5 rounded-xl border border-slate-200/60">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                          Eligibility & Skills
                        </span>
                        <ul className="text-xs text-slate-700 space-y-0.5 list-disc list-inside">
                          {internship.requirements.slice(0, 2).map((req, i) => (
                            <li key={i} className="truncate">{req}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1.5">
                      {internship.tags.map((tag, idx) => (
                        <span key={idx} className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                          #{tag}
                        </span>
                      ))}
                    </div>

                  </div>

                  {/* Action Buttons: Apply & Track */}
                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                    <span className="text-[11px] text-slate-500 font-medium">
                      Deadline: <strong className="text-slate-800">{internship.deadline}</strong>
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleTrackFromDirectory(internship)}
                        disabled={isTracked}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                          isTracked
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200'
                        }`}
                      >
                        {isTracked ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Plus className="w-3.5 h-3.5" />}
                        <span>{isTracked ? 'Tracked' : 'Track on Kanban'}</span>
                      </button>

                      <a
                        href={internship.applyUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1"
                      >
                        <span>Apply</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* 2. STUDENT KANBAN APPLICATION TRACKER TAB                */}
      {/* ======================================================== */}
      {hubTab === 'tracker' && (
        <div className="space-y-4">
          
          {/* Kanban Board Columns: Applied | Interviewing | Accepted | Rejected */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            
            {(['Applied', 'Interviewing', 'Accepted', 'Rejected'] as ApplicationStatus[]).map((stage) => {
              const stageApps = applications.filter((a) => a.status === stage);
              
              const getStageBadge = (st: ApplicationStatus) => {
                switch (st) {
                  case 'Applied':
                    return 'bg-blue-50 text-blue-800 border-blue-200';
                  case 'Interviewing':
                    return 'bg-amber-50 text-amber-800 border-amber-200';
                  case 'Accepted':
                    return 'bg-emerald-50 text-emerald-800 border-emerald-200';
                  case 'Rejected':
                    return 'bg-rose-50 text-rose-800 border-rose-200';
                }
              };

              return (
                <div key={stage} className="bg-slate-50/80 rounded-2xl border border-slate-200/80 p-3.5 flex flex-col min-h-[500px]">
                  
                  {/* Column Header */}
                  <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-200">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${
                        stage === 'Applied' ? 'bg-blue-500' :
                        stage === 'Interviewing' ? 'bg-amber-500' :
                        stage === 'Accepted' ? 'bg-emerald-500' : 'bg-rose-500'
                      }`} />
                      <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider">
                        {stage}
                      </h3>
                    </div>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${getStageBadge(stage)}`}>
                      {stageApps.length}
                    </span>
                  </div>

                  {/* Application Cards in Column */}
                  <div className="space-y-3 flex-1 overflow-y-auto custom-scrollbar">
                    {stageApps.map((app) => (
                      <div
                        key={app.id}
                        className="bg-white rounded-xl border border-slate-200/90 p-3 shadow-2xs hover:shadow-xs transition-all space-y-2.5 group"
                      >
                        <div className="flex items-start justify-between gap-1">
                          <div>
                            <h4 className="font-bold text-xs text-slate-900 leading-tight">
                              {app.jobTitle}
                            </h4>
                            <p className="text-[11px] text-slate-600 font-medium">
                              {app.company}
                            </p>
                          </div>
                          <button
                            onClick={() => handleDeleteApplication(app.id)}
                            className="text-slate-400 hover:text-rose-600 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Delete application"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Meta Tags */}
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold text-slate-500">
                          {app.stipend && (
                            <span className="bg-emerald-50 text-emerald-800 px-1.5 py-0.2 rounded border border-emerald-100">
                              {app.stipend}
                            </span>
                          )}
                          {app.location && (
                            <span className="bg-slate-100 text-slate-700 px-1.5 py-0.2 rounded">
                              {app.location}
                            </span>
                          )}
                        </div>

                        {/* Interview Date Alert */}
                        {app.interviewDate && (
                          <div className="bg-amber-50 border border-amber-200 p-1.5 rounded-lg text-[10px] font-bold text-amber-900 flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-amber-600" />
                            <span>Interview: {app.interviewDate}</span>
                          </div>
                        )}

                        {/* Notes */}
                        {app.notes && (
                          <p className="text-[11px] text-slate-600 bg-slate-50 p-2 rounded-lg leading-relaxed">
                            {app.notes}
                          </p>
                        )}

                        {/* Stage Movement Controls */}
                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px]">
                          <span className="text-slate-400 font-medium">Move to:</span>
                          <div className="flex items-center gap-1">
                            {stage !== 'Applied' && (
                              <button
                                onClick={() => handleUpdateStatus(app.id, 'Applied')}
                                className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-bold"
                              >
                                Applied
                              </button>
                            )}
                            {stage !== 'Interviewing' && (
                              <button
                                onClick={() => handleUpdateStatus(app.id, 'Interviewing')}
                                className="px-1.5 py-0.5 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded font-bold"
                              >
                                Interview
                              </button>
                            )}
                            {stage !== 'Accepted' && (
                              <button
                                onClick={() => handleUpdateStatus(app.id, 'Accepted')}
                                className="px-1.5 py-0.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded font-bold"
                              >
                                Offer 🎉
                              </button>
                            )}
                            {stage !== 'Rejected' && (
                              <button
                                onClick={() => handleUpdateStatus(app.id, 'Rejected')}
                                className="px-1.5 py-0.5 bg-rose-50 hover:bg-rose-100 text-rose-800 rounded font-bold"
                              >
                                Rejected
                              </button>
                            )}
                          </div>
                        </div>

                      </div>
                    ))}

                    {stageApps.length === 0 && (
                      <div className="text-center py-10 text-slate-400 text-xs">
                        No applications in this stage.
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
                  <option value="Applied">Applied</option>
                  <option value="Interviewing">Interviewing</option>
                  <option value="Accepted">Accepted</option>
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

    </div>
  );
};
