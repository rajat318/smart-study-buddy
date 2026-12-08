import React, { useEffect, useRef, useState } from 'react';
import { Download, Edit3, Eye, FileUp, Loader2, Search, Trash2, X } from 'lucide-react';
import { SUPPORTED_DEGREES } from '../data/curriculumData';
import { DegreeId, Subject } from '../types';

interface PdfNote {
  _id: string;
  title: string;
  degree: string;
  specialization: string;
  semester: number;
  subjectId: string;
  module?: string;
  description?: string;
  fileUrl: string;
  fileSize: string;
  uploadedBy: string;
  uploadedAt: string;
}

const authHeaders = () => ({
  Authorization: `Bearer ${JSON.parse(localStorage.getItem('smart-study-buddy-user') || '{}').token || ''}`
});

export const AdminNotesManager: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [notes, setNotes] = useState<PdfNote[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [degreeId, setDegreeId] = useState<DegreeId>('bca');
  const [specialization, setSpecialization] = useState('all');
  const [semester, setSemester] = useState(1);
  const [subjectId, setSubjectId] = useState('');
  const [title, setTitle] = useState('');
  const [moduleName, setModuleName] = useState('Module 1');
  const [description, setDescription] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const degree = SUPPORTED_DEGREES.find((item) => item.id === degreeId) || SUPPORTED_DEGREES[0];
  const filteredSubjects = subjects.filter((subject) => subject.degreeId === degreeId && subject.semester === semester);

  const load = async () => {
    setLoading(true);
    try {
      const [noteRes, subjectRes] = await Promise.all([
        fetch('/api/admin/notes', { headers: authHeaders() }),
        fetch('/api/admin/subjects', { headers: authHeaders() })
      ]);
      const noteData = await noteRes.json();
      const subjectData = await subjectRes.json();
      setNotes(noteData.notes || []);
      setSubjects(subjectData.subjects || []);
    } catch {
      setMessage({ type: 'err', text: 'Unable to load PDF notes.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  useEffect(() => {
    if (!editingId && filteredSubjects[0]) {
      setSubjectId(filteredSubjects[0].id);
    }
  }, [degreeId, semester, subjects, editingId]);

  const resetForm = () => {
    setEditingId(null);
    setFile(null);
    setTitle('');
    setModuleName('Module 1');
    setDescription('');
    setSpecialization('all');
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage(null);
    if (!subjectId) {
      setMessage({ type: 'err', text: 'Please select a subject.' });
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        const res = await fetch(`/api/admin/notes/${editingId}`, {
          method: 'PUT',
          headers: { ...authHeaders(), 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: title.trim(),
            degreeId,
            specialization,
            semester,
            subjectId,
            module: moduleName.trim() || 'General Module',
            description: description.trim()
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update note metadata.');
        setMessage({ type: 'ok', text: 'PDF note metadata updated.' });
        resetForm();
        await load();
      } else {
        if (!file) {
          setMessage({ type: 'err', text: 'Choose a PDF file first.' });
          setSubmitting(false);
          return;
        }
        const body = new FormData();
        body.append('file', file);
        body.append('title', title.trim() || file.name.replace(/\.pdf$/i, ''));
        body.append('degreeId', degreeId);
        body.append('specialization', specialization || 'all');
        body.append('semester', String(semester));
        body.append('subjectId', subjectId);
        body.append('module', moduleName.trim() || 'General Module');
        body.append('description', description.trim());

        const response = await fetch('/api/admin/notes/upload', {
          method: 'POST',
          headers: authHeaders(),
          body
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Upload failed.');
        setMessage({ type: 'ok', text: 'PDF uploaded successfully.' });
        resetForm();
        await load();
      }
    } catch (err: any) {
      setMessage({ type: 'err', text: err.message || 'Operation failed.' });
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (note: PdfNote) => {
    const matchedDeg =
      SUPPORTED_DEGREES.find((d) => d.id === note.degree || d.shortName.toLowerCase() === note.degree.toLowerCase())?.id || 'btech';
    setEditingId(note._id);
    setTitle(note.title);
    setDegreeId(matchedDeg);
    setSpecialization(note.specialization || 'all');
    setSemester(note.semester);
    setSubjectId(note.subjectId);
    setModuleName(note.module || 'General Module');
    setDescription(note.description || '');
    setMessage(null);
  };

  const remove = async (id: string) => {
    if (!window.confirm('Delete this PDF note?')) return;
    await fetch(`/api/admin/notes/${id}`, { method: 'DELETE', headers: authHeaders() });
    await load();
  };

  const visibleNotes = notes.filter((note) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const subjName = subjects.find((s) => s.id === note.subjectId)?.name || note.subjectId;
    return (
      note.title.toLowerCase().includes(q) ||
      subjName.toLowerCase().includes(q) ||
      (note.module || '').toLowerCase().includes(q) ||
      note.degree.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 p-5 dark:border-indigo-800/60 dark:bg-indigo-950/20"
      >
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-black text-slate-900 dark:text-white">
            {editingId ? 'Edit PDF Note Metadata' : 'Upload Study Material PDF'}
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
              className="flex min-h-28 flex-1 flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-4 text-sm font-bold text-indigo-700 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-indigo-300"
            >
              <FileUp className="mb-2 h-6 w-6" />
              <span className="text-center">{file ? file.name : 'Choose or drop a PDF up to 50 MB'}</span>
              <input
                ref={inputRef}
                type="file"
                accept="application/pdf,.pdf"
                onChange={(event) => setFile(event.target.files?.[0] || null)}
                className="hidden"
              />
            </button>
          )}

          <div className="grid flex-[2] grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <input
              required
              placeholder="PDF title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="admin-input sm:col-span-2"
            />
            <input
              placeholder="Module / Unit (e.g. Unit 1: Trees)"
              value={moduleName}
              onChange={(event) => setModuleName(event.target.value)}
              className="admin-input"
            />
            <select
              value={degreeId}
              onChange={(event) => {
                setDegreeId(event.target.value as DegreeId);
                setSemester(1);
              }}
              className="admin-input"
            >
              {SUPPORTED_DEGREES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.shortName}
                </option>
              ))}
            </select>
            <select
              value={semester}
              onChange={(event) => setSemester(Number(event.target.value))}
              className="admin-input"
            >
              {Array.from({ length: degree.totalSemesters }, (_, index) => index + 1).map((item) => (
                <option key={item} value={item}>
                  Semester {item}
                </option>
              ))}
            </select>
            <select
              value={specialization}
              onChange={(event) => setSpecialization(event.target.value)}
              className="admin-input"
            >
              <option value="all">All Specializations</option>
              {degree.specializations.map((spec) => (
                <option key={spec.id} value={spec.id}>
                  {spec.shortName}
                </option>
              ))}
            </select>
            <select
              required
              value={subjectId}
              onChange={(event) => setSubjectId(event.target.value)}
              className="admin-input"
            >
              <option value="">Select subject</option>
              {filteredSubjects.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.code} - {item.name}
                </option>
              ))}
            </select>
            <input
              placeholder="Short description (optional)"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="admin-input sm:col-span-2"
            />
            <button
              type="submit"
              disabled={submitting}
              className="sm:col-span-2 lg:col-span-3 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingId ? 'Save Note Changes' : 'Upload PDF'}
            </button>
          </div>
        </div>
        {message && (
          <p
            className={`mt-3 text-sm font-semibold ${
              message.type === 'ok' ? 'text-indigo-700 dark:text-indigo-300' : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {message.text}
          </p>
        )}
      </form>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search PDF notes by title, module, or subject..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="admin-input pl-9"
        />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {loading ? (
          <div className="flex items-center justify-center p-8 text-sm text-slate-500">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading PDF notes...
          </div>
        ) : (
          <table className="min-w-[800px] w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              <tr>
                <th className="p-4">PDF Title</th>
                <th className="p-4">Program / Module</th>
                <th className="p-4">Subject</th>
                <th className="p-4">Uploaded</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {visibleNotes.map((note) => (
                <tr key={note._id}>
                  <td className="p-4">
                    <strong className="text-slate-900 dark:text-white">{note.title}</strong>
                    <br />
                    <span className="text-xs text-slate-500">{note.fileSize}</span>
                  </td>
                  <td className="p-4 text-slate-700 dark:text-slate-300">
                    <div>
                      {note.degree} · Sem {note.semester}
                    </div>
                    <span className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold">
                      {note.module || 'General Module'}
                    </span>
                  </td>
                  <td className="p-4 text-slate-700 dark:text-slate-300">
                    {subjects.find((subject) => subject.id === note.subjectId)?.name || note.subjectId}
                  </td>
                  <td className="p-4 text-slate-600 dark:text-slate-400">
                    {new Date(note.uploadedAt).toLocaleDateString()}
                  </td>
                  <td className="p-4 text-right whitespace-nowrap">
                    <a
                      href={note.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      title="Preview PDF"
                      className="mr-1 inline-flex rounded-lg p-2 text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950"
                    >
                      <Eye className="h-4 w-4" />
                    </a>
                    <a
                      href={note.fileUrl}
                      download={`${note.title.replace(/\s+/g, '_')}.pdf`}
                      title="Download PDF"
                      className="mr-1 inline-flex rounded-lg p-2 text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950"
                    >
                      <Download className="h-4 w-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => startEdit(note)}
                      title="Edit metadata"
                      className="mr-1 rounded-lg p-2 text-amber-600 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void remove(note._id)}
                      title="Delete PDF"
                      className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {visibleNotes.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500">
                    No uploaded PDFs match your filter.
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
