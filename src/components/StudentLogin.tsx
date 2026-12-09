import React, { useState } from 'react';
import { GraduationCap, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { DegreeId, User as UserType } from '../types';
import { DEGREE_SEMESTERS, SUPPORTED_DEGREES } from '../data/degreeCatalog';

const STORAGE_KEY = 'smart-study-buddy-user';

export const StudentLogin: React.FC = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [degreeId, setDegreeId] = useState<DegreeId>('btech');
  const [specializationId, setSpecializationId] = useState(SUPPORTED_DEGREES[0].specializations[0].id);
  const [semester, setSemester] = useState<number>(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const degree = SUPPORTED_DEGREES.find((item) => item.id === degreeId) || SUPPORTED_DEGREES[0];
  const degreeSemesters = DEGREE_SEMESTERS[degree.id] || [];
  const semesterOptions = Array.from({ length: degree.totalSemesters }, (_, index) => {
    const semNum = index + 1;
    const semInfo = degreeSemesters.find((s) => s.number === semNum);
    return {
      number: semNum,
      label: semInfo ? `Semester ${semNum} — ${semInfo.badge}` : `Semester ${semNum}`
    };
  });

  const handleDegreeChange = (nextId: DegreeId) => {
    setDegreeId(nextId);
    const nextDegree = SUPPORTED_DEGREES.find((item) => item.id === nextId) || SUPPORTED_DEGREES[0];
    setSpecializationId(nextDegree.specializations[0].id);
    if (semester > nextDegree.totalSemesters) {
      setSemester(nextDegree.totalSemesters);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Enter your email and password to continue.');
      return;
    }

    if (mode === 'register') {
      if (!name.trim()) {
        setError('Enter your full name to create an account.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }
    }

    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        mode === 'login'
          ? { email: email.trim(), password }
          : {
              name: name.trim(),
              email: email.trim(),
              password,
              degreeId,
              specializationId,
              semester
            };

      let response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      // Handle Render Free cold-start / brief DB wakeup transparently with 1 short automatic retry
      if (response.status === 503) {
        setError('Server is waking up... retrying connection automatically.');
        await new Promise((r) => setTimeout(r, 1800));
        response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        setError('');
      }

      const responseText = await response.text();
      let data: { user?: UserType; error?: string } = {};
      try {
        data = responseText ? (JSON.parse(responseText) as { user?: UserType; error?: string }) : {};
      } catch {
        throw new Error(`Authentication service returned an invalid response (${response.status}).`);
      }

      if (!response.ok || !data.user?.token) {
        throw new Error(data.error || (mode === 'login' ? 'Sign in failed.' : 'Registration failed.'));
      }

      localStorage.setItem(STORAGE_KEY, JSON.stringify(data.user));
      navigate('/dashboard', { replace: true });
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-[100dvh] items-center justify-center overflow-y-auto bg-slate-950 p-3 sm:p-4">
      <section className="mx-2 w-full max-w-md rounded-3xl border border-slate-200 bg-white p-5 text-slate-900 shadow-2xl sm:mx-auto sm:p-6">
        <div className="mb-4">
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
            <GraduationCap className="h-5 w-5" />
          </div>
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">Smart Study Buddy</p>
          <h1 className="text-xl font-black tracking-tight">Student portal</h1>
          <p className="mt-1 text-xs text-slate-500">
            {mode === 'login'
              ? 'Sign in with your student credentials to enter the dashboard.'
              : 'Create your student account with your degree and semester.'}
          </p>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`rounded-lg py-2 transition ${
              mode === 'login' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`rounded-lg py-2 transition ${
              mode === 'register' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Create Account
          </button>
        </div>

        {error && <p className="mb-4 rounded-xl bg-rose-50 p-3 text-center text-xs font-semibold text-rose-700">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'register' && (
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Name
              <div className="relative mt-1">
                <UserRound className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Your full name"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </label>
          )}

          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
            Email
            <div className="relative mt-1">
              <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="student@studybuddy.edu"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </label>

          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
            Password
            <div className="relative mt-1">
              <LockKeyhole className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                minLength={mode === 'register' ? 6 : undefined}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={mode === 'register' ? 'Minimum 6 characters' : 'Enter your password'}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </label>

          {mode === 'register' && (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Degree
                  <select
                    value={degreeId}
                    onChange={(event) => handleDegreeChange(event.target.value as DegreeId)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                  >
                    {SUPPORTED_DEGREES.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.shortName}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Semester
                  <select
                    value={semester}
                    onChange={(event) => setSemester(Number(event.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                  >
                    {semesterOptions.map((item) => (
                      <option key={item.number} value={item.number}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Specialization
                <select
                  value={specializationId}
                  onChange={(event) => setSpecializationId(event.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                >
                  {degree.specializations.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-extrabold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading
              ? mode === 'login'
                ? 'Signing in...'
                : 'Creating account...'
              : mode === 'login'
                ? 'Enter Student Dashboard'
                : 'Create Account & Enter Dashboard'}
          </button>
        </form>

        <button
          type="button"
          onClick={() => navigate('/admin/login')}
          className="mt-3 w-full text-center text-xs font-bold text-slate-500 hover:text-indigo-600"
        >
          Faculty Admin Portal
        </button>
      </section>
    </main>
  );
};
