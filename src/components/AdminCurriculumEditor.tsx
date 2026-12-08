import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Loader2, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { Degree, DegreeId, Subject } from '../types';
import { SUPPORTED_DEGREES } from '../data/curriculumData';

const token = () => JSON.parse(localStorage.getItem('smart-study-buddy-user') || '{}').token || '';
const emptyForm = {
  code: '',
  name: '',
  degreeId: 'bca' as DegreeId,
  specializationId: 'all',
  semester: 1,
  credits: 3,
  description: '',
  topics: ''
};

export const AdminCurriculumEditor: React.FC = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [degrees, setDegrees] = useState<Degree[]>(SUPPORTED_DEGREES);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterDegree, setFilterDegree] = useState('all');
  const [filterSemester, setFilterSemester] = useState('all');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const loadSubjects = async () => {
    setLoading(true);
    try {
      const [subRes, degRes] = await Promise.all([
        fetch('/api/admin/subjects', { headers: { Authorization: `Bearer ${token()}` } }),
        fetch('/api/admin/degrees', { headers: { Authorization: `Bearer ${token()}` } })
      ]);
      const [subData, degData] = await Promise.all([subRes.json(), degRes.json()]);
      setSubjects(subData.subjects || []);
      if (Array.isArray(degData.degrees) && degData.degrees.length > 0) setDegrees(degData.degrees);
    } catch {
      setMessage({ type: 'err', text: 'Unable to load subjects from database.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadSubjects();
  }, []);

  const updateField = (field: keyof typeof emptyForm, value: string | number) =>
    setForm((current) => ({ ...current, [field]: value }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage(null);
    const response = await fetch(editingId ? `/api/admin/subjects/${editingId}` : '/api/admin/subjects', {
      method: editingId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
      body: JSON.stringify({
        ...form,
        topics: form.topics
          .split(',')
          .map((topic) => topic.trim())
          .filter(Boolean)
      })
    });
    const data = await response.json();
    if (!response.ok) return setMessage({ type: 'err', text: data.error || 'Unable to save subject.' });
    setMessage({ type: 'ok', text: editingId ? 'Subject updated.' : 'Subject created.' });
    setForm(emptyForm);
    setEditingId(null);
    void loadSubjects();
  };

  const remove = async (subject: Subject) => {
    if (!window.confirm(`Delete subject ${subject.code} — ${subject.name}? Subjects with linked notes/PYQs/resources cannot be deleted.`)) return;
    setMessage(null);
    const res = await fetch(`/api/admin/subjects/${subject.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token()}` }
    });
    const data = await res.json();
    if (!res.ok) return setMessage({ type: 'err', text: data.error || 'Failed to delete subject.' });
    setMessage({ type: 'ok', text: 'Subject deleted.' });
    void loadSubjects();
  };

  const edit = (subject: Subject) => {
    setEditingId(subject.id);
    setForm({
      code: subject.code,
      name: subject.name,
      degreeId: subject.degreeId,
      specializationId: subject.specializationId || 'all',
      semester: subject.semester,
      credits: subject.credits,
      description: subject.description,
      topics: (subject.topics || []).join(', ')
    });
  };

  const filteredSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return subjects.filter((s) => {
      if (filterDegree !== 'all' && s.degreeId !== filterDegree) return false;
      if (filterSemester !== 'all' && s.semester !== Number(filterSemester)) return false;
      if (q) {
        return (
          s.code.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q) ||
          (s.topics || []).some((t) => t.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [subjects, searchQuery, filterDegree, filterSemester]);

  const totalPages = Math.max(1, Math.ceil(filteredSubjects.length / pageSize));
  const paginatedSubjects = filteredSubjects.slice((page - 1) * pageSize, page * pageSize);

  const activeDegree = degrees.find((d) => d.id === form.degreeId);

  return (
    <div className="space-y-5">
      <form
        onSubmit={submit}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2 xl:grid-cols-4"
      >
        <div className="flex items-center justify-between sm:col-span-2 xl:col-span-4">
          <h3 className="text-sm font-black">{editingId ? 'Edit Subject & Syllabus Modules' : 'Add Subject & Syllabus Modules'}</h3>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
              className="inline-flex items-center gap-1 text-xs font-bold text-slate-500"
            >
              <X className="h-3.5 w-3.5" /> Cancel Edit
            </button>
          )}
        </div>
        <input required placeholder="Subject code" value={form.code} onChange={(e) => updateField('code', e.target.value)} className="admin-input" />
        <input required placeholder="Subject name" value={form.name} onChange={(e) => updateField('name', e.target.value)} className="admin-input" />
        <select value={form.degreeId} onChange={(e) => updateField('degreeId', e.target.value)} className="admin-input">
          {degrees.map((degree) => (
            <option key={degree.id} value={degree.id}>
              {degree.shortName}
            </option>
          ))}
        </select>
        <input type="number" min="1" max={activeDegree?.totalSemesters || 10} placeholder="Semester" value={form.semester} onChange={(e) => updateField('semester', Number(e.target.value))} className="admin-input" />
        <input type="number" min="1" max="10" placeholder="Credits" value={form.credits} onChange={(e) => updateField('credits', Number(e.target.value))} className="admin-input" />
        <select value={form.specializationId} onChange={(e) => updateField('specializationId', e.target.value)} className="admin-input">
          <option value="all">All Specializations</option>
          {(activeDegree?.specializations || []).map((sp) => (
            <option key={sp.id} value={sp.id}>
              {sp.shortName}
            </option>
          ))}
        </select>
        <input placeholder="Syllabus Modules / Topics (comma separated)" value={form.topics} onChange={(e) => updateField('topics', e.target.value)} className="admin-input sm:col-span-2" />
        <textarea placeholder="Syllabus description" value={form.description} onChange={(e) => updateField('description', e.target.value)} className="admin-input min-h-20 sm:col-span-2 xl:col-span-3" />
        <button type="submit" className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-700">
          <Plus className="h-4 w-4" />
          {editingId ? 'Update Subject' : 'Add Subject'}
        </button>
        {message && (
          <p className={`text-sm font-semibold sm:col-span-2 xl:col-span-4 ${message.type === 'ok' ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'}`}>
            {message.text}
          </p>
        )}
      </form>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search subjects by code, title, or topic..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            className="admin-input pl-9"
          />
        </div>
        <select
          value={filterDegree}
          onChange={(e) => {
            setFilterDegree(e.target.value);
            setPage(1);
          }}
          className="admin-input w-44"
        >
          <option value="all">All Degrees</option>
          {degrees.map((d) => (
            <option key={d.id} value={d.id}>
              {d.shortName}
            </option>
          ))}
        </select>
        <select
          value={filterSemester}
          onChange={(e) => {
            setFilterSemester(e.target.value);
            setPage(1);
          }}
          className="admin-input w-40"
        >
          <option value="all">All Semesters</option>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((s) => (
            <option key={s} value={String(s)}>
              Semester {s}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {loading ? (
          <div className="flex items-center justify-center p-10 text-sm text-slate-500">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading subjects...
          </div>
        ) : (
          <table className="min-w-[780px] w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              <tr>
                <th className="p-4">Subject</th>
                <th className="p-4">Degree / Branch</th>
                <th className="p-4">Sem</th>
                <th className="p-4">Modules</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {paginatedSubjects.map((subject) => (
                <tr key={subject.id}>
                  <td className="p-4">
                    <strong className="text-slate-900 dark:text-white">{subject.code}</strong>
                    <br />
                    <span className="text-slate-600 dark:text-slate-300">{subject.name}</span>
                  </td>
                  <td className="p-4 text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">
                    {subject.degreeId} · {subject.specializationId || 'all'}
                  </td>
                  <td className="p-4">Sem {subject.semester} ({subject.credits} cr)</td>
                  <td className="p-4 text-xs text-slate-500 dark:text-slate-400">
                    {(subject.topics || []).length} topic(s)
                  </td>
                  <td className="p-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => edit(subject)}
                      className="mr-2 rounded-lg p-2 text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void remove(subject)}
                      className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 dark:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {paginatedSubjects.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500">
                    No matching subjects found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>
            Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, filteredSubjects.length)} of {filteredSubjects.length} subjects
          </span>
          <div className="flex gap-2">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 font-bold disabled:opacity-40 dark:border-slate-700">
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </button>
            <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 font-bold disabled:opacity-40 dark:border-slate-700">
              Next <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
