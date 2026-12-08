import React, { useEffect, useState } from 'react';
import { Ban, CheckCircle2, ChevronLeft, ChevronRight, Loader2, Search, Trash2 } from 'lucide-react';
import { Degree, User } from '../types';
import { SUPPORTED_DEGREES } from '../data/curriculumData';

const authHeaders = () => ({
  Authorization: `Bearer ${JSON.parse(localStorage.getItem('smart-study-buddy-user') || '{}').token || ''}`
});

export const AdminStudentsPanel: React.FC = () => {
  const [students, setStudents] = useState<User[]>([]);
  const [degrees, setDegrees] = useState<Degree[]>(SUPPORTED_DEGREES);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [search, setSearch] = useState('');
  const [degreeFilter, setDegreeFilter] = useState('all');
  const [semesterFilter, setSemesterFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const loadStudents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '10',
        degree: degreeFilter,
        status: statusFilter
      });
      if (search.trim()) params.set('search', search.trim());
      if (semesterFilter !== 'all') params.set('semester', semesterFilter);

      const [stuRes, degRes] = await Promise.all([
        fetch(`/api/admin/students?${params.toString()}`, { headers: authHeaders() }),
        fetch('/api/admin/degrees', { headers: authHeaders() })
      ]);
      const [stuData, degData] = await Promise.all([stuRes.json(), degRes.json()]);
      if (!stuRes.ok) throw new Error(stuData.error || 'Failed to load students.');
      setStudents(stuData.students || []);
      setTotal(Number(stuData.total) || 0);
      setTotalPages(Math.max(1, Number(stuData.totalPages) || 1));
      if (Array.isArray(degData.degrees) && degData.degrees.length > 0) setDegrees(degData.degrees);
    } catch (err: any) {
      setMessage({ type: 'err', text: err.message || 'Unable to load students.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadStudents();
  }, [page, degreeFilter, semesterFilter, statusFilter]);

  const handleToggleStatus = async (student: User) => {
    const nextStatus = student.status === 'suspended' ? 'active' : 'suspended';
    if (!window.confirm(`${nextStatus === 'suspended' ? 'Suspend' : 'Activate'} account for ${student.email}?`)) return;
    setMessage(null);
    const res = await fetch(`/api/admin/students/${student.id}/status`, {
      method: 'PATCH',
      headers: { ...authHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus })
    });
    const data = await res.json();
    if (!res.ok) return setMessage({ type: 'err', text: data.error || 'Failed to update status.' });
    setMessage({ type: 'ok', text: `${student.name} is now ${nextStatus}.` });
    void loadStudents();
  };

  const handleDelete = async (student: User) => {
    if (!window.confirm(`Permanently remove student account "${student.email}"?`)) return;
    setMessage(null);
    const res = await fetch(`/api/admin/students/${student.id}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
    const data = await res.json();
    if (!res.ok) return setMessage({ type: 'err', text: data.error || 'Failed to delete student.' });
    setMessage({ type: 'ok', text: `Deleted student ${student.email}.` });
    void loadStudents();
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2 flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search student name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setPage(1);
                  void loadStudents();
                }
              }}
              className="admin-input pl-9"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setPage(1);
              void loadStudents();
            }}
            className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
          >
            Search
          </button>
        </div>

        <select
          value={degreeFilter}
          onChange={(e) => {
            setDegreeFilter(e.target.value);
            setPage(1);
          }}
          className="admin-input"
        >
          <option value="all">All Degrees</option>
          {degrees.map((d) => (
            <option key={d.id} value={d.id}>
              {d.shortName}
            </option>
          ))}
        </select>

        <select
          value={semesterFilter}
          onChange={(e) => {
            setSemesterFilter(e.target.value);
            setPage(1);
          }}
          className="admin-input"
        >
          <option value="all">All Semesters</option>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
            <option key={s} value={String(s)}>
              Semester {s}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="admin-input"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active Only</option>
          <option value="suspended">Suspended Only</option>
        </select>
      </div>

      {message && (
        <div
          className={`rounded-xl border p-3 text-xs font-semibold ${
            message.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300'
              : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300'
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {loading ? (
          <div className="flex items-center justify-center p-10 text-sm text-slate-500">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading student directory...
          </div>
        ) : (
          <table className="min-w-[820px] w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              <tr>
                <th className="p-4">Student</th>
                <th className="p-4">Academic Program</th>
                <th className="p-4">Registered</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Account Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {students.map((student) => {
                const isSuspended = student.status === 'suspended';
                return (
                  <tr key={student.id}>
                    <td className="p-4">
                      <strong className="text-slate-900 dark:text-white">{student.name}</strong>
                      <br />
                      <span className="text-xs text-slate-500">{student.email}</span>
                    </td>
                    <td className="p-4 text-slate-700 dark:text-slate-300">
                      <span className="font-bold uppercase">{student.degreeId}</span> · Sem {student.semester}
                      {student.specializationId && (
                        <span className="block text-xs text-slate-400">{student.specializationId}</span>
                      )}
                    </td>
                    <td className="p-4 text-xs text-slate-500">
                      {student.createdAt ? new Date(student.createdAt).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="p-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                          isSuspended
                            ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                            : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        }`}
                      >
                        {isSuspended ? <Ban className="h-3 w-3" /> : <CheckCircle2 className="h-3 w-3" />}
                        {isSuspended ? 'Suspended' : 'Active'}
                      </span>
                    </td>
                    <td className="p-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => void handleToggleStatus(student)}
                        className={`mr-2 rounded-lg px-3 py-1.5 text-xs font-bold ${
                          isSuspended
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-950/60 dark:text-amber-300'
                        }`}
                      >
                        {isSuspended ? 'Activate' : 'Suspend'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(student)}
                        className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 dark:text-rose-400"
                        title="Delete student"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {students.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500">
                    No student accounts match your filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>
          Page {page} of {totalPages} ({total} registered student{total === 1 ? '' : 's'})
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 font-bold disabled:opacity-40 dark:border-slate-700"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Prev
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 font-bold disabled:opacity-40 dark:border-slate-700"
          >
            Next <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
