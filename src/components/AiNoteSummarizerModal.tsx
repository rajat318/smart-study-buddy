import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  BrainCircuit, 
  RotateCw, 
  CheckCircle2, 
  Copy, 
  Loader2, 
  FileText 
} from 'lucide-react';

interface AiNoteSummarizerModalProps {
  initialText?: string;
  initialSubject?: string;
  initialTopic?: string;
  onClose: () => void;
}

export const AiNoteSummarizerModal: React.FC<AiNoteSummarizerModalProps> = ({
  initialText = '',
  initialSubject = 'Programming in C',
  initialTopic = 'Pointers & Dynamic Memory',
  onClose
}) => {
  const [noteText, setNoteText] = useState<string>(initialText);
  const [subjectName, setSubjectName] = useState<string>(initialSubject);
  const [topic, setTopic] = useState<string>(initialTopic);

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [summaryData, setSummaryData] = useState<{
    executiveSummary: string;
    keyTakeaways: string[];
    examTip: string;
    flashcards: { front: string; back: string }[];
  } | null>(null);

  const [cardIndex, setCardIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);

  const handleSummarize = async () => {
    if (!noteText.trim()) {
      setError('Please paste or write note text to summarize.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai/summarize-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          noteText,
          subjectName,
          topic
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Summarization failed.');
      }

      setSummaryData(data.summaryData);
      setCardIndex(0);
      setIsFlipped(false);
    } catch (err: any) {
      setError(err.message || 'Error executing AI summarization.');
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
              <BrainCircuit className="w-5 h-5 text-indigo-300" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                AI Notes Summarizer & Flashcards
              </h2>
              <p className="text-xs text-slate-300">
                Transform messy lecture notes into structured executive summaries & revision cards.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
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

          {/* Note Input Box */}
          {!summaryData && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Subject Name
                  </label>
                  <input
                    type="text"
                    value={subjectName}
                    onChange={(e) => setSubjectName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Topic / Chapter
                  </label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Paste Study Notes / Textbook Text
                </label>
                <textarea
                  rows={8}
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Paste raw notes, lecture transcripts, or textbook paragraphs here..."
                  className="w-full bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <button
                disabled={loading}
                onClick={handleSummarize}
                className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-xs flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Gemini AI is analyzing & generating flashcards...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>Summarize & Build Flashcards</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* Summary Output Results */}
          {summaryData && (
            <div className="space-y-6">
              
              {/* Executive Summary */}
              <div className="p-5 rounded-2xl bg-indigo-50 border border-indigo-200/80 text-indigo-900 text-xs sm:text-sm leading-relaxed">
                <span className="font-bold text-indigo-950 block mb-1 text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <BrainCircuit className="w-4 h-4 text-indigo-600" />
                  Executive Summary
                </span>
                {summaryData.executiveSummary}
              </div>

              {/* Key Bullet Takeaways */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Key Exam Takeaways
                </h3>
                <div className="space-y-1.5">
                  {summaryData.keyTakeaways.map((point, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-800 flex items-start gap-2.5 font-medium"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{point}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Exam Tip */}
              {summaryData.examTip && (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-900 text-xs leading-relaxed">
                  <strong className="block mb-1 text-amber-950">⚡ Professor Exam Tip:</strong>
                  {summaryData.examTip}
                </div>
              )}

              {/* Generated Flashcards */}
              {summaryData.flashcards && summaryData.flashcards.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-slate-200">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-bold uppercase tracking-wider text-indigo-600">
                      AI Generated Flashcards ({cardIndex + 1} / {summaryData.flashcards.length})
                    </span>
                    <span>Click card to reveal answer</span>
                  </div>

                  <div
                    onClick={() => setIsFlipped(!isFlipped)}
                    className="min-h-[160px] p-6 rounded-2xl bg-indigo-50/50 dark:bg-slate-800/80 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-center cursor-pointer shadow-md hover:border-indigo-500 transition-all select-none relative"
                  >
                    <div className="absolute top-3 right-3 text-xs font-bold text-indigo-700 flex items-center gap-1">
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>{isFlipped ? 'Answer' : 'Question'}</span>
                    </div>
                    <p className="text-sm font-bold text-slate-900 max-w-md leading-relaxed">
                      {isFlipped
                        ? summaryData.flashcards[cardIndex].back
                        : summaryData.flashcards[cardIndex].front}
                    </p>
                  </div>

                  <div className="flex items-center justify-between">
                    <button
                      disabled={cardIndex === 0}
                      onClick={() => {
                        setIsFlipped(false);
                        setCardIndex((prev) => Math.max(0, prev - 1));
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-xs font-semibold text-slate-700 border border-slate-200/80"
                    >
                      Previous
                    </button>

                    <button
                      onClick={() => setSummaryData(null)}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-indigo-700 border border-slate-200/80"
                    >
                      Summarize New Note
                    </button>

                    <button
                      disabled={cardIndex === summaryData.flashcards.length - 1}
                      onClick={() => {
                        setIsFlipped(false);
                        setCardIndex((prev) => Math.min(summaryData.flashcards.length - 1, prev + 1));
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-xs font-semibold text-slate-700 border border-slate-200/80"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}

            </div>
          )}

        </div>

      </div>
    </div>
  );
};
