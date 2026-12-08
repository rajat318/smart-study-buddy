import React, { useEffect, useState } from 'react';
import {
  X,
  Sparkles,
  CheckCircle2,
  XCircle,
  Award,
  RotateCcw,
  Loader2
} from 'lucide-react';
import { Degree, Specialization, Subject, Quiz, QuizResult } from '../types';

interface AiQuizGeneratorModalProps {
  initialSubject?: Subject | null;
  allSubjects: Subject[];
  selectedDegree?: Degree;
  selectedSpecialization?: Specialization;
  onClose: () => void;
  onSaveResult?: (score: number, total: number) => void;
}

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
  const [error, setError] = useState<string | null>(null);

  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [recentResults, setRecentResults] = useState<QuizResult[]>([]);
  const [submitSummary, setSubmitSummary] = useState<{
    correct: number;
    total: number;
    percentage: number;
    feedback: string;
    revisionSuggestion: string;
  } | null>(null);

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

  const handleGenerateQuiz = async () => {
    if (loading || !currentSubject) return;
    if (!topic.trim()) {
      setError('Please enter or pick a topic to generate a quiz.');
      return;
    }

    setLoading(true);
    setError(null);
    setSubmitSummary(null);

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
          difficulty,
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
      setCurrentQuestionIndex(0);
      setSelectedAnswers({});
      setQuizSubmitted(false);
    } catch (err: any) {
      setError(err.message || 'Something went wrong while communicating with Gemini AI.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (questionIndex: number, optionIndex: number) => {
    if (quizSubmitted) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionIndex]: optionIndex
    }));
  };

  const handleSubmitQuiz = async () => {
    if (!activeQuiz || quizSubmitted) return;
    setQuizSubmitted(true);

    let correct = 0;
    const answersById: Record<string, number> = {};
    activeQuiz.questions.forEach((q, idx) => {
      if (selectedAnswers[idx] !== undefined) {
        answersById[q.id] = selectedAnswers[idx];
      }
      if (selectedAnswers[idx] === q.correctAnswerIndex) correct++;
    });

    const total = Math.max(1, activeQuiz.questions.length);
    const percentage = Math.round((correct / total) * 100);
    const feedback =
      percentage >= 80
        ? 'Strong command of the topic! Try hard difficulty or full-length practice papers.'
        : percentage >= 50
        ? 'Solid foundation. Review the explanations for missed questions to sharpen accuracy.'
        : 'Needs focused revision. Summarize core definitions with AI Notes Summarizer and retry.';

    const revisionSuggestion =
      correct < total
        ? `Revise ${activeQuiz.topic} fundamentals (${activeQuiz.questions.filter((_q, i) => selectedAnswers[i] !== _q.correctAnswerIndex).length} missed question(s)).`
        : `Ready to advance beyond ${activeQuiz.topic}.`;

    setSubmitSummary({ correct, total, percentage, feedback, revisionSuggestion });

    if (onSaveResult) {
      onSaveResult(correct, activeQuiz.questions.length);
    }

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
            answers: answersById,
            timeTakenSeconds: 0
          })
        });
        if (res.ok) {
          const data = await res.json();
          if (data.result) {
            setRecentResults((prev) => [data.result, ...prev].slice(0, 3));
          }
        }
      } catch {
        // Keep local feedback visible even if save encounters transient network issue
      }
    }
  };

  const degreeLabel = selectedDegree?.shortName || 'Curriculum';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 p-6 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-indigo-500/30 bg-indigo-500/20 text-indigo-300">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">{activeQuiz ? activeQuiz.title : 'AI Quiz Generator'}</h2>
              <p className="text-xs text-slate-300">
                Curriculum-aligned adaptive MCQs for {degreeLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close quiz generator"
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
                onClick={handleGenerateQuiz}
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

          {activeQuiz && (
            <div className="space-y-6">
              {submitSummary && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-sm font-black">
                      <Award className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      Score: {submitSummary.correct} / {submitSummary.total} ({submitSummary.percentage}%)
                    </span>
                    <span className="rounded-md bg-white px-2.5 py-0.5 font-bold text-emerald-700 dark:bg-slate-900 dark:text-emerald-300">
                      Saved to Profile
                    </span>
                  </div>
                  <p className="mt-1.5 font-medium">{submitSummary.feedback}</p>
                  <p className="mt-1 text-emerald-700 dark:text-emerald-300">
                    <strong>Revision Suggestion:</strong> {submitSummary.revisionSuggestion}
                  </p>
                </div>
              )}

              <div className="mb-1 flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
                <span>
                  Question {currentQuestionIndex + 1} of {activeQuiz.questions.length}
                </span>
                <span className="uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  {activeQuiz.topic}
                </span>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full border border-slate-200/80 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                <div
                  className="h-full bg-indigo-600 transition-all duration-300"
                  style={{ width: `${((currentQuestionIndex + 1) / activeQuiz.questions.length) * 100}%` }}
                />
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
                      <h3 className="text-sm font-bold leading-relaxed text-slate-900 dark:text-white sm:text-base">
                        {q.question}
                      </h3>
                    </div>

                    <div className="space-y-2">
                      {q.options.map((opt, optIdx) => {
                        const isSelected = selectedOpt === optIdx;
                        const isCorrectOpt = optIdx === q.correctAnswerIndex;

                        let style =
                          'border-slate-200/80 bg-white text-slate-700 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200';

                        if (quizSubmitted) {
                          if (isCorrectOpt) {
                            style =
                              'border-emerald-300 bg-emerald-50 font-bold text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200';
                          } else if (isSelected && !isCorrectOpt) {
                            style =
                              'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-700 dark:bg-rose-950/50 dark:text-rose-200';
                          }
                        } else if (isSelected) {
                          style =
                            'border-indigo-400 bg-indigo-50 font-bold text-indigo-900 shadow-xs dark:border-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-200';
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => handleSelectOption(currentQuestionIndex, optIdx)}
                            className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left text-xs transition sm:text-sm ${style}`}
                          >
                            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            <span className="flex-1 leading-relaxed">{opt}</span>
                            {quizSubmitted && isCorrectOpt && (
                              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                            )}
                            {quizSubmitted && isSelected && !isCorrectOpt && (
                              <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {quizSubmitted && (
                      <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50 p-4 text-xs leading-relaxed text-indigo-900 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200">
                        <span className="mb-1 block font-bold text-indigo-950 dark:text-indigo-100">Explanation:</span>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })()}

              <div className="flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  disabled={currentQuestionIndex === 0}
                  onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
                  className="rounded-xl border border-slate-200/80 bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  Previous
                </button>

                <div className="flex items-center gap-2">
                  {!quizSubmitted ? (
                    <button
                      type="button"
                      onClick={handleSubmitQuiz}
                      className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
                    >
                      Submit & Score Quiz
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveQuiz(null);
                        setSubmitSummary(null);
                      }}
                      className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-indigo-700"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Create New Quiz</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={currentQuestionIndex === activeQuiz.questions.length - 1}
                    onClick={() =>
                      setCurrentQuestionIndex((prev) => Math.min(activeQuiz.questions.length - 1, prev + 1))
                    }
                    className="rounded-xl border border-slate-200/80 bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
