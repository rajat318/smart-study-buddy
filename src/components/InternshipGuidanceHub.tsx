import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Compass,
  Target,
  Layers,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Code,
  BookOpen,
  Send,
  Copy,
  Check,
  Calendar,
  Briefcase,
  TrendingUp,
  Cpu,
  GraduationCap,
  Scale,
  Palette,
  Lightbulb,
  ChevronRight,
  RefreshCw,
  Share2,
  FileCheck,
  Clock,
  Award,
  Zap,
  Flame
} from 'lucide-react';
import {
  Degree,
  CareerGuidanceRequest,
  CareerGuidanceReport,
  AcademicInternshipRoadmap,
  SkillGapItem,
  ProjectBlueprintItem
} from '../types';
import { getAcademicRoadmapForContext } from '../data/academicRoadmapData';
import { MarkdownRenderer } from './MarkdownRenderer';

interface InternshipGuidanceHubProps {
  selectedDegree: Degree;
  onOpenAiTutor?: () => void;
}

export const InternshipGuidanceHub: React.FC<InternshipGuidanceHubProps> = ({
  selectedDegree,
  onOpenAiTutor
}) => {
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<'ai-advisor' | 'semester-roadmap'>('ai-advisor');

  // Degree & Profile Configuration State
  const [degreeId, setDegreeId] = useState<string>(selectedDegree.id || 'btech');
  const [specialization, setSpecialization] = useState<string>(
    selectedDegree.id === 'btech' ? 'AI & Machine Learning' :
    selectedDegree.id === 'bca' ? 'Full-Stack & Cloud Computing' :
    selectedDegree.id === 'law' ? 'Corporate & Business Law' : '3D Animation & VFX'
  );
  const [semester, setSemester] = useState<number>(3);
  const [currentSkills, setCurrentSkills] = useState<string[]>([
    'Python',
    'Data Structures & Algorithms',
    'SQL',
    'Git & GitHub'
  ]);
  const [skillInput, setSkillInput] = useState<string>('');
  const [targetRole, setTargetRole] = useState<string>('AI & Machine Learning Intern');

  // AI Guidance Generation State
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [guidanceError, setGuidanceError] = useState<string | null>(null);
  const [guidanceReport, setGuidanceReport] = useState<CareerGuidanceReport | null>(null);
  const [copiedBulletIdx, setCopiedBulletIdx] = useState<number | null>(null);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  // Dynamic Academic Roadmap State
  const [roadmap, setRoadmap] = useState<AcademicInternshipRoadmap>(() =>
    getAcademicRoadmapForContext(selectedDegree.id, specialization, 3)
  );
  const [completedMilestoneTasks, setCompletedMilestoneTasks] = useState<Record<string, boolean>>({
    'm1-1': true,
    'm1-2': false,
    'm2-1': false
  });

  // Keep synced with selectedDegree prop changes
  useEffect(() => {
    setDegreeId(selectedDegree.id);
    const defaultSpec =
      selectedDegree.id === 'btech' ? 'AI & Machine Learning' :
      selectedDegree.id === 'bca' ? 'Full-Stack & Cloud Computing' :
      selectedDegree.id === 'law' ? 'Corporate & Business Law' : '3D Animation & VFX';
    setSpecialization(defaultSpec);

    // Preset skills per degree
    if (selectedDegree.id === 'btech') {
      setCurrentSkills(['Python', 'Data Structures & Algorithms', 'SQL', 'Git & GitHub']);
      setTargetRole('AI & Machine Learning Intern');
    } else if (selectedDegree.id === 'bca') {
      setCurrentSkills(['JavaScript', 'React', 'Node.js', 'MySQL', 'Git']);
      setTargetRole('Full-Stack Web Development Intern');
    } else if (selectedDegree.id === 'law') {
      setCurrentSkills(['Contract Drafting', 'Legal Research (SCC Online)', 'Statutory Interpretation', 'Case Briefing']);
      setTargetRole('Corporate Legal & Compliance Intern');
    } else if (selectedDegree.id === 'multimedia') {
      setCurrentSkills(['Blender', 'Maya', 'Photoshop', 'Unreal Engine', 'Character Rigging']);
      setTargetRole('3D Character & Motion Design Intern');
    }
  }, [selectedDegree.id]);

  // Update roadmap when degree, specialization, or semester changes
  useEffect(() => {
    const rm = getAcademicRoadmapForContext(degreeId, specialization, semester);
    setRoadmap(rm);
  }, [degreeId, specialization, semester]);

  // Quick skill tags by degree
  const suggestedSkillPills: Record<string, string[]> = {
    btech: ['Python', 'C++', 'Java', 'PyTorch', 'ROS 2', 'Docker', 'Linux', 'SQL', 'FastAPI', 'DSA'],
    bca: ['React', 'TypeScript', 'Node.js', 'MongoDB', 'PostgreSQL', 'Tailwind CSS', 'Next.js', 'REST APIs'],
    law: ['Contract Drafting', 'Moot Court Memorials', 'Bare Act Synthesis', 'IPR Filing', 'Due Diligence', 'Arbitration'],
    multimedia: ['Blender 3D', 'Maya', 'Figma', 'Unreal Engine 5', 'Substance Painter', 'ZBrush', 'After Effects']
  };

  // Role presets by degree
  const rolePresets: Record<string, string[]> = {
    btech: [
      'AI & Machine Learning Intern',
      'Autonomous Systems & Robotics Intern',
      'Backend Software Engineering Intern',
      'Data Science & Analytics Intern',
      'Cloud & DevOps Engineering Intern'
    ],
    bca: [
      'Full-Stack Web Development Intern',
      'Frontend React Developer Intern',
      'Database & Backend API Intern',
      'Mobile App (Flutter/React Native) Intern',
      'QA & Automated Testing Intern'
    ],
    law: [
      'Corporate Legal & Compliance Intern',
      'Litigation & Dispute Resolution Intern',
      'IPR & Technology Law Intern',
      'Judicial Clerkship & Research Intern',
      'Mergers & Acquisitions (M&A) Intern'
    ],
    multimedia: [
      '3D Character & Motion Design Intern',
      'VFX & Technical Lighting Intern',
      'Game Asset & Level Design Intern',
      'UI/UX Product Design Intern',
      '2D/3D Concept Art & Storyboarding Intern'
    ]
  };

  // Add skill tag
  const handleAddSkill = (skillToAdd: string) => {
    const trimmed = skillToAdd.trim();
    if (trimmed && !currentSkills.includes(trimmed)) {
      setCurrentSkills([...currentSkills, trimmed]);
      setSkillInput('');
    }
  };

  // Remove skill tag
  const handleRemoveSkill = (skillToRemove: string) => {
    setCurrentSkills(currentSkills.filter((s) => s !== skillToRemove));
  };

  // Generate Career Guidance Report via API
  const handleGenerateGuidance = async () => {
    if (!targetRole.trim() || isLoading) return;

    setIsLoading(true);
    setGuidanceError(null);
    try {
      const payload: CareerGuidanceRequest = {
        degreeId,
        degreeName: selectedDegree.name,
        specialization,
        semester,
        currentSkills,
        targetRole
      };

      const response = await fetch('/api/career/guidance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || `AI career guidance unavailable (${response.status}).`);
      }

      if (data.report) {
        setGuidanceReport(data.report);
      }
    } catch (err: any) {
      setGuidanceError(err.message || 'Failed to generate AI career guidance.');
    } finally {
      setIsLoading(false);
    }
  };

  // Toggle milestone task
  const toggleMilestoneTask = (taskId: string) => {
    setCompletedMilestoneTasks((prev) => ({
      ...prev,
      [taskId]: !prev[taskId]
    }));
  };

  // Calculate readiness score
  const totalTasks = roadmap.milestones.reduce((acc, m) => acc + m.checklist.length, 0);
  const completedCount = Object.values(completedMilestoneTasks).filter(Boolean).length;
  const progressPercent = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  // Copy helper
  const handleCopyText = (text: string, sectionKey: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(sectionKey);
    setTimeout(() => setCopiedSection(null), 2500);
  };

  const handleCopyBullet = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedBulletIdx(idx);
    setTimeout(() => setCopiedBulletIdx(null), 2500);
  };

  return (
    <div className="space-y-6">
      {/* 1. Official Advisory & Intelligence Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span>AI Career Advisor</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              AI Career & Internship Preparation Roadmap
            </h1>
            <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
              Analyze your current semester skills against industry demands, bridge critical knowledge gaps, and translate your course syllabus into high-impact portfolio projects and outreach blueprints.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => setActiveTab('ai-advisor')}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'ai-advisor'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 ring-2 ring-indigo-400/50'
                  : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700'
              }`}
            >
              <Target className="w-4 h-4 text-indigo-300" />
              <span>AI Skill Advisor</span>
            </button>

            <button
              onClick={() => setActiveTab('semester-roadmap')}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'semester-roadmap'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 ring-2 ring-indigo-400/50'
                  : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700'
              }`}
            >
              <Compass className="w-4 h-4 text-indigo-300" />
              <span>Semester Roadmap</span>
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* TAB 1: AI SKILL-BASED INTERNSHIP ADVISOR (POWERED BY GEMINI) */}
      {/* ========================================================= */}
      {activeTab === 'ai-advisor' && (
        <div className="space-y-6">
          
          {/* PROFILE & SKILL INPUT CONFIGURATOR */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Target className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <span>Student Profile & Skill-Gap Configurator</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Select your academic degree, stage, and verified skills to run deep AI career advisory synthesis.
                </p>
              </div>
              <span className="text-[11px] font-mono font-bold px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/80 self-start sm:self-auto">
                Powered by Gemini 3.7 Flash
              </span>
            </div>

            {/* Grid Form */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Field 1: Degree Track */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Academic Program / Degree
                </label>
                <select
                  value={degreeId}
                  onChange={(e) => setDegreeId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="btech">B.Tech (Engineering & Tech)</option>
                  <option value="bca">BCA (Computer Applications & Cloud)</option>
                  <option value="law">Law (BA LLB / BBA LLB Jurisprudence)</option>
                  <option value="multimedia">B.Sc Multimedia (Animation & VFX)</option>
                </select>
              </div>

              {/* Field 2: Specialization */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Specialization / Branch
                </label>
                <input
                  type="text"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  placeholder="e.g. AI & ML, Cyber Security, Corporate Law"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Field 3: Semester Level */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Current Academic Semester (1–8)
                </label>
                <select
                  value={semester}
                  onChange={(e) => setSemester(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>
                      Semester {s} {s <= 2 ? '(Foundations)' : s <= 4 ? '(Core & Projects)' : s <= 6 ? '(Pre-Placement / Advanced)' : '(Final Capstones)'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Target Career / Desired Role */}
            <div className="space-y-2.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Target Internship Role or Specialization</span>
                <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400">Click a preset or type custom</span>
              </label>
              
              {/* Presets Chips */}
              <div className="flex flex-wrap gap-2 mb-2">
                {(rolePresets[degreeId] || rolePresets.btech).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setTargetRole(role)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      targetRole === role
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700'
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. AI Research Intern, Quant SDE, Corporate Legal Intern"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Current Verified Skills */}
            <div className="space-y-2.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Current Verified Skills & Technical proficiencies</span>
                <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                  {currentSkills.length} skills listed
                </span>
              </label>

              {/* Tag Badges */}
              <div className="flex flex-wrap gap-2 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 min-h-[48px] items-center">
                {currentSkills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-indigo-100 dark:bg-indigo-950/80 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800"
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      className="hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                      title="Remove skill"
                    >
                      ×
                    </button>
                  </span>
                ))}

                {currentSkills.length === 0 && (
                  <span className="text-xs text-slate-400 italic">No skills added yet. Add from below or type custom...</span>
                )}
              </div>

              {/* Add Custom Skill Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSkill(skillInput);
                    }
                  }}
                  placeholder="Type a skill (e.g. PyTorch, Figma, Contract Drafting) and press Add..."
                  className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => handleAddSkill(skillInput)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white text-xs font-bold transition-all"
                >
                  Add Skill
                </button>
              </div>

              {/* Quick-Add Suggestions */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1">
                  Quick Suggest:
                </span>
                {(suggestedSkillPills[degreeId] || suggestedSkillPills.btech).map((s) => (
                  <button
                    key={s}
                    type="button"
                    disabled={currentSkills.includes(s)}
                    onClick={() => handleAddSkill(s)}
                    className={`text-[11px] px-2.5 py-0.5 rounded-lg border transition-all ${
                      currentSkills.includes(s)
                        ? 'opacity-40 bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700 cursor-not-allowed'
                        : 'bg-white dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-300'
                    }`}
                  >
                    + {s}
                  </button>
                ))}
              </div>
            </div>

            {/* CTA Button */}
            <div className="pt-2 space-y-3">
              {guidanceError && (
                <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-medium">
                  {guidanceError}
                </div>
              )}
              <button
                type="button"
                disabled={isLoading || !targetRole.trim()}
                onClick={handleGenerateGuidance}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-black text-sm tracking-wide transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2.5 disabled:opacity-50 active:scale-[0.99]"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    <span>Gemini AI is analyzing your profile & synthesizing advisory report...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 text-indigo-200 animate-pulse" />
                    <span>Analyze My Profile & Generate AI Internship Guidance</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* AI ADVISORY REPORT OUTPUT (WHEN GENERATED) */}
          {guidanceReport && (
            <div className="space-y-6 animate-fadeIn">
              
              {/* Report Header Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/80">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-indigo-600 text-white shadow-xs">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900 dark:text-white">
                      AI Internship Guidance Report: {guidanceReport.targetRole}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Tailored for {guidanceReport.degreeName} • Semester {guidanceReport.semester} ({guidanceReport.specialization})
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <button
                    onClick={() => handleCopyText(JSON.stringify(guidanceReport, null, 2), 'fullReport')}
                    className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-700 transition-all flex items-center gap-1.5 shadow-2xs"
                  >
                    {copiedSection === 'fullReport' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedSection === 'fullReport' ? 'Report Copied' : 'Copy Full Report'}</span>
                  </button>
                </div>
              </div>

              {/* 1. CAREER VALUE PROPOSITION */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xs space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900 dark:text-white">
                      1. Strategic Career Value Proposition
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Why securing an internship at your current academic stage provides exponential leverage.
                    </p>
                  </div>
                </div>

                <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                  <MarkdownRenderer content={guidanceReport.careerValueProposition.summary} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-1.5">
                    <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      Semester {guidanceReport.semester} Stage Advantage
                    </span>
                    <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      <MarkdownRenderer compact content={guidanceReport.careerValueProposition.stageAdvantage} />
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-1.5">
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      Campus Placement & PPO Multiplier
                    </span>
                    <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      <MarkdownRenderer compact content={guidanceReport.careerValueProposition.placementImpact} />
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-1.5">
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
                      Portfolio Proof-of-Work Value
                    </span>
                    <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      <MarkdownRenderer compact content={guidanceReport.careerValueProposition.portfolioMultiplier} />
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. SKILL GAP BREAKDOWN */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xs space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900 dark:text-white">
                      2. Skill Gap Breakdown & Industry Benchmarks
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Current student proficiencies vs. actual hiring standards for Semester {guidanceReport.semester}.
                    </p>
                  </div>
                </div>

                {/* Skills Comparison */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Verified Skills */}
                  <div className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-800/50 space-y-2.5">
                    <h4 className="text-xs font-black text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Your Verified Current Skills ({guidanceReport.skillGapBreakdown.verifiedStudentSkills.length})</span>
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {guidanceReport.skillGapBreakdown.verifiedStudentSkills.map((s) => (
                        <span key={s} className="px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 text-xs font-bold">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Industry Expectations */}
                  <div className="p-4 rounded-2xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200/70 dark:border-blue-800/50 space-y-2.5">
                    <h4 className="text-xs font-black text-blue-800 dark:text-blue-300 flex items-center gap-1.5">
                      <Target className="w-4 h-4 text-blue-600" />
                      <span>Industry Expectations for {guidanceReport.targetRole}</span>
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {guidanceReport.skillGapBreakdown.industryExpectationsForSemester.map((s) => (
                        <span key={s} className="px-2.5 py-1 rounded-lg bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200 text-xs font-bold">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Critical Missing Skills Gaps */}
                <div className="space-y-3 pt-2">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                    <span>Critical Skill Gaps to Close</span>
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {guidanceReport.skillGapBreakdown.criticalMissingSkills.map((gap: SkillGapItem, idx: number) => (
                      <div
                        key={idx}
                        className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex flex-col justify-between space-y-2"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className={`text-[10px] font-black px-2 py-0.5 rounded-md ${
                              gap.learningPriority === 'Critical'
                                ? 'bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                                : gap.learningPriority === 'High'
                                ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                                : 'bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                            }`}>
                              {gap.learningPriority} Priority
                            </span>
                            <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                              ⏱ {gap.estimatedTimeToAcquire}
                            </span>
                          </div>

                          <h5 className="text-xs font-black text-slate-900 dark:text-white mb-1">
                            {gap.skill}
                          </h5>
                          <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            <MarkdownRenderer compact content={gap.whyImportant} />
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px] text-indigo-600 dark:text-indigo-400 font-bold">
                          Recommended next focus
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Nice to Have */}
                {guidanceReport.skillGapBreakdown.niceToHaveSkills?.length > 0 && (
                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 flex items-center gap-2 text-xs">
                    <span className="font-bold text-slate-700 dark:text-slate-300 shrink-0">
                      Nice-to-Have Bonus:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {guidanceReport.skillGapBreakdown.niceToHaveSkills.map((s) => (
                        <span key={s} className="px-2 py-0.5 rounded-md bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-[11px] font-semibold">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* 3. ACTIONABLE APPLICATION STRATEGY & OUTREACH BLUEPRINT */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                    <Send className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900 dark:text-white">
                      3. Actionable Application Strategy & Outreach Blueprint
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      How to leverage portfolios, structured outreach, and documented proof-of-work.
                    </p>
                  </div>
                </div>

                {/* Profile Optimization Rules */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
                  <h4 className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                    <FileCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span>Profile & Digital Presence Optimization Checklist</span>
                  </h4>
                  <ul className="space-y-1.5">
                    {guidanceReport.actionableApplicationStrategy.profileOptimization.map((tip, idx) => (
                      <li key={idx} className="text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400 mt-1.5 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <MarkdownRenderer compact content={tip} />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Outreach Blueprint Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {guidanceReport.actionableApplicationStrategy.outreachBlueprint.map((channel, idx) => (
                    <div
                      key={idx}
                      className="p-5 rounded-2xl bg-gradient-to-br from-slate-50 to-indigo-50/30 dark:from-slate-800 dark:to-indigo-950/20 border border-slate-200/80 dark:border-slate-700 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-black px-2.5 py-0.5 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                          {channel.channel}
                        </span>
                      </div>
                      <h4 className="text-sm font-black text-slate-900 dark:text-white">
                        {channel.headline}
                      </h4>
                      <ol className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-decimal list-inside leading-relaxed">
                        {channel.steps.map((st, sIdx) => (
                          <li key={sIdx}>
                            <MarkdownRenderer compact content={st} className="inline" />
                          </li>
                        ))}
                      </ol>
                      <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900/50 text-xs text-indigo-900 dark:text-indigo-200 flex items-start gap-2 font-medium">
                        <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <strong>Pro-Tip:</strong> <MarkdownRenderer compact content={channel.proTip} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Phased Action Plan */}
                {guidanceReport.actionableApplicationStrategy.weeklyActionPlan?.length > 0 && (
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-3">
                    <h4 className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      <span>Phased Timeline & Execution Cadence</span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {guidanceReport.actionableApplicationStrategy.weeklyActionPlan.map((plan, pIdx) => (
                        <div key={pIdx} className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700/70 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-900 dark:text-white">{plan.phase}</span>
                            <span className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400 font-bold">{plan.timeline}</span>
                          </div>
                          <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                            {plan.actions.map((act, aIdx) => (
                              <li key={aIdx} className="flex items-start gap-1.5">
                                <span className="text-indigo-500 font-bold">›</span>
                                <span>{act}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* 4. HIGH-IMPACT PROJECT BLUEPRINTS */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                      <Code className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-black text-slate-900 dark:text-white">
                        4. High-Impact Portfolio Project Blueprints
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        2–3 specific portfolio artifacts directly tied to your current skills and target role.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {guidanceReport.highImpactProjectIdeas.map((project: ProjectBlueprintItem, idx: number) => (
                    <div
                      key={idx}
                      className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700 flex flex-col justify-between space-y-4 hover:border-indigo-300 dark:hover:border-indigo-600 transition-all shadow-2xs"
                    >
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {project.techStackOrTools.map((t) => (
                            <span key={t} className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800">
                              {t}
                            </span>
                          ))}
                        </div>

                        <h4 className="text-base font-black text-slate-900 dark:text-white">
                          {project.title}
                        </h4>

                        <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                          <MarkdownRenderer compact content={project.overview} />
                        </div>

                        <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700/70 text-xs space-y-1">
                          <span className="font-bold text-slate-900 dark:text-white">Problem Statement:</span>
                          <div className="text-slate-600 dark:text-slate-400 leading-relaxed">
                            <MarkdownRenderer compact content={project.problemStatement} />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <span className="text-xs font-bold text-slate-900 dark:text-white">Key Architectural Features:</span>
                          <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                            {project.keyFeatures.map((feat, fIdx) => (
                              <li key={fIdx} className="flex items-start gap-2">
                                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                                <div className="min-w-0 flex-1">
                                  <MarkdownRenderer compact content={feat} />
                                </div>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Ready-To-Use Resume Bullet Template */}
                      <div className="p-3.5 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800/80 space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-black text-indigo-900 dark:text-indigo-300">
                          <span>Google XYZ Resume Bullet Template:</span>
                          <button
                            onClick={() => handleCopyBullet(project.resumeBulletTemplate, idx)}
                            className="hover:text-indigo-600 dark:hover:text-white transition-colors flex items-center gap-1"
                          >
                            {copiedBulletIdx === idx ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedBulletIdx === idx ? 'Copied' : 'Copy Bullet'}</span>
                          </button>
                        </div>
                        <p className="text-xs text-slate-700 dark:text-slate-300 italic font-serif leading-relaxed">
                          "{project.resumeBulletTemplate}"
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 2: SEMESTER-ALIGNED ACADEMIC INTERNSHIP ROADMAPS       */}
      {/* ========================================================= */}
      {activeTab === 'semester-roadmap' && (
        <div className="space-y-6 animate-fadeIn">
          
          {/* Top Controls & Degree Context */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Compass className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <span>Semester-Aligned Academic Internship Roadmap</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {roadmap.semesterFocus}
                </p>
              </div>

              {/* Semester Selector Pills */}
              <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl overflow-x-auto self-start sm:self-auto">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                  <button
                    key={s}
                    onClick={() => setSemester(s)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                      semester === s
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Sem {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Readiness Progress Bar */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-50 via-slate-50 to-blue-50 dark:from-slate-800 dark:via-slate-800/80 dark:to-indigo-950/40 border border-indigo-100 dark:border-slate-700 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-800 dark:text-slate-200">
                  Semester {semester} Internship Readiness Progress
                </span>
                <span className="text-indigo-600 dark:text-indigo-400 font-mono">
                  {completedCount} / {totalTasks} Tasks ({progressPercent}%)
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div
                  className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* SUBJECT-TO-COMPETENCY TRANSLATION GRID */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Enrolled Syllabus Subjects → Industry Internship Competencies</span>
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {roadmap.subjectMappings.length} Active Modules
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {roadmap.subjectMappings.map((mapping, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                          {mapping.subjectCode}
                        </span>
                        <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                          Verified Mapping
                        </span>
                      </div>

                      <h4 className="text-sm font-black text-slate-900 dark:text-white">
                        {mapping.subjectName}
                      </h4>

                      <div className="space-y-1 text-xs">
                        <p className="text-slate-600 dark:text-slate-400">
                          <strong>Academic Concept:</strong> {mapping.academicConcept}
                        </p>
                        <p className="text-slate-700 dark:text-slate-300">
                          <strong>Industry Skill:</strong> {mapping.industryCompetency}
                        </p>
                      </div>

                      <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700/70 text-xs text-slate-600 dark:text-slate-300">
                        <span className="font-semibold text-indigo-600 dark:text-indigo-400 block mb-0.5">
                          💡 Recommended Portfolio Asset:
                        </span>
                        <span>{mapping.portfolioAssetSuggestion}</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px] text-slate-500 dark:text-slate-400">
                      <strong>Interview Relevance:</strong> {mapping.interviewRelevance}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* CHRONOLOGICAL 3-STAGE MILESTONE ROADMAP */}
            <div className="space-y-5 pt-4">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Stage-by-Stage Chronological Milestones (Semester {semester})</span>
              </h3>

              <div className="space-y-4">
                {roadmap.milestones.map((m) => (
                  <div
                    key={m.stage}
                    className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200/70 dark:border-slate-700">
                      <div>
                        <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                          {m.duration}
                        </span>
                        <h4 className="text-base font-black text-slate-900 dark:text-white mt-1">
                          {m.title}
                        </h4>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <span>Tools:</span>
                        {m.recommendedTools.map((t) => (
                          <span key={t} className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold text-[11px]">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {m.summary}
                    </p>

                    {/* Deliverables */}
                    <div className="space-y-1.5">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        Target Deliverables:
                      </span>
                      <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                        {m.deliverables.map((del, dIdx) => (
                          <li key={dIdx} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                            <span>{del}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Interactive Task Checklist */}
                    <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700 space-y-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white block">
                        Milestone Action Checklist:
                      </span>
                      <div className="space-y-2">
                        {m.checklist.map((item) => {
                          const isDone = !!completedMilestoneTasks[item.id];
                          return (
                            <label
                              key={item.id}
                              className="flex items-center gap-3 cursor-pointer group"
                            >
                              <input
                                type="checkbox"
                                checked={isDone}
                                onChange={() => toggleMilestoneTask(item.id)}
                                className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                              />
                              <span
                                className={`text-xs transition-all ${
                                  isDone
                                    ? 'line-through text-slate-400 dark:text-slate-500 font-medium'
                                    : 'text-slate-700 dark:text-slate-300 group-hover:text-indigo-600 font-semibold'
                                }`}
                              >
                                {item.task}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Semester Readiness Checklist */}
            <div className="p-6 rounded-3xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-800/60 space-y-3">
              <h3 className="text-sm font-black text-indigo-950 dark:text-indigo-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Semester {semester} Internship Readiness Criteria</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {roadmap.readinessChecklist.map((crit, cIdx) => (
                  <div key={cIdx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                    <span className="text-indigo-600 dark:text-indigo-400 font-bold">✓</span>
                    <span>{crit}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
