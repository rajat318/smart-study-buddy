import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ListChecks,
  PlusCircle,
  Sparkles,
  Trash2
} from 'lucide-react';
import { Degree, StudyPlan, TodoItem } from '../types';
import { MarkdownRenderer } from './MarkdownRenderer';

interface StudyPlannerPanelProps {
  selectedDegree: Degree;
  activeSemester: number;
  todos: TodoItem[];
  onTodoSynced: (todo: TodoItem) => void;
  onOpenAiPlannerModal: () => void;
}

export const StudyPlannerPanel: React.FC<StudyPlannerPanelProps> = ({
  selectedDegree,
  activeSemester,
  todos,
  onTodoSynced,
  onOpenAiPlannerModal
}) => {
  const [plans, setPlans] = useState<StudyPlan[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [notice, setNotice] = useState<string>('');

  const getToken = () => {
    try {
      return JSON.parse(localStorage.getItem('smart-study-buddy-user') || '{}').token || '';
    } catch {
      return '';
    }
  };

  const loadPlans = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/study-plans', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load saved study plans.');
      const list: StudyPlan[] = Array.isArray(data.plans) ? data.plans : [];
      setPlans(list);
      if (list.length > 0 && (!selectedPlanId || !list.some((p) => p.id === selectedPlanId))) {
        setSelectedPlanId(list[0].id);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to fetch study plans.');
    } finally {
      setLoading(false);
    }
  }, [selectedPlanId]);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  const activePlan = plans.find((p) => p.id === selectedPlanId) || plans[0] || null;

  const syncedTaskKeys = useMemo(() => {
    const keys = new Set<string>();
    todos.forEach((t) => {
      if (t.sourcePlanTaskKey) keys.add(t.sourcePlanTaskKey);
    });
    return keys;
  }, [todos]);

  const toggleTopicCompletion = async (plan: StudyPlan, weekNum: number, topicIdx: number) => {
    const token = getToken();
    if (!token) return;
    const key = `w${weekNum}-t${topicIdx}`;
    const currentKeys = new Set(plan.completedTaskKeys || []);
    if (currentKeys.has(key)) currentKeys.delete(key);
    else currentKeys.add(key);

    const nextKeys = Array.from(currentKeys);
    setPlans((prev) => prev.map((p) => (p.id === plan.id ? { ...p, completedTaskKeys: nextKeys } : p)));

    try {
      const res = await fetch(`/api/study-plans/${plan.id}/progress`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ completedTaskKeys: nextKeys })
      });
      if (!res.ok) throw new Error('Failed to save progress.');
      const data = await res.json();
      if (data.studyPlan) {
        setPlans((prev) => prev.map((p) => (p.id === plan.id ? data.studyPlan : p)));
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to update task completion.');
    }
  };

  const handleSyncToTodo = async (plan: StudyPlan, weekNumber: number, topicIdx: number, taskText: string) => {
    const token = getToken();
    if (!token) return;
    setError('');
    setNotice('');
    try {
      const res = await fetch(`/api/study-plans/${plan.id}/sync-todo`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ weekNumber, topicIndex: topicIdx, taskText })
      });
      const data = await res.json();
      if (res.status === 409) {
        if (data.todo) onTodoSynced(data.todo);
        setNotice('Task is already synced to your Study To-Do Tracker.');
        return;
      }
      if (!res.ok) throw new Error(data.error || 'Could not sync task.');
      if (data.todo) {
        onTodoSynced(data.todo);
        setNotice(`Synced "${taskText}" to your To-Do Tracker.`);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to sync task.');
    }
  };

  const handleDeletePlan = async (planId: string) => {
    const token = getToken();
    if (!token) return;
    try {
      const res = await fetch(`/api/study-plans/${planId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to delete study plan.');
      const next = plans.filter((p) => p.id !== planId);
      setPlans(next);
      setSelectedPlanId(next[0]?.id || '');
      setNotice('Study plan removed.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to delete plan.');
    }
  };

  const planCompletion = useMemo(() => {
    if (!activePlan) return { done: 0, total: 0, pct: 0 };
    const completedSet = new Set(activePlan.completedTaskKeys || []);
    let total = 0;
    let done = 0;
    activePlan.weeks.forEach((w) => {
      const topics = w.topicsToCover || [];
      topics.forEach((_t, idx) => {
        total += 1;
        if (completedSet.has(`w${w.weekNumber}-t${idx}`)) done += 1;
      });
    });
    return { done, total, pct: total > 0 ? Math.round((done / total) * 100) : 0 };
  }, [activePlan]);

  return (
    <div className="space-y-5">
      {/* Banner */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-300 uppercase mb-1">
            <Calendar className="w-4 h-4" />
            <span>Personalized AI Exam Study Planner</span>
          </div>
          <h2 className="text-xl font-black text-white">
            Saved Study Plans & Daily Progress ({selectedDegree.shortName} Sem {activeSemester})
          </h2>
          <p className="text-xs text-slate-300 mt-1 max-w-xl">
            Track your saved study timetables, mark weekly tasks complete, and push action items directly into your To-Do Tracker without duplicates.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAiPlannerModal}
          className="px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs inline-flex items-center gap-2 shrink-0"
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>Generate New AI Timetable</span>
        </button>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
          <span>{notice}</span>
          <button onClick={() => setNotice('')} className="font-bold underline">Dismiss</button>
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-4 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center text-sm text-slate-500">
          Loading saved study plans...
        </div>
      ) : plans.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-3">
          <ListChecks className="w-8 h-8 mx-auto text-indigo-500 opacity-70" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">No saved study plans in MongoDB yet.</p>
          <p className="text-xs text-slate-500">Use &quot;Generate New AI Timetable&quot; above to build and persist a 4-week study schedule.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Saved Plans Selector */}
          <div className="lg:col-span-4 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Your Saved Plans ({plans.length})
            </h3>
            {plans.map((p) => {
              const isSelected = p.id === activePlan?.id;
              return (
                <div
                  key={p.id}
                  onClick={() => setSelectedPlanId(p.id)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-start justify-between gap-2 ${
                    isSelected
                      ? 'bg-indigo-50/70 dark:bg-indigo-950/50 border-indigo-300 dark:border-indigo-700'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-bold text-xs text-slate-900 dark:text-white line-clamp-2">{p.goal}</div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      Sem {p.semester} • {p.dailyHours}h/day • {p.weeks.length} weeks
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeletePlan(p.id);
                    }}
                    className="p-1 text-slate-400 hover:text-rose-600 shrink-0"
                    title="Delete study plan"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Active Plan Details & Task Checklists */}
          {activePlan && (
            <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <div className="text-base font-black text-slate-900 dark:text-white">
                    <MarkdownRenderer compact content={activePlan.goal} />
                  </div>
                  <p className="text-xs text-slate-500">
                    Progress: <strong>{planCompletion.done}/{planCompletion.total} tasks ({planCompletion.pct}%)</strong>
                  </p>
                </div>
                <div className="w-full sm:w-48 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-emerald-600 transition-all" style={{ width: `${planCompletion.pct}%` }} />
                </div>
              </div>

              <div className="space-y-4">
                {activePlan.weeks.map((week) => (
                  <div
                    key={week.weekNumber}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase text-indigo-700 dark:text-indigo-300">
                        Week {week.weekNumber}: {week.focusArea}
                      </span>
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                        {week.dailyGoal}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {(week.topicsToCover || []).map((topic, idx) => {
                        const key = `w${week.weekNumber}-t${idx}`;
                        const done = (activePlan.completedTaskKeys || []).includes(key);
                        const todoKey = `${activePlan.id}::w${week.weekNumber}::t${idx}`;
                        const isSynced = syncedTaskKeys.has(todoKey);
                        return (
                          <div
                            key={key}
                            className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 text-xs"
                          >
                            <button
                              type="button"
                              onClick={() => toggleTopicCompletion(activePlan, week.weekNumber, idx)}
                              className="flex items-center gap-2.5 text-left min-w-0 flex-1"
                            >
                              <CheckCircle2
                                className={`w-4 h-4 shrink-0 ${
                                  done ? 'text-emerald-600' : 'text-slate-300 dark:text-slate-600'
                                }`}
                              />
                              <div
                                className={`min-w-0 flex-1 font-medium ${
                                  done ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-200'
                                }`}
                              >
                                <MarkdownRenderer compact content={topic} />
                              </div>
                            </button>

                            <button
                              type="button"
                              disabled={isSynced}
                              onClick={() => handleSyncToTodo(activePlan, week.weekNumber, idx, topic)}
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold inline-flex items-center gap-1 shrink-0 ${
                                isSynced
                                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                                  : 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100'
                              }`}
                            >
                              <PlusCircle className="w-3 h-3" />
                              {isSynced ? 'In To-Do ✓' : 'Sync to To-Do'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
