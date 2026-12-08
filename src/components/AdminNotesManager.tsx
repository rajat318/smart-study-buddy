import React, { useEffect, useRef, useState } from 'react';
import { Eye, FileUp, Trash2 } from 'lucide-react';
import { SUPPORTED_DEGREES } from '../data/curriculumData';
import { Subject } from '../types';

interface PdfNote { _id: string; title: string; degree: string; specialization: string; semester: number; subjectId: string; fileUrl: string; fileSize: string; uploadedBy: string; uploadedAt: string; }
const authHeaders = () => ({ Authorization: `Bearer ${JSON.parse(localStorage.getItem('smart-study-buddy-user') || '{}').token || ''}` });

export const AdminNotesManager: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [notes, setNotes] = useState<PdfNote[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [degreeId, setDegreeId] = useState('bca');
  const [specialization, setSpecialization] = useState('all');
  const [semester, setSemester] = useState(1);
  const [subjectId, setSubjectId] = useState('');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const degree = SUPPORTED_DEGREES.find((item) => item.id === degreeId) || SUPPORTED_DEGREES[0];
  const filteredSubjects = subjects.filter((subject) => subject.degreeId === degreeId && subject.semester === semester);

  const load = () => {
    Promise.all([
      fetch('/api/admin/notes', { headers: authHeaders() }).then((response) => response.json()),
      fetch('/api/admin/subjects', { headers: authHeaders() }).then((response) => response.json())
    ]).then(([noteData, subjectData]) => { setNotes(noteData.notes || []); setSubjects(subjectData.subjects || []); });
  };
  useEffect(() => { load(); }, []);
  useEffect(() => { if (filteredSubjects[0]) setSubjectId(filteredSubjects[0].id); }, [degreeId, semester, subjects]);

  const upload = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!file) return setMessage('Choose a PDF first.');
    const body = new FormData();
    body.append('file', file); body.append('title', title || file.name.replace(/\.pdf$/i, '')); body.append('degree', degree.shortName); body.append('specialization', specialization); body.append('semester', String(semester)); body.append('subjectId', subjectId);
    const response = await fetch('/api/admin/notes/upload', { method: 'POST', headers: authHeaders(), body });
    const data = await response.json();
    if (!response.ok) return setMessage(data.error || 'Upload failed.');
    setMessage('PDF uploaded successfully.'); setFile(null); setTitle(''); if (inputRef.current) inputRef.current.value = ''; load();
  };
  const remove = async (id: string) => { if (!window.confirm('Delete this PDF?')) return; await fetch(`/api/admin/notes/${id}`, { method: 'DELETE', headers: authHeaders() }); load(); };

  return <div className="space-y-5">
    <form onSubmit={upload} className="rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 p-5"><div className="flex flex-col gap-4 lg:flex-row lg:items-center"><button type="button" onClick={() => inputRef.current?.click()} className="flex min-h-24 flex-1 flex-col items-center justify-center rounded-xl bg-white p-4 text-sm font-bold text-indigo-700 shadow-sm"><FileUp className="mb-2 h-6 w-6" />{file ? file.name : 'Choose or drop a PDF up to 50 MB'}<input ref={inputRef} type="file" accept="application/pdf,.pdf" onChange={(event) => setFile(event.target.files?.[0] || null)} className="hidden" /></button><div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2"><input placeholder="PDF title" value={title} onChange={(event) => setTitle(event.target.value)} className="admin-input sm:col-span-2" /><select value={degreeId} onChange={(event) => setDegreeId(event.target.value)} className="admin-input">{SUPPORTED_DEGREES.map((item) => <option key={item.id} value={item.id}>{item.shortName}</option>)}</select><select value={semester} onChange={(event) => setSemester(Number(event.target.value))} className="admin-input">{Array.from({ length: degree.totalSemesters }, (_, index) => index + 1).map((item) => <option key={item} value={item}>Semester {item}</option>)}</select><input placeholder="Specialization" value={specialization} onChange={(event) => setSpecialization(event.target.value)} className="admin-input" /><select value={subjectId} onChange={(event) => setSubjectId(event.target.value)} className="admin-input"><option value="">Select subject</option>{filteredSubjects.map((item) => <option key={item.id} value={item.id}>{item.code} - {item.name}</option>)}</select><button type="submit" className="rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white hover:bg-indigo-700">Upload PDF</button></div></div>{message && <p className="mt-3 text-sm font-semibold text-indigo-700">{message}</p>}</form>
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm"><table className="min-w-[760px] w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500"><tr><th className="p-4">PDF</th><th>Category</th><th>Subject</th><th>Uploaded</th><th className="p-4 text-right">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{notes.map((note) => <tr key={note._id}><td className="p-4"><strong>{note.title}</strong><br /><span className="text-xs text-slate-500">{note.fileSize}</span></td><td>{note.degree} / {note.specialization}</td><td>{subjects.find((subject) => subject.id === note.subjectId)?.name || note.subjectId}</td><td>{new Date(note.uploadedAt).toLocaleDateString()}</td><td className="p-4 text-right"><a href={note.fileUrl} target="_blank" rel="noreferrer" className="mr-2 inline-flex rounded-lg p-2 text-indigo-600 hover:bg-indigo-50"><Eye className="h-4 w-4" /></a><button type="button" onClick={() => void remove(note._id)} className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /></button></td></tr>)}{notes.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-slate-500">No uploaded PDFs yet.</td></tr>}</tbody></table></div>
  </div>;
};
