import React, { useState } from 'react';
import { X, FileText, Sparkles, Printer, Download, Loader2, Info } from 'lucide-react';
import { Subject } from '../types';
import { MarkdownRenderer } from './MarkdownRenderer';

interface AiQuestionPaperModalProps {
  initialSubject?: Subject | null;
  allSubjects: Subject[];
  degreeName?: string;
  onClose: () => void;
}

interface GeneratedPracticePaper {
  paperTitle: string;
  disclaimer?: string;
  difficulty?: string;
  totalMarks?: number;
  mcqs?: {
    question: string;
    options: string[];
    correctAnswerIndex: number;
    explanation: string;
    marks: number;
  }[];
  shortQuestions: {
    question: string;
    marks: number;
    solution: string;
    markingGuidance?: string;
  }[];
  longQuestions: {
    question: string;
    marks: number;
    solutionSteps: string[];
    markingGuidance?: string;
    codeOrDiagram?: string;
  }[];
}

export const AiQuestionPaperModal: React.FC<AiQuestionPaperModalProps> = ({
  initialSubject,
  allSubjects,
  degreeName = 'University Program',
  onClose
}) => {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(
    initialSubject?.id || allSubjects[0]?.id || 'sub-101'
  );
  const [unitTopic, setUnitTopic] = useState<string>('Complete Syllabus & Core Units');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [mcqCount, setMcqCount] = useState<number>(3);
  const [shortCount, setShortCount] = useState<number>(3);
  const [longCount, setLongCount] = useState<number>(2);

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [paper, setPaper] = useState<GeneratedPracticePaper | null>(null);

  const currentSubject = allSubjects.find((s) => s.id === selectedSubjectId) || allSubjects[0];

  const handleGeneratePaper = async () => {
    if (loading || !currentSubject) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectName: currentSubject.name,
          degreeName,
          semester: currentSubject.semester,
          unitTopic,
          difficulty,
          mcqCount,
          shortCount,
          longCount
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate AI practice paper.');
      }
      if (!data.paper?.shortQuestions || !data.paper?.longQuestions) {
        throw new Error('Generated practice paper response is incomplete.');
      }

      setPaper(data.paper);
    } catch (err: any) {
      setError(err.message || 'Error generating practice paper via Gemini AI.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPaper = () => {
    if (!paper) return;
    const lines: string[] = [
      paper.paperTitle,
      paper.disclaimer || 'AI-Generated Practice Paper — Not an official university PYQ.',
      `Total Marks: ${paper.totalMarks || ''} | Difficulty: ${paper.difficulty || difficulty}`,
      '',
      '=== SECTION A: MULTIPLE CHOICE QUESTIONS ==='
    ];
    (paper.mcqs || []).forEach((m, i) => {
      lines.push(`Q${i + 1}. ${m.question} [${m.marks} Mark]`);
      m.options.forEach((o, j) => lines.push(`  ${String.fromCharCode(65 + j)}) ${o}`));
      lines.push(`  Answer: ${String.fromCharCode(65 + m.correctAnswerIndex)} — ${m.explanation}`, '');
    });
    lines.push('=== SECTION B: SHORT ANSWER QUESTIONS ===');
    paper.shortQuestions.forEach((q, i) => {
      lines.push(`Q${i + 1}. ${q.question} [${q.marks} Marks]`);
      lines.push(`  Model Answer: ${q.solution}`);
      if (q.markingGuidance) lines.push(`  Marking Guidance: ${q.markingGuidance}`);
      lines.push('');
    });
    lines.push('=== SECTION C: LONG ANALYTICAL QUESTIONS ===');
    paper.longQuestions.forEach((q, i) => {
      lines.push(`Q${i + 1}. ${q.question} [${q.marks} Marks]`);
      q.solutionSteps.forEach((s) => lines.push(`  - ${s}`));
      if (q.codeOrDiagram) lines.push(`  Code/Diagram:\n${q.codeOrDiagram}`);
      if (q.markingGuidance) lines.push(`  Marking Guidance: ${q.markingGuidance}`);
      lines.push('');
    });

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${(paper.paperTitle || 'AI_Practice_Paper').replace(/[^a-zA-Z0-9_-]+/g, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 p-6 text-white print:hidden">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-blue-500/30 bg-blue-500/20 text-blue-300">
              <FileText className="h-5 w-5 text-blue-300" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                {paper ? paper.paperTitle : 'AI Practice Question Paper Generator'}
              </h2>
              <p className="text-xs text-slate-300">
                Syllabus-based simulated exam practice with solutions & marking guidance
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {paper && (
              <>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20"
                  title="Print Practice Paper"
                >
                  <Printer className="h-4 w-4" />
                  <span className="hidden sm:inline">Print</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPaper}
                  className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                  title="Download Practice Paper"
                >
                  <Download className="h-4 w-4" />
                  <span className="hidden sm:inline">Download</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close paper generator"
              className="rounded-xl bg-white/10 p-2 text-slate-300 hover:bg-white/20 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>
              <strong>AI Practice Simulation:</strong> Generated papers are AI-created practice exams aligned to your syllabus — not official university Previous Year Question Papers (see the PYQ tab for uploaded past papers).
            </span>
          </div>

          {error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </div>
          )}

          {!paper && (
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Select Subject
                </label>
                <select
                  value={selectedSubjectId}
                  onChange={(e) => setSelectedSubjectId(e.target.value)}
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
                  Unit / Focus Topic
                </label>
                <input
                  type="text"
                  value={unitTopic}
                  onChange={(e) => setUnitTopic(e.target.value)}
                  placeholder="e.g. Complete Syllabus or specific modules"
                  className="w-full rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-2.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-500 dark:text-slate-400">Difficulty</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
                    className="w-full rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-500 dark:text-slate-400">MCQs</label>
                  <select
                    value={mcqCount}
                    onChange={(e) => setMcqCount(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value={0}>0 MCQs</option>
                    <option value={3}>3 MCQs</option>
                    <option value={5}>5 MCQs</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-500 dark:text-slate-400">Short Qs</label>
                  <select
                    value={shortCount}
                    onChange={(e) => setShortCount(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value={2}>2 Short Qs</option>
                    <option value={3}>3 Short Qs</option>
                    <option value={5}>5 Short Qs</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-500 dark:text-slate-400">Long Qs</label>
                  <select
                    value={longCount}
                    onChange={(e) => setLongCount(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value={1}>1 Long Q</option>
                    <option value={2}>2 Long Qs</option>
                    <option value={3}>3 Long Qs</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={handleGeneratePaper}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-white" />
                    <span>Gemini AI is assembling practice questions & marking guidance...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 text-amber-300" />
                    <span>Generate AI Practice Paper</span>
                  </>
                )}
              </button>
            </div>
          )}

          {paper && (
            <div className="space-y-6">
              {paper.mcqs && paper.mcqs.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2 dark:border-slate-800">
                    <h3 className="text-xs font-extrabold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                      Section A — Objective MCQs
                    </h3>
                    <span className="text-xs font-bold text-slate-500">
                      {paper.mcqs.reduce((s, q) => s + (q.marks || 1), 0)} Marks
                    </span>
                  </div>
                  {paper.mcqs.map((m, idx) => (
                    <div
                      key={idx}
                      className="space-y-2 rounded-2xl border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/60"
                    >
                      <div className="flex justify-between gap-2 text-xs font-bold">
                        <span>
                          Q{idx + 1}. {m.question}
                        </span>
                        <span className="shrink-0 text-emerald-700 dark:text-emerald-400">[{m.marks || 1} Mark]</span>
                      </div>
                      <ul className="grid grid-cols-1 gap-1 text-xs sm:grid-cols-2">
                        {m.options.map((opt, optIdx) => (
                          <li
                            key={optIdx}
                            className={`rounded-lg px-2.5 py-1 ${
                              optIdx === m.correctAnswerIndex
                                ? 'bg-emerald-100 font-bold text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200'
                                : 'text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {String.fromCharCode(65 + optIdx)}. {opt}
                          </li>
                        ))}
                      </ul>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400">
                        <strong className="block">Answer Rationale:</strong>
                        <MarkdownRenderer compact content={m.explanation} />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2 dark:border-slate-800">
                  <h3 className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                    Section B — Short Answer Questions
                  </h3>
                  <span className="text-xs font-bold text-slate-500">
                    {paper.shortQuestions.reduce((s, q) => s + q.marks, 0)} Marks
                  </span>
                </div>

                <div className="space-y-3">
                  {paper.shortQuestions.map((q, idx) => (
                    <div
                      key={idx}
                      className="space-y-2 rounded-2xl border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/60"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          Q{idx + 1}. {q.question}
                        </span>
                        <span className="shrink-0 rounded border border-indigo-200/80 bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300">
                          [{q.marks} Marks]
                        </span>
                      </div>
                      <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                        <strong className="mb-1 block font-sans text-[10px] uppercase text-slate-500">Model Answer:</strong>
                        <MarkdownRenderer compact content={q.solution} />
                      </div>
                      {q.markingGuidance && (
                        <div className="text-[11px] text-slate-600 dark:text-slate-400">
                          <strong className="block">Marking Guidance:</strong>
                          <MarkdownRenderer compact content={q.markingGuidance} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2 dark:border-slate-800">
                  <h3 className="text-xs font-extrabold uppercase tracking-widest text-blue-600 dark:text-blue-400">
                    Section C — Long Analytical Questions
                  </h3>
                  <span className="text-xs font-bold text-slate-500">
                    {paper.longQuestions.reduce((s, q) => s + q.marks, 0)} Marks
                  </span>
                </div>

                <div className="space-y-4">
                  {paper.longQuestions.map((q, idx) => (
                    <div
                      key={idx}
                      className="space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/60"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                          Q{idx + 1}. {q.question}
                        </h4>
                        <span className="shrink-0 rounded border border-blue-200/80 bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:border-blue-900 dark:bg-blue-950/60 dark:text-blue-300">
                          [{q.marks} Marks]
                        </span>
                      </div>

                      <div className="space-y-1.5 border-l-2 border-indigo-600 pl-3">
                        <span className="block text-[11px] font-bold uppercase text-indigo-700 dark:text-indigo-400">
                          Step-by-step Solution:
                        </span>
                        {q.solutionSteps.map((step, stepIdx) => (
                          <div key={stepIdx} className="text-xs font-medium leading-relaxed text-slate-700 dark:text-slate-300">
                            <MarkdownRenderer compact content={`• ${step}`} />
                          </div>
                        ))}
                      </div>

                      {q.codeOrDiagram && (
                        <div className="rounded-xl border border-slate-700 bg-slate-900 p-3 text-xs text-slate-100">
                          <MarkdownRenderer compact content={q.codeOrDiagram} />
                        </div>
                      )}

                      {q.markingGuidance && (
                        <div className="text-[11px] text-slate-600 dark:text-slate-400">
                          <strong className="block">Marking Guidance:</strong>
                          <MarkdownRenderer compact content={q.markingGuidance} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end pt-4 print:hidden">
                <button
                  type="button"
                  onClick={() => setPaper(null)}
                  className="rounded-xl border border-slate-200/80 bg-slate-100 px-4 py-2 text-xs font-bold text-indigo-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-indigo-300"
                >
                  Generate Another Practice Paper
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
