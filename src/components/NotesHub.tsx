import React, { useMemo, useState } from 'react';
import { AlertCircle, BrainCircuit, Download, Eye, FileText, Loader2, Search } from 'lucide-react';
import { Degree, Note, Subject } from '../types';

interface NotesHubProps {
  notes: Note[];
  subjects: Subject[];
  selectedDegree: Degree;
  activeSemester: number;
  loading: boolean;
  error: string;
  onViewNote: (note: Note) => void;
  onOpenAiSummarizer: () => void;
  onRetry: () => void;
}

export const NotesHub: React.FC<NotesHubProps> = ({
  notes,
  subjects,
  selectedDegree,
  activeSemester,
  loading,
  error,
  onViewNote,
  onOpenAiSummarizer,
  onRetry
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [semesterFilter, setSemesterFilter] = useState<'all' | number>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'pdf' | 'markdown'>('all');

  const degreeSubjects = useMemo(
    () =>
      subjects.filter(
        (s) => s.degreeId === selectedDegree.id && (semesterFilter === 'all' || s.semester === semesterFilter)
      ),
    [subjects, selectedDegree.id, semesterFilter]
  );

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notes.filter((note) => {
      if (semesterFilter !== 'all' && note.semester !== semesterFilter) return false;
      if (subjectFilter !== 'all' && note.subjectId !== subjectFilter) return false;
      if (typeFilter === 'pdf' && note.fileType !== 'pdf') return false;
      if (typeFilter === 'markdown' && note.fileType === 'pdf') return false;
      if (q) {
        return (
          note.title.toLowerCase().includes(q) ||
          note.subjectName.toLowerCase().includes(q) ||
          (note.module || '').toLowerCase().includes(q) ||
          note.topic.toLowerCase().includes(q) ||
          (note.summary || note.content).toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [notes, semesterFilter, subjectFilter, typeFilter, searchQuery]);

  const formatBreakdown = useMemo(() => {
    const scope = notes.filter((note) => semesterFilter === 'all' || note.semester === semesterFilter);
    const pdfCount = scope.filter((n) => n.fileType === 'pdf').length;
    const guideCount = scope.filter((n) => n.fileType !== 'pdf').length;
    return { pdfCount, guideCount };
  }, [notes, semesterFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-black text-slate-900 dark:text-white">
            <FileText className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <span>{selectedDegree.shortName} Notes & PDF Repository</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Active view: {formatBreakdown.pdfCount} Uploaded PDFs · {formatBreakdown.guideCount} Study Guides
            {semesterFilter !== 'all' ? ` in Semester ${semesterFilter}` : ` across ${selectedDegree.shortName} (Browsing Sem ${activeSemester})`}.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAiSummarizer}
          className="inline-flex items-center gap-1.5 self-start rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-indigo-700 sm:self-auto"
        >
          <BrainCircuit className="h-4 w-4 text-indigo-200" />
          <span>AI Notes Summarizer</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search notes by title, module, or subject..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <select
          aria-label="Filter notes by semester"
          value={String(semesterFilter)}
          onChange={(e) => {
            const val = e.target.value;
            setSemesterFilter(val === 'all' ? 'all' : Number(val));
            setSubjectFilter('all');
          }}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        >
          <option value="all">All Semesters</option>
          {Array.from({ length: selectedDegree.totalSemesters }, (_, i) => i + 1).map((sem) => (
            <option key={sem} value={sem}>
              Semester {sem}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter notes by subject"
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        >
          <option value="all">All Subjects</option>
          {degreeSubjects.map((sub) => (
            <option key={sub.id} value={sub.id}>
              {sub.code} - {sub.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter notes by format"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as 'all' | 'pdf' | 'markdown')}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        >
          <option value="all">All Formats</option>
          <option value="pdf">PDF Files Only</option>
          <option value="markdown">Text / Markdown Guides</option>
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white p-12 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" /> Loading study notes...
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-rose-200 bg-rose-50/70 p-8 text-center text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300">
          <AlertCircle className="h-6 w-6" />
          <p>{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
          >
            Retry
          </button>
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900 space-y-2">
          <FileText className="mx-auto mb-1 h-8 w-8 text-slate-400" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {typeFilter === 'pdf' && formatBreakdown.guideCount > 0
              ? `No uploaded PDF files for ${selectedDegree.shortName}${semesterFilter !== 'all' ? ` Semester ${semesterFilter}` : ''} yet`
              : 'No study notes match your filters'}
          </h3>
          <p className="mt-1 max-w-md mx-auto text-xs text-slate-500 dark:text-slate-400">
            {typeFilter === 'pdf' && formatBreakdown.guideCount > 0
              ? `There are ${formatBreakdown.guideCount} structured Study Guides available here. Faculty admins can upload genuine PDF documents from the Admin Desk.`
              : 'Clear your search query or select a different semester, subject, or format.'}
          </p>
          {typeFilter === 'pdf' && formatBreakdown.guideCount > 0 && (
            <button
              type="button"
              onClick={() => setTypeFilter('all')}
              className="mt-2 inline-flex items-center rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
            >
              View Study Guides ({formatBreakdown.guideCount})
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredNotes.map((note) => (
            <div
              key={note.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-600"
            >
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="truncate rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                    {note.subjectName}
                  </span>
                  <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    Sem {note.semester} · {note.fileType === 'pdf' ? 'Uploaded PDF' : 'Study Guide'}
                  </span>
                </div>

                {note.module && (
                  <p className="mb-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">{note.module}</p>
                )}

                <h3 className="mb-2 line-clamp-2 text-sm font-black text-slate-900 dark:text-white">{note.title}</h3>
                <p className="mb-4 line-clamp-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {(note.summary || note.content)
                    .replace(/```[\s\S]*?```/g, ' ')
                    .replace(/[#*`_>|]/g, '')
                    .replace(/\s+/g, ' ')
                    .trim()}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <span className="truncate">
                  {note.authorName}
                  {note.fileSize ? ` · ${note.fileSize}` : ''}
                  {note.likes > 0 ? ` · ${note.likes} likes` : ''}
                </span>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onViewNote(note)}
                    className="inline-flex items-center gap-1 rounded-xl bg-indigo-50 px-2.5 py-1.5 font-bold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300"
                  >
                    <Eye className="h-3.5 w-3.5" /> Preview
                  </button>
                  {note.fileType === 'pdf' && note.downloadUrl && (
                    <a
                      href={note.downloadUrl}
                      download={`${note.title.replace(/\s+/g, '_')}.pdf`}
                      className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-2.5 py-1.5 font-bold text-white hover:bg-slate-700 dark:bg-indigo-600 dark:hover:bg-indigo-700"
                    >
                      <Download className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
