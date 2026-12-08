import React, { useState } from 'react';
import { GraduationCap, Mail, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { DegreeId, User as UserType } from '../types';
import { SUPPORTED_DEGREES } from '../data/curriculumData';

const STORAGE_KEY = 'smart-study-buddy-user';
const semesterLabels = ['I', 'II', 'III', 'IV', 'V', 'VI'];

export const StudentLogin: React.FC = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [degreeId, setDegreeId] = useState<DegreeId>('bca');
  const [specializationId, setSpecializationId] = useState('bca-honours');
  const [semester, setSemester] = useState('I');
  const [error, setError] = useState('');

  const degree = SUPPORTED_DEGREES.find((item) => item.id === degreeId) || SUPPORTED_DEGREES[0];

  const handleGoogleSignIn = () => {
    setName('Google Student');
    setEmail('student@studybuddy.edu');
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError('Enter your name and email to continue.');
      return;
    }

    const numericSemester = semesterLabels.indexOf(semester) + 1;
    const user: UserType = {
      id: `student-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      role: 'student',
      degreeId,
      specializationId,
      semester: numericSemester,
      bcaSemester: numericSemester,
      streakDays: 0,
      createdAt: new Date().toISOString()
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    navigate('/dashboard', { replace: true });
  };

  return (
    <main className="flex h-[100dvh] items-center justify-center overflow-hidden bg-slate-950 p-2 sm:p-4">
      <section className="mx-2 w-full max-w-md rounded-3xl border border-slate-200 bg-white p-4 text-slate-900 shadow-2xl sm:mx-auto sm:p-6">
        <div className="mb-4">
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600"><GraduationCap className="h-5 w-5" /></div>
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">Smart Study Buddy</p>
          <h1 className="text-xl font-black tracking-tight">Student portal</h1>
          <p className="mt-1 text-xs text-slate-500">Set up your learning profile to enter the dashboard.</p>
        </div>

        <button type="button" onClick={handleGoogleSignIn} className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-bold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50">
          <span className="font-black text-blue-600">G</span> Continue with Google
        </button>
        <div className="mb-3 flex items-center gap-3 text-[10px] font-bold uppercase tracking-widest text-slate-400"><span className="h-px flex-1 bg-slate-200" />or use email<span className="h-px flex-1 bg-slate-200" /></div>

        {error && <p className="mb-4 rounded-xl bg-rose-50 p-3 text-center text-xs font-semibold text-rose-700">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-2.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Name
            <div className="relative mt-1"><UserRound className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" /><input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Your full name" className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" /></div>
          </label>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Email
            <div className="relative mt-1"><Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" /><input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" /></div>
          </label>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Degree
              <select value={degreeId} onChange={(event) => { const nextId = event.target.value as DegreeId; setDegreeId(nextId); setSpecializationId((SUPPORTED_DEGREES.find((item) => item.id === nextId) || degree).specializations[0].id); }} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-indigo-500">{SUPPORTED_DEGREES.map((item) => <option key={item.id} value={item.id}>{item.shortName}</option>)}</select>
            </label>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Semester
              <select value={semester} onChange={(event) => setSemester(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-indigo-500">{semesterLabels.map((item) => <option key={item} value={item}>Semester {item}</option>)}</select>
            </label>
          </div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Specialization
            <select value={specializationId} onChange={(event) => setSpecializationId(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-indigo-500">{degree.specializations.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
          </label>
          <button type="submit" className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-extrabold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700">Enter Student Dashboard</button>
        </form>
        <button type="button" onClick={() => navigate('/admin/login')} className="mt-3 w-full text-center text-xs font-bold text-slate-500 hover:text-indigo-600">Faculty Admin Portal</button>
      </section>
    </main>
  );
};
