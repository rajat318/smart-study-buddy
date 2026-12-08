import React, { useEffect, useRef, useState } from 'react';
import { Download, Edit3, Eye, FileUp, Loader2, Search, Trash2, X } from 'lucide-react';
import { SUPPORTED_DEGREES } from '../data/curriculumData';
import { DegreeId, PyqExamType, PyqPaper, Subject } from '../types';

const EXAM_TYPES: PyqExamType[] = ['End-Sem', 'Mid-Sem', 'Supplementary', 'Internal', 'Practical'];

const authHeaders = () => ({
  Authorization: `Bearer ${JSON.parse(localStorage.getItem('smart-study-buddy-user') || '{}').token || ''}`
});

export const AdminPyqManager: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const currentYear = new Date().getFullYear();

  const [pyqs, setPyqs] = useState<PyqPaper[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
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

  const selectedDegree = SUPPORTED_DEGREES.find((d) => d.id === degreeId) || SUPPORTED_DEGREES[0];
  const filteredSubjects = subjects.filter((s) => s.degreeId === degreeId && s.semester === semester);

  const loadData = async () => {
    setLoading(true);
    try {
      const [pyqRes, subjRes] = await Promise.all([
        fetch('/api/admin/pyqs', { headers: authHeaders() }),
        fetch('/api/admin/subjects', { headers: authHeaders() })
      ]);
      const pyqData = await pyqRes.json();
      const subjData = await subjRes.json();
      if (!pyqRes.ok) throw new Error(pyqData.error || 'Failed to load PYQs.');
      setPyqs(pyqData.pyqs || []);
      setSubjects(subjData.subjects || []);
    } catch (err: any) {
      setMessage({ type: 'err', text: err.message || 'Unable to load PYQ archive.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  useEffect(() => {
    if (!editingId) {
      setSubjectId(filteredSubjects[0]?.id || '');
    }
  }, [degreeId, semester, subjects, editingId]);

  const resetForm = () => {
    setEditingId(null);
    setFile(null);
    setTitle('');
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
        setMessage({ type: 'ok', text: 'Question paper PDF uploaded successfully.' });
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
    setDegreeId(paper.degreeId);
    setSpecializationId(paper.specializationId || 'all');
    setSemester(paper.semester);
    setSubjectId(paper.subjectId);
    setExamYear(paper.examYear);
    setExamType(paper.examType);
    setMessage(null);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this question paper record and uploaded PDF file?')) return;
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

  const visiblePyqs = pyqs.filter((paper) => {
    if (filterDegree !== 'all' && paper.degreeId !== filterDegree) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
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

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border-2 border-dashed border-emerald-200 bg-emerald-50/40 p-5 dark:border-emerald-800/60 dark:bg-emerald-950/20"
      >
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-black text-slate-900 dark:text-white">
            {editingId ? 'Edit Question Paper Metadata' : 'Upload Previous Year Question Paper (PDF)'}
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
              className="admin-input sm:col-span-2 lg:col-span-3"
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
              {editingId ? 'Save Changes' : 'Upload PYQ PDF'}
            </button>
          </div>
        </div>

        {message && (
          <p
            className={`mt-3 text-sm font-semibold ${
              message.type === 'ok' ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {message.text}
          </p>
        )}
      </form>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search PYQs by subject, code, year, or exam type..."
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
          <table className="min-w-[820px] w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              <tr>
                <th className="p-4">Paper Title</th>
                <th className="p-4">Program</th>
                <th className="p-4">Subject</th>
                <th className="p-4">Exam Year / Type</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {visiblePyqs.map((paper) => (
                <tr key={paper.id}>
                  <td className="p-4">
                    <strong className="text-slate-900 dark:text-white">{paper.title}</strong>
                    <br />
                    <span className="text-xs text-slate-500">{paper.fileSize}</span>
                  </td>
                  <td className="p-4 text-slate-700 dark:text-slate-300">
                    {paper.degreeId.toUpperCase()} · Sem {paper.semester}
                  </td>
                  <td className="p-4 text-slate-700 dark:text-slate-300">
                    {paper.subjectCode ? `${paper.subjectCode} - ` : ''}
                    {paper.subjectName}
                  </td>
                  <td className="p-4">
                    <span className="rounded-md bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      {paper.examYear} · {paper.examType}
                    </span>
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
                      onClick={() => void handleDelete(paper.id)}
                      title="Delete paper"
                      className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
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
    </div>
  );
};
