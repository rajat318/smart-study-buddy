import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  Edit3,
  Eye,
  FileUp,
  Flag,
  History,
  Loader2,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
  XCircle
} from 'lucide-react';
import { SUPPORTED_DEGREES } from '../data/curriculumData';
import {
  AdminAuditLog,
  DegreeId,
  PyqContribution,
  PyqExamType,
  PyqPaper,
  PyqReport,
  Subject
} from '../types';

const EXAM_TYPES: PyqExamType[] = ['End-Sem', 'Mid-Sem', 'Supplementary', 'Internal', 'Practical'];

type AdminPyqTab = 'archive' | 'queue' | 'reports' | 'logs';

const authHeaders = () => ({
  Authorization: `Bearer ${JSON.parse(localStorage.getItem('smart-study-buddy-user') || '{}').token || ''}`
});

const SOURCE_BADGE_STYLES: Record<string, string> = {
  'Faculty Uploaded': 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  'Community Contributed · AI Screened': 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
  'Admin Reviewed': 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300'
};

const CONTRIB_STATUS_STYLES: Record<string, string> = {
  Published: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300',
  'AI Verified': 'bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300',
  'Under Admin Review': 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300',
  'Pending Verification': 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  'AI Verifying': 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300',
  'Verification Failed': 'bg-orange-100 text-orange-800 dark:bg-orange-950/70 dark:text-orange-300',
  Rejected: 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300'
};

export const AdminPyqManager: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const currentYear = new Date().getFullYear();

  const [activeTab, setActiveTab] = useState<AdminPyqTab>('archive');
  const [pyqs, setPyqs] = useState<PyqPaper[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [contributions, setContributions] = useState<PyqContribution[]>([]);
  const [reports, setReports] = useState<PyqReport[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLog[]>([]);
  const [autoPublishEnabled, setAutoPublishEnabled] = useState(true);
  const [queueFilter, setQueueFilter] = useState<'queue' | 'all' | string>('queue');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [savingSetting, setSavingSetting] = useState(false);

  // Faculty Upload / Archive Edit form state
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [universityName, setUniversityName] = useState('');
  const [degreeId, setDegreeId] = useState<DegreeId>('btech');
  const [specializationId, setSpecializationId] = useState('all');
  const [semester, setSemester] = useState(1);
  const [subjectId, setSubjectId] = useState('');
  const [examYear, setExamYear] = useState(currentYear - 1);
  const [examType, setExamType] = useState<PyqExamType>('End-Sem');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDegree, setFilterDegree] = useState<string>('all');
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Contribution metadata edit modal state
  const [editingContrib, setEditingContrib] = useState<PyqContribution | null>(null);
  const [contribDraft, setContribDraft] = useState({
    title: '',
    universityName: '',
    degreeId: 'btech' as DegreeId,
    specializationId: 'all',
    semester: 1,
    subjectId: '',
    subjectName: '',
    subjectCode: '',
    examYear: currentYear - 1,
    examType: 'End-Sem' as PyqExamType
  });

  // Reject dialog state
  const [rejectingContrib, setRejectingContrib] = useState<PyqContribution | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectCorrections, setRejectCorrections] = useState('');

  // Authenticated private PDF preview modal state
  const [previewPdf, setPreviewPdf] = useState<{ title: string; url: string } | null>(null);

  const selectedDegree = SUPPORTED_DEGREES.find((d) => d.id === degreeId) || SUPPORTED_DEGREES[0];
  const filteredSubjects = subjects.filter((s) => s.degreeId === degreeId && s.semester === semester);
  const draftDegree = SUPPORTED_DEGREES.find((d) => d.id === contribDraft.degreeId) || SUPPORTED_DEGREES[0];
  const draftSubjects = subjects.filter(
    (s) => s.degreeId === contribDraft.degreeId && s.semester === contribDraft.semester
  );

  const loadData = async () => {
    setLoading(true);
    try {
      const [pyqRes, subjRes, contribRes, reportRes, settingsRes, logRes] = await Promise.all([
        fetch('/api/admin/pyqs', { headers: authHeaders() }),
        fetch('/api/admin/subjects', { headers: authHeaders() }),
        fetch(`/api/admin/pyq-contributions?status=${encodeURIComponent(queueFilter)}`, { headers: authHeaders() }),
        fetch('/api/admin/pyq-reports', { headers: authHeaders() }),
        fetch('/api/admin/pyqs/settings', { headers: authHeaders() }),
        fetch('/api/admin/audit-logs?entityType=pyq&limit=40', { headers: authHeaders() })
      ]);

      const [pyqData, subjData, contribData, reportData, settingsData, logData] = await Promise.all([
        pyqRes.json(),
        subjRes.json(),
        contribRes.json(),
        reportRes.json(),
        settingsRes.json(),
        logRes.json()
      ]);

      if (!pyqRes.ok) throw new Error(pyqData.error || 'Failed to load PYQs.');
      setPyqs(pyqData.pyqs || []);
      setSubjects(subjData.subjects || []);
      if (contribRes.ok) setContributions(contribData.contributions || []);
      if (reportRes.ok) setReports(reportData.reports || []);
      if (settingsRes.ok && typeof settingsData.autoPublishEnabled === 'boolean') {
        setAutoPublishEnabled(settingsData.autoPublishEnabled);
      }
      if (logRes.ok) setAuditLogs(logData.logs || []);
    } catch (err: any) {
      setMessage({ type: 'err', text: err.message || 'Unable to load PYQ management data.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, [queueFilter]);

  useEffect(() => {
    if (!editingId) {
      setSubjectId(filteredSubjects[0]?.id || '');
    }
  }, [degreeId, semester, subjects, editingId]);

  useEffect(() => {
    return () => {
      if (previewPdf?.url) {
        URL.revokeObjectURL(previewPdf.url);
      }
    };
  }, [previewPdf]);

  const resetForm = () => {
    setEditingId(null);
    setFile(null);
    setTitle('');
    setUniversityName('');
    setSpecializationId('all');
    setExamYear(currentYear - 1);
    setExamType('End-Sem');
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (!subjectId) {
      setMessage({ type: 'err', text: 'Please select a subject for this question paper.' });
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        const res = await fetch(`/api/admin/pyqs/${editingId}`, {
          method: 'PUT',
          headers: { ...authHeaders(), 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: title.trim(),
            universityName: universityName.trim(),
            degreeId,
            specializationId,
            semester,
            subjectId,
            examYear,
            examType
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update PYQ record.');
        setMessage({ type: 'ok', text: 'Question paper updated successfully.' });
        resetForm();
        await loadData();
      } else {
        if (!file) {
          setMessage({ type: 'err', text: 'Choose an official PDF question paper first.' });
          setSubmitting(false);
          return;
        }
        const body = new FormData();
        body.append('file', file);
        body.append('title', title.trim() || file.name.replace(/\.pdf$/i, ''));
        if (universityName.trim()) body.append('universityName', universityName.trim());
        body.append('degreeId', degreeId);
        body.append('specializationId', specializationId || 'all');
        body.append('semester', String(semester));
        body.append('subjectId', subjectId);
        body.append('examYear', String(examYear));
        body.append('examType', examType);

        const res = await fetch('/api/admin/pyqs/upload', {
          method: 'POST',
          headers: authHeaders(),
          body
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'PYQ upload failed.');
        setMessage({ type: 'ok', text: 'Faculty question paper PDF uploaded successfully.' });
        resetForm();
        await loadData();
      }
    } catch (err: any) {
      setMessage({ type: 'err', text: err.message || 'Operation failed.' });
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (paper: PyqPaper) => {
    setEditingId(paper.id);
    setTitle(paper.title);
    setUniversityName(paper.universityName || '');
    setDegreeId(paper.degreeId);
    setSpecializationId(paper.specializationId || 'all');
    setSemester(paper.semester);
    setSubjectId(paper.subjectId);
    setExamYear(paper.examYear);
    setExamType(paper.examType);
    setMessage(null);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this question paper record and uploaded PDF file permanently?')) return;
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/pyqs/${id}`, {
        method: 'DELETE',
        headers: authHeaders()
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete PYQ.');
      setMessage({ type: 'ok', text: 'Question paper deleted.' });
      await loadData();
    } catch (err: any) {
      setMessage({ type: 'err', text: err.message || 'Delete failed.' });
    }
  };

  const handleUnpublish = async (paper: PyqPaper) => {
    const reason = window.prompt(
      `Unpublish "${paper.title}" from the public student archive? Optional note:`,
      'Removed for metadata or quality review.'
    );
    if (reason === null) return;
    setBusyId(paper.id);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/pyqs/${paper.id}/unpublish`, {
        method: 'POST',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to unpublish paper.');
      setMessage({ type: 'ok', text: 'Paper unpublished and moved back to moderation quarantine.' });
      await loadData();
    } catch (err: any) {
      setMessage({ type: 'err', text: err.message || 'Unpublish failed.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleAutoPublish = async () => {
    setSavingSetting(true);
    setMessage(null);
    try {
      const nextValue = !autoPublishEnabled;
      const res = await fetch('/api/admin/pyqs/settings', {
        method: 'PUT',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ autoPublishEnabled: nextValue })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update moderation setting.');
      setAutoPublishEnabled(Boolean(data.autoPublishEnabled));
      setMessage({
        type: 'ok',
        text: `Low-risk AI-verified auto-publishing ${data.autoPublishEnabled ? 'enabled' : 'disabled'}.`
      });
      await loadData();
    } catch (err: any) {
      setMessage({ type: 'err', text: err.message || 'Setting update failed.' });
    } finally {
      setSavingSetting(false);
    }
  };

  const handlePreviewPrivateContribution = async (contrib: PyqContribution) => {
    setBusyId(contrib.id);
    setMessage(null);
    try {
      const res = await fetch(`/api/pyq-contributions/${contrib.id}/file`, { headers: authHeaders() });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Unable to load quarantined PDF (${res.status}).`);
      }
      const blob = await res.blob();
      if (previewPdf?.url) URL.revokeObjectURL(previewPdf.url);
      const url = URL.createObjectURL(blob);
      setPreviewPdf({ title: contrib.title, url });
    } catch (err: any) {
      setMessage({ type: 'err', text: err.message || 'Preview failed.' });
    } finally {
      setBusyId(null);
    }
  };

  const openEditContribModal = (contrib: PyqContribution) => {
    setEditingContrib(contrib);
    setContribDraft({
      title: contrib.title,
      universityName: contrib.universityName || '',
      degreeId: contrib.degreeId,
      specializationId: contrib.specializationId || 'all',
      semester: contrib.semester,
      subjectId: contrib.subjectId,
      subjectName: contrib.subjectName || '',
      subjectCode: contrib.subjectCode || '',
      examYear: contrib.examYear,
      examType: contrib.examType
    });
  };

  const handleSaveContribMetadata = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingContrib) return;
    setBusyId(editingContrib.id);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/pyq-contributions/${editingContrib.id}/metadata`, {
        method: 'PUT',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify(contribDraft)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save metadata edits.');
      setMessage({ type: 'ok', text: 'Contribution metadata updated.' });
      setEditingContrib(null);
      await loadData();
    } catch (err: any) {
      setMessage({ type: 'err', text: err.message || 'Metadata update failed.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleApproveContrib = async (contrib: PyqContribution) => {
    setBusyId(contrib.id);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/pyq-contributions/${contrib.id}/approve`, {
        method: 'POST',
        headers: authHeaders()
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Approval failed.');
      setMessage({ type: 'ok', text: `"${contrib.title}" approved and published as Admin Reviewed.` });
      await loadData();
    } catch (err: any) {
      setMessage({ type: 'err', text: err.message || 'Approve failed.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleRejectContribSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingContrib || !rejectReason.trim()) return;
    setBusyId(rejectingContrib.id);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/pyq-contributions/${rejectingContrib.id}/reject`, {
        method: 'POST',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reason: rejectReason.trim(),
          requestedCorrections: rejectCorrections.trim() || undefined
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Rejection failed.');
      setMessage({ type: 'ok', text: `"${rejectingContrib.title}" marked Rejected with feedback.` });
      setRejectingContrib(null);
      setRejectReason('');
      setRejectCorrections('');
      await loadData();
    } catch (err: any) {
      setMessage({ type: 'err', text: err.message || 'Reject failed.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleReportStatus = async (report: PyqReport, status: 'Resolved' | 'Dismissed') => {
    const resolutionNote = window.prompt(`Optional resolution note for ${status.toLowerCase()} report:`, report.resolutionNote || '') || '';
    setBusyId(report.id);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/pyq-reports/${report.id}`, {
        method: 'PATCH',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, resolutionNote })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update report status.');
      setMessage({ type: 'ok', text: `Report marked as ${status}.` });
      await loadData();
    } catch (err: any) {
      setMessage({ type: 'err', text: err.message || 'Report update failed.' });
    } finally {
      setBusyId(null);
    }
  };

  const visiblePyqs = pyqs.filter((paper) => {
    if (filterDegree !== 'all' && paper.degreeId !== filterDegree) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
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

  const pendingQueueCount = contributions.filter((c) =>
    ['Pending Verification', 'AI Verifying', 'AI Verified', 'Under Admin Review', 'Verification Failed'].includes(c.status)
  ).length;
  const openReportCount = reports.filter((r) => r.status === 'Open').length;

  return (
    <div className="space-y-5">
      {/* Sub-navigation bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('archive')}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              activeTab === 'archive'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            <Archive className="h-4 w-4" />
            Archive & Faculty Upload ({pyqs.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('queue')}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              activeTab === 'queue'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            <ClipboardCheck className="h-4 w-4" />
            Moderation Queue
            {pendingQueueCount > 0 && (
              <span className="rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-black text-white">
                {pendingQueueCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reports')}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              activeTab === 'reports'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            <Flag className="h-4 w-4" />
            Reported Documents
            {openReportCount > 0 && (
              <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-black text-white">
                {openReportCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('logs')}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              activeTab === 'logs'
                ? 'bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            <History className="h-4 w-4" />
            Audit Logs ({auditLogs.length})
          </button>
        </div>

        <button
          type="button"
          onClick={() => void handleToggleAutoPublish()}
          disabled={savingSetting}
          className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition ${
            autoPublishEnabled
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300'
              : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-300'
          }`}
        >
          {savingSetting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" />
          )}
          AI Auto-Publish: {autoPublishEnabled ? 'ON (Low-Risk)' : 'OFF (Manual Review)'}
        </button>
      </div>

      {message && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm font-semibold ${
            message.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300'
              : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300'
          }`}
        >
          {message.text}
        </div>
      )}

      {activeTab === 'archive' && (
        <>
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border-2 border-dashed border-emerald-200 bg-emerald-50/40 p-5 dark:border-emerald-800/60 dark:bg-emerald-950/20"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900 dark:text-white">
                {editingId ? 'Edit Question Paper Metadata' : 'Upload Official Faculty Question Paper (PDF)'}
              </h3>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-200 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300"
                >
                  <X className="h-3.5 w-3.5" /> Cancel Edit
                </button>
              )}
            </div>

            <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
              {!editingId && (
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="flex min-h-28 flex-1 flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-4 text-sm font-bold text-emerald-700 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-emerald-300"
                >
                  <FileUp className="mb-2 h-6 w-6" />
                  <span className="text-center">{file ? file.name : 'Choose a PYQ PDF (up to 50 MB)'}</span>
                  <input
                    ref={inputRef}
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </button>
              )}

              <div className="grid flex-[2] grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <input
                  required
                  placeholder="Paper title (e.g. CS301 End-Sem Dec 2024)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="admin-input sm:col-span-2"
                />
                <input
                  placeholder="University name (optional)"
                  value={universityName}
                  onChange={(e) => setUniversityName(e.target.value)}
                  className="admin-input"
                />
                <select
                  value={degreeId}
                  onChange={(e) => {
                    setDegreeId(e.target.value as DegreeId);
                    setSemester(1);
                  }}
                  className="admin-input"
                >
                  {SUPPORTED_DEGREES.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.shortName}
                    </option>
                  ))}
                </select>
                <select
                  value={semester}
                  onChange={(e) => setSemester(Number(e.target.value))}
                  className="admin-input"
                >
                  {Array.from({ length: selectedDegree.totalSemesters }, (_, i) => i + 1).map((sem) => (
                    <option key={sem} value={sem}>
                      Semester {sem}
                    </option>
                  ))}
                </select>
                <select
                  value={specializationId}
                  onChange={(e) => setSpecializationId(e.target.value)}
                  className="admin-input"
                >
                  <option value="all">All Specializations</option>
                  {selectedDegree.specializations.map((spec) => (
                    <option key={spec.id} value={spec.id}>
                      {spec.shortName}
                    </option>
                  ))}
                </select>

                <select
                  required
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className="admin-input sm:col-span-2 lg:col-span-1"
                >
                  <option value="">Select subject</option>
                  {filteredSubjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} - {s.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1990}
                  max={2100}
                  required
                  placeholder="Exam Year"
                  value={examYear}
                  onChange={(e) => setExamYear(Number(e.target.value))}
                  className="admin-input"
                />
                <select
                  value={examType}
                  onChange={(e) => setExamType(e.target.value as PyqExamType)}
                  className="admin-input"
                >
                  {EXAM_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>

                <button
                  type="submit"
                  disabled={submitting}
                  className="sm:col-span-2 lg:col-span-3 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editingId ? 'Save Changes' : 'Upload Faculty PYQ PDF'}
                </button>
              </div>
            </div>
          </form>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search PYQs by subject, code, university, year, or exam type..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="admin-input pl-9"
              />
            </div>
            <select
              value={filterDegree}
              onChange={(e) => setFilterDegree(e.target.value)}
              className="admin-input w-full sm:w-48"
            >
              <option value="all">All Degrees</option>
              {SUPPORTED_DEGREES.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.shortName}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            {loading ? (
              <div className="flex items-center justify-center p-10 text-sm text-slate-500">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading question papers...
              </div>
            ) : (
              <table className="min-w-[920px] w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  <tr>
                    <th className="p-4">Paper Title</th>
                    <th className="p-4">Program</th>
                    <th className="p-4">Subject</th>
                    <th className="p-4">Exam / Source</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {visiblePyqs.map((paper) => {
                    const source = paper.sourceType || 'Faculty Uploaded';
                    return (
                      <tr key={paper.id}>
                        <td className="p-4">
                          <strong className="text-slate-900 dark:text-white">{paper.title}</strong>
                          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {paper.fileSize}
                            {paper.universityName ? ` · ${paper.universityName}` : ''}
                            {paper.contributorName ? ` · By ${paper.contributorName}` : ''}
                          </div>
                        </td>
                        <td className="p-4 text-slate-700 dark:text-slate-300">
                          {paper.degreeId.toUpperCase()} · Sem {paper.semester}
                        </td>
                        <td className="p-4 text-slate-700 dark:text-slate-300">
                          {paper.subjectCode ? `${paper.subjectCode} - ` : ''}
                          {paper.subjectName}
                        </td>
                        <td className="p-4">
                          <div className="flex flex-col items-start gap-1">
                            <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                              {paper.examYear} · {paper.examType}
                            </span>
                            <span
                              className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                                SOURCE_BADGE_STYLES[source] || SOURCE_BADGE_STYLES['Faculty Uploaded']
                              }`}
                            >
                              {source}
                            </span>
                          </div>
                        </td>
                        <td className="p-4 text-right whitespace-nowrap">
                          <a
                            href={paper.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            title="Preview PDF"
                            className="mr-1 inline-flex rounded-lg p-2 text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950"
                          >
                            <Eye className="h-4 w-4" />
                          </a>
                          <a
                            href={paper.fileUrl}
                            download={paper.fileName || `${paper.title}.pdf`}
                            title="Download PDF"
                            className="mr-1 inline-flex rounded-lg p-2 text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950"
                          >
                            <Download className="h-4 w-4" />
                          </a>
                          <button
                            type="button"
                            onClick={() => startEdit(paper)}
                            title="Edit metadata"
                            className="mr-1 rounded-lg p-2 text-amber-600 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            disabled={busyId === paper.id}
                            onClick={() => void handleUnpublish(paper)}
                            title="Unpublish from student archive"
                            className="mr-1 rounded-lg p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-50 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            <Archive className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(paper.id)}
                            title="Delete paper"
                            className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {visiblePyqs.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-500">
                        No previous year question papers uploaded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {activeTab === 'queue' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-black text-slate-900 dark:text-white">
                Student PYQ Contribution Moderation Queue
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Quarantined uploads stay private until AI screening or manual administrator approval publishes them.
              </p>
            </div>
            <select
              value={queueFilter}
              onChange={(e) => setQueueFilter(e.target.value)}
              className="admin-input w-full sm:w-56"
            >
              <option value="queue">Active Review Queue</option>
              <option value="all">All Contributions</option>
              <option value="Under Admin Review">Under Admin Review</option>
              <option value="AI Verified">AI Verified (Awaiting Publish)</option>
              <option value="Pending Verification">Pending Verification</option>
              <option value="Verification Failed">Verification Failed</option>
              <option value="Published">Published</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          {loading ? (
            <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white p-10 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading moderation queue...
            </div>
          ) : contributions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              No student contributions match this filter.
            </div>
          ) : (
            <div className="space-y-4">
              {contributions.map((c) => {
                const ai = c.aiFindings;
                const isPublished = c.status === 'Published';
                return (
                  <div
                    key={c.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              CONTRIB_STATUS_STYLES[c.status] || CONTRIB_STATUS_STYLES['Pending Verification']
                            }`}
                          >
                            {c.status}
                          </span>
                          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                            {c.degreeId.toUpperCase()} · Sem {c.semester} · {c.examYear} {c.examType}
                          </span>
                          <span className="text-xs text-slate-400">· {c.fileSize} · {c.pageCount} page(s)</span>
                        </div>
                        <h4 className="text-base font-black text-slate-900 dark:text-white">{c.title}</h4>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          <strong>{c.universityName}</strong> ·{' '}
                          {c.subjectCode ? `${c.subjectCode} - ` : ''}
                          {c.subjectName}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Contributor: <strong>{c.contributorName}</strong>{' '}
                          ({c.shareAttributionConsent ? 'Attribution opted in' : 'Anonymous if published'}) · Submitted{' '}
                          {new Date(c.submittedAt).toLocaleString()}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={busyId === c.id}
                          onClick={() => void handlePreviewPrivateContribution(c)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Preview PDF
                        </button>
                        {!isPublished && (
                          <>
                            <button
                              type="button"
                              disabled={busyId === c.id}
                              onClick={() => openEditContribModal(c)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              Edit Metadata
                            </button>
                            <button
                              type="button"
                              disabled={busyId === c.id}
                              onClick={() => void handleApproveContrib(c)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                            >
                              {busyId === c.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              )}
                              Approve & Publish
                            </button>
                            <button
                              type="button"
                              disabled={busyId === c.id}
                              onClick={() => {
                                setRejectingContrib(c);
                                setRejectReason('');
                                setRejectCorrections('');
                              }}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Reject
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {c.duplicateMatch && (
                      <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                        <div>
                          <strong>Possible Duplicate Detected:</strong> {c.duplicateMatch.reason}{' '}
                          {c.duplicateMatch.matchedTitle ? `(Matched: "${c.duplicateMatch.matchedTitle}")` : ''}
                        </div>
                      </div>
                    )}

                    {ai && (
                      <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-950/50">
                        <div className="mb-2 flex flex-wrap items-center gap-2 font-bold text-slate-800 dark:text-slate-200">
                          <ShieldCheck className="h-4 w-4 text-indigo-500" />
                          AI Screening Decision: <span className="uppercase text-indigo-600 dark:text-indigo-300">{ai.verificationDecision}</span>
                          <span>· Question Paper: {ai.isQuestionPaper ? 'Yes' : 'No'}</span>
                          <span>· Scanned: {ai.isScanned ? 'Yes' : 'No'}</span>
                          <span>· Readability: {ai.readability}</span>
                          <span>· Completeness: {ai.completeness}</span>
                        </div>
                        {ai.extractedMetadata?.structureSummary && (
                          <p className="mb-1.5 text-slate-600 dark:text-slate-300">
                            <strong>Detected Structure:</strong> {ai.extractedMetadata.structureSummary}
                            {ai.extractedMetadata.totalMarks ? ` · Marks: ${ai.extractedMetadata.totalMarks}` : ''}
                            {ai.extractedMetadata.questionCount ? ` · Questions: ~${ai.extractedMetadata.questionCount}` : ''}
                          </p>
                        )}
                        {ai.reasons?.length > 0 && (
                          <ul className="list-disc space-y-0.5 pl-4 text-slate-600 dark:text-slate-300">
                            {ai.reasons.map((r, i) => (
                              <li key={i}>{r}</li>
                            ))}
                          </ul>
                        )}
                        {ai.metadataMatches?.mismatchDetails?.length > 0 && (
                          <p className="mt-1.5 font-semibold text-amber-700 dark:text-amber-300">
                            Metadata Mismatches: {ai.metadataMatches.mismatchDetails.join(' | ')}
                          </p>
                        )}
                        {ai.privacyRisk?.detected && (
                          <p className="mt-1.5 font-semibold text-rose-700 dark:text-rose-300">
                            Privacy Flags: {ai.privacyRisk.findings.join(' | ')}
                          </p>
                        )}
                        {ai.suspiciousSignals?.length > 0 && (
                          <p className="mt-1.5 font-semibold text-rose-700 dark:text-rose-300">
                            Security / Suspicious Signals: {ai.suspiciousSignals.join(' | ')}
                          </p>
                        )}
                      </div>
                    )}

                    {c.rejectionReason && (
                      <p className="mt-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
                        Rejection Reason: {c.rejectionReason}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'reports' && (
        <div className="space-y-3">
          {loading ? (
            <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white p-10 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading reports...
            </div>
          ) : reports.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              No student reports submitted for published question papers.
            </div>
          ) : (
            reports.map((rep) => {
              const linkedPaper = pyqs.find((p) => p.id === rep.pyqId);
              return (
                <div
                  key={rep.id}
                  className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          rep.status === 'Open'
                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                            : rep.status === 'Resolved'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {rep.status}
                      </span>
                      <span className="text-xs text-slate-400">{new Date(rep.createdAt).toLocaleString()}</span>
                    </div>
                    <h4 className="text-sm font-black text-slate-900 dark:text-white">{rep.pyqTitle}</h4>
                    <p className="text-xs font-semibold text-rose-700 dark:text-rose-300">Reason: {rep.reason}</p>
                    {rep.details && <p className="text-xs text-slate-600 dark:text-slate-300">{rep.details}</p>}
                    {rep.resolutionNote && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">Note: {rep.resolutionNote}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {linkedPaper && (
                      <button
                        type="button"
                        disabled={busyId === linkedPaper.id}
                        onClick={() => void handleUnpublish(linkedPaper)}
                        className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300"
                      >
                        <ShieldAlert className="h-3.5 w-3.5" /> Unpublish Paper
                      </button>
                    )}
                    {rep.status === 'Open' && (
                      <>
                        <button
                          type="button"
                          disabled={busyId === rep.id}
                          onClick={() => void handleReportStatus(rep, 'Resolved')}
                          className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          Mark Resolved
                        </button>
                        <button
                          type="button"
                          disabled={busyId === rep.id}
                          onClick={() => void handleReportStatus(rep, 'Dismissed')}
                          className="rounded-xl bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300"
                        >
                          Dismiss
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {activeTab === 'logs' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <table className="min-w-[760px] w-full text-left text-xs">
            <thead className="bg-slate-50 uppercase tracking-wider text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              <tr>
                <th className="p-3.5">Timestamp</th>
                <th className="p-3.5">Action</th>
                <th className="p-3.5">Target</th>
                <th className="p-3.5">Details</th>
                <th className="p-3.5">Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="p-3.5 text-slate-500 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </td>
                  <td className="p-3.5 font-bold text-indigo-700 dark:text-indigo-300">{log.action}</td>
                  <td className="p-3.5 font-semibold text-slate-900 dark:text-white">{log.targetLabel}</td>
                  <td className="p-3.5 text-slate-600 dark:text-slate-300">{log.details || '—'}</td>
                  <td className="p-3.5 text-slate-500">{log.adminEmail}</td>
                </tr>
              ))}
              {auditLogs.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500">
                    No PYQ moderation events logged yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Contribution Metadata Edit Modal */}
      {editingContrib && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSaveContribMetadata}
            className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-black text-slate-900 dark:text-white">Edit Contribution Metadata</h3>
              <button
                type="button"
                onClick={() => setEditingContrib(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                required
                placeholder="Paper title"
                value={contribDraft.title}
                onChange={(e) => setContribDraft((d) => ({ ...d, title: e.target.value }))}
                className="admin-input sm:col-span-2"
              />
              <input
                required
                placeholder="University name"
                value={contribDraft.universityName}
                onChange={(e) => setContribDraft((d) => ({ ...d, universityName: e.target.value }))}
                className="admin-input sm:col-span-2"
              />
              <select
                value={contribDraft.degreeId}
                onChange={(e) =>
                  setContribDraft((d) => ({ ...d, degreeId: e.target.value as DegreeId, semester: 1 }))
                }
                className="admin-input"
              >
                {SUPPORTED_DEGREES.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.shortName}
                  </option>
                ))}
              </select>
              <select
                value={contribDraft.semester}
                onChange={(e) => setContribDraft((d) => ({ ...d, semester: Number(e.target.value) }))}
                className="admin-input"
              >
                {Array.from({ length: draftDegree.totalSemesters }, (_, i) => i + 1).map((sem) => (
                  <option key={sem} value={sem}>
                    Semester {sem}
                  </option>
                ))}
              </select>
              <select
                value={contribDraft.specializationId}
                onChange={(e) => setContribDraft((d) => ({ ...d, specializationId: e.target.value }))}
                className="admin-input"
              >
                <option value="all">All Specializations</option>
                {draftDegree.specializations.map((spec) => (
                  <option key={spec.id} value={spec.id}>
                    {spec.shortName}
                  </option>
                ))}
              </select>
              {draftSubjects.length > 0 && (
                <select
                  value={draftSubjects.some((s) => s.id === contribDraft.subjectId) ? contribDraft.subjectId : ''}
                  onChange={(e) => {
                    const id = e.target.value;
                    const found = draftSubjects.find((s) => s.id === id);
                    setContribDraft((d) => ({
                      ...d,
                      subjectId: id,
                      subjectName: found ? found.name : d.subjectName,
                      subjectCode: found ? found.code || '' : d.subjectCode
                    }));
                  }}
                  className="admin-input sm:col-span-2"
                >
                  <option value="">Manual / Custom Subject (not restricted to catalog)</option>
                  {draftSubjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} - {s.name}
                    </option>
                  ))}
                </select>
              )}
              <input
                required
                placeholder="Subject Name *"
                value={contribDraft.subjectName}
                onChange={(e) =>
                  setContribDraft((d) => ({
                    ...d,
                    subjectName: e.target.value,
                    subjectId: d.subjectId && !d.subjectId.startsWith('custom-') ? '' : d.subjectId
                  }))
                }
                className="admin-input"
              />
              <input
                placeholder="Subject Code (optional)"
                value={contribDraft.subjectCode}
                onChange={(e) => setContribDraft((d) => ({ ...d, subjectCode: e.target.value }))}
                className="admin-input"
              />
              <input
                type="number"
                min={1990}
                max={2100}
                required
                value={contribDraft.examYear}
                onChange={(e) => setContribDraft((d) => ({ ...d, examYear: Number(e.target.value) }))}
                className="admin-input"
              />
              <select
                value={contribDraft.examType}
                onChange={(e) => setContribDraft((d) => ({ ...d, examType: e.target.value as PyqExamType }))}
                className="admin-input"
              >
                {EXAM_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingContrib(null)}
                className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyId === editingContrib.id}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                Save Metadata
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reject Contribution Modal */}
      {rejectingContrib && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleRejectContribSubmit}
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-black text-slate-900 dark:text-white">Reject Contribution</h3>
              <button
                type="button"
                onClick={() => setRejectingContrib(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mb-3 text-xs text-slate-600 dark:text-slate-300">
              Provide clear feedback for <strong>{rejectingContrib.title}</strong>. The student can correct metadata or upload a clearer PDF.
            </p>
            <textarea
              required
              rows={3}
              placeholder="Rejection reason (e.g., Selected semester does not match question paper header)"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="admin-input mb-3 w-full"
            />
            <input
              placeholder="Optional requested corrections..."
              value={rejectCorrections}
              onChange={(e) => setRejectCorrections(e.target.value)}
              className="admin-input w-full"
            />
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectingContrib(null)}
                className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyId === rejectingContrib.id || !rejectReason.trim()}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                Confirm Rejection
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Private Quarantined PDF Preview Modal */}
      {previewPdf && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
          <div className="flex h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3 dark:border-slate-800">
              <div className="min-w-0">
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  Private Quarantine Preview
                </span>
                <h3 className="truncate text-sm font-black text-slate-900 dark:text-white">{previewPdf.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(previewPdf.url);
                  setPreviewPdf(null);
                }}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <iframe src={previewPdf.url} title={previewPdf.title} className="h-full w-full flex-1 border-0" />
          </div>
        </div>
      )}
    </div>
  );
};
