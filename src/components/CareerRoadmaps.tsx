import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Cloud,
  Code2,
  Compass,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Layers,
  MessageSquare,
  Shield,
  Sparkles,
  Terminal,
  Wrench
} from 'lucide-react';
import { CareerRoadmap, CareerRoadmapMilestone, Degree, Problem, Resource } from '../types';
import { MarkdownRenderer } from './MarkdownRenderer';

interface CareerRoadmapsProps {
  roadmaps: CareerRoadmap[];
  selectedDegree?: Degree;
  onOpenCodingProblem?: (problemId: string) => void;
  onNavigateTab?: (tabId: string) => void;
}

const STAGES: Array<'Beginner' | 'Intermediate' | 'Advanced'> = ['Beginner', 'Intermediate', 'Advanced'];

export const CareerRoadmaps: React.FC<CareerRoadmapsProps> = ({
  roadmaps,
  selectedDegree,
  onOpenCodingProblem,
  onNavigateTab
}) => {
  const [selectedRoadmapId, setSelectedRoadmapId] = useState<string>(roadmaps[0]?.id || 'road-fullstack');
  const [completedMilestones, setCompletedMilestones] = useState<Record<string, boolean>>({});
  const [expandedMilestones, setExpandedMilestones] = useState<Record<string, boolean>>({});
  const [stageFilter, setStageFilter] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [problems, setProblems] = useState<Problem[]>([]);
  const [matchedResources, setMatchedResources] = useState<Resource[]>([]);
  const [resourcesLoading, setResourcesLoading] = useState<boolean>(false);
  const [saveFeedback, setSaveFeedback] = useState<string>('');
  const [saveError, setSaveError] = useState<string>('');

  useEffect(() => {
    if (roadmaps.length > 0 && !roadmaps.some((r) => r.id === selectedRoadmapId)) {
      setSelectedRoadmapId(roadmaps[0].id);
    }
  }, [roadmaps, selectedRoadmapId]);

  const activeRoadmap = roadmaps.find((r) => r.id === selectedRoadmapId) || roadmaps[0];

  const getToken = () => {
    try {
      return JSON.parse(localStorage.getItem('smart-study-buddy-user') || '{}').token || '';
    } catch {
      return '';
    }
  };

  useEffect(() => {
    const token = getToken();
    if (token) {
      fetch('/api/roadmaps/progress', {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then((res) => (res.ok ? res.json() : { progress: {} }))
        .then((data) => {
          const progressMap = data.progress as Record<string, string[]> | undefined;
          if (!progressMap) return;
          const nextChecked: Record<string, boolean> = {};
          Object.values(progressMap).forEach((ids) => {
            if (Array.isArray(ids)) {
              ids.forEach((id) => {
                nextChecked[id] = true;
              });
            }
          });
          setCompletedMilestones(nextChecked);
        })
        .catch(() => {});
    }

    fetch('/api/coding/problems')
      .then((r) => (r.ok ? r.json() : { problems: [] }))
      .then((pData) => {
        if (Array.isArray(pData?.problems)) setProblems(pData.problems);
      })
      .catch(() => {});
  }, [selectedDegree?.id]);

  // Fetch contextual learning resources matched specifically to the active roadmap and degree
  useEffect(() => {
    if (!activeRoadmap) {
      setMatchedResources([]);
      return;
    }
    let active = true;
    const loadMatched = async () => {
      setResourcesLoading(true);
      try {
        const params = new URLSearchParams({
          degree: selectedDegree?.id || activeRoadmap.degreeId || 'btech',
          topic: [...(activeRoadmap.keySkills || []).slice(0, 4), activeRoadmap.role].join(' '),
          limit: '4'
        });
        const res = await fetch(`/api/resources/recommended?${params.toString()}`);
        const data = await res.json();
        if (active && res.ok) {
          setMatchedResources(Array.isArray(data.resources) ? data.resources : []);
        }
      } catch {
        if (active) setMatchedResources([]);
      } finally {
        if (active) setResourcesLoading(false);
      }
    };
    void loadMatched();
    return () => {
      active = false;
    };
  }, [activeRoadmap?.id, selectedDegree?.id]);

  // Expand first milestone by default when switching roadmaps
  useEffect(() => {
    if (activeRoadmap?.milestones?.[0]) {
      setExpandedMilestones((prev) => ({
        ...prev,
        [activeRoadmap.milestones[0].id]: true
      }));
    }
    setSaveFeedback('');
    setSaveError('');
  }, [activeRoadmap?.id]);

  const toggleMilestone = async (mId: string) => {
    if (!activeRoadmap) return;
    const prevState = completedMilestones;
    const nextValue = !prevState[mId];
    const nextState = {
      ...prevState,
      [mId]: nextValue
    };
    setCompletedMilestones(nextState);
    setSaveError('');
    setSaveFeedback('');

    const token = getToken();
    if (!token) {
      setCompletedMilestones(prevState);
      setSaveError('Please sign in to save your roadmap milestone progress.');
      return;
    }

    try {
      const completedMilestoneIds = activeRoadmap.milestones
        .filter((m) => Boolean(nextState[m.id]))
        .map((m) => m.id);
      const res = await fetch('/api/roadmaps/progress', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          roadmapId: activeRoadmap.id,
          completedMilestoneIds
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setCompletedMilestones(prevState);
        setSaveError(data.error || 'Could not save milestone progress right now.');
        return;
      }
      setSaveFeedback(nextValue ? 'Milestone marked as completed.' : 'Milestone completion undone.');
    } catch {
      setCompletedMilestones(prevState);
      setSaveError('Unable to reach server to save progress.');
    }
  };

  const toggleExpanded = (mId: string) => {
    setExpandedMilestones((prev) => ({ ...prev, [mId]: !prev[mId] }));
  };

  const getIcon = (roleIcon: string) => {
    switch (roleIcon) {
      case 'Cloud':
        return <Cloud className="w-5 h-5 text-blue-500" />;
      case 'Sparkles':
        return <Sparkles className="w-5 h-5 text-amber-500" />;
      case 'Shield':
        return <Shield className="w-5 h-5 text-emerald-500" />;
      case 'Scale':
        return <GraduationCap className="w-5 h-5 text-violet-500" />;
      case 'Palette':
        return <FolderGit2 className="w-5 h-5 text-rose-500" />;
      default:
        return <Code2 className="w-5 h-5 text-indigo-500" />;
    }
  };

  const degreeId = selectedDegree?.id || activeRoadmap?.degreeId || 'btech';
  const isTechDegree = degreeId === 'btech' || degreeId === 'bca';

  const matchedCodingProblems = useMemo(() => {
    if (!isTechDegree || !activeRoadmap) return [];
    const skillTerms = activeRoadmap.keySkills.map((s) => s.toLowerCase());
    const scored = problems.filter((p) => {
      const hay = `${p.title} ${p.category} ${(p.tags || []).join(' ')}`.toLowerCase();
      return skillTerms.some((term) => hay.includes(term.split(' ')[0])) || p.degreeTrack === degreeId;
    });
    return (scored.length > 0 ? scored : problems).slice(0, 3);
  }, [problems, activeRoadmap, isTechDegree, degreeId]);

  const completedCount = activeRoadmap
    ? activeRoadmap.milestones.filter((m) => Boolean(completedMilestones[m.id])).length
    : 0;
  const totalMilestones = activeRoadmap?.milestones.length || 0;
  const progressPct = totalMilestones > 0 ? Math.round((completedCount / totalMilestones) * 100) : 0;

  const groupedMilestones = useMemo(() => {
    if (!activeRoadmap) return [];
    const items = activeRoadmap.milestones || [];
    const inferredStage = (ms: CareerRoadmapMilestone, idx: number): 'Beginner' | 'Intermediate' | 'Advanced' => {
      if (ms.stage === 'Beginner' || ms.stage === 'Intermediate' || ms.stage === 'Advanced') return ms.stage;
      if (idx === 0) return 'Beginner';
      if (idx === items.length - 1) return 'Advanced';
      return 'Intermediate';
    };
    return STAGES.filter((s) => stageFilter === 'All' || s === stageFilter)
      .map((stage) => ({
        stage,
        items: items
          .map((ms, idx) => ({ ms, stage: inferredStage(ms, idx) }))
          .filter((entry) => entry.stage === stage)
          .map((entry) => entry.ms)
      }))
      .filter((group) => group.items.length > 0);
  }, [activeRoadmap, stageFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Compass className="w-5 h-5 text-indigo-600" />
            <span>{selectedDegree?.shortName || 'Academic'} Career Pathways & Roadmaps</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Structured learning pathways with prerequisites, staged milestones, practical projects, portfolio checklists, and coding practice.
          </p>
        </div>
        {totalMilestones > 0 && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-2 rounded-2xl text-xs shrink-0">
            <span className="text-slate-500 dark:text-slate-400">Saved Progress: </span>
            <strong className="text-indigo-600 dark:text-indigo-400">
              {completedCount}/{totalMilestones} milestones ({progressPct}%)
            </strong>
          </div>
        )}
      </div>

      {/* Career Cards Selector */}
      {roadmaps.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          No career roadmaps configured for this degree track yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {roadmaps.map((map) => {
            const isSelected = map.id === activeRoadmap?.id;
            const mapDone = map.milestones.filter((m) => Boolean(completedMilestones[m.id])).length;
            return (
              <button
                key={map.id}
                type="button"
                onClick={() => setSelectedRoadmapId(map.id)}
                className={`text-left p-5 rounded-2xl border transition-all ${
                  isSelected
                    ? 'bg-indigo-50/70 dark:bg-indigo-950/50 border-indigo-300 dark:border-indigo-700 shadow-md'
                    : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-xs'
                }`}
              >
                <div className="flex items-center justify-between mb-3 gap-2">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center shrink-0">
                    {getIcon(map.icon)}
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                    {map.estimatedMonths} mo · {mapDone}/{map.milestones.length} done
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">{map.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">{map.summary}</p>

                <div className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                  <span>{isSelected ? 'Viewing Roadmap' : 'Select Roadmap'}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Selected Roadmap Details */}
      {activeRoadmap && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-8 space-y-6 shadow-md text-slate-900 dark:text-slate-100">
          {/* Header Banner */}
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div className="space-y-2 max-w-2xl">
              <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 uppercase tracking-widest bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 rounded-md border border-indigo-200/80 dark:border-indigo-800 inline-block">
                {activeRoadmap.role}
              </span>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">{activeRoadmap.title}</h2>
              <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <MarkdownRenderer content={activeRoadmap.summary} />
              </div>
              {activeRoadmap.durationAssumptions && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-1.5">
                  <Clock className="w-3.5 h-3.5 mt-0.5 shrink-0 text-indigo-500" />
                  <span>{activeRoadmap.durationAssumptions}</span>
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col items-stretch sm:items-center md:items-end gap-2 shrink-0">
              <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 px-4 py-2.5 rounded-2xl text-center">
                <span className="text-xs font-bold text-indigo-700 dark:text-indigo-400 block">
                  ~{activeRoadmap.estimatedMonths} Months
                </span>
                <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase">
                  Estimated Learning Duration
                </span>
              </div>
              <p className="text-[10px] max-w-[230px] text-slate-500 dark:text-slate-400 md:text-right leading-relaxed">
                Curriculum guidance only. Verify current job market demand and compensation benchmarks independently.
              </p>
            </div>
          </div>

          {/* Save Feedback / Error */}
          {saveError && (
            <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-4 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{saveError}</span>
            </div>
          )}
          {saveFeedback && (
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300 flex items-center justify-between gap-2">
              <span>{saveFeedback}</span>
              <button type="button" onClick={() => setSaveFeedback('')} className="font-bold underline">
                Dismiss
              </button>
            </div>
          )}

          {/* Progress Bar */}
          {totalMilestones > 0 && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span>Milestone Completion Progress</span>
                <span>{completedCount} of {totalMilestones} completed ({progressPct}%)</span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className="h-full bg-indigo-600 transition-all duration-300" style={{ width: `${progressPct}%` }} />
              </div>
            </div>
          )}

          {/* Prerequisites & Skills + Tools */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeRoadmap.prerequisites && activeRoadmap.prerequisites.length > 0 && (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Prerequisite Knowledge
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200 list-disc pl-4">
                  {activeRoadmap.prerequisites.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {activeRoadmap.toolsAndTechnologies && activeRoadmap.toolsAndTechnologies.length > 0 && (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Wrench className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Tools & Technologies</span>
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {activeRoadmap.toolsAndTechnologies.map((tool, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Required Skills */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Required Technical & Professional Skills
            </h3>
            <div className="flex flex-wrap gap-2">
              {activeRoadmap.keySkills.map((skill, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 text-xs font-semibold text-indigo-900 dark:text-indigo-200 border border-indigo-200/80 dark:border-indigo-800"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Staged Expandable Milestones */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-600" />
                <span>Staged Learning Milestones (Click a milestone to expand details)</span>
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStageFilter(st)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                      stageFilter === st
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-5">
              {groupedMilestones.map((group) => (
                <div key={group.stage} className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                      {group.stage} Stage
                    </span>
                  </div>

                  {group.items.map((ms) => {
                    const isDone = Boolean(completedMilestones[ms.id]);
                    const isExpanded = Boolean(expandedMilestones[ms.id]);
                    return (
                      <div
                        key={ms.id}
                        className={`rounded-2xl border transition-all ${
                          isDone
                            ? 'bg-emerald-50/50 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-800'
                            : 'bg-slate-50/80 dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-700'
                        }`}
                      >
                        <div className="p-4 sm:p-5 flex items-start gap-3">
                          <button
                            type="button"
                            onClick={() => void toggleMilestone(ms.id)}
                            title={isDone ? 'Undo milestone completion' : 'Mark milestone complete'}
                            aria-label={isDone ? `Undo completion for ${ms.title}` : `Mark ${ms.title} as completed`}
                            className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                              isDone
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-indigo-500'
                            }`}
                          >
                            {isDone && <CheckCircle2 className="w-4 h-4 text-white" />}
                          </button>

                          <div className="flex-1 min-w-0">
                            <button
                              type="button"
                              onClick={() => toggleExpanded(ms.id)}
                              className="w-full text-left flex items-start justify-between gap-2"
                            >
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <h4
                                    className={`text-sm font-bold ${
                                      isDone
                                        ? 'line-through text-slate-400 dark:text-slate-500'
                                        : 'text-slate-900 dark:text-white'
                                    }`}
                                  >
                                    {ms.title}
                                  </h4>
                                  {ms.estimatedHours && (
                                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                                      ~{ms.estimatedHours} hrs
                                    </span>
                                  )}
                                  {isDone && (
                                    <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                                      Completed (click check to undo)
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-1">
                                  {ms.description}
                                </p>
                              </div>
                              <ChevronDown
                                className={`w-4 h-4 shrink-0 text-slate-400 transition-transform mt-1 ${
                                  isExpanded ? 'rotate-180' : ''
                                }`}
                              />
                            </button>

                            {isExpanded && (
                              <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-slate-700/80 space-y-3">
                                {ms.learningObjectives && ms.learningObjectives.length > 0 && (
                                  <div>
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                                      Learning Objectives
                                    </p>
                                    <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 dark:text-slate-200">
                                      {ms.learningObjectives.map((obj, oIdx) => (
                                        <li key={oIdx}>{obj}</li>
                                      ))}
                                    </ul>
                                  </div>
                                )}

                                {ms.projectTask && (
                                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700">
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-0.5">
                                      Applied Milestone Task
                                    </p>
                                    <p className="text-xs text-slate-700 dark:text-slate-200">{ms.projectTask}</p>
                                  </div>
                                )}

                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-[10px] font-bold text-indigo-700 dark:text-indigo-300 uppercase">
                                    Focus Topics:
                                  </span>
                                  {ms.resources.map((res, rIdx) => (
                                    <span
                                      key={rIdx}
                                      className="text-[10px] font-semibold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800"
                                    >
                                      {res}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Practical Projects, Portfolio, Interview & Real-World Applications */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeRoadmap.practicalProjects && activeRoadmap.practicalProjects.length > 0 && (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <FolderGit2 className="w-3.5 h-3.5 text-indigo-600" />
                  Practical Projects to Build
                </h4>
                <ul className="space-y-2.5 text-xs text-slate-700 dark:text-slate-200">
                  {activeRoadmap.practicalProjects.map((proj, idx) => (
                    <li key={idx} className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 p-2.5 space-y-1">
                      <p className="font-bold text-slate-900 dark:text-white">{proj.title}</p>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{proj.summary}</p>
                      {proj.deliverables && proj.deliverables.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {proj.deliverables.map((d, dIdx) => (
                            <span key={dIdx} className="rounded bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 dark:text-indigo-300">
                              {d}
                            </span>
                          ))}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {activeRoadmap.portfolioRecommendations && activeRoadmap.portfolioRecommendations.length > 0 && (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-emerald-600" />
                  Portfolio Recommendations
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200 list-disc pl-4">
                  {activeRoadmap.portfolioRecommendations.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {activeRoadmap.interviewPreparation && activeRoadmap.interviewPreparation.length > 0 && (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-amber-600" />
                  Interview Preparation Focus
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200 list-disc pl-4">
                  {activeRoadmap.interviewPreparation.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {activeRoadmap.realWorldApplications && activeRoadmap.realWorldApplications.length > 0 && (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-violet-600" />
                  Real-World Applications
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200 list-disc pl-4">
                  {activeRoadmap.realWorldApplications.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Connected Coding Practice, Contextual Resources & Guidance */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {isTechDegree ? (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-indigo-600" />
                    Recommended Coding Practice
                  </h4>
                  {onNavigateTab && (
                    <button
                      type="button"
                      onClick={() => onNavigateTab('coding-arena')}
                      className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Arena →
                    </button>
                  )}
                </div>
                <div className="space-y-2">
                  {matchedCodingProblems.length === 0 ? (
                    <p className="text-xs text-slate-500">Open Coding Arena to practice problems for this track.</p>
                  ) : (
                    matchedCodingProblems.map((prob) => (
                      <button
                        key={prob.id}
                        type="button"
                        onClick={() => onOpenCodingProblem?.(prob.id)}
                        className="w-full text-left p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-xs flex items-center justify-between gap-2"
                      >
                        <span className="font-bold text-slate-800 dark:text-slate-100 truncate">{prob.title}</span>
                        <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 shrink-0">
                          {prob.difficulty}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-indigo-600" />
                  Applied Discipline Track
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  For {selectedDegree?.shortName || 'this discipline'}, prioritize portfolio deliverables, case briefs/showreels, and internship readiness exercises above.
                </p>
                {onNavigateTab && (
                  <button
                    type="button"
                    onClick={() => onNavigateTab('resources')}
                    className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Explore Discipline Resources →
                  </button>
                )}
              </div>
            )}

            {/* Matched External Learning Resources */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
                  Matched Learning Resources
                </h4>
                {onNavigateTab && (
                  <button
                    type="button"
                    onClick={() => onNavigateTab('resources')}
                    className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    All →
                  </button>
                )}
              </div>
              <div className="space-y-2">
                {resourcesLoading ? (
                  <p className="text-xs text-slate-500">Matching resources for this roadmap...</p>
                ) : matchedResources.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No verified resources are matched to this specific track yet. Browse the Learning Resources hub for subject-level references.
                  </p>
                ) : (
                  matchedResources.map((res) => {
                    const href = res.playlistUrl || res.link || '';
                    return (
                      <a
                        key={res.id}
                        href={/^https?:\/\//i.test(href) ? href : undefined}
                        target="_blank"
                        rel="noreferrer"
                        className="block p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-emerald-400 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-800 dark:text-slate-100 truncate">{res.title}</span>
                          <ExternalLink className="w-3 h-3 shrink-0 text-slate-400" />
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {res.provider} · External Resource · {res.subjectName}
                        </div>
                        {res.relevanceReason && (
                          <div className="text-[10px] text-emerald-700 dark:text-emerald-400 mt-0.5 truncate">
                            {res.relevanceReason}
                          </div>
                        )}
                      </a>
                    );
                  })
                )}
              </div>
            </div>

            {/* Internship Preparation */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-amber-600" />
                  Internship Preparation
                </h4>
                {onNavigateTab && (
                  <button
                    type="button"
                    onClick={() => onNavigateTab('internship-hub')}
                    className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Guidance →
                  </button>
                )}
              </div>
              <div className="space-y-2">
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Align your milestones for {activeRoadmap?.role || 'this track'} with degree-specific portfolio checklists, resume structure, and interview prep guidance.
                </p>
                {onNavigateTab && (
                  <button
                    type="button"
                    onClick={() => onNavigateTab('internship-hub')}
                    className="w-full text-left p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-xs font-bold text-indigo-700 dark:text-indigo-300"
                  >
                    Open Internship & Career Guidance →
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
