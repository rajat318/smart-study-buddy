import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Download,
  Edit3,
  Eye,
  FileArchive,
  FileUp,
  Flag,
  Info,
  Loader2,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X
} from 'lucide-react';
import { Degree, PyqContribution, PyqExamType, PyqPaper, Subject } from '../types';
import { PyqContributeModal } from './PyqContributeModal';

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

const REPORT_REASONS = [
  'Corrupted or unreadable pages',
  'Wrong subject, semester, or exam year',
  'Duplicate question paper',
  'Contains personal or sensitive student details',
  'Unauthorized or unrelated document'
];

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem('smart-study-buddy-user') || '{}');
  } catch {
    return {};
  }
};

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
  const [viewMode, setViewMode] = useState<'archive' | 'contributions'>('archive');
  const [semesterFilter, setSemesterFilter] = useState<'all' | number>(activeSemester);
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [examTypeFilter, setExamTypeFilter] = useState<'all' | PyqExamType>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Contribution Modal & My Contributions State
  const [isContributeOpen, setIsContributeOpen] = useState(false);
  const [editingContribution, setEditingContribution] = useState<PyqContribution | null>(null);
  const [myContributions, setMyContributions] = useState<PyqContribution[]>([]);
  const [contribStats, setContribStats] = useState({
    total: 0,
    published: 0,
    underReview: 0,
    rejected: 0,
    pendingOrFailed: 0
  });
  const [loadingContribs, setLoadingContribs] = useState(false);
  const [contribNotice, setContribNotice] = useState('');
  const [retryingId, setRetryingId] = useState<string | null>(null);

  // Report Document Modal State
  const [reportingPaper, setReportingPaper] = useState<PyqPaper | null>(null);
  const [reportReason, setReportReason] = useState(REPORT_REASONS[0]);
  const [reportDetails, setReportDetails] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportFeedback, setReportFeedback] = useState('');

  const storedUser = getStoredUser();
  const hasAuthToken = Boolean(storedUser?.token);

  const loadMyContributions = useCallback(async () => {
    const token = getStoredUser()?.token;
    if (!token) {
      setMyContributions([]);
      return;
    }
    setLoadingContribs(true);
    try {
      const res = await fetch('/api/pyqs/my-contributions', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.contributions)) setMyContributions(data.contributions);
      if (data.stats) setContribStats(data.stats);
    } catch {
      // ignore offline transient fetch error
    } finally {
      setLoadingContribs(false);
    }
  }, []);

  useEffect(() => {
    void loadMyContributions();
  }, [loadMyContributions]);

  const availableYears = useMemo(
    () =>
      Array.from(new Set<number>(pyqs.map((p) => Number(p.examYear))))
        .filter((y) => Number.isFinite(y))
        .sort((a, b) => b - a),
    [pyqs]
  );

  const semesterSubjects = useMemo(() => {
    const base = subjects
      .filter((s) => s.degreeId === selectedDegree.id && (semesterFilter === 'all' || s.semester === semesterFilter))
      .map((s) => ({ id: s.id, code: s.code, name: s.name }));
    const seen = new Set(base.map((s) => s.id));
    pyqs.forEach((paper) => {
      if (
        (semesterFilter === 'all' || paper.semester === semesterFilter) &&
        paper.subjectId &&
        !seen.has(paper.subjectId)
      ) {
        seen.add(paper.subjectId);
        base.push({ id: paper.subjectId, code: paper.subjectCode || '', name: paper.subjectName });
      }
    });
    return base;
  }, [subjects, pyqs, selectedDegree.id, semesterFilter]);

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
          (paper.universityName || '').toLowerCase().includes(q) ||
          String(paper.examYear).includes(q) ||
          paper.examType.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [pyqs, semesterFilter, subjectFilter, yearFilter, examTypeFilter, searchQuery]);

  const handleContributionSaved = (contrib: PyqContribution) => {
    void loadMyContributions();
    if (contrib.status === 'Published') {
      onRetry();
    }
  };

  const handleRetryVerification = async (id: string) => {
    const token = getStoredUser()?.token;
    if (!token) return;
    setRetryingId(id);
    setContribNotice('');
    try {
      const res = await fetch(`/api/pyq-contributions/${id}/retry`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Retry failed.');
      await loadMyContributions();
      if (data.contribution?.status === 'Published') {
        setContribNotice('Verification succeeded and the question paper is now published.');
        onRetry();
      } else {
        setContribNotice(`Updated status: ${data.contribution?.status || 'Checked'}`);
      }
    } catch (err: any) {
      setContribNotice(err.message || 'Unable to retry verification right now.');
    } finally {
      setRetryingId(null);
    }
  };

  const handleWithdrawContribution = async (id: string) => {
    const token = getStoredUser()?.token;
    if (!token) return;
    setContribNotice('');
    try {
      const res = await fetch(`/api/pyq-contributions/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to withdraw submission.');
      setContribNotice('Submission withdrawn cleanly.');
      await loadMyContributions();
    } catch (err: any) {
      setContribNotice(err.message || 'Could not withdraw submission.');
    }
  };

  const handlePreviewPrivateContribution = (contrib: PyqContribution) => {
    onPreviewPyq({
      id: contrib.id,
      title: contrib.title,
      universityName: contrib.universityName,
      degreeId: contrib.degreeId,
      specializationId: contrib.specializationId,
      semester: contrib.semester,
      subjectId: contrib.subjectId,
      subjectName: contrib.subjectName,
      subjectCode: contrib.subjectCode,
      examYear: contrib.examYear,
      examType: contrib.examType,
      sourceType: contrib.status === 'Published' ? 'Community Contributed · AI Screened' : undefined,
      fileUrl: `/api/pyq-contributions/${contrib.id}/file`,
      fileName: contrib.originalFileName,
      fileSize: contrib.fileSize,
      uploadedBy: contrib.contributorName,
      uploadedAt: contrib.submittedAt
    });
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportingPaper) return;
    const token = getStoredUser()?.token;
    if (!token) {
      setReportFeedback('Please sign in to report a document.');
      return;
    }
    setReportSubmitting(true);
    setReportFeedback('');
    try {
      const res = await fetch(`/api/pyqs/${reportingPaper.id}/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ reason: reportReason, details: reportDetails })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Report submission failed.');
      setReportFeedback('Report submitted. Moderators will review this paper.');
      setTimeout(() => {
        setReportingPaper(null);
        setReportDetails('');
        setReportFeedback('');
      }, 1200);
    } catch (err: any) {
      setReportFeedback(err.message || 'Could not submit report.');
    } finally {
      setReportSubmitting(false);
    }
  };

  const getSourceBadgeStyle = (sourceType?: string) => {
    if (sourceType === 'Admin Reviewed') {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800';
    }
    if (sourceType === 'Community Contributed · AI Screened') {
      return 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800';
    }
    return 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800';
  };

  const getStatusBadgeStyle = (status: string) => {
    if (status === 'Published') return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300';
    if (status === 'Rejected') return 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300';
    if (status === 'Under Admin Review' || status === 'AI Verified') {
      return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300';
    }
    return 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300';
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-black text-slate-900 dark:text-white">
            <FileArchive className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <span>{selectedDegree.shortName} Previous Year Question Papers (PYQs)</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Browse faculty-uploaded and community-contributed past examination papers, or contribute papers to support fellow students.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setEditingContribution(null);
              setIsContributeOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-indigo-700"
          >
            <FileUp className="h-3.5 w-3.5" />
            <span>Contribute Question Paper</span>
          </button>

          <button
            type="button"
            onClick={onOpenAiPaper}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            title="AI Practice Paper Generator (simulated practice paper, separate from past examination papers)"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>AI Practice Paper</span>
          </button>
        </div>
      </div>

      {/* Sub-view Switcher: PYQ Archive vs My Contributions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setViewMode('archive')}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              viewMode === 'archive'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            PYQ Archive ({pyqs.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setViewMode('contributions');
              void loadMyContributions();
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              viewMode === 'contributions'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <span>My Contributions ({contribStats.total})</span>
            {contribStats.published > 0 && (
              <span className="rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">
                {contribStats.published} Published
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="flex items-start gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
        <span>
          Past examination papers carry source badges (<strong>Faculty Uploaded</strong>, <strong>Community Contributed · AI Screened</strong>, or <strong>Admin Reviewed</strong>). AI-generated practice papers stay strictly separate under <strong>AI Practice Paper</strong>.
        </span>
      </div>

      {viewMode === 'archive' ? (
        <>
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2 lg:grid-cols-5">
            <div className="relative lg:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by subject name, code, university, or year..."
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
                  {sub.code ? `${sub.code} - ` : ''}{sub.name}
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
                Try switching to "All Semesters", or click <strong>Contribute Question Paper</strong> to share one.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredPyqs.map((paper) => (
                <div
                  key={paper.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                        {paper.subjectCode ? `${paper.subjectCode} · ` : ''}Sem {paper.semester}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        <Calendar className="h-3 w-3" /> {paper.examYear} · {paper.examType}
                      </span>
                    </div>

                    <span
                      className={`inline-block rounded-md border px-2 py-0.5 text-[10px] font-bold ${getSourceBadgeStyle(
                        paper.sourceType
                      )}`}
                    >
                      {paper.sourceType || 'Faculty Uploaded'}
                    </span>

                    <h3 className="text-sm font-black text-slate-900 dark:text-white">{paper.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{paper.subjectName}</p>
                    {paper.universityName && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{paper.universityName}</p>
                    )}
                    {paper.contributorName && (
                      <p className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                        Contributed by {paper.contributorName}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                    <span className="text-slate-400">{paper.fileSize}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onPreviewPyq(paper)}
                        className="inline-flex items-center gap-1 rounded-xl bg-indigo-50 px-2.5 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300"
                      >
                        <Eye className="h-3.5 w-3.5" /> Preview
                      </button>
                      <a
                        href={`${paper.fileUrl}${paper.fileUrl.includes('?') ? '&' : '?'}download=1`}
                        download={paper.fileName || `${paper.title}.pdf`}
                        className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-slate-700 dark:bg-indigo-600 dark:hover:bg-indigo-700"
                        title="Download PDF"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setReportingPaper(paper);
                          setReportReason(REPORT_REASONS[0]);
                          setReportDetails('');
                          setReportFeedback('');
                        }}
                        className="inline-flex items-center rounded-xl border border-slate-200 p-1.5 text-slate-500 hover:border-rose-300 hover:text-rose-600 dark:border-slate-700 dark:text-slate-400"
                        title="Report Document"
                      >
                        <Flag className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        /* MY CONTRIBUTIONS DASHBOARD */
        <div className="space-y-4">
          {!hasAuthToken ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
              Sign in with your student account to view and manage your uploaded question papers.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <div className="text-[11px] font-bold uppercase text-slate-500">Published</div>
                  <div className="mt-1 text-2xl font-black text-emerald-600 dark:text-emerald-400">{contribStats.published}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <div className="text-[11px] font-bold uppercase text-slate-500">Under Review</div>
                  <div className="mt-1 text-2xl font-black text-indigo-600 dark:text-indigo-400">{contribStats.underReview}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <div className="text-[11px] font-bold uppercase text-slate-500">Pending Retry</div>
                  <div className="mt-1 text-2xl font-black text-amber-600 dark:text-amber-400">{contribStats.pendingOrFailed}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <div className="text-[11px] font-bold uppercase text-slate-500">Declined</div>
                  <div className="mt-1 text-2xl font-black text-rose-600 dark:text-rose-400">{contribStats.rejected}</div>
                </div>
              </div>

              {contribNotice && (
                <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-semibold text-indigo-800 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-200">
                  {contribNotice}
                </div>
              )}

              {loadingContribs ? (
                <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white p-10 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
                  <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" /> Loading your submissions...
                </div>
              ) : myContributions.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
                  <FileUp className="mx-auto mb-3 h-8 w-8 text-slate-400" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">No contributions submitted yet</h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Share past university question papers from your current or previous semesters using the Contribute button above.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {myContributions.map((c) => {
                    const isPublished = c.status === 'Published';
                    const canRetry = c.status === 'Pending Verification' || c.status === 'Verification Failed';
                    return (
                      <div
                        key={c.id}
                        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 space-y-2.5"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="text-sm font-black text-slate-900 dark:text-white">{c.title}</h4>
                              <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${getStatusBadgeStyle(c.status)}`}>
                                {c.status}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              {c.universityName} · {c.degreeId.toUpperCase()} Sem {c.semester} · {c.examYear} {c.examType} · {c.fileSize} ({c.pageCount} pages) · Submitted {new Date(c.submittedAt).toLocaleDateString()}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handlePreviewPrivateContribution(c)}
                              className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                            >
                              <Eye className="h-3.5 w-3.5" /> Preview
                            </button>

                            {canRetry && (
                              <button
                                type="button"
                                onClick={() => void handleRetryVerification(c.id)}
                                disabled={retryingId === c.id}
                                className="inline-flex items-center gap-1 rounded-xl bg-indigo-50 px-2.5 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50 dark:bg-indigo-950/60 dark:text-indigo-300"
                              >
                                <RefreshCw className={`h-3.5 w-3.5 ${retryingId === c.id ? 'animate-spin' : ''}`} />
                                Retry Check
                              </button>
                            )}

                            {!isPublished && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingContribution(c);
                                    setIsContributeOpen(true);
                                  }}
                                  className="inline-flex items-center gap-1 rounded-xl bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100 dark:bg-amber-950/50 dark:text-amber-300"
                                >
                                  <Edit3 className="h-3.5 w-3.5" /> Resubmit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleWithdrawContribution(c.id)}
                                  className="inline-flex items-center gap-1 rounded-xl bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 dark:bg-rose-950/50 dark:text-rose-300"
                                >
                                  <Trash2 className="h-3.5 w-3.5" /> Withdraw
                                </button>
                              </>
                            )}
                          </div>
                        </div>

                        {c.rejectionReason && (
                          <div className="rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-2 text-xs text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200">
                            <strong>Reason:</strong> {c.rejectionReason}
                          </div>
                        )}
                        {c.requestedCorrections && (
                          <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
                            <strong>Requested Corrections:</strong> {c.requestedCorrections}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Contribute / Resubmit Modal */}
      <PyqContributeModal
        isOpen={isContributeOpen}
        onClose={() => {
          setIsContributeOpen(false);
          setEditingContribution(null);
        }}
        selectedDegree={selectedDegree}
        activeSemester={activeSemester}
        initialSubjects={subjects}
        editingContribution={editingContribution}
        onSuccess={handleContributionSaved}
      />

      {/* Report Published Paper Modal */}
      {reportingPaper && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Flag className="w-4 h-4 text-rose-500" />
                <span>Report Question Paper</span>
              </h3>
              <button
                type="button"
                onClick={() => setReportingPaper(null)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Reporting: <strong className="text-slate-800 dark:text-slate-200">{reportingPaper.title}</strong>
            </p>
            <form onSubmit={handleSubmitReport} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Issue Category</label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {REPORT_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Details (optional)</label>
                <textarea
                  rows={3}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Describe what needs moderator review..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              {reportFeedback && (
                <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-200 font-semibold">
                  {reportFeedback}
                </div>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReportingPaper(null)}
                  className="rounded-xl border border-slate-200 px-3 py-2 font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reportSubmitting}
                  className="rounded-xl bg-rose-600 px-4 py-2 font-bold text-white hover:bg-rose-700 disabled:opacity-50"
                >
                  {reportSubmitting ? 'Submitting...' : 'Submit Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
