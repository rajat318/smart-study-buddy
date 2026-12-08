import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  CheckCircle2, 
  XCircle, 
  HelpCircle, 
  Clock, 
  Award, 
  RotateCcw, 
  ChevronRight, 
  BrainCircuit, 
  Loader2 
} from 'lucide-react';
import { Subject, Quiz, QuizQuestion } from '../types';

interface AiQuizGeneratorModalProps {
  initialSubject?: Subject | null;
  allSubjects: Subject[];
  onClose: () => void;
  onSaveResult?: (score: number, total: number) => void;
}

export const AiQuizGeneratorModal: React.FC<AiQuizGeneratorModalProps> = ({
  initialSubject,
  allSubjects,
  onClose,
  onSaveResult
}) => {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(initialSubject?.id || allSubjects[0]?.id || 'sub-101');
  const [topic, setTopic] = useState<string>(initialSubject?.topics[0] || 'C Pointers & Memory Management');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [questionCount, setQuestionCount] = useState<number>(5);

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Active Quiz State
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);

  const currentSubject = allSubjects.find((s) => s.id === selectedSubjectId) || allSubjects[0];

  const handleGenerateQuiz = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectName: currentSubject.name,
          semester: currentSubject.semester,
          topic,
          difficulty,
          questionCount
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate quiz.');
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

  const handleSubmitQuiz = () => {
    setQuizSubmitted(true);
    if (activeQuiz && onSaveResult) {
      let correct = 0;
      activeQuiz.questions.forEach((q, idx) => {
        if (selectedAnswers[idx] === q.correctAnswerIndex) correct++;
      });
      onSaveResult(correct, activeQuiz.questions.length);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200/80 rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 text-slate-900">
        
        {/* Header */}
        <div className="p-6 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                {activeQuiz ? activeQuiz.title : 'AI Quiz Generator'}
              </h2>
              <p className="text-xs text-slate-300">
                Powered by Gemini 3.6 Flash for BCA Exam Preparation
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

          {/* Form Setup View */}
          {!activeQuiz && (
            <div className="space-y-5">
              
              {/* Select Subject */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Select BCA Subject
                </label>
                <select
                  value={selectedSubjectId}
                  onChange={(e) => {
                    setSelectedSubjectId(e.target.value);
                    const sub = allSubjects.find((s) => s.id === e.target.value);
                    if (sub) setTopic(sub.topics[0] || 'Core Concepts');
                  }}
                  className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                >
                  {allSubjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      Sem {s.semester}: {s.code} - {s.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Topic Input or Preset */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Topic / Exam Chapter
                </label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. Normalization (1NF to BCNF) or Pointers in C"
                  className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-2 font-medium"
                />
                
                {/* Topic Presets */}
                <div className="flex flex-wrap gap-1.5">
                  {currentSubject?.topics.map((t, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setTopic(t)}
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border transition-all ${
                        topic === t
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border-slate-200/80'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Difficulty & Count Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Difficulty Level
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['easy', 'medium', 'hard'] as const).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDifficulty(d)}
                        className={`py-2 text-xs font-bold capitalize rounded-xl border transition-all ${
                          difficulty === d
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                            : 'bg-slate-100 text-slate-600 border-slate-200/80'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Questions Count
                  </label>
                  <select
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                  >
                    <option value={3}>3 MCQs (Express)</option>
                    <option value={5}>5 MCQs (Standard)</option>
                    <option value={10}>10 MCQs (Full Exam)</option>
                  </select>
                </div>
              </div>

              {/* Action Button */}
              <button
                disabled={loading}
                onClick={handleGenerateQuiz}
                className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-xs flex items-center justify-center gap-2 transition-all active:scale-[0.99] disabled:opacity-50 mt-4"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Gemini AI is crafting your BCA quiz...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>Generate AI Quiz</span>
                  </>
                )}
              </button>

            </div>
          )}

          {/* Active Interactive Quiz Player */}
          {activeQuiz && (
            <div className="space-y-6">
              
              {/* Progress Bar */}
              <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-1">
                <span>Question {currentQuestionIndex + 1} of {activeQuiz.questions.length}</span>
                <span className="text-indigo-600 uppercase tracking-wider">{activeQuiz.topic}</span>
              </div>

              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-200/80">
                <div
                  className="bg-indigo-600 h-full transition-all duration-300"
                  style={{ width: `${((currentQuestionIndex + 1) / activeQuiz.questions.length) * 100}%` }}
                />
              </div>

              {/* Current Question */}
              {(() => {
                const q = activeQuiz.questions[currentQuestionIndex];
                const selectedOpt = selectedAnswers[currentQuestionIndex];
                return (
                  <div className="space-y-4">
                    <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200/80 uppercase mb-2 inline-block">
                        {q.difficulty} Level
                      </span>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
                        {q.question}
                      </h3>
                    </div>

                    {/* Options List */}
                    <div className="space-y-2">
                      {q.options.map((opt, optIdx) => {
                        const isSelected = selectedOpt === optIdx;
                        const isCorrectOpt = optIdx === q.correctAnswerIndex;

                        let style = 'bg-white border-slate-200/80 text-slate-700 hover:border-indigo-300';

                        if (quizSubmitted) {
                          if (isCorrectOpt) {
                            style = 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold';
                          } else if (isSelected && !isCorrectOpt) {
                            style = 'bg-rose-50 border-rose-300 text-rose-900';
                          }
                        } else if (isSelected) {
                          style = 'bg-indigo-50 border-indigo-400 text-indigo-900 font-bold shadow-xs';
                        }

                        return (
                          <button
                            key={optIdx}
                            onClick={() => handleSelectOption(currentQuestionIndex, optIdx)}
                            className={`w-full p-4 rounded-xl text-xs sm:text-sm text-left border transition-all flex items-start gap-3 ${style}`}
                          >
                            <span className="w-6 h-6 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 text-slate-700">
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            <span className="flex-1 leading-relaxed">{opt}</span>
                            {quizSubmitted && isCorrectOpt && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                            {quizSubmitted && isSelected && !isCorrectOpt && <XCircle className="w-5 h-5 text-rose-600 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>

                    {/* Explanation Box after submission */}
                    {quizSubmitted && (
                      <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200/80 text-indigo-900 text-xs leading-relaxed animate-in fade-in">
                        <span className="font-bold text-indigo-950 block mb-1">
                          💡 Explanation:
                        </span>
                        {q.explanation}
                      </div>
                    )}

                  </div>
                );
              })()}

              {/* Navigation Controls */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                <button
                  disabled={currentQuestionIndex === 0}
                  onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-xs font-semibold text-slate-700 border border-slate-200/80"
                >
                  Previous
                </button>

                <div className="flex items-center gap-2">
                  {!quizSubmitted ? (
                    <button
                      onClick={handleSubmitQuiz}
                      className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs"
                    >
                      Submit & Score Quiz
                    </button>
                  ) : (
                    <button
                      onClick={() => setActiveQuiz(null)}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Create New Quiz</span>
                    </button>
                  )}

                  <button
                    disabled={currentQuestionIndex === activeQuiz.questions.length - 1}
                    onClick={() => setCurrentQuestionIndex((prev) => Math.min(activeQuiz.questions.length - 1, prev + 1))}
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-xs font-semibold text-slate-700 border border-slate-200/80"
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
