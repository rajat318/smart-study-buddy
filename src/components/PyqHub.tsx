import React, { useMemo, useState } from 'react';
import { AlertCircle, Calendar, Download, Eye, FileArchive, Info, Loader2, Search, Sparkles } from 'lucide-react';
import { Degree, PyqExamType, PyqPaper, Subject } from '../types';

interface PyqHubProps {
  pyqs: PyqPaper[];
  subjects: Subject[];
  selectedDegree: Degree;
  activeSemester: number;
  loading: boolean;
  error: string;
  onPreviewPyq: (paper: PyqPaper) => void;
  onRetry: () => void;
  onOpenAiPaper: () => void;
}

const EXAM_TYPES: Array<'all' | PyqExamType> = ['all', 'End-Sem', 'Mid-Sem', 'Supplementary', 'Internal', 'Practical'];

export const PyqHub: React.FC<PyqHubProps> = ({
  pyqs,
  subjects,
  selectedDegree,
  activeSemester,
  loading,
  error,
  onPreviewPyq,
  onRetry,
  onOpenAiPaper
}) => {
  const [semesterFilter, setSemesterFilter] = useState<'all' | number>(activeSemester);
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [examTypeFilter, setExamTypeFilter] = useState<'all' | PyqExamType>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const availableYears = useMemo(
    () =>
      Array.from(new Set<number>(pyqs.map((p) => Number(p.examYear))))
        .filter((y) => Number.isFinite(y))
        .sort((a, b) => b - a),
    [pyqs]
  );

  const semesterSubjects = useMemo(
    () =>
      subjects.filter(
        (s) => s.degreeId === selectedDegree.id && (semesterFilter === 'all' || s.semester === semesterFilter)
      ),
    [subjects, selectedDegree.id, semesterFilter]
  );

  const filteredPyqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return pyqs.filter((paper) => {
      if (semesterFilter !== 'all' && paper.semester !== semesterFilter) return false;
      if (subjectFilter !== 'all' && paper.subjectId !== subjectFilter) return false;
      if (yearFilter !== 'all' && String(paper.examYear) !== yearFilter) return false;
      if (examTypeFilter !== 'all' && paper.examType !== examTypeFilter) return false;
      if (q) {
        return (
          paper.title.toLowerCase().includes(q) ||
          paper.subjectName.toLowerCase().includes(q) ||
          (paper.subjectCode || '').toLowerCase().includes(q) ||
          String(paper.examYear).includes(q) ||
          paper.examType.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [pyqs, semesterFilter, subjectFilter, yearFilter, examTypeFilter, searchQuery]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-black text-slate-900 dark:text-white">
            <FileArchive className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <span>{selectedDegree.shortName} Previous Year Question Papers (PYQs)</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Browse faculty-uploaded past examination papers by semester, subject, exam year, and exam type.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAiPaper}
          className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 sm:self-auto"
          title="AI Practice Paper Generator (simulated practice paper, separate from real PYQs)"
        >
          <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
          <span>AI Practice Paper</span>
        </button>
      </div>

      <div className="flex items-start gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
        <span>
          Only faculty-uploaded past university examination papers appear in this archive. AI-generated practice papers are kept strictly separate under <strong>AI Practice Paper</strong>.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by subject name, code, or year..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <select
          aria-label="Filter PYQs by semester"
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
          aria-label="Filter PYQs by subject"
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        >
          <option value="all">All Subjects</option>
          {semesterSubjects.map((sub) => (
            <option key={sub.id} value={sub.id}>
              {sub.code} - {sub.name}
            </option>
          ))}
        </select>

        <div className="flex gap-2">
          <select
            aria-label="Filter PYQs by exam year"
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="w-1/2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="all">All Years</option>
            {availableYears.map((yr) => (
              <option key={yr} value={String(yr)}>
                {yr}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter PYQs by exam type"
            value={examTypeFilter}
            onChange={(e) => setExamTypeFilter(e.target.value as 'all' | PyqExamType)}
            className="w-1/2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            {EXAM_TYPES.map((t) => (
              <option key={t} value={t}>
                {t === 'all' ? 'All Types' : t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white p-12 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" /> Loading PYQ question papers...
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
      ) : filteredPyqs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
          <FileArchive className="mx-auto mb-3 h-8 w-8 text-slate-400" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            No question papers found for this selection
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Try switching to "All Semesters" or ask an admin to upload past papers for this subject.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredPyqs.map((paper) => (
            <div
              key={paper.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
            >
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                    {paper.subjectCode ? `${paper.subjectCode} · ` : ''}Sem {paper.semester}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    <Calendar className="h-3 w-3" /> {paper.examYear} · {paper.examType}
                  </span>
                </div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white">{paper.title}</h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{paper.subjectName}</p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                <span className="text-slate-400">{paper.fileSize}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onPreviewPyq(paper)}
                    className="inline-flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300"
                  >
                    <Eye className="h-3.5 w-3.5" /> Preview
                  </button>
                  <a
                    href={paper.fileUrl}
                    download={paper.fileName || `${paper.title}.pdf`}
                    className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-700 dark:bg-indigo-600 dark:hover:bg-indigo-700"
                  >
                    <Download className="h-3.5 w-3.5" /> Download
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
