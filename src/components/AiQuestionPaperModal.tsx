import React, { useState } from 'react';
import { 
  X, 
  FileText, 
  Sparkles, 
  CheckCircle2, 
  Printer, 
  Download, 
  Loader2 
} from 'lucide-react';
import { Subject } from '../types';

interface AiQuestionPaperModalProps {
  initialSubject?: Subject | null;
  allSubjects: Subject[];
  onClose: () => void;
}

export const AiQuestionPaperModal: React.FC<AiQuestionPaperModalProps> = ({
  initialSubject,
  allSubjects,
  onClose
}) => {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(initialSubject?.id || allSubjects[0]?.id || 'sub-101');
  const [unitTopic, setUnitTopic] = useState<string>('Complete Syllabus & Core Units');

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [paper, setPaper] = useState<{
    paperTitle: string;
    shortQuestions: { question: string; marks: number; solution: string }[];
    longQuestions: { question: string; marks: number; solutionSteps: string[]; codeOrDiagram?: string }[];
  } | null>(null);

  const currentSubject = allSubjects.find((s) => s.id === selectedSubjectId) || allSubjects[0];

  const handleGeneratePaper = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectName: currentSubject.name,
          semester: currentSubject.semester,
          unitTopic
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate model question paper.');
      }

      setPaper(data.paper);
    } catch (err: any) {
      setError(err.message || 'Error generating paper via Gemini AI.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200/80 rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 text-slate-900">
        
        {/* Header */}
        <div className="p-6 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center justify-center">
              <FileText className="w-5 h-5 text-blue-300" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                {paper ? paper.paperTitle : 'AI Question Paper Generator'}
              </h2>
              <p className="text-xs text-slate-300">
                Solves previous year questions with step-by-step model answers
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

          {!paper && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Select Subject
                </label>
                <select
                  value={selectedSubjectId}
                  onChange={(e) => setSelectedSubjectId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {allSubjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      Sem {s.semester}: {s.code} - {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Unit / Focus Topic
                </label>
                <input
                  type="text"
                  value={unitTopic}
                  onChange={(e) => setUnitTopic(e.target.value)}
                  placeholder="e.g. Unit 2: Stack & Queue Algorithms or Entire Syllabus"
                  className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <button
                disabled={loading}
                onClick={handleGeneratePaper}
                className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-xs flex items-center justify-center gap-2 transition-all disabled:opacity-50 mt-4"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Gemini AI is assembling exam questions & model answers...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>Generate Model Exam Paper</span>
                  </>
                )}
              </button>
            </div>
          )}

          {paper && (
            <div className="space-y-6">
              
              {/* Section A: Short Questions */}
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <h3 className="text-xs font-extrabold uppercase tracking-widest text-indigo-600">
                    Section A — Short Answer Questions (2 Marks Each)
                  </h3>
                  <span className="text-xs font-bold text-slate-500">Total: 10 Marks</span>
                </div>

                <div className="space-y-3">
                  {paper.shortQuestions.map((q, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900">
                          Q{idx + 1}. {q.question}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200/80 shrink-0">
                          [{q.marks} Marks]
                        </span>
                      </div>
                      <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs text-emerald-800 leading-relaxed font-mono">
                        <strong className="text-slate-500 block mb-1 text-[10px] font-sans uppercase">Model Answer:</strong>
                        {q.solution}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section B: Long Questions */}
              <div className="space-y-3 pt-4 border-t border-slate-200">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <h3 className="text-xs font-extrabold uppercase tracking-widest text-blue-600">
                    Section B — Long Analytical Questions (10 Marks Each)
                  </h3>
                  <span className="text-xs font-bold text-slate-500">Total: 20 Marks</span>
                </div>

                <div className="space-y-4">
                  {paper.longQuestions.map((q, idx) => (
                    <div key={idx} className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-sm font-bold text-slate-900">
                          Q{idx + 1}. {q.question}
                        </h4>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200/80 shrink-0">
                          [{q.marks} Marks]
                        </span>
                      </div>

                      <div className="space-y-1.5 pl-2 border-l-2 border-indigo-600">
                        <span className="text-[11px] font-bold text-indigo-700 block uppercase">Step-by-step Solution:</span>
                        {q.solutionSteps.map((step, stepIdx) => (
                          <p key={stepIdx} className="text-xs text-slate-700 leading-relaxed font-medium">
                            • {step}
                          </p>
                        ))}
                      </div>

                      {q.codeOrDiagram && (
                        <div className="p-3 rounded-xl bg-slate-900 font-mono text-xs text-amber-300 whitespace-pre-wrap">
                          {q.codeOrDiagram}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  onClick={() => setPaper(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-indigo-700 border border-slate-200/80"
                >
                  Generate Another Subject Paper
                </button>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
};
