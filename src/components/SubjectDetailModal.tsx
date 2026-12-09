import React, { useEffect, useState } from 'react';
import {
  X,
  Sparkles,
  FileText,
  Layers,
  Download,
  ChevronRight,
  RotateCw,
  Eye,
  FileArchive,
  ExternalLink,
  BookOpen
} from 'lucide-react';
import { Subject, Note, Flashcard, PyqPaper, Resource } from '../types';

interface SubjectDetailModalProps {
  subject: Subject | null;
  notes: Note[];
  pyqs?: PyqPaper[];
  onClose: () => void;
  onOpenAiQuiz: (subject: Subject) => void;
  onOpenAiPaper: (subject: Subject) => void;
  onViewNote: (note: Note) => void;
  onViewPyq?: (paper: PyqPaper) => void;
}

export const SubjectDetailModal: React.FC<SubjectDetailModalProps> = ({
  subject,
  notes,
  pyqs = [],
  onClose,
  onOpenAiQuiz,
  onOpenAiPaper,
  onViewNote,
  onViewPyq
}) => {
  const [activeTab, setActiveTab] = useState<'syllabus' | 'notes' | 'pyqs' | 'resources' | 'flashcards'>('syllabus');
  const [currentFlashcardIndex, setCurrentFlashcardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [selectedTopicFilter, setSelectedTopicFilter] = useState<string>('');
  const [recommendedResources, setRecommendedResources] = useState<Resource[]>([]);
  const [loadingResources, setLoadingResources] = useState<boolean>(false);

  useEffect(() => {
    setActiveTab('syllabus');
    setSelectedTopicFilter('');
  }, [subject?.id]);

  useEffect(() => {
    if (!subject || activeTab !== 'resources') return;
    let active = true;
    const loadResources = async () => {
      setLoadingResources(true);
      try {
        const params = new URLSearchParams({
          degree: subject.degreeId || 'btech',
          semester: String(subject.semester),
          subjectId: subject.id,
          subjectName: subject.name,
          subjectCode: subject.code,
          limit: '8'
        });
        if (selectedTopicFilter) {
          params.set('topic', selectedTopicFilter);
        }
        const res = await fetch(`/api/resources/recommended?${params.toString()}`);
        const data = await res.json();
        if (active && res.ok) {
          setRecommendedResources(Array.isArray(data.resources) ? data.resources : []);
        }
      } catch {
        if (active) setRecommendedResources([]);
      } finally {
        if (active) setLoadingResources(false);
      }
    };
    loadResources();
    return () => {
      active = false;
    };
  }, [subject, activeTab, selectedTopicFilter]);

  if (!subject) return null;

  const subjectNotes = notes.filter((n) => n.subjectId === subject.id || n.subjectName === subject.name);
  const subjectPyqs = pyqs.filter((p) => p.subjectId === subject.id);
  const subjectFlashcards: Flashcard[] = subjectNotes.flatMap((n) => n.flashcards || []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 bg-slate-900 p-6 text-white">
          <div>
            <div className="mb-1 flex items-center gap-2">
              <span className="rounded-md border border-indigo-500/30 bg-indigo-500/20 px-2.5 py-0.5 text-xs font-extrabold text-indigo-300">
                {subject.code}
              </span>
              <span className="text-xs font-semibold text-slate-300">
                {(subject.degreeId || 'Degree').toUpperCase()} Semester {subject.semester} · {subject.credits} Credits
              </span>
            </div>
            <h2 className="text-xl font-extrabold text-white">{subject.name}</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close subject details"
            className="rounded-xl bg-white/10 p-2 text-slate-300 transition hover:bg-white/20 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Action Bar */}
        <div className="flex items-center justify-between gap-3 overflow-x-auto border-b border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('syllabus')}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                activeTab === 'syllabus'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'border border-slate-200/80 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              Syllabus Topics
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('notes')}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                activeTab === 'notes'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'border border-slate-200/80 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              Study Notes ({subjectNotes.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('pyqs')}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                activeTab === 'pyqs'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'border border-slate-200/80 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              PYQs ({subjectPyqs.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('resources')}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                activeTab === 'resources'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'border border-slate-200/80 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              Resources
            </button>
            {subjectFlashcards.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('flashcards')}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  activeTab === 'flashcards'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'border border-slate-200/80 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                Flashcards ({subjectFlashcards.length})
              </button>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenAiQuiz(subject)}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-indigo-700"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>AI Quiz</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenAiPaper(subject)}
              title="AI-generated practice question paper (not an official PYQ)"
              className="flex items-center gap-1.5 rounded-xl border border-blue-200/80 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-100 dark:border-blue-900 dark:bg-blue-950/60 dark:text-blue-300"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>AI Practice Paper</span>
            </button>
          </div>
        </div>

        {/* Modal Content Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {activeTab === 'syllabus' && (
            <div className="space-y-4">
              <p className="rounded-2xl border border-slate-200/80 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
                {subject.description}
              </p>

              <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                <Layers className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <span>Core Units & Exam Topics</span>
              </h3>

              <div className="space-y-2">
                {subject.topics.map((topic, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-indigo-200/80 bg-indigo-50 text-xs font-bold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300">
                        {index + 1}
                      </span>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{topic}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenAiQuiz(subject)}
                      className="flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      Quiz Topic <ChevronRight className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'notes' && (
            <div className="space-y-3">
              {subjectNotes.length === 0 ? (
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-8 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                  No uploaded notes found for this subject yet.
                </div>
              ) : (
                subjectNotes.map((note) => (
                  <div
                    key={note.id}
                    onClick={() => onViewNote(note)}
                    className="group flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="min-w-0">
                      <span className="mb-1 inline-block rounded border border-indigo-200/80 bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300">
                        {note.module || note.topic}
                      </span>
                      <h4 className="truncate text-sm font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                        {note.title}
                      </h4>
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                        {(note.summary || note.content)
                          .replace(/```[\s\S]*?```/g, ' ')
                          .replace(/[#*`_>|]/g, '')
                          .replace(/\s+/g, ' ')
                          .trim()}
                      </p>
                    </div>

                    <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      {note.fileType === 'pdf' ? 'Preview PDF' : 'Read'} <ChevronRight className="h-4 w-4" />
                    </span>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'resources' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Contextual Learning Resources
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Matched by degree ({subject.degreeId.toUpperCase()}), semester {subject.semester}, and subject topics.
                  </p>
                </div>
                {subject.topics.length > 0 && (
                  <select
                    value={selectedTopicFilter}
                    onChange={(e) => setSelectedTopicFilter(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 outline-hidden dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <option value="">All Subject Modules</option>
                    {subject.topics.map((topic) => (
                      <option key={topic} value={topic}>
                        {topic}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {loadingResources ? (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                  Matching relevant learning resources...
                </div>
              ) : recommendedResources.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-400">
                  <BookOpen className="mx-auto mb-2 h-6 w-6 text-slate-400" />
                  No verified external resources are tagged for this exact filter yet. Try clearing the module filter or explore the Learning Resources tab.
                </div>
              ) : (
                <div className="space-y-3">
                  {recommendedResources.map((res) => {
                    const href = res.playlistUrl || res.embedUrl || '';
                    return (
                      <div
                        key={res.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                              {res.provider}
                            </span>
                            <span className="rounded bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                              External Resource
                            </span>
                          </div>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">{res.title}</h4>
                          {res.relevanceReason && (
                            <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                              Why relevant: {res.relevanceReason}
                            </p>
                          )}
                          <p className="text-xs text-slate-500 dark:text-slate-400">{res.description}</p>
                        </div>
                        {href && /^https?:\/\//i.test(href) && (
                          <a
                            href={href}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
                          >
                            Open <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'pyqs' && (
            <div className="space-y-3">
              {subjectPyqs.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-400">
                  <FileArchive className="mx-auto mb-2 h-6 w-6 text-slate-400" />
                  No official previous year question papers uploaded for {subject.code} yet.
                </div>
              ) : (
                subjectPyqs.map((paper) => (
                  <div
                    key={paper.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div>
                      <span className="mb-1 inline-block rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                        {paper.examYear} · {paper.examType}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">{paper.title}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {paper.fileSize} · Uploaded by {paper.uploadedBy}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {onViewPyq && (
                        <button
                          type="button"
                          onClick={() => onViewPyq(paper)}
                          className="inline-flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300"
                        >
                          <Eye className="h-3.5 w-3.5" /> Preview
                        </button>
                      )}
                      <a
                        href={paper.fileUrl}
                        download={paper.fileName || `${paper.title}.pdf`}
                        className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-700 dark:bg-indigo-600 dark:hover:bg-indigo-700"
                      >
                        <Download className="h-3.5 w-3.5" /> Download
                      </a>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'flashcards' && subjectFlashcards.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>
                  Card {currentFlashcardIndex + 1} of {subjectFlashcards.length}
                </span>
                <span className="font-bold text-indigo-600 dark:text-indigo-400">Click card to reveal answer</span>
              </div>

              <div
                onClick={() => setIsFlipped(!isFlipped)}
                className="group relative flex min-h-[200px] cursor-pointer select-none flex-col items-center justify-center rounded-3xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-blue-50 p-8 text-center shadow-md transition hover:border-indigo-500 dark:border-indigo-900 dark:from-indigo-950/50 dark:via-slate-900 dark:to-slate-900"
              >
                <div className="absolute right-4 top-4 flex items-center gap-1 text-xs font-bold text-indigo-700 dark:text-indigo-300">
                  <RotateCw className="h-3.5 w-3.5" />
                  <span>{isFlipped ? 'Answer' : 'Question'}</span>
                </div>

                <div className="max-w-md">
                  <h4 className="text-sm font-bold leading-relaxed text-slate-900 dark:text-white sm:text-base">
                    {isFlipped
                      ? subjectFlashcards[currentFlashcardIndex].back
                      : subjectFlashcards[currentFlashcardIndex].front}
                  </h4>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={currentFlashcardIndex === 0}
                  onClick={() => {
                    setIsFlipped(false);
                    setCurrentFlashcardIndex((prev) => Math.max(0, prev - 1));
                  }}
                  className="rounded-xl border border-slate-200/80 bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  Previous Card
                </button>

                <button
                  type="button"
                  onClick={() => setIsFlipped(!isFlipped)}
                  className="rounded-xl border border-indigo-200/80 bg-indigo-50 px-4 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
                >
                  Flip Card
                </button>

                <button
                  type="button"
                  disabled={currentFlashcardIndex === subjectFlashcards.length - 1}
                  onClick={() => {
                    setIsFlipped(false);
                    setCurrentFlashcardIndex((prev) => Math.min(subjectFlashcards.length - 1, prev + 1));
                  }}
                  className="rounded-xl border border-slate-200/80 bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  Next Card
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
