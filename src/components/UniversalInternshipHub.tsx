import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  Compass,
  Sparkles,
  Scale,
  Palette,
  Cpu,
  Code,
  Check,
  Copy,
  Download,
  FileText,
  Mail,
  ShieldAlert,
  BookOpen,
  MessageSquare,
  Search,
  FolderGit2,
  CheckCircle2,
  Award
} from 'lucide-react';
import { Degree, CoverLetterResponse } from '../types';
import {
  DEGREE_CAREER_PLAYBOOKS,
  INTERNSHIP_PREPARATION_GUIDES,
  INTERNSHIP_SCAM_AWARENESS
} from '../data/internshipData';
import { InternshipGuidanceHub } from './InternshipGuidanceHub';
import { MarkdownRenderer } from './MarkdownRenderer';

interface UniversalInternshipHubProps {
  selectedDegree: Degree;
  onOpenAiTutor?: () => void;
}

type GuidanceDegreeKey = 'btech' | 'bca' | 'law' | 'multimedia';

const toGuidanceDegree = (id?: string): GuidanceDegreeKey => {
  if (id === 'bca' || id === 'law' || id === 'multimedia') return id;
  return 'btech';
};

export const UniversalInternshipHub: React.FC<UniversalInternshipHubProps> = ({
  selectedDegree,
  onOpenAiTutor
}) => {
  const [hubTab, setHubTab] = useState<'guide' | 'ai-advisor' | 'playbooks' | 'ai-cover-letter'>('guide');
  const [activeDegreeKey, setActiveDegreeKey] = useState<GuidanceDegreeKey>(toGuidanceDegree(selectedDegree.id));

  useEffect(() => {
    setActiveDegreeKey(toGuidanceDegree(selectedDegree.id));
  }, [selectedDegree.id]);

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

  const activeGuide = INTERNSHIP_PREPARATION_GUIDES[activeDegreeKey] || INTERNSHIP_PREPARATION_GUIDES.btech;
  const activePlaybook = DEGREE_CAREER_PLAYBOOKS[activeDegreeKey] || DEGREE_CAREER_PLAYBOOKS.btech;

  const handleGenerateCoverLetter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!coverLetterForm.targetCompany.trim() || !coverLetterForm.targetRole.trim() || isGeneratingCoverLetter) return;

    setIsGeneratingCoverLetter(true);
    setCoverLetterError(null);
    try {
      const res = await fetch('/api/ai/generate-cover-letter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          degreeName: selectedDegree.name,
          specialization: selectedDegree.specializations[0]?.name || 'General Track',
          targetCompany: coverLetterForm.targetCompany,
          targetRole: coverLetterForm.targetRole,
          studentSkills: coverLetterForm.skills.split(',').map((s) => s.trim()).filter(Boolean),
          experienceOrProjects: coverLetterForm.experienceOrProjects,
          tone: coverLetterForm.tone
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Failed to generate cover letter (${res.status}).`);
      }
      if (data.coverLetterData) {
        setGeneratedLetter(data.coverLetterData);
      }
    } catch (err: any) {
      setCoverLetterError(err.message || 'AI generator service failed.');
    } finally {
      setIsGeneratingCoverLetter(false);
    }
  };

  const handleCopy = async (text: string, type: 'email' | 'letter') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSection(type);
      setTimeout(() => setCopiedSection(null), 2000);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const handleDownload = () => {
    if (!generatedLetter) return;
    const content = [
      '=== PROFESSIONAL OUTREACH EMAIL ===',
      `Subject: ${generatedLetter.coldEmailSubject}`,
      '',
      generatedLetter.coldEmailBody,
      '',
      '=== FORMAL COVER LETTER ===',
      generatedLetter.coverLetter,
      '',
      '=== KEY HIGHLIGHTS ===',
      ...generatedLetter.keyHighlights.map((h) => `* ${h}`)
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Outreach_${coverLetterForm.targetCompany.replace(/\s+/g, '_')}_CoverLetter.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const degreeButtons: { id: GuidanceDegreeKey; label: string; icon: React.ReactNode }[] = [
    { id: 'btech', label: 'B.Tech Engineering', icon: <Cpu className="w-3.5 h-3.5" /> },
    { id: 'bca', label: 'BCA Honours', icon: <Code className="w-3.5 h-3.5" /> },
    { id: 'law', label: 'Law (BA/BBA LLB)', icon: <Scale className="w-3.5 h-3.5" /> },
    { id: 'multimedia', label: 'Multimedia & Design', icon: <Palette className="w-3.5 h-3.5" /> }
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 dark:bg-slate-900 text-white rounded-3xl p-5 sm:p-6 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 relative z-10">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-md bg-indigo-600 text-white text-[11px] font-extrabold uppercase tracking-wider">
                Career Preparation
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-white/10 text-slate-300 text-[11px] font-bold">
                Multi-Degree Guidance
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              Internship & Career Guidance
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mt-1 leading-relaxed">
              Practical preparation roadmaps, technical & soft skill checklists, project ideas, interview strategies, scam awareness, and AI outreach drafting tailored to your degree.
            </p>
          </div>

          {/* Hub Navigation Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 bg-white/10 p-1.5 rounded-2xl border border-white/10 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setHubTab('guide')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
                hubTab === 'guide'
                  ? 'bg-white text-indigo-950 shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Preparation Guide</span>
            </button>

            <button
              type="button"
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
              type="button"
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
              type="button"
              onClick={() => setHubTab('ai-cover-letter')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
                hubTab === 'ai-cover-letter'
                  ? 'bg-amber-400 text-slate-950 shadow-md'
                  : 'text-amber-300 hover:text-white'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>AI Cover Letter</span>
            </button>
          </div>
        </div>
      </div>

      {/* Theme-Aware Degree Selection Strip */}
      {(hubTab === 'guide' || hubTab === 'playbooks') && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-3 shadow-2xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-1">
              Discipline Track:
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {degreeButtons.map((deg) => (
                <button
                  key={deg.id}
                  type="button"
                  onClick={() => setActiveDegreeKey(deg.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border ${
                    activeDegreeKey === deg.id
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500'
                  }`}
                >
                  {deg.icon}
                  <span>{deg.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 1. DEGREE-SPECIFIC INTERNSHIP PREPARATION GUIDE           */}
      {/* ======================================================== */}
      {hubTab === 'guide' && (
        <div className="space-y-6">
          {/* Discipline Intro & Target Roles */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-black text-slate-900 dark:text-white">{activeGuide.label} Preparation Blueprint</h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{activeGuide.tagline}</p>
              </div>
              <button
                type="button"
                onClick={() => setHubTab('ai-advisor')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold self-start sm:self-auto"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Open Semester Roadmap</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
                Typical Target Tracks:
              </span>
              {activeGuide.targetRoles.map((role) => (
                <span
                  key={role}
                  className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/70 text-xs font-semibold"
                >
                  {role}
                </span>
              ))}
            </div>
          </div>

          {/* Skills Grid: Technical + Soft Skills */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Required Technical Skills</span>
              </h3>
              <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                {activeGuide.technicalSkills.map((skill) => (
                  <li key={skill} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{skill}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-500" />
                <span>Essential Soft & Professional Skills</span>
              </h3>
              <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                {activeGuide.softSkills.map((skill) => (
                  <li key={skill} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                    <span>{skill}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Projects & Portfolio Building */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Recommended Portfolio Projects</span>
              </h3>
              <div className="space-y-3">
                {activeGuide.projectRecommendations.map((proj) => (
                  <div
                    key={proj.title}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700"
                  >
                    <div className="font-bold text-xs text-slate-900 dark:text-white">{proj.title}</div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{proj.focus}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Compass className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Portfolio Quality Checklist</span>
              </h3>
              <ul className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
                {activeGuide.portfolioChecklist.map((item) => (
                  <li key={item} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Resume, Interview & Search Strategies */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Resume & CV Guidance</span>
              </h3>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 list-disc list-inside leading-relaxed">
                {activeGuide.resumeGuidance.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Interview Preparation</span>
              </h3>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 list-disc list-inside leading-relaxed">
                {activeGuide.interviewPreparation.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Search className="w-4 h-4 text-amber-500" />
                <span>Internship Search Strategy</span>
              </h3>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 list-disc list-inside leading-relaxed">
                {activeGuide.searchStrategies.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Communication & Scam Awareness */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Professional Communication Guide</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setHubTab('ai-cover-letter')}
                  className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Draft Email →
                </button>
              </div>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 list-disc list-inside leading-relaxed">
                {activeGuide.communicationTips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </div>

            <div className="bg-rose-50/80 dark:bg-rose-950/30 rounded-2xl border border-rose-200 dark:border-rose-900/70 p-5 shadow-xs space-y-3">
              <h3 className="text-sm font-black text-rose-900 dark:text-rose-200 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                <span>Internship Scam Awareness</span>
              </h3>
              <ul className="space-y-2 text-xs text-rose-900/90 dark:text-rose-200/90 list-disc list-inside leading-relaxed">
                {INTERNSHIP_SCAM_AWARENESS.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. AI CAREER ADVISOR & SEMESTER ROADMAP SUB-TAB          */}
      {/* ======================================================== */}
      {hubTab === 'ai-advisor' && (
        <InternshipGuidanceHub
          selectedDegree={selectedDegree}
          onOpenAiTutor={onOpenAiTutor}
        />
      )}

      {/* ======================================================== */}
      {/* 3. DEGREE PLAYBOOKS TAB                                  */}
      {/* ======================================================== */}
      {hubTab === 'playbooks' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
            <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white mb-1 flex items-center gap-2">
              <Compass className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              {activePlaybook.title}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Focused execution playbook covering portfolios, interviews, and structured readiness for {activeGuide.label}.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {activePlaybook.sections.map((sec, idx) => (
              <div
                key={sec.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                    {sec.badge}
                  </span>
                  <span className="text-xs font-bold text-slate-400">Step 0{idx + 1}</span>
                </div>

                <h3 className="font-black text-sm text-slate-900 dark:text-white leading-snug">
                  {sec.heading}
                </h3>

                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed list-disc list-inside">
                  {sec.steps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 4. AI OUTREACH EMAIL & COVER LETTER GENERATOR TAB        */}
      {/* ======================================================== */}
      {hubTab === 'ai-cover-letter' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-1 text-indigo-600 dark:text-indigo-400">
                <Sparkles className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-wider">AI Outreach Assistant</span>
              </div>
              <h2 className="text-base font-black text-slate-900 dark:text-white">
                Generate Outreach Email & Cover Letter
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Draft concise outreach messages and formal cover letters tailored to your academic projects.
              </p>
            </div>

            <form onSubmit={handleGenerateCoverLetter} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Target Organization *</label>
                <input
                  type="text"
                  required
                  value={coverLetterForm.targetCompany}
                  onChange={(e) => setCoverLetterForm({ ...coverLetterForm, targetCompany: e.target.value })}
                  placeholder="e.g. Acme Engineering Labs, Advocates Chambers..."
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Target Internship Role *</label>
                <input
                  type="text"
                  required
                  value={coverLetterForm.targetRole}
                  onChange={(e) => setCoverLetterForm({ ...coverLetterForm, targetRole: e.target.value })}
                  placeholder="e.g. Software Intern, Legal Trainee, 3D Design Intern..."
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Core Skills (comma separated)</label>
                <input
                  type="text"
                  value={coverLetterForm.skills}
                  onChange={(e) => setCoverLetterForm({ ...coverLetterForm, skills: e.target.value })}
                  placeholder="e.g. TypeScript, React, SQL OR Legal Research, Drafting..."
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Key Projects or Portfolio Highlights</label>
                <textarea
                  rows={3}
                  value={coverLetterForm.experienceOrProjects}
                  onChange={(e) => setCoverLetterForm({ ...coverLetterForm, experienceOrProjects: e.target.value })}
                  placeholder="Briefly describe what you built, researched, or designed..."
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Writing Tone</label>
                <select
                  value={coverLetterForm.tone}
                  onChange={(e) => setCoverLetterForm({ ...coverLetterForm, tone: e.target.value as any })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="confident">Confident & Impact-Driven (Tech)</option>
                  <option value="formal-legal">Formal & Structured (Law)</option>
                  <option value="creative">Creative & Portfolio-Focused (Design)</option>
                  <option value="enthusiastic">Enthusiastic & Curious (Early Semesters)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={isGeneratingCoverLetter}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Sparkles className={`w-4 h-4 ${isGeneratingCoverLetter ? 'animate-spin' : ''}`} />
                <span>{isGeneratingCoverLetter ? 'Drafting Materials...' : 'Generate Outreach Drafts'}</span>
              </button>
              {coverLetterError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-medium">
                  {coverLetterError}
                </div>
              )}
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {generatedLetter ? (
              <div className="space-y-4">
                <div className="bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xs flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    Drafts Ready
                  </span>
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download .TXT</span>
                  </button>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-black text-slate-900 dark:text-white">
                      <Mail className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      <span>Cold Email / Outreach Message</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(`Subject: ${generatedLetter.coldEmailSubject}\n\n${generatedLetter.coldEmailBody}`, 'email')}
                      className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 rounded-lg text-xs font-bold flex items-center gap-1"
                    >
                      {copiedSection === 'email' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedSection === 'email' ? 'Copied' : 'Copy Email'}</span>
                    </button>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-800/70 p-3 rounded-xl font-mono text-xs text-slate-800 dark:text-slate-200 space-y-2 border border-slate-200/60 dark:border-slate-700">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 font-bold">Subject:</span> {generatedLetter.coldEmailSubject}
                    </div>
                    <div className="border-t border-slate-200 dark:border-slate-700 pt-2 leading-relaxed font-sans text-xs text-slate-700 dark:text-slate-300">
                      <MarkdownRenderer compact content={generatedLetter.coldEmailBody} />
                    </div>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-black text-slate-900 dark:text-white">
                      <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      <span>Formal Cover Letter</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(generatedLetter.coverLetter, 'letter')}
                      className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 rounded-lg text-xs font-bold flex items-center gap-1"
                    >
                      {copiedSection === 'letter' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedSection === 'letter' ? 'Copied' : 'Copy Cover Letter'}</span>
                    </button>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-800/70 p-4 rounded-xl text-xs text-slate-700 dark:text-slate-200 leading-relaxed border border-slate-200/60 dark:border-slate-700">
                    <MarkdownRenderer content={generatedLetter.coverLetter} />
                  </div>
                </div>

                {generatedLetter.keyHighlights && (
                  <div className="bg-indigo-50/80 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/70 p-3.5 rounded-2xl text-xs text-indigo-950 dark:text-indigo-200 space-y-1.5">
                    <span className="font-bold uppercase text-[10px] text-indigo-700 dark:text-indigo-300 block">
                      Key Highlights Included:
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
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center space-y-3">
                <Sparkles className="w-10 h-10 text-indigo-400 mx-auto opacity-70" />
                <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">
                  Draft tailored outreach emails & cover letters
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                  Enter your target organization, role, and projects to draft structured internship outreach materials.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
