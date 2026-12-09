import React, { useRef, useState } from 'react';
import {
  X,
  Sparkles,
  BrainCircuit,
  RotateCw,
  CheckCircle2,
  Loader2,
  FileUp,
  BookOpen,
  Sigma
} from 'lucide-react';
import { MarkdownRenderer } from './MarkdownRenderer';

interface AiNoteSummarizerModalProps {
  initialText?: string;
  initialNoteUrl?: string;
  initialSubject?: string;
  initialTopic?: string;
  degreeName?: string;
  onClose: () => void;
}

interface SummaryPayload {
  executiveSummary: string;
  keyConcepts?: { term: string; definition: string }[];
  formulasOrRules?: string[];
  keyTakeaways: string[];
  examTip: string;
  flashcards: { front: string; back: string }[];
}

export const AiNoteSummarizerModal: React.FC<AiNoteSummarizerModalProps> = ({
  initialText = '',
  initialNoteUrl = '',
  initialSubject = 'Course Material',
  initialTopic = 'Core Concepts',
  degreeName = 'University Program',
  onClose
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [noteText, setNoteText] = useState<string>(initialText);
  const [attachedNoteUrl, setAttachedNoteUrl] = useState<string>(initialNoteUrl);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [subjectName, setSubjectName] = useState<string>(initialSubject);
  const [topic, setTopic] = useState<string>(initialTopic);

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [summaryData, setSummaryData] = useState<SummaryPayload | null>(null);

  const [cardIndex, setCardIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);

  const handleFilePick = (file: File | null) => {
    setError(null);
    if (!file) {
      setPdfFile(null);
      return;
    }
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Unsupported file format. Please choose a valid .pdf document.');
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setError('Selected PDF exceeds the 20 MB limit for AI summarization.');
      return;
    }
    setPdfFile(file);
    setAttachedNoteUrl('');
  };

  const handleSummarize = async () => {
    if (loading) return;
    if (!pdfFile && !attachedNoteUrl && noteText.trim().length < 10) {
      setError('Paste at least 10 characters of note text or attach a PDF document.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let res: Response;
      if (pdfFile) {
        const body = new FormData();
        body.append('file', pdfFile);
        body.append('noteText', noteText.trim());
        body.append('subjectName', subjectName);
        body.append('topic', topic);
        body.append('degreeName', degreeName);
        res = await fetch('/api/ai/summarize-notes', { method: 'POST', body });
      } else {
        res = await fetch('/api/ai/summarize-notes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            noteText: noteText.trim(),
            noteUrl: attachedNoteUrl || undefined,
            subjectName,
            topic,
            degreeName
          })
        });
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Summarization failed.');
      }
      if (!data.summaryData?.executiveSummary) {
        throw new Error('AI returned an invalid summary structure.');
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
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 p-6 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-indigo-500/30 bg-indigo-500/20 text-indigo-300">
              <BrainCircuit className="h-5 w-5 text-indigo-300" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">AI Notes Summarizer & Flashcards</h2>
              <p className="text-xs text-slate-300">
                Supports pasted notes & PDF files · Extracts key concepts, formulas, definitions & flashcards
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close summarizer"
            className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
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

          {!summaryData && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Subject Name
                  </label>
                  <input
                    type="text"
                    value={subjectName}
                    onChange={(e) => setSubjectName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Topic / Chapter
                  </label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 p-4 dark:border-indigo-900 dark:bg-indigo-950/20">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs">
                    <p className="font-bold text-slate-800 dark:text-slate-100">
                      {pdfFile
                        ? `Selected PDF: ${pdfFile.name}`
                        : attachedNoteUrl
                        ? `Attached Repository PDF: ${attachedNoteUrl.split('/').pop()}`
                        : 'Optional: Upload a PDF Document (up to 20 MB)'}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">
                      Gemini extracts formulas, definitions, and concepts directly from your PDF without fabrication.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {(pdfFile || attachedNoteUrl) && (
                      <button
                        type="button"
                        onClick={() => {
                          setPdfFile(null);
                          setAttachedNoteUrl('');
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        Clear PDF
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-indigo-700 shadow-xs border border-indigo-200 hover:bg-indigo-50 dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-300"
                    >
                      <FileUp className="h-3.5 w-3.5" />
                      <span>{pdfFile ? 'Replace PDF' : 'Choose PDF'}</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/pdf,.pdf"
                      onChange={(e) => handleFilePick(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Study Notes Text {pdfFile || attachedNoteUrl ? '(Optional Extra Focus)' : ''}
                </label>
                <textarea
                  rows={7}
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Paste raw notes, lecture transcripts, code, or textbook sections here..."
                  className="w-full rounded-2xl border border-slate-200/80 bg-slate-50 p-4 font-mono text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={handleSummarize}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-white" />
                    <span>Gemini AI is analyzing material & building flashcards...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 text-amber-300" />
                    <span>Summarize & Build Flashcards</span>
                  </>
                )}
              </button>
            </div>
          )}

          {summaryData && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50 p-5 text-xs leading-relaxed text-indigo-900 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200 sm:text-sm">
                <span className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-950 dark:text-indigo-100">
                  <BrainCircuit className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  Executive Summary
                </span>
                <MarkdownRenderer content={summaryData.executiveSummary} />
              </div>

              {summaryData.keyConcepts && summaryData.keyConcepts.length > 0 && (
                <div className="space-y-2">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <BookOpen className="h-3.5 w-3.5" /> Key Concepts & Definitions
                  </h3>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {summaryData.keyConcepts.map((kc, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-200/80 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/70"
                      >
                        <strong className="block text-indigo-700 dark:text-indigo-300">{kc.term}</strong>
                        <div className="mt-1 text-slate-700 dark:text-slate-300">
                          <MarkdownRenderer compact content={kc.definition} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {summaryData.formulasOrRules && summaryData.formulasOrRules.length > 0 && (
                <div className="space-y-2">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <Sigma className="h-3.5 w-3.5" /> Important Formulas, Syntax & Sections
                  </h3>
                  <div className="space-y-1.5">
                    {summaryData.formulasOrRules.map((item, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-200 bg-slate-900 px-3.5 py-2 text-xs text-slate-100 dark:border-slate-700"
                      >
                        <MarkdownRenderer compact content={item} />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Key Revision Takeaways
                </h3>
                <div className="space-y-1.5">
                  {summaryData.keyTakeaways.map((point, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50 p-3 text-xs font-medium text-slate-800 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-200"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <div className="min-w-0 flex-1">
                        <MarkdownRenderer compact content={point} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {summaryData.examTip && (
                <div className="rounded-2xl border border-amber-200/80 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
                  <strong className="mb-1 block text-amber-950 dark:text-amber-100">Exam Tip:</strong>
                  <MarkdownRenderer compact content={summaryData.examTip} />
                </div>
              )}

              {summaryData.flashcards && summaryData.flashcards.length > 0 && (
                <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      AI Revision Flashcards ({cardIndex + 1} / {summaryData.flashcards.length})
                    </span>
                    <span>Click card to reveal answer</span>
                  </div>

                  <div
                    onClick={() => setIsFlipped(!isFlipped)}
                    className="relative flex min-h-[160px] cursor-pointer select-none items-center justify-center rounded-2xl border border-indigo-200 bg-indigo-50/50 p-6 text-center shadow-md transition hover:border-indigo-500 dark:border-indigo-800 dark:bg-slate-800/80"
                  >
                    <div className="absolute right-3 top-3 flex items-center gap-1 text-xs font-bold text-indigo-700 dark:text-indigo-300">
                      <RotateCw className="h-3.5 w-3.5" />
                      <span>{isFlipped ? 'Answer' : 'Question'}</span>
                    </div>
                    <div className="max-w-md text-sm font-bold leading-relaxed text-slate-900 dark:text-white">
                      <MarkdownRenderer
                        content={
                          isFlipped
                            ? summaryData.flashcards[cardIndex].back
                            : summaryData.flashcards[cardIndex].front
                        }
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      disabled={cardIndex === 0}
                      onClick={() => {
                        setIsFlipped(false);
                        setCardIndex((prev) => Math.max(0, prev - 1));
                      }}
                      className="rounded-xl border border-slate-200/80 bg-slate-100 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      Previous
                    </button>

                    <button
                      type="button"
                      onClick={() => setSummaryData(null)}
                      className="rounded-xl border border-slate-200/80 bg-slate-100 px-3.5 py-1.5 text-xs font-bold text-indigo-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-indigo-300"
                    >
                      Summarize New Note
                    </button>

                    <button
                      type="button"
                      disabled={cardIndex === summaryData.flashcards.length - 1}
                      onClick={() => {
                        setIsFlipped(false);
                        setCardIndex((prev) => Math.min(summaryData.flashcards.length - 1, prev + 1));
                      }}
                      className="rounded-xl border border-slate-200/80 bg-slate-100 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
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
