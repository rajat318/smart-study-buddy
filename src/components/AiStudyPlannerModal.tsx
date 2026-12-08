import React, { useState } from 'react';
import { 
  X, 
  Calendar, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  BookOpen, 
  Target, 
  Loader2 
} from 'lucide-react';

interface AiStudyPlannerModalProps {
  activeSemester: number;
  onClose: () => void;
}

export const AiStudyPlannerModal: React.FC<AiStudyPlannerModalProps> = ({
  activeSemester,
  onClose
}) => {
  const [semester, setSemester] = useState<number>(activeSemester);
  const [targetExamDate, setTargetExamDate] = useState<string>('Mid-Term Semester Exams');
  const [weakSubjects, setWeakSubjects] = useState<string>('Data Structures, DBMS Normalization');
  const [dailyHours, setDailyHours] = useState<number>(3);

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [plan, setPlan] = useState<{
    planGoal: string;
    weeks: { weekNumber: number; focusArea: string; dailyGoal: string; topicsToCover: string[] }[];
  } | null>(null);

  const handleGeneratePlan = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai/generate-study-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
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

      setPlan(data.plan);
    } catch (err: any) {
      setError(err.message || 'Error generating study timetable via AI.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200/80 rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 text-slate-900">
        
        {/* Header */}
        <div className="p-6 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-indigo-300" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                Personalized AI Study Schedule
              </h2>
              <p className="text-xs text-slate-300">
                Creates a 4-week exam revision timetable tailored for your BCA semester
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          
          {error && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {error}
            </div>
          )}

          {!plan && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    BCA Semester
                  </label>
                  <select
                    value={semester}
                    onChange={(e) => setSemester(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                      <option key={s} value={s}>Semester {s} {s >= 7 ? '(Honours)' : ''}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Daily Study Time
                  </label>
                  <select
                    value={dailyHours}
                    onChange={(e) => setDailyHours(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value={2}>2 Hours / day</option>
                    <option value={3}>3 Hours / day (Recommended)</option>
                    <option value={5}>5 Hours / day (Intensive)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Focus / Weak Subjects
                </label>
                <input
                  type="text"
                  value={weakSubjects}
                  onChange={(e) => setWeakSubjects(e.target.value)}
                  placeholder="e.g. C Pointers, DBMS Normalization, OS Scheduling"
                  className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Target Exam Goal
                </label>
                <input
                  type="text"
                  value={targetExamDate}
                  onChange={(e) => setTargetExamDate(e.target.value)}
                  placeholder="e.g. End Semester Theory & Lab Viva"
                  className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <button
                disabled={loading}
                onClick={handleGeneratePlan}
                className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-xs flex items-center justify-center gap-2 transition-all disabled:opacity-50 mt-4"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Gemini AI is generating your 4-week study timetable...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>Generate 4-Week Study Timetable</span>
                  </>
                )}
              </button>
            </div>
          )}

          {plan && (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200/80 text-indigo-900 text-xs leading-relaxed">
                <span className="font-bold block mb-1 text-indigo-950">🎯 Strategy Goal:</span>
                {plan.planGoal}
              </div>

              <div className="space-y-4">
                {plan.weeks.map((week) => (
                  <div key={week.weekNumber} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider">
                        Week {week.weekNumber}: {week.focusArea}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-700 bg-white border border-slate-200 px-2 py-0.5 rounded">
                        Daily Goal: {week.dailyGoal}
                      </span>
                    </div>

                    <div className="space-y-1 pt-1">
                      {week.topicsToCover.map((topic, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                          <span>{topic}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setPlan(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-indigo-700 border border-slate-200/80"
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
