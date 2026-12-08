import React, { useEffect, useState } from 'react';
import { Compass, GraduationCap, Layers, Loader2, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { CareerRoadmap, Degree, Semester } from '../types';

const authHeaders = () => ({
  Authorization: `Bearer ${JSON.parse(localStorage.getItem('smart-study-buddy-user') || '{}').token || ''}`
});

interface SemesterRecord extends Semester {
  id: string;
  degreeId: string;
}

export const AdminAcademicManager: React.FC<{ initialTab?: 'degrees' | 'semesters' | 'roadmaps' }> = ({
  initialTab = 'degrees'
}) => {
  const [tab, setTab] = useState<'degrees' | 'semesters' | 'roadmaps'>(initialTab);
  const [degrees, setDegrees] = useState<Degree[]>([]);
  const [semesters, setSemesters] = useState<SemesterRecord[]>([]);
  const [roadmaps, setRoadmaps] = useState<CareerRoadmap[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [degreeFilter, setDegreeFilter] = useState('all');
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Degree form
  const [editingDegId, setEditingDegId] = useState<string | null>(null);
  const [degForm, setDegForm] = useState({
    id: '',
    name: '',
    shortName: '',
    category: 'Undergraduate',
    totalSemesters: 6,
    description: '',
    specializationsText: '' // id:shortName:name lines
  });

  // Semester form
  const [editingSemId, setEditingSemId] = useState<string | null>(null);
  const [semForm, setSemForm] = useState({
    degreeId: 'btech',
    number: 1,
    title: '',
    badge: 'Core',
    description: ''
  });

  // Roadmap form
  const [editingRmId, setEditingRmId] = useState<string | null>(null);
  const [rmForm, setRmForm] = useState({
    title: '',
    role: '',
    degreeId: 'btech',
    estimatedMonths: 6,
    salaryRange: '₹6 - ₹18 LPA',
    demandLevel: 'High' as 'High' | 'Very High' | 'Explosive',
    summary: '',
    keySkills: '',
    milestonesText: '' // milestoneTitle | description per line
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [degRes, semRes, rmRes] = await Promise.all([
        fetch('/api/admin/degrees', { headers: authHeaders() }),
        fetch('/api/admin/semesters', { headers: authHeaders() }),
        fetch('/api/admin/roadmaps', { headers: authHeaders() })
      ]);
      const [degData, semData, rmData] = await Promise.all([degRes.json(), semRes.json(), rmRes.json()]);
      setDegrees(degData.degrees || []);
      setSemesters(semData.semesters || []);
      setRoadmaps(rmData.roadmaps || []);
    } catch {
      setStatusMsg({ type: 'err', text: 'Failed to load academic records.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    void loadAll();
  }, []);

  const parseSpecializations = (text: string) =>
    text
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, i) => {
        const [idPart, shortPart, namePart, descPart] = line.split('|').map((p) => p.trim());
        const shortName = shortPart || idPart || `Spec ${i + 1}`;
        const id = (idPart || shortName).toLowerCase().replace(/[^a-z0-9-]+/g, '-');
        return {
          id,
          shortName,
          name: namePart || shortName,
          description: descPart || `${namePart || shortName} academic track`
        };
      });

  const submitDegree = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const payload = {
      id: degForm.id.trim() || undefined,
      name: degForm.name.trim(),
      shortName: degForm.shortName.trim(),
      category: degForm.category.trim(),
      totalSemesters: Number(degForm.totalSemesters) || 6,
      description: degForm.description.trim(),
      specializations: parseSpecializations(degForm.specializationsText)
    };
    const res = await fetch(editingDegId ? `/api/admin/degrees/${editingDegId}` : '/api/admin/degrees', {
      method: editingDegId ? 'PUT' : 'POST',
      headers: { ...authHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) return setStatusMsg({ type: 'err', text: data.error || 'Failed to save degree.' });
    setStatusMsg({ type: 'ok', text: editingDegId ? 'Degree updated cleanly.' : 'Degree created.' });
    setEditingDegId(null);
    setDegForm({ id: '', name: '', shortName: '', category: 'Undergraduate', totalSemesters: 6, description: '', specializationsText: '' });
    void loadAll();
  };

  const deleteDegree = async (deg: Degree) => {
    if (!window.confirm(`Delete degree "${deg.shortName}"? Linked subjects/students will block deletion.`)) return;
    setStatusMsg(null);
    const res = await fetch(`/api/admin/degrees/${deg.id}`, { method: 'DELETE', headers: authHeaders() });
    const data = await res.json();
    if (!res.ok) return setStatusMsg({ type: 'err', text: data.error || 'Delete failed.' });
    setStatusMsg({ type: 'ok', text: `Degree "${deg.shortName}" deleted.` });
    void loadAll();
  };

  const submitSemester = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const res = await fetch(editingSemId ? `/api/admin/semesters/${editingSemId}` : '/api/admin/semesters', {
      method: editingSemId ? 'PUT' : 'POST',
      headers: { ...authHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(semForm)
    });
    const data = await res.json();
    if (!res.ok) return setStatusMsg({ type: 'err', text: data.error || 'Failed to save semester.' });
    setStatusMsg({ type: 'ok', text: editingSemId ? 'Semester updated.' : 'Semester created.' });
    setEditingSemId(null);
    setSemForm({ degreeId: 'btech', number: 1, title: '', badge: 'Core', description: '' });
    void loadAll();
  };

  const deleteSemester = async (sem: SemesterRecord) => {
    if (!window.confirm(`Delete ${sem.degreeId.toUpperCase()} Semester ${sem.number}?`)) return;
    setStatusMsg(null);
    const res = await fetch(`/api/admin/semesters/${sem.id}`, { method: 'DELETE', headers: authHeaders() });
    const data = await res.json();
    if (!res.ok) return setStatusMsg({ type: 'err', text: data.error || 'Delete failed.' });
    setStatusMsg({ type: 'ok', text: 'Semester deleted.' });
    void loadAll();
  };

  const submitRoadmap = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const milestones = rmForm.milestonesText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((line, i) => {
        const [mTitle, mDesc] = line.split('|').map((s) => s.trim());
        return {
          id: `m-${Date.now()}-${i + 1}`,
          title: mTitle || `Milestone ${i + 1}`,
          description: mDesc || '',
          resources: []
        };
      });

    const res = await fetch(editingRmId ? `/api/admin/roadmaps/${editingRmId}` : '/api/admin/roadmaps', {
      method: editingRmId ? 'PUT' : 'POST',
      headers: { ...authHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...rmForm, milestones })
    });
    const data = await res.json();
    if (!res.ok) return setStatusMsg({ type: 'err', text: data.error || 'Failed to save roadmap.' });
    setStatusMsg({ type: 'ok', text: editingRmId ? 'Career roadmap updated.' : 'Career roadmap created.' });
    setEditingRmId(null);
    setRmForm({ title: '', role: '', degreeId: 'btech', estimatedMonths: 6, salaryRange: '₹6 - ₹18 LPA', demandLevel: 'High', summary: '', keySkills: '', milestonesText: '' });
    void loadAll();
  };

  const deleteRoadmap = async (rm: CareerRoadmap) => {
    if (!window.confirm(`Delete roadmap "${rm.title}"?`)) return;
    const res = await fetch(`/api/admin/roadmaps/${rm.id}`, { method: 'DELETE', headers: authHeaders() });
    const data = await res.json();
    if (!res.ok) return setStatusMsg({ type: 'err', text: data.error || 'Delete failed.' });
    setStatusMsg({ type: 'ok', text: 'Roadmap deleted.' });
    void loadAll();
  };

  const q = search.trim().toLowerCase();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            ['degrees', 'Degrees & Branches', GraduationCap],
            ['semesters', 'Semesters', Layers],
            ['roadmaps', 'Career Roadmaps', Compass]
          ].map(([id, label, Icon]) => {
            const TabIcon = Icon as React.FC<{ className?: string }>;
            return (
              <button
                key={String(id)}
                type="button"
                onClick={() => {
                  setTab(id as typeof tab);
                  setStatusMsg(null);
                }}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                  tab === id
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                <TabIcon className="h-4 w-4" />
                {String(label)}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search academic items..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="admin-input w-56 pl-8"
            />
          </div>
          {tab !== 'degrees' && (
            <select
              value={degreeFilter}
              onChange={(e) => setDegreeFilter(e.target.value)}
              className="admin-input w-40"
            >
              <option value="all">All Degrees</option>
              {degrees.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.shortName}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {statusMsg && (
        <div
          className={`rounded-xl border p-3 text-xs font-semibold ${
            statusMsg.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300'
              : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300'
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white p-10 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading academic catalog...
        </div>
      ) : (
        <>
          {tab === 'degrees' && (
            <div className="space-y-5">
              <form
                onSubmit={submitDegree}
                className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2 lg:grid-cols-4"
              >
                <div className="flex items-center justify-between sm:col-span-2 lg:col-span-4">
                  <h3 className="text-sm font-black">{editingDegId ? 'Edit Degree & Specializations' : 'Add Degree Program'}</h3>
                  {editingDegId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingDegId(null);
                        setDegForm({ id: '', name: '', shortName: '', category: 'Undergraduate', totalSemesters: 6, description: '', specializationsText: '' });
                      }}
                      className="inline-flex items-center gap-1 text-xs font-bold text-slate-500"
                    >
                      <X className="h-3.5 w-3.5" /> Cancel
                    </button>
                  )}
                </div>
                <input
                  required
                  placeholder="Full Degree Name (e.g. Bachelor of Technology)"
                  value={degForm.name}
                  onChange={(e) => setDegForm({ ...degForm, name: e.target.value })}
                  className="admin-input lg:col-span-2"
                />
                <input
                  required
                  placeholder="Short Name (e.g. B.Tech)"
                  value={degForm.shortName}
                  onChange={(e) => setDegForm({ ...degForm, shortName: e.target.value })}
                  className="admin-input"
                />
                <input
                  placeholder="Slug ID (optional, e.g. bsc)"
                  disabled={Boolean(editingDegId)}
                  value={degForm.id}
                  onChange={(e) => setDegForm({ ...degForm, id: e.target.value })}
                  className="admin-input disabled:opacity-50"
                />
                <input
                  placeholder="Category (e.g. Engineering)"
                  value={degForm.category}
                  onChange={(e) => setDegForm({ ...degForm, category: e.target.value })}
                  className="admin-input"
                />
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={degForm.totalSemesters}
                  onChange={(e) => setDegForm({ ...degForm, totalSemesters: Number(e.target.value) })}
                  className="admin-input"
                />
                <input
                  placeholder="Overview description"
                  value={degForm.description}
                  onChange={(e) => setDegForm({ ...degForm, description: e.target.value })}
                  className="admin-input lg:col-span-2"
                />
                <textarea
                  rows={3}
                  placeholder="Specializations (1 per line): id | shortName | fullName | description"
                  value={degForm.specializationsText}
                  onChange={(e) => setDegForm({ ...degForm, specializationsText: e.target.value })}
                  className="admin-input font-mono text-xs sm:col-span-2 lg:col-span-4"
                />
                <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 sm:col-span-2 lg:col-span-4">
                  <Plus className="h-4 w-4" />
                  {editingDegId ? 'Update Degree Program' : 'Create Degree Program'}
                </button>
              </form>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {degrees
                  .filter((d) => !q || d.name.toLowerCase().includes(q) || d.shortName.toLowerCase().includes(q))
                  .map((deg) => (
                    <div key={deg.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                            {deg.id.toUpperCase()} · {deg.totalSemesters} Semesters
                          </span>
                          <h4 className="mt-1 font-black text-slate-900 dark:text-white">{deg.name}</h4>
                          <p className="text-xs text-slate-500">{deg.category}</p>
                        </div>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingDegId(deg.id);
                              setDegForm({
                                id: deg.id,
                                name: deg.name,
                                shortName: deg.shortName,
                                category: deg.category,
                                totalSemesters: deg.totalSemesters,
                                description: deg.description || '',
                                specializationsText: (deg.specializations || [])
                                  .map((s) => `${s.id} | ${s.shortName} | ${s.name} | ${s.description || ''}`)
                                  .join('\n')
                              });
                            }}
                            className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400"
                            title="Edit degree"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteDegree(deg)}
                            className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 dark:text-rose-400"
                            title="Delete degree"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {(deg.specializations || []).map((spec) => (
                          <span key={spec.id} className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {spec.shortName}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {tab === 'semesters' && (
            <div className="space-y-5">
              <form
                onSubmit={submitSemester}
                className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2 lg:grid-cols-4"
              >
                <div className="flex items-center justify-between sm:col-span-2 lg:col-span-4">
                  <h3 className="text-sm font-black">{editingSemId ? 'Edit Semester Structure' : 'Add Semester Configuration'}</h3>
                  {editingSemId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSemId(null);
                        setSemForm({ degreeId: 'btech', number: 1, title: '', badge: 'Core', description: '' });
                      }}
                      className="text-xs font-bold text-slate-500"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
                <select
                  disabled={Boolean(editingSemId)}
                  value={semForm.degreeId}
                  onChange={(e) => setSemForm({ ...semForm, degreeId: e.target.value })}
                  className="admin-input disabled:opacity-50"
                >
                  {degrees.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.shortName}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  max={10}
                  disabled={Boolean(editingSemId)}
                  value={semForm.number}
                  onChange={(e) => setSemForm({ ...semForm, number: Number(e.target.value) })}
                  className="admin-input disabled:opacity-50"
                />
                <input
                  required
                  placeholder="Semester Title"
                  value={semForm.title}
                  onChange={(e) => setSemForm({ ...semForm, title: e.target.value })}
                  className="admin-input"
                />
                <input
                  placeholder="Stage Badge (e.g. Foundation / Core / Honours)"
                  value={semForm.badge}
                  onChange={(e) => setSemForm({ ...semForm, badge: e.target.value })}
                  className="admin-input"
                />
                <input
                  placeholder="Semester curriculum overview description"
                  value={semForm.description}
                  onChange={(e) => setSemForm({ ...semForm, description: e.target.value })}
                  className="admin-input sm:col-span-2 lg:col-span-3"
                />
                <button type="submit" className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700">
                  {editingSemId ? 'Update Semester' : 'Save Semester'}
                </button>
              </form>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <table className="min-w-[700px] w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    <tr>
                      <th className="p-4">Program</th>
                      <th className="p-4">Sem</th>
                      <th className="p-4">Title & Badge</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {semesters
                      .filter((s) => (degreeFilter === 'all' || s.degreeId === degreeFilter) && (!q || s.title.toLowerCase().includes(q) || s.degreeId.toLowerCase().includes(q)))
                      .map((sem) => (
                        <tr key={sem.id}>
                          <td className="p-4 font-bold uppercase text-indigo-600 dark:text-indigo-400">{sem.degreeId}</td>
                          <td className="p-4 font-bold">Sem {sem.number}</td>
                          <td className="p-4">
                            <strong>{sem.title}</strong>
                            <span className="ml-2 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                              {sem.badge}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingSemId(sem.id);
                                setSemForm({
                                  degreeId: sem.degreeId,
                                  number: sem.number,
                                  title: sem.title,
                                  badge: sem.badge || 'Core',
                                  description: sem.description || ''
                                });
                              }}
                              className="mr-1 rounded-lg p-2 text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void deleteSemester(sem)}
                              className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 dark:text-rose-400"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'roadmaps' && (
            <div className="space-y-5">
              <form
                onSubmit={submitRoadmap}
                className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2 lg:grid-cols-3"
              >
                <div className="flex items-center justify-between sm:col-span-2 lg:col-span-3">
                  <h3 className="text-sm font-black">{editingRmId ? 'Edit Career Roadmap' : 'Add Career Roadmap'}</h3>
                  {editingRmId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingRmId(null);
                        setRmForm({ title: '', role: '', degreeId: 'btech', estimatedMonths: 6, salaryRange: '₹6 - ₹18 LPA', demandLevel: 'High', summary: '', keySkills: '', milestonesText: '' });
                      }}
                      className="text-xs font-bold text-slate-500"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
                <input
                  required
                  placeholder="Roadmap Title"
                  value={rmForm.title}
                  onChange={(e) => setRmForm({ ...rmForm, title: e.target.value })}
                  className="admin-input"
                />
                <input
                  required
                  placeholder="Target Role (e.g. AI Systems Engineer)"
                  value={rmForm.role}
                  onChange={(e) => setRmForm({ ...rmForm, role: e.target.value })}
                  className="admin-input"
                />
                <select
                  value={rmForm.degreeId}
                  onChange={(e) => setRmForm({ ...rmForm, degreeId: e.target.value })}
                  className="admin-input"
                >
                  <option value="all">All Degrees</option>
                  {degrees.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.shortName}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  max={48}
                  placeholder="Months"
                  value={rmForm.estimatedMonths}
                  onChange={(e) => setRmForm({ ...rmForm, estimatedMonths: Number(e.target.value) })}
                  className="admin-input"
                />
                <input
                  placeholder="Salary Range"
                  value={rmForm.salaryRange}
                  onChange={(e) => setRmForm({ ...rmForm, salaryRange: e.target.value })}
                  className="admin-input"
                />
                <select
                  value={rmForm.demandLevel}
                  onChange={(e) => setRmForm({ ...rmForm, demandLevel: e.target.value as 'High' | 'Very High' | 'Explosive' })}
                  className="admin-input"
                >
                  <option value="High">High Demand</option>
                  <option value="Very High">Very High Demand</option>
                  <option value="Explosive">Explosive Demand</option>
                </select>
                <input
                  placeholder="Key Skills (comma separated)"
                  value={rmForm.keySkills}
                  onChange={(e) => setRmForm({ ...rmForm, keySkills: e.target.value })}
                  className="admin-input sm:col-span-2 lg:col-span-3"
                />
                <input
                  required
                  placeholder="Roadmap summary"
                  value={rmForm.summary}
                  onChange={(e) => setRmForm({ ...rmForm, summary: e.target.value })}
                  className="admin-input sm:col-span-2 lg:col-span-3"
                />
                <textarea
                  rows={3}
                  placeholder="Milestones (1 per line): Milestone Title | Milestone Description"
                  value={rmForm.milestonesText}
                  onChange={(e) => setRmForm({ ...rmForm, milestonesText: e.target.value })}
                  className="admin-input font-mono text-xs sm:col-span-2 lg:col-span-3"
                />
                <button type="submit" className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 sm:col-span-2 lg:col-span-3">
                  {editingRmId ? 'Update Roadmap' : 'Save Roadmap'}
                </button>
              </form>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {roadmaps
                  .filter((r) => (degreeFilter === 'all' || !r.degreeId || r.degreeId === degreeFilter) && (!q || r.title.toLowerCase().includes(q) || r.role.toLowerCase().includes(q)))
                  .map((rm) => (
                    <div key={rm.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="rounded bg-indigo-50 px-2 py-0.5 text-[10px] font-bold uppercase text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                            {rm.degreeId || 'All Degrees'} · {rm.estimatedMonths} mos
                          </span>
                          <h4 className="mt-1 font-black text-slate-900 dark:text-white">{rm.title}</h4>
                          <p className="text-xs text-slate-500">{rm.role} · {(rm.milestones || []).length} milestones</p>
                        </div>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingRmId(rm.id);
                              setRmForm({
                                title: rm.title,
                                role: rm.role,
                                degreeId: rm.degreeId || 'all',
                                estimatedMonths: rm.estimatedMonths,
                                salaryRange: rm.salaryRange,
                                demandLevel: rm.demandLevel,
                                summary: rm.summary,
                                keySkills: (rm.keySkills || []).join(', '),
                                milestonesText: (rm.milestones || []).map((m) => `${m.title} | ${m.description}`).join('\n')
                              });
                            }}
                            className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteRoadmap(rm)}
                            className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 dark:text-rose-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
