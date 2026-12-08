import React, { useEffect, useState } from 'react';
import { 
  Compass, 
  Code2, 
  Cloud, 
  Sparkles, 
  Shield, 
  CheckCircle2, 
  ChevronRight, 
  TrendingUp, 
  DollarSign, 
  Clock 
} from 'lucide-react';
import { CareerRoadmap } from '../types';

interface CareerRoadmapsProps {
  roadmaps: CareerRoadmap[];
}

export const CareerRoadmaps: React.FC<CareerRoadmapsProps> = ({ roadmaps }) => {
  const [selectedRoadmapId, setSelectedRoadmapId] = useState<string>(roadmaps[0]?.id || 'road-fullstack');
  const [completedMilestones, setCompletedMilestones] = useState<Record<string, boolean>>({});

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
    if (!token) return;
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
  }, []);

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
      case 'Cloud': return <Cloud className="w-5 h-5 text-blue-400" />;
      case 'Sparkles': return <Sparkles className="w-5 h-5 text-amber-400" />;
      case 'Shield': return <Shield className="w-5 h-5 text-emerald-400" />;
      default: return <Code2 className="w-5 h-5 text-indigo-400" />;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
          <Compass className="w-5 h-5 text-indigo-600" />
          <span>BCA Career Pathways & Tech Roadmaps</span>
        </h2>
        <p className="text-xs text-slate-500">
          Step-by-step technical roadmaps tailored for BCA graduates to crack high-paying tech jobs.
        </p>
      </div>

      {/* Pathway Selection Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {roadmaps.map((map) => {
          const isSelected = map.id === selectedRoadmapId;
          return (
            <div
              key={map.id}
              onClick={() => setSelectedRoadmapId(map.id)}
              className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                isSelected
                  ? 'bg-indigo-50/60 border-indigo-300 shadow-md'
                  : 'bg-white border-slate-200/80 hover:border-slate-300 shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200/80 flex items-center justify-center">
                  {getIcon(map.icon)}
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {map.demandLevel} Demand
                </span>
              </div>

              <h3 className="text-sm font-bold text-slate-900 mb-1">
                {map.title}
              </h3>
              <p className="text-xs text-slate-500 line-clamp-2 mb-3">
                {map.summary}
              </p>

              <div className="text-[11px] font-bold text-indigo-600 flex items-center gap-1">
                <span>Explore Roadmap</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Roadmap Details */}
      {activeRoadmap && (
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 space-y-6 shadow-md text-slate-900">
          
          {/* Header Banner */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <span className="text-xs font-bold text-indigo-700 uppercase tracking-widest bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-200/80 mb-2 inline-block">
                {activeRoadmap.role}
              </span>
              <h2 className="text-2xl font-black text-slate-900">
                {activeRoadmap.title}
              </h2>
              <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
                {activeRoadmap.summary}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="bg-slate-50 border border-slate-200/80 px-4 py-2.5 rounded-2xl text-center">
                <span className="text-xs font-bold text-emerald-700 block">
                  {activeRoadmap.salaryRange}
                </span>
                <span className="text-[10px] font-semibold text-slate-500 uppercase">
                  Avg Salary
                </span>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 px-4 py-2.5 rounded-2xl text-center">
                <span className="text-xs font-bold text-indigo-700 block">
                  {activeRoadmap.estimatedMonths} Months
                </span>
                <span className="text-[10px] font-semibold text-slate-500 uppercase">
                  Duration
                </span>
              </div>
            </div>
          </div>

          {/* Key Skills */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Must-Have Technical Stack
            </h3>
            <div className="flex flex-wrap gap-2">
              {activeRoadmap.keySkills.map((skill, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 rounded-xl bg-slate-50 text-xs font-semibold text-slate-800 border border-slate-200/80"
                >
                  ⚡ {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Milestones Timeline */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
              Phase-by-Phase Roadmap Milestones
            </h3>

            <div className="space-y-4">
              {activeRoadmap.milestones.map((ms, idx) => {
                const isDone = !!completedMilestones[ms.id];
                return (
                  <div
                    key={ms.id}
                    className={`p-5 rounded-2xl border transition-all ${
                      isDone
                        ? 'bg-emerald-50/50 border-emerald-200'
                        : 'bg-slate-50/80 border-slate-200/80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <button
                          onClick={() => toggleMilestone(ms.id)}
                          className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                            isDone
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-slate-300 bg-white hover:border-indigo-500'
                          }`}
                        >
                          {isDone && <CheckCircle2 className="w-4 h-4 text-white" />}
                        </button>

                        <div>
                          <h4 className={`text-sm font-bold text-slate-900 ${isDone ? 'line-through text-slate-400' : ''}`}>
                            {ms.title}
                          </h4>
                          <p className="text-xs text-slate-600 leading-relaxed mt-1">
                            {ms.description}
                          </p>

                          {/* Recommended Resources */}
                          <div className="flex items-center gap-2 mt-3">
                            <span className="text-[10px] font-bold text-indigo-700 uppercase">Recommended:</span>
                            {ms.resources.map((res, rIdx) => (
                              <span
                                key={rIdx}
                                className="text-[10px] font-semibold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200/80"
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
