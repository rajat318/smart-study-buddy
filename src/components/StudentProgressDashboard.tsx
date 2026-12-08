import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  CheckSquare,
  Clock,
  Code2,
  Compass,
  Flame,
  RefreshCw,
  TrendingUp
} from 'lucide-react';
import { StudentProgressOverview } from '../types';

interface StudentProgressDashboardProps {
  onNavigateTab?: (tabId: string) => void;
}

export const StudentProgressDashboard: React.FC<StudentProgressDashboardProps> = ({ onNavigateTab }) => {
  const [overview, setOverview] = useState<StudentProgressOverview | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const getToken = () => {
    try {
      return JSON.parse(localStorage.getItem('smart-study-buddy-user') || '{}').token || '';
    } catch {
      return '';
    }
  };

  const loadOverview = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      setError('Sign in to view your live MongoDB study progress and verified streak metrics.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const tz = new Date().getTimezoneOffset();
      const res = await fetch(`/api/progress/overview?tzOffsetMinutes=${tz}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load progress metrics.');
      setOverview(data as StudentProgressOverview);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to load progress overview.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const maxWeeklyActions = Math.max(1, ...(overview?.weeklyActivity.map((d) => d.totalActions) || [1]));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-600" />
            <span>Student Progress & Genuine Study Streak</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            All counts, completions, and daily streaks are calculated strictly from recorded MongoDB activity.
          </p>
        </div>

        <button
          type="button"
          onClick={loadOverview}
          className="self-start sm:self-auto px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh Stats
        </button>
      </div>

      {error && (
        <div className="rounded-2xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-4 text-xs font-medium text-amber-800 dark:text-amber-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center text-sm text-slate-500">
          Calculating verified progress from MongoDB...
        </div>
      ) : overview ? (
        <>
          {/* Streak Hero Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-white grid grid-cols-2 sm:grid-cols-4 gap-4 shadow-md">
            <div>
              <div className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                <Flame className="w-4 h-4 fill-amber-400 text-amber-400" />
                Current Streak
              </div>
              <div className="text-3xl font-black mt-1">{overview.streak.currentStreak} days</div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {overview.streak.activeToday ? 'Logged activity today' : 'Complete a session or task today'}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-indigo-300">Longest Streak</div>
              <div className="text-3xl font-black mt-1">{overview.streak.longestStreak} days</div>
              <div className="text-[11px] text-slate-400 mt-0.5">Recorded personal best</div>
            </div>

            <div>
              <div className="text-xs font-semibold text-emerald-300">Total Active Days</div>
              <div className="text-3xl font-black mt-1">{overview.streak.totalActiveDays}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Last: {overview.streak.lastActiveDate || 'None yet'}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-cyan-300">Total Focus Time</div>
              <div className="text-3xl font-black mt-1">{overview.focus.totalMinutes}m</div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {overview.focus.completedSessions} completed sessions
              </div>
            </div>
          </div>

          {/* 6 Module Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>To-Do Tasks</span>
                <CheckSquare className="w-4 h-4 text-indigo-600" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white">
                {overview.todos.completed} completed
              </div>
              <div className="text-xs text-slate-500">
                {overview.todos.pending} pending • {overview.todos.overdue} overdue
              </div>
              {onNavigateTab && (
                <button onClick={() => onNavigateTab('todos')} className="text-xs font-bold text-indigo-600 hover:underline">
                  Manage Tasks →
                </button>
              )}
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Pomodoro Focus</span>
                <Clock className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white">
                {overview.focus.weeklyMinutes} min (7d)
              </div>
              <div className="text-xs text-slate-500">
                {overview.focus.todayMinutes} min today • {overview.focus.completedSessions} sessions
              </div>
              {onNavigateTab && (
                <button onClick={() => onNavigateTab('pomodoro')} className="text-xs font-bold text-indigo-600 hover:underline">
                  Open Timer →
                </button>
              )}
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Quiz Performance</span>
                <Award className="w-4 h-4 text-amber-500" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white">
                {overview.quizzes.avgPercentage}% avg
              </div>
              <div className="text-xs text-slate-500">
                {overview.quizzes.attempts} attempts • Best: {overview.quizzes.bestPercentage}%
              </div>
              {onNavigateTab && (
                <button onClick={() => onNavigateTab('ai-quiz')} className="text-xs font-bold text-indigo-600 hover:underline">
                  Take AI Quiz →
                </button>
              )}
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Coding Arena</span>
                <Code2 className="w-4 h-4 text-pink-600" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white">
                {overview.coding.solved}/{overview.coding.totalProblems} solved
              </div>
              <div className="text-xs text-slate-500">
                {overview.coding.acceptedSubmissions}/{overview.coding.totalSubmissions} accepted submissions
              </div>
              {onNavigateTab && (
                <button onClick={() => onNavigateTab('coding-arena')} className="text-xs font-bold text-indigo-600 hover:underline">
                  Practice Coding →
                </button>
              )}
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Study Plans</span>
                <TrendingUp className="w-4 h-4 text-cyan-600" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white">
                {overview.studyPlans.completionPercent}% done
              </div>
              <div className="text-xs text-slate-500">
                {overview.studyPlans.completedTasks}/{overview.studyPlans.totalTasks} tasks across {overview.studyPlans.totalPlans} plan(s)
              </div>
              {onNavigateTab && (
                <button onClick={() => onNavigateTab('study-plan')} className="text-xs font-bold text-indigo-600 hover:underline">
                  Open Study Planner →
                </button>
              )}
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Career Roadmaps</span>
                <Compass className="w-4 h-4 text-violet-600" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white">
                {overview.roadmaps.completedMilestones} milestones
              </div>
              <div className="text-xs text-slate-500">
                Across {overview.roadmaps.trackedCount} active pathway(s)
              </div>
              {onNavigateTab && (
                <button onClick={() => onNavigateTab('roadmaps')} className="text-xs font-bold text-indigo-600 hover:underline">
                  Explore Roadmaps →
                </button>
              )}
            </div>
          </div>

          {/* 7-Day Activity Breakdown */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Last 7 Days Learning Activity</h3>
              <p className="text-xs text-slate-500">
                Completed focus sessions, tasks checked off, quizzes submitted, and coding runs per day.
              </p>
            </div>

            <div className="grid grid-cols-7 gap-2 items-end h-36 pt-4">
              {overview.weeklyActivity.map((day) => {
                const heightPct = day.totalActions > 0 ? Math.max(12, Math.round((day.totalActions / maxWeeklyActions) * 100)) : 4;
                return (
                  <div key={day.date} className="flex flex-col items-center gap-1.5 h-full justify-end">
                    <span className="text-[10px] font-bold text-slate-500">{day.totalActions}</span>
                    <div className="w-full max-w-[36px] bg-slate-100 dark:bg-slate-800 rounded-t-lg flex items-end h-20 overflow-hidden">
                      <div
                        className={`w-full rounded-t-lg transition-all ${
                          day.totalActions > 0 ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'
                        }`}
                        style={{ height: `${heightPct}%` }}
                        title={`${day.date}: ${day.focusMinutes}m focus, ${day.tasksCompleted} tasks, ${day.quizzesCompleted} quizzes, ${day.codingSubmissions} code runs`}
                      />
                    </div>
                    <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">{day.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
};
