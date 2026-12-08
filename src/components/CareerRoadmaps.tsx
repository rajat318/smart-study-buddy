import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  Cloud,
  Code2,
  Compass,
  Shield,
  Sparkles,
  Terminal
} from 'lucide-react';
import { CareerRoadmap, Degree, InternshipOpportunity, Problem, Resource } from '../types';

interface CareerRoadmapsProps {
  roadmaps: CareerRoadmap[];
  selectedDegree?: Degree;
  onOpenCodingProblem?: (problemId: string) => void;
  onNavigateTab?: (tabId: string) => void;
}

export const CareerRoadmaps: React.FC<CareerRoadmapsProps> = ({
  roadmaps,
  selectedDegree,
  onOpenCodingProblem,
  onNavigateTab
}) => {
  const [selectedRoadmapId, setSelectedRoadmapId] = useState<string>(roadmaps[0]?.id || 'road-fullstack');
  const [completedMilestones, setCompletedMilestones] = useState<Record<string, boolean>>({});
  const [problems, setProblems] = useState<Problem[]>([]);
  const [internships, setInternships] = useState<InternshipOpportunity[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);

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
            ids.forEach((id) => {
              nextChecked[id] = true;
            });
          });
          setCompletedMilestones(nextChecked);
        })
        .catch(() => {});
    }

    const degId = selectedDegree?.id || 'all';
    Promise.all([
      fetch('/api/coding/problems').then((r) => (r.ok ? r.json() : { problems: [] })),
      fetch(`/api/internships?degree=${degId}`).then((r) => (r.ok ? r.json() : { internships: [] })),
      fetch(`/api/resources?degree=${degId}`).then((r) => (r.ok ? r.json() : { resources: [] }))
    ])
      .then(([pData, iData, rData]) => {
        if (Array.isArray(pData?.problems)) setProblems(pData.problems);
        if (Array.isArray(iData?.internships)) setInternships(iData.internships);
        if (Array.isArray(rData?.resources)) setResources(rData.resources);
      })
      .catch(() => {});
  }, [selectedDegree?.id]);

  const toggleMilestone = (mId: string) => {
    const nextState = {
      ...completedMilestones,
      [mId]: !completedMilestones[mId]
    };
    setCompletedMilestones(nextState);

    const token = getToken();
    if (token && activeRoadmap) {
      const completedMilestoneIds = activeRoadmap.milestones
        .filter((m) => Boolean(nextState[m.id]))
        .map((m) => m.id);
      fetch('/api/roadmaps/progress', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          roadmapId: activeRoadmap.id,
          completedMilestoneIds
        })
      }).catch(() => {});
    }
  };

  const getIcon = (roleIcon: string) => {
    switch (roleIcon) {
      case 'Cloud':
        return <Cloud className="w-5 h-5 text-blue-500" />;
      case 'Sparkles':
        return <Sparkles className="w-5 h-5 text-amber-500" />;
      case 'Shield':
        return <Shield className="w-5 h-5 text-emerald-500" />;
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

  const matchedInternships = useMemo(() => {
    if (!activeRoadmap) return [];
    const skillTerms = activeRoadmap.keySkills.map((s) => s.toLowerCase());
    const matching = internships.filter((item) => {
      const hay = `${item.title} ${item.description} ${(item.tags || []).join(' ')}`.toLowerCase();
      return item.degreeCategory === degreeId || skillTerms.some((t) => hay.includes(t.split(' ')[0]));
    });
    return (matching.length > 0 ? matching : internships).slice(0, 3);
  }, [internships, activeRoadmap, degreeId]);

  const matchedResources = useMemo(() => {
    return resources.slice(0, 3);
  }, [resources]);

  const completedCount = activeRoadmap
    ? activeRoadmap.milestones.filter((m) => Boolean(completedMilestones[m.id])).length
    : 0;
  const totalMilestones = activeRoadmap?.milestones.length || 0;
  const progressPct = totalMilestones > 0 ? Math.round((completedCount / totalMilestones) * 100) : 0;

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
            Structured career roadmaps connected to skills, learning resources, internship opportunities, and coding practice.
          </p>
        </div>
        {totalMilestones > 0 && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-2 rounded-2xl text-xs">
            <span className="text-slate-500 dark:text-slate-400">Roadmap Progress: </span>
            <strong className="text-indigo-600 dark:text-indigo-400">
              {completedCount}/{totalMilestones} ({progressPct}%)
            </strong>
          </div>
        )}
      </div>

      {/* Pathway Selection Grid */}
      {roadmaps.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500">
          No career roadmaps configured for this track yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {roadmaps.map((map) => {
            const isSelected = map.id === activeRoadmap?.id;
            return (
              <div
                key={map.id}
                onClick={() => setSelectedRoadmapId(map.id)}
                className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-indigo-50/70 dark:bg-indigo-950/50 border-indigo-300 dark:border-indigo-700 shadow-md'
                    : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-xs'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center">
                    {getIcon(map.icon)}
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    {map.demandLevel} Demand
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">{map.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">{map.summary}</p>

                <div className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                  <span>Explore Roadmap</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Selected Roadmap Details */}
      {activeRoadmap && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-md text-slate-900 dark:text-slate-100">
          {/* Header Banner */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div>
              <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 uppercase tracking-widest bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 rounded-md border border-indigo-200/80 dark:border-indigo-800 mb-2 inline-block">
                {activeRoadmap.role}
              </span>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">{activeRoadmap.title}</h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 max-w-2xl leading-relaxed">
                {activeRoadmap.summary}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 px-4 py-2.5 rounded-2xl text-center">
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 block">
                  {activeRoadmap.salaryRange}
                </span>
                <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase">
                  Benchmark Range
                </span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 px-4 py-2.5 rounded-2xl text-center">
                <span className="text-xs font-bold text-indigo-700 dark:text-indigo-400 block">
                  {activeRoadmap.estimatedMonths} Months
                </span>
                <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase">
                  Duration
                </span>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          {totalMilestones > 0 && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span>Completion Progress</span>
                <span>{progressPct}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className="h-full bg-indigo-600 transition-all duration-300" style={{ width: `${progressPct}%` }} />
              </div>
            </div>
          )}

          {/* Key Skills */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Required Skills & Competencies
            </h3>
            <div className="flex flex-wrap gap-2">
              {activeRoadmap.keySkills.map((skill, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Connected Resources, Coding Practice & Internships */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Recommended Coding Problems (Technical Tracks) OR Applied Non-Tech Studio Prompt */}
            {isTechDegree ? (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-indigo-600" />
                    Recommended Coding Practice
                  </h4>
                  {onNavigateTab && (
                    <button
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
                  Applied Domain Track
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  For {selectedDegree?.shortName || 'this non-technical track'}, focus on portfolio artifacts, statutory/creative projects, and applied internships rather than DSA coding drills.
                </p>
                {onNavigateTab && (
                  <button
                    onClick={() => onNavigateTab('resources')}
                    className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Explore Discipline Resources →
                  </button>
                )}
              </div>
            )}

            {/* Learning Resources */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
                  Relevant Learning Resources
                </h4>
                {onNavigateTab && (
                  <button
                    onClick={() => onNavigateTab('resources')}
                    className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    All →
                  </button>
                )}
              </div>
              <div className="space-y-2">
                {matchedResources.length === 0 ? (
                  <p className="text-xs text-slate-500">Check Resources tab for curated playlists and guides.</p>
                ) : (
                  matchedResources.map((res) => (
                    <a
                      key={res.id}
                      href={res.link}
                      target="_blank"
                      rel="noreferrer"
                      className="block p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-emerald-400 text-xs"
                    >
                      <div className="font-bold text-slate-800 dark:text-slate-100 truncate">{res.title}</div>
                      <div className="text-[10px] text-slate-500">{res.category} • {res.subjectName}</div>
                    </a>
                  ))
                )}
              </div>
            </div>

            {/* Suitable Internships */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-amber-600" />
                  Suitable Internships
                </h4>
                {onNavigateTab && (
                  <button
                    onClick={() => onNavigateTab('internship-hub')}
                    className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Hub →
                  </button>
                )}
              </div>
              <div className="space-y-2">
                {matchedInternships.length === 0 ? (
                  <p className="text-xs text-slate-500">Explore Internship Hub for verified & sample openings.</p>
                ) : (
                  matchedInternships.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => onNavigateTab?.('internship-hub')}
                      className="w-full text-left p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-amber-400 text-xs"
                    >
                      <div className="font-bold text-slate-800 dark:text-slate-100 truncate">{item.title}</div>
                      <div className="text-[10px] text-slate-500 truncate">
                        {item.company} • {item.stipend}
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Milestones Timeline */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4">
              Phase-by-Phase Roadmap Milestones
            </h3>

            <div className="space-y-4">
              {activeRoadmap.milestones.map((ms) => {
                const isDone = !!completedMilestones[ms.id];
                return (
                  <div
                    key={ms.id}
                    className={`p-5 rounded-2xl border transition-all ${
                      isDone
                        ? 'bg-emerald-50/50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
                        : 'bg-slate-50/80 dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <button
                          onClick={() => toggleMilestone(ms.id)}
                          className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                            isDone
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-indigo-500'
                          }`}
                        >
                          {isDone && <CheckCircle2 className="w-4 h-4 text-white" />}
                        </button>

                        <div>
                          <h4
                            className={`text-sm font-bold text-slate-900 dark:text-white ${
                              isDone ? 'line-through text-slate-400' : ''
                            }`}
                          >
                            {ms.title}
                          </h4>
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-1">
                            {ms.description}
                          </p>

                          <div className="flex flex-wrap items-center gap-2 mt-3">
                            <span className="text-[10px] font-bold text-indigo-700 dark:text-indigo-300 uppercase">
                              Recommended:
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
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
