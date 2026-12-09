import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Sparkles,
  CheckCircle2,
  XCircle,
  MinusCircle,
  Award,
  RotateCcw,
  Loader2,
  AlertTriangle,
  Clock
} from 'lucide-react';
import { Degree, Specialization, Subject, Quiz, QuizResult } from '../types';
import { MarkdownRenderer } from './MarkdownRenderer';

interface AiQuizGeneratorModalProps {
  initialSubject?: Subject | null;
  allSubjects: Subject[];
  selectedDegree?: Degree;
  selectedSpecialization?: Specialization;
  onClose: () => void;
  onSaveResult?: (score: number, total: number) => void;
}

interface QuizSummary {
  correct: number;
  incorrect: number;
  unanswered: number;
  total: number;
  percentage: number;
  timeTakenSeconds: number;
  savedToProfile: boolean;
  feedback: string;
  revisionSuggestion: string;
}

const makeAttemptId = () => `att-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const AiQuizGeneratorModal: React.FC<AiQuizGeneratorModalProps> = ({
  initialSubject,
  allSubjects,
  selectedDegree,
  selectedSpecialization,
  onClose,
  onSaveResult
}) => {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(
    initialSubject?.id || allSubjects[0]?.id || 'sub-101'
  );
  const [topic, setTopic] = useState<string>(initialSubject?.topics[0] || allSubjects[0]?.topics[0] || 'Core Concepts');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [questionCount, setQuestionCount] = useState<number>(5);

  const [loading, setLoading] = useState<boolean>(false);
  const [submittingResult, setSubmittingResult] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [attemptId, setAttemptId] = useState<string>(makeAttemptId);
  const [startedAtMs, setStartedAtMs] = useState<number>(Date.now());
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [confirmEarlySubmit, setConfirmEarlySubmit] = useState<boolean>(false);
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [recentResults, setRecentResults] = useState<QuizResult[]>([]);
  const [submitSummary, setSubmitSummary] = useState<QuizSummary | null>(null);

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
    fetch('/api/quizzes/results', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((res) => (res.ok ? res.json() : { results: [] }))
      .then((data) => {
        if (Array.isArray(data.results)) setRecentResults(data.results.slice(0, 3));
      })
      .catch(() => {});
  }, []);

  const currentSubject = allSubjects.find((s) => s.id === selectedSubjectId) || allSubjects[0];

  const resetAttemptState = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setConfirmEarlySubmit(false);
    setQuizSubmitted(false);
    setSubmitSummary(null);
    setSubmittingResult(false);
    setAttemptId(makeAttemptId());
    setStartedAtMs(Date.now());
    setError(null);
  };

  const handleGenerateQuiz = async (overrideDifficulty?: 'easy' | 'medium' | 'hard') => {
    if (loading || !currentSubject) return;
    const targetDifficulty = overrideDifficulty || difficulty;
    if (!topic.trim()) {
      setError('Please enter or pick a topic to generate a quiz.');
      return;
    }

    if (overrideDifficulty) {
      setDifficulty(overrideDifficulty);
    }

    setLoading(true);
    setActiveQuiz(null);
    resetAttemptState();

    try {
      const token = getToken();
      const res = await fetch('/api/ai/generate-quiz', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          subjectId: currentSubject.id,
          subjectName: currentSubject.name,
          degreeId: selectedDegree?.id || currentSubject.degreeId,
          degreeName: selectedDegree?.name || 'University Program',
          specialization: selectedSpecialization?.name,
          semester: currentSubject.semester,
          topic: topic.trim(),
          difficulty: targetDifficulty,
          questionCount
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate quiz.');
      }

      if (!data.quiz || !Array.isArray(data.quiz.questions) || data.quiz.questions.length === 0) {
        throw new Error('Generated quiz did not contain valid questions.');
      }

      setActiveQuiz(data.quiz);
      setStartedAtMs(Date.now());
    } catch (err: any) {
      setError(err.message || 'Something went wrong while communicating with Gemini AI.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (questionIndex: number, optionIndex: number) => {
    if (quizSubmitted || submittingResult) return;
    setConfirmEarlySubmit(false);
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionIndex]: optionIndex
    }));
  };

  const answeredCount = useMemo(() => {
    if (!activeQuiz) return 0;
    return activeQuiz.questions.reduce((acc, _q, idx) => (selectedAnswers[idx] !== undefined ? acc + 1 : acc), 0);
  }, [activeQuiz, selectedAnswers]);

  const unansweredCount = activeQuiz ? Math.max(0, activeQuiz.questions.length - answeredCount) : 0;

  const finalizeAndSubmitQuiz = async (bypassConfirm = false) => {
    if (!activeQuiz || quizSubmitted || submittingResult) return;

    if (!bypassConfirm && unansweredCount > 0) {
      setConfirmEarlySubmit(true);
      return;
    }

    setConfirmEarlySubmit(false);
    setSubmittingResult(true);
    setError(null);

    let correct = 0;
    let incorrect = 0;
    let unanswered = 0;
    const answersById: Record<string, number> = {};

    activeQuiz.questions.forEach((q, idx) => {
      const picked = selectedAnswers[idx];
      if (picked === undefined || picked < 0 || picked >= q.options.length) {
        unanswered++;
      } else {
        answersById[q.id] = picked;
        if (picked === q.correctAnswerIndex) {
          correct++;
        } else {
          incorrect++;
        }
      }
    });

    const total = Math.max(1, activeQuiz.questions.length);
    const percentage = Math.round((correct / total) * 100);
    const timeTakenSeconds = Math.max(1, Math.round((Date.now() - startedAtMs) / 1000));

    const feedback =
      percentage >= 80
        ? 'Strong command of the topic! Try a harder difficulty level or full-length exam practice.'
        : percentage >= 50
        ? 'Solid foundation. Review the detailed rationales below for missed or skipped questions.'
        : 'Needs focused revision. Use AI Notes Summarizer to review core definitions, then retry.';

    let revisionSuggestion = `Ready to advance beyond ${activeQuiz.topic}.`;
    if (incorrect > 0 && unanswered > 0) {
      revisionSuggestion = `Revise ${activeQuiz.topic}: ${incorrect} incorrect and ${unanswered} unanswered question(s) need attention.`;
    } else if (incorrect > 0) {
      revisionSuggestion = `Revise ${activeQuiz.topic} fundamentals (${incorrect} incorrect answer(s) out of ${total}).`;
    } else if (unanswered > 0) {
      revisionSuggestion = `Complete all prompts in ${activeQuiz.topic} (${unanswered} question(s) left unanswered).`;
    }

    let savedToProfile = false;
    const token = getToken();
    if (token) {
      try {
        const res = await fetch('/api/quizzes/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            quizId: activeQuiz.id,
            attemptId,
            answers: answersById,
            timeTakenSeconds
          })
        });
        if (res.ok) {
          const data = await res.json();
          if (data.result) {
            savedToProfile = true;
            if (!data.duplicatePrevented) {
              setRecentResults((prev) =>
                [data.result, ...prev.filter((r) => r.id !== data.result.id)].slice(0, 3)
              );
            }
          }
        }
      } catch {
        // Keep local summary visible if transient network error occurs
      }
    }

    setSubmitSummary({
      correct,
      incorrect,
      unanswered,
      total,
      percentage,
      timeTakenSeconds,
      savedToProfile,
      feedback,
      revisionSuggestion
    });
    setQuizSubmitted(true);
    setSubmittingResult(false);

    if (onSaveResult) {
      onSaveResult(correct, activeQuiz.questions.length);
    }
  };

  const degreeLabel = selectedDegree?.shortName || 'Curriculum';
  const progressPercent = activeQuiz
    ? Math.round((answeredCount / Math.max(1, activeQuiz.questions.length)) * 100)
    : 0;
  const isLastQuestion = activeQuiz ? currentQuestionIndex === activeQuiz.questions.length - 1 : false;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-3 backdrop-blur-sm sm:p-4">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 p-5 text-white sm:p-6">
          <div className="min-w-0 flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-indigo-500/30 bg-indigo-500/20 text-indigo-300">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-base font-bold text-white sm:text-lg">
                {activeQuiz ? activeQuiz.title : 'AI Quiz Generator'}
              </h2>
              <p className="truncate text-xs text-slate-300">
                Curriculum-aligned adaptive MCQs for {degreeLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close quiz generator"
            className="shrink-0 rounded-xl bg-white/10 p-2 text-slate-300 hover:bg-white/20 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
          {error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </div>
          )}

          {/* STATE 1: QUIZ SETUP FORM */}
          {!activeQuiz && (
            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Select {degreeLabel} Subject
                </label>
                <select
                  value={selectedSubjectId}
                  onChange={(e) => {
                    setSelectedSubjectId(e.target.value);
                    const sub = allSubjects.find((s) => s.id === e.target.value);
                    if (sub) setTopic(sub.topics[0] || 'Core Concepts');
                  }}
                  className="w-full rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-2.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {allSubjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      Sem {s.semester}: {s.code} - {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Topic / Exam Chapter
                </label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Enter a syllabus topic or select below"
                  className="mb-2 w-full rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-2.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />

                <div className="flex flex-wrap gap-1.5">
                  {currentSubject?.topics.map((t, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setTopic(t)}
                      className={`rounded-lg border px-2.5 py-1 text-[10px] font-bold transition ${
                        topic === t
                          ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                          : 'border-slate-200/80 bg-slate-100 text-slate-600 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Difficulty Level
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['easy', 'medium', 'hard'] as const).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDifficulty(d)}
                        className={`rounded-xl border py-2 text-xs font-bold capitalize transition ${
                          difficulty === d
                            ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                            : 'border-slate-200/80 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Questions Count
                  </label>
                  <select
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value={3}>3 MCQs (Quick)</option>
                    <option value={5}>5 MCQs (Standard)</option>
                    <option value={10}>10 MCQs (Full Practice)</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={() => void handleGenerateQuiz()}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-white" />
                    <span>Gemini AI is crafting your quiz...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 text-amber-300" />
                    <span>Generate AI Quiz</span>
                  </>
                )}
              </button>

              {recentResults.length > 0 && (
                <div className="space-y-2 border-t border-slate-200 pt-4 dark:border-slate-800">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Recent Saved Quiz Results
                  </span>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {recentResults.map((resItem) => (
                      <div
                        key={resItem.id}
                        className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs dark:border-slate-800 dark:bg-slate-800"
                      >
                        <p className="truncate font-bold text-slate-800 dark:text-white">{resItem.quizTitle}</p>
                        <p className="mt-0.5 font-black text-indigo-600 dark:text-indigo-400">
                          {resItem.percentage}% ({resItem.totalQuestions} Qs)
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STATE 2: ACTIVE IN-PROGRESS QUIZ (NO FINAL SCORE OR REVISION BANNER UNTIL SUBMITTED) */}
          {activeQuiz && !quizSubmitted && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                <span>
                  Question {currentQuestionIndex + 1} of {activeQuiz.questions.length} ·{' '}
                  <span className="text-slate-700 dark:text-slate-200">
                    {answeredCount}/{activeQuiz.questions.length} answered
                  </span>
                </span>
                <span className="uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  {activeQuiz.topic}
                </span>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full border border-slate-200/80 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                <div
                  className="h-full bg-indigo-600 transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              {/* Question Step Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                {activeQuiz.questions.map((_q, idx) => {
                  const isCurrent = idx === currentQuestionIndex;
                  const isAnswered = selectedAnswers[idx] !== undefined;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setCurrentQuestionIndex(idx);
                        setConfirmEarlySubmit(false);
                      }}
                      className={`h-7 min-w-8 rounded-lg border px-2 text-[11px] font-bold transition ${
                        isCurrent
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : isAnswered
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                          : 'border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      Q{idx + 1}
                    </button>
                  );
                })}
              </div>

              {(() => {
                const q = activeQuiz.questions[currentQuestionIndex];
                const selectedOpt = selectedAnswers[currentQuestionIndex];
                return (
                  <div className="space-y-4">
                    <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/70">
                      <span className="mb-2 inline-block rounded border border-indigo-200/80 bg-indigo-50 px-2 py-0.5 text-[10px] font-bold uppercase text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300">
                        {q.difficulty} Level
                      </span>
                      <div className="text-sm font-bold leading-relaxed text-slate-900 dark:text-white sm:text-base">
                        <MarkdownRenderer content={q.question} />
                      </div>
                    </div>

                    <div className="space-y-2">
                      {q.options.map((opt, optIdx) => {
                        const isSelected = selectedOpt === optIdx;
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => handleSelectOption(currentQuestionIndex, optIdx)}
                            className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left text-xs transition sm:text-sm ${
                              isSelected
                                ? 'border-indigo-500 bg-indigo-50 font-bold text-indigo-900 shadow-xs dark:border-indigo-500 dark:bg-indigo-950/50 dark:text-indigo-100'
                                : 'border-slate-200/80 bg-white text-slate-700 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
                            }`}
                          >
                            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            <span className="flex-1 leading-relaxed">{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {confirmEarlySubmit && unansweredCount > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
                  <div className="flex items-center gap-2 font-semibold">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    <span>
                      {unansweredCount} question(s) remain unanswered. Review them first or confirm final submission?
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmEarlySubmit(false)}
                      className="rounded-lg border border-amber-300 bg-white px-2.5 py-1 font-bold text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-slate-900 dark:text-amber-200"
                    >
                      Keep Answering
                    </button>
                    <button
                      type="button"
                      disabled={submittingResult}
                      onClick={() => void finalizeAndSubmitQuiz(true)}
                      className="rounded-lg bg-emerald-600 px-3 py-1 font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      Submit Anyway
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  disabled={currentQuestionIndex === 0}
                  onClick={() => {
                    setConfirmEarlySubmit(false);
                    setCurrentQuestionIndex((prev) => Math.max(0, prev - 1));
                  }}
                  className="rounded-xl border border-slate-200/80 bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  Previous
                </button>

                <div className="flex items-center gap-2">
                  {(isLastQuestion || unansweredCount === 0) && (
                    <button
                      type="button"
                      disabled={submittingResult}
                      onClick={() => void finalizeAndSubmitQuiz(false)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 disabled:opacity-50"
                    >
                      {submittingResult && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      <span>Finish & Score Quiz</span>
                    </button>
                  )}

                  {!isLastQuestion && (
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmEarlySubmit(false);
                        setCurrentQuestionIndex((prev) =>
                          Math.min(activeQuiz.questions.length - 1, prev + 1)
                        );
                      }}
                      className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                    >
                      Next Question
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STATE 3: COMPLETED PERFORMANCE REPORT & FULL REVIEW */}
          {activeQuiz && quizSubmitted && submitSummary && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-xs text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-base font-black">
                    <Award className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                    Final Score: {submitSummary.correct} / {submitSummary.total} ({submitSummary.percentage}%)
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-md bg-white/80 px-2.5 py-0.5 font-bold text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                      <Clock className="h-3 w-3" /> {submitSummary.timeTakenSeconds}s
                    </span>
                    <span className="rounded-md bg-white px-2.5 py-0.5 font-bold text-emerald-700 dark:bg-slate-900 dark:text-emerald-300">
                      {submitSummary.savedToProfile ? 'Saved to Profile' : 'Session Summary'}
                    </span>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2">
                  <div className="rounded-xl bg-white/80 p-2.5 text-center dark:bg-slate-900/80">
                    <div className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400">Correct</div>
                    <div className="text-lg font-black text-emerald-700 dark:text-emerald-300">{submitSummary.correct}</div>
                  </div>
                  <div className="rounded-xl bg-white/80 p-2.5 text-center dark:bg-slate-900/80">
                    <div className="text-[10px] font-bold uppercase text-rose-700 dark:text-rose-400">Incorrect</div>
                    <div className="text-lg font-black text-rose-700 dark:text-rose-300">{submitSummary.incorrect}</div>
                  </div>
                  <div className="rounded-xl bg-white/80 p-2.5 text-center dark:bg-slate-900/80">
                    <div className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-400">Unanswered</div>
                    <div className="text-lg font-black text-amber-700 dark:text-amber-300">{submitSummary.unanswered}</div>
                  </div>
                </div>

                <p className="mt-3 font-medium">{submitSummary.feedback}</p>
                <p className="mt-1.5 text-emerald-800 dark:text-emerald-300">
                  <strong>Revision Suggestion:</strong> {submitSummary.revisionSuggestion}
                </p>
              </div>

              {/* Action Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={resetAttemptState}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Retry Same Quiz
                  </button>
                  {submitSummary.percentage >= 80 && difficulty !== 'hard' && (
                    <button
                      type="button"
                      onClick={() => void handleGenerateQuiz(difficulty === 'easy' ? 'medium' : 'hard')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Step Up to {difficulty === 'easy' ? 'Medium' : 'Hard'}
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActiveQuiz(null);
                    resetAttemptState();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Create New Quiz
                </button>
              </div>

              {/* Detailed Answer & Explanation Review */}
              <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Question Review & Explanations
                </h3>
                {activeQuiz.questions.map((q, idx) => {
                  const picked = selectedAnswers[idx];
                  const isUnanswered = picked === undefined;
                  const isCorrect = picked === q.correctAnswerIndex;
                  return (
                    <div
                      key={q.id || idx}
                      className="space-y-2.5 rounded-2xl border border-slate-200/80 bg-slate-50 p-4 text-xs dark:border-slate-800 dark:bg-slate-800/60"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1 font-bold text-slate-900 dark:text-white">
                          <MarkdownRenderer compact content={`**Q${idx + 1}.** ${q.question}`} />
                        </div>
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            isUnanswered
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                              : isCorrect
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                          }`}
                        >
                          {isUnanswered ? (
                            <><MinusCircle className="h-3 w-3" /> Unanswered</>
                          ) : isCorrect ? (
                            <><CheckCircle2 className="h-3 w-3" /> Correct</>
                          ) : (
                            <><XCircle className="h-3 w-3" /> Incorrect</>
                          )}
                        </span>
                      </div>

                      <div className="space-y-1 text-[11px]">
                        {!isUnanswered && (
                          <p className={isCorrect ? 'font-semibold text-emerald-700 dark:text-emerald-300' : 'font-semibold text-rose-700 dark:text-rose-300'}>
                            Your Answer: {String.fromCharCode(65 + picked)}. {q.options[picked]}
                          </p>
                        )}
                        <p className="font-semibold text-emerald-700 dark:text-emerald-300">
                          Correct Answer: {String.fromCharCode(65 + q.correctAnswerIndex)}. {q.options[q.correctAnswerIndex]}
                        </p>
                      </div>

                      <div className="rounded-xl border border-indigo-200/70 bg-indigo-50/70 p-3 leading-relaxed text-indigo-950 dark:border-indigo-900/70 dark:bg-indigo-950/40 dark:text-indigo-200">
                        <strong className="mb-1 block text-[10px] uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                          Explanation
                        </strong>
                        <MarkdownRenderer compact content={q.explanation} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
