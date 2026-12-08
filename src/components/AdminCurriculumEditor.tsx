import React, { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { DegreeId, Subject } from '../types';
import { SUPPORTED_DEGREES } from '../data/curriculumData';

const token = () => JSON.parse(localStorage.getItem('smart-study-buddy-user') || '{}').token || '';
const emptyForm = { code: '', name: '', degreeId: 'bca' as DegreeId, specializationId: 'all', semester: 1, credits: 3, description: '', topics: '' };

export const AdminCurriculumEditor: React.FC = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const loadSubjects = () => fetch('/api/admin/subjects', { headers: { Authorization: `Bearer ${token()}` } }).then((response) => response.json()).then((data) => setSubjects(data.subjects || []));
  useEffect(() => { void loadSubjects(); }, []);

  const updateField = (field: keyof typeof emptyForm, value: string | number) => setForm((current) => ({ ...current, [field]: value }));
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const response = await fetch(editingId ? `/api/admin/subjects/${editingId}` : '/api/admin/subjects', {
      method: editingId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
      body: JSON.stringify({ ...form, topics: form.topics.split(',').map((topic) => topic.trim()).filter(Boolean) })
    });
    const data = await response.json();
    if (!response.ok) return setMessage(data.error || 'Unable to save subject.');
    setMessage(editingId ? 'Subject updated.' : 'Subject created.');
    setForm(emptyForm);
    setEditingId(null);
    void loadSubjects();
  };
  const remove = async (id: string) => {
    if (!window.confirm('Delete this subject?')) return;
    await fetch(`/api/admin/subjects/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token()}` } });
    void loadSubjects();
  };
  const edit = (subject: Subject) => setForm({ code: subject.code, name: subject.name, degreeId: subject.degreeId, specializationId: subject.specializationId || 'all', semester: subject.semester, credits: subject.credits, description: subject.description, topics: subject.topics.join(', ') });

  return <div className="space-y-5">
    <form onSubmit={submit} className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 xl:grid-cols-4">
      <input required placeholder="Subject code" value={form.code} onChange={(event) => updateField('code', event.target.value)} className="admin-input" />
      <input required placeholder="Subject name" value={form.name} onChange={(event) => updateField('name', event.target.value)} className="admin-input" />
      <select value={form.degreeId} onChange={(event) => updateField('degreeId', event.target.value)} className="admin-input">{SUPPORTED_DEGREES.map((degree) => <option key={degree.id} value={degree.id}>{degree.shortName}</option>)}</select>
      <input type="number" min="1" max="10" placeholder="Semester" value={form.semester} onChange={(event) => updateField('semester', Number(event.target.value))} className="admin-input" />
      <input type="number" min="1" max="10" placeholder="Credits" value={form.credits} onChange={(event) => updateField('credits', Number(event.target.value))} className="admin-input" />
      <input placeholder="Specialization ID or all" value={form.specializationId} onChange={(event) => updateField('specializationId', event.target.value)} className="admin-input" />
      <input placeholder="Topics, comma separated" value={form.topics} onChange={(event) => updateField('topics', event.target.value)} className="admin-input sm:col-span-2" />
      <textarea placeholder="Syllabus description" value={form.description} onChange={(event) => updateField('description', event.target.value)} className="admin-input min-h-20 sm:col-span-2 xl:col-span-3" />
      <button type="submit" className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-700"><Plus className="h-4 w-4" />{editingId ? 'Update Subject' : 'Add Subject'}</button>
      {editingId && <button type="button" onClick={() => { setEditingId(null); setForm(emptyForm); }} className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600">Cancel Edit</button>}
      {message && <p className="text-sm font-semibold text-emerald-700 sm:col-span-2 xl:col-span-4">{message}</p>}
    </form>
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm"><table className="min-w-[760px] w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500"><tr><th className="p-4">Subject</th><th>Degree</th><th>Semester</th><th>Credits</th><th className="p-4 text-right">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{subjects.map((subject) => <tr key={subject.id}><td className="p-4"><strong>{subject.code}</strong><br /><span className="text-slate-500">{subject.name}</span></td><td>{subject.degreeId}</td><td>{subject.semester}</td><td>{subject.credits}</td><td className="p-4 text-right"><button type="button" onClick={() => { setEditingId(subject.id); edit(subject); }} className="mr-2 rounded-lg p-2 text-indigo-600 hover:bg-indigo-50"><Pencil className="h-4 w-4" /></button><button type="button" onClick={() => void remove(subject.id)} className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /></button></td></tr>)}</tbody></table></div>
  </div>;
};
