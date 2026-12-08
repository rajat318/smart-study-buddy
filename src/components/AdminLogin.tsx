import React, { useState } from 'react';
import { LockKeyhole, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const STORAGE_KEY = 'smart-study-buddy-user';

export const AdminLogin: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/auth/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const responseText = await response.text();
      let data: { user?: unknown; error?: string } = {};
      try {
        data = responseText ? JSON.parse(responseText) as { user?: unknown; error?: string } : {};
      } catch {
        throw new Error(`Admin service returned an invalid response (${response.status}).`);
      }
      if (!response.ok) throw new Error(data.error || 'Admin login failed.');
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data.user));
      navigate('/admin/dashboard', { replace: true });
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Admin login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex h-[100dvh] items-center justify-center overflow-hidden bg-slate-950 p-2 sm:p-4">
      <section className="mx-2 w-full max-w-md rounded-3xl border border-emerald-200 bg-white p-4 text-slate-900 shadow-2xl sm:mx-auto sm:p-6">
        <div className="mb-5"><div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700"><ShieldCheck className="h-5 w-5" /></div><p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Smart Study Buddy</p><h1 className="text-xl font-black tracking-tight">Admin portal</h1><p className="mt-1 text-xs text-slate-500">Authorized faculty access only.</p></div>
        {error && <p className="mb-4 rounded-xl bg-rose-50 p-3 text-center text-xs font-semibold text-rose-700">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Admin Email<input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="admin@studybuddy.edu" className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" /></label>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Secure Master Password<div className="relative mt-1"><LockKeyhole className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" /><input type="password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter master password" className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" /></div></label>
          <button type="submit" disabled={loading} className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-extrabold text-white transition hover:bg-emerald-700 disabled:opacity-60">{loading ? 'Verifying...' : 'Enter Admin Dashboard'}</button>
        </form>
        <button type="button" onClick={() => navigate('/login')} className="mt-3 w-full text-center text-xs font-bold text-slate-500 hover:text-emerald-700">Back to Student Portal</button>
      </section>
    </main>
  );
};
