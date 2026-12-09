import React, { useEffect, useState } from 'react';
import { X, Calendar, Sparkles, CheckCircle2, Loader2 } from 'lucide-react';
import { Degree, Specialization, StudyPlan, Subject } from '../types';
import { MarkdownRenderer } from './MarkdownRenderer';

interface AiStudyPlannerModalProps {
  activeSemester: number;
  selectedDegree?: Degree;
  selectedSpecialization?: Specialization;
  allSubjects?: Subject[];
  onClose: () => void;
}

interface PlanWeekDisplay {
  weekNumber: number;
  focusArea: string;
  dailyGoal: string;
  revisionSession?: string;
  practiceSession?: string;
  topicsToCover: string[];
}

export const AiStudyPlannerModal: React.FC<AiStudyPlannerModalProps> = ({
  activeSemester,
  selectedDegree,
  selectedSpecialization,
  allSubjects = [],
  onClose
}) => {
  const totalSemesters = selectedDegree?.totalSemesters || 8;
  const degreeLabel = selectedDegree?.shortName || 'University';

  const defaultSemSubjects = allSubjects
    .filter((s) => s.semester === activeSemester)
    .map((s) => s.name)
    .slice(0, 3)
    .join(', ');

  const [semester, setSemester] = useState<number>(activeSemester);
  const [targetExamDate, setTargetExamDate] = useState<string>('End-Semester Exams (Next 4 Weeks)');
  const [weakSubjects, setWeakSubjects] = useState<string>(defaultSemSubjects || 'Core Semester Subjects');
  const [dailyHours, setDailyHours] = useState<number>(3);

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [plan, setPlan] = useState<{ planGoal: string; weeks: PlanWeekDisplay[] } | null>(null);
  const [savedPlans, setSavedPlans] = useState<StudyPlan[]>([]);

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
    fetch('/api/study-plans', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((res) => (res.ok ? res.json() : { plans: [] }))
      .then((data) => {
        if (Array.isArray(data.plans)) setSavedPlans(data.plans.slice(0, 4));
      })
      .catch(() => {});
  }, []);

  const semesterSubjects = allSubjects.filter((s) => s.semester === semester);

  const handleGeneratePlan = async () => {
    if (loading) return;
    setLoading(true);
    setError(null);

    try {
      const token = getToken();
      const res = await fetch('/api/ai/generate-study-plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          degreeId: selectedDegree?.id,
          degreeName: selectedDegree?.name || 'University Program',
          specialization: selectedSpecialization?.name,
          semester,
          targetExamDate,
          weakSubjects,
          dailyHoursAvailable: dailyHours
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate study timetable.');
      }
      if (!data.plan?.planGoal || !Array.isArray(data.plan?.weeks)) {
        throw new Error('Generated study plan returned invalid data.');
      }

      setPlan(data.plan);
      if (data.savedPlan) {
        setSavedPlans((prev) => [data.savedPlan, ...prev].slice(0, 4));
      }
    } catch (err: any) {
      setError(err.message || 'Error generating study timetable via AI.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 p-6 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-indigo-500/30 bg-indigo-500/20 text-indigo-300">
              <Calendar className="h-5 w-5 text-indigo-300" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Personalized AI Study Schedule</h2>
              <p className="text-xs text-slate-300">
                4-week study, revision & practice plan tailored for {degreeLabel} Semester {semester}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close study planner"
            className="rounded-xl bg-white/10 p-2 text-slate-300 hover:bg-white/20 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </div>
          )}

          {!plan && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {degreeLabel} Semester
                  </label>
                  <select
                    value={semester}
                    onChange={(e) => {
                      const nextSem = Number(e.target.value);
                      setSemester(nextSem);
                      const nextSubs = allSubjects
                        .filter((s) => s.semester === nextSem)
                        .map((s) => s.name)
                        .slice(0, 3)
                        .join(', ');
                      if (nextSubs) setWeakSubjects(nextSubs);
                    }}
                    className="w-full rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    {Array.from({ length: totalSemesters }, (_, i) => i + 1).map((s) => (
                      <option key={s} value={s}>
                        Semester {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Daily Study Time
                  </label>
                  <select
                    value={dailyHours}
                    onChange={(e) => setDailyHours(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value={2}>2 Hours / day</option>
                    <option value={3}>3 Hours / day (Recommended)</option>
                    <option value={5}>5 Hours / day (Intensive)</option>
                    <option value={8}>8 Hours / day (Exam Sprint)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Focus / Priority Subjects
                </label>
                <input
                  type="text"
                  value={weakSubjects}
                  onChange={(e) => setWeakSubjects(e.target.value)}
                  placeholder="Enter subjects or select chips below"
                  className="w-full rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                {semesterSubjects.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {semesterSubjects.map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() =>
                          setWeakSubjects((prev) =>
                            prev.includes(sub.name) ? prev : prev ? `${prev}, ${sub.name}` : sub.name
                          )
                        }
                        className="rounded-lg border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        + {sub.code}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Target Exam Date / Goal
                </label>
                <input
                  type="text"
                  value={targetExamDate}
                  onChange={(e) => setTargetExamDate(e.target.value)}
                  placeholder="e.g. Dec 2026 End-Semester Exams"
                  className="w-full rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={handleGeneratePlan}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-white" />
                    <span>Gemini AI is building your 4-week study timetable...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 text-amber-300" />
                    <span>Generate 4-Week Study Timetable</span>
                  </>
                )}
              </button>

              {savedPlans.length > 0 && (
                <div className="space-y-2 border-t border-slate-200 pt-4 dark:border-slate-800">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Saved Study Plans (MongoDB)
                  </span>
                  <div className="space-y-2">
                    {savedPlans.map((sp) => (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => setPlan({ planGoal: sp.goal, weeks: sp.weeks })}
                        className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-left text-xs transition hover:bg-indigo-50 dark:border-slate-800 dark:bg-slate-800/70 dark:hover:bg-slate-800"
                      >
                        <span className="truncate font-bold text-slate-800 dark:text-white">{sp.goal}</span>
                        <span className="shrink-0 text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
                          Sem {sp.semester} · View →
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {plan && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50 p-4 text-xs leading-relaxed text-indigo-900 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200">
                <span className="mb-1 block font-bold text-indigo-950 dark:text-indigo-100">Strategy Goal:</span>
                <MarkdownRenderer compact content={plan.planGoal} />
              </div>

              <div className="space-y-4">
                {plan.weeks.map((week) => (
                  <div
                    key={week.weekNumber}
                    className="space-y-2 rounded-2xl border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/60"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                        Week {week.weekNumber}: {week.focusArea}
                      </span>
                      <span className="rounded border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                        Daily: {week.dailyGoal}
                      </span>
                    </div>

                    {(week.revisionSession || week.practiceSession) && (
                      <div className="grid grid-cols-1 gap-2 pt-1 text-[11px] sm:grid-cols-2">
                        {week.revisionSession && (
                          <div className="rounded-xl bg-amber-50 p-2 text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
                            <strong className="block">Revision:</strong>
                            <MarkdownRenderer compact content={week.revisionSession} />
                          </div>
                        )}
                        {week.practiceSession && (
                          <div className="rounded-xl bg-emerald-50 p-2 text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
                            <strong className="block">Practice:</strong>
                            <MarkdownRenderer compact content={week.practiceSession} />
                          </div>
                        )}
                      </div>
                    )}

                    <div className="space-y-1 pt-1">
                      {week.topicsToCover.map((topic, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                          <div className="min-w-0 flex-1">
                            <MarkdownRenderer compact content={topic} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setPlan(null)}
                  className="rounded-xl border border-slate-200/80 bg-slate-100 px-4 py-2 text-xs font-bold text-indigo-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-indigo-300"
                >
                  Create New Schedule
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
