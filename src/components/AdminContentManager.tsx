import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Code2,
  Edit3,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { CodeExecutionStatusResponse, Problem, TestCase } from '../types';

interface AdminContentManagerProps {
  onChanged?: () => void;
}

const getAuthHeaders = (): HeadersInit => {
  try {
    const token = JSON.parse(localStorage.getItem('smart-study-buddy-user') || '{}').token || '';
    return token
      ? { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
      : { 'Content-Type': 'application/json' };
  } catch {
    return { 'Content-Type': 'application/json' };
  }
};

export const AdminContentManager: React.FC<AdminContentManagerProps> = ({
  onChanged,
}) => {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [sandboxStatus, setSandboxStatus] = useState<CodeExecutionStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('all');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  // Problem modal state
  const [isProblemModalOpen, setIsProblemModalOpen] = useState(false);
  const [editingProblem, setEditingProblem] = useState<Problem | null>(null);
  const [pTitle, setPTitle] = useState('');
  const [pDifficulty, setPDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Easy');
  const [pCategory, setPCategory] = useState('Arrays & Hashing');
  const [pTrack, setPTrack] = useState<'all' | 'btech' | 'bca'>('all');
  const [pDesc, setPDesc] = useState('');
  const [pSampleIn, setPSampleIn] = useState('');
  const [pSampleOut, setPSampleOut] = useState('');
  const [pConstraints, setPConstraints] = useState('');
  const [pHints, setPHints] = useState('');
  const [pTags, setPTags] = useState('');
  const [pTestCases, setPTestCases] = useState<TestCase[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<{ id: string; label: string } | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [probRes, codeStatusRes] = await Promise.all([
        fetch('/api/admin/problems', { headers: getAuthHeaders() }),
        fetch('/api/code/status')
      ]);
      const probData = await probRes.json();
      if (!probRes.ok) throw new Error(probData.error || 'Failed to load coding problems.');
      setProblems(probData.problems || []);
      if (codeStatusRes.ok) {
        setSandboxStatus((await codeStatusRes.json()) as CodeExecutionStatusResponse);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to load coding problems.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const openProblemCreate = () => {
    setEditingProblem(null);
    setPTitle('');
    setPDifficulty('Easy');
    setPCategory('Arrays & Hashing');
    setPTrack('all');
    setPDesc('');
    setPSampleIn('');
    setPSampleOut('');
    setPConstraints('1 <= n <= 10^5');
    setPHints('');
    setPTags('dsa, practice');
    setPTestCases([{ id: `tc-${Date.now()}`, input: '', expectedOutput: '', isHidden: false }]);
    setIsProblemModalOpen(true);
  };

  const openProblemEdit = (p: Problem) => {
    setEditingProblem(p);
    setPTitle(p.title);
    setPDifficulty(p.difficulty);
    setPCategory(p.category);
    setPTrack(p.degreeTrack);
    setPDesc(p.description);
    setPSampleIn(p.sampleInput || '');
    setPSampleOut(p.sampleOutput || '');
    setPConstraints((p.constraints || []).join('\n'));
    setPHints((p.hints || []).join('\n'));
    setPTags((p.tags || []).join(', '));
    setPTestCases(
      Array.isArray(p.testCases) && p.testCases.length > 0
        ? p.testCases
        : [{ id: `tc-${Date.now()}`, input: p.sampleInput || '', expectedOutput: p.sampleOutput || '', isHidden: false }]
    );
    setIsProblemModalOpen(true);
  };

  const saveProblem = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const cleanedCases = pTestCases.filter((tc) => tc.input.trim() && tc.expectedOutput.trim());
      const payload = {
        title: pTitle.trim(),
        difficulty: pDifficulty,
        category: pCategory.trim(),
        degreeTrack: pTrack,
        description: pDesc.trim(),
        sampleInput: pSampleIn,
        sampleOutput: pSampleOut,
        constraints: pConstraints.split('\n').map((s) => s.trim()).filter(Boolean),
        hints: pHints.split('\n').map((s) => s.trim()).filter(Boolean),
        tags: pTags.split(',').map((s) => s.trim()).filter(Boolean),
        testCases: cleanedCases.length > 0 ? cleanedCases : undefined,
      };
      const url = editingProblem ? `/api/admin/problems/${editingProblem.id}` : '/api/admin/problems';
      const method = editingProblem ? 'PUT' : 'POST';
      const res = await fetch(url, { method, headers: getAuthHeaders(), body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save coding problem.');
      setIsProblemModalOpen(false);
      setStatusMsg(editingProblem ? `Updated problem "${pTitle.trim()}".` : `Created problem "${pTitle.trim()}".`);
      await loadData();
      onChanged?.();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to save problem.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setError('');
    try {
      const res = await fetch(`/api/admin/problems/${confirmDelete.id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed.');
      setStatusMsg(`Deleted "${confirmDelete.label}".`);
      setConfirmDelete(null);
      await loadData();
      onChanged?.();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to delete record.');
    }
  };

  const q = searchQuery.trim().toLowerCase();
  const filteredProblems = problems.filter((p) => {
    const matchDiff = filterDifficulty === 'all' || p.difficulty === filterDifficulty;
    const matchSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q);
    return matchDiff && matchSearch;
  });

  const totalPages = Math.max(1, Math.ceil(filteredProblems.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedProblems = filteredProblems.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="space-y-6">
      {/* Execution Provider Admin Diagnostics */}
      {sandboxStatus && (
        <div
          className={`rounded-2xl border p-4 text-xs flex items-start gap-3 ${
            sandboxStatus.available
              ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
              : 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
          }`}
        >
          {sandboxStatus.available ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          )}
          <div className="space-y-1">
            <div className="font-bold">
              Code Execution Service ({sandboxStatus.provider}): {sandboxStatus.available ? 'Online' : 'Unavailable'}
            </div>
            <div>{sandboxStatus.statusMessage}</div>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Code2 className="w-5 h-5 text-indigo-600" />
              Coding Arena Problem Bank ({problems.length})
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Publish, edit, and validate MongoDB-persisted coding problems and hidden judge test cases.
            </p>
          </div>
          <button
            onClick={openProblemCreate}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            Add Coding Problem
          </button>
        </div>

        <div className="mt-5 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search problems by title or category..."
              className="admin-input pl-9"
            />
          </div>
          <select
            value={filterDifficulty}
            onChange={(e) => {
              setFilterDifficulty(e.target.value);
              setPage(1);
            }}
            className="admin-input sm:w-48"
          >
            <option value="all">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>

        {statusMsg && (
          <div className="mt-4 px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-sm flex items-center justify-between">
            <span>{statusMsg}</span>
            <button onClick={() => setStatusMsg('')} className="text-xs font-semibold underline">
              Dismiss
            </button>
          </div>
        )}

        {error && (
          <div className="mt-4 px-4 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-sm">
            {error}
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading coding problems...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Problem</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Difficulty</th>
                  <th className="py-3 px-4">Track</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {pagedProblems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-500">
                      No matching coding problems found.
                    </td>
                  </tr>
                ) : (
                  pagedProblems.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100">
                        {p.title}
                        <p className="text-xs font-normal text-slate-500 line-clamp-1">{p.description}</p>
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{p.category}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            p.difficulty === 'Easy'
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : p.difficulty === 'Medium'
                              ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                              : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                          }`}
                        >
                          {p.difficulty}
                        </span>
                      </td>
                      <td className="py-3 px-4 uppercase text-xs font-semibold text-slate-500">
                        {p.degreeTrack}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                        <button
                          onClick={() => openProblemEdit(p)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/40"
                          title="Edit problem"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setConfirmDelete({ id: p.id, label: p.title })}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                          title="Delete problem"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
            <span>
              Page {safePage} of {totalPages} ({filteredProblems.length} records)
            </span>
            <div className="flex gap-2">
              <button
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Problem Form Modal */}
      {isProblemModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {editingProblem ? 'Edit Coding Problem' : 'Add Coding Problem'}
              </h3>
              <button onClick={() => setIsProblemModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={saveProblem} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Title</label>
                  <input required value={pTitle} onChange={(e) => setPTitle(e.target.value)} className="admin-input" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Category</label>
                  <input required value={pCategory} onChange={(e) => setPCategory(e.target.value)} className="admin-input" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Difficulty</label>
                  <select
                    value={pDifficulty}
                    onChange={(e) => setPDifficulty(e.target.value as 'Easy' | 'Medium' | 'Hard')}
                    className="admin-input"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Degree Track</label>
                  <select
                    value={pTrack}
                    onChange={(e) => setPTrack(e.target.value as 'all' | 'btech' | 'bca')}
                    className="admin-input"
                  >
                    <option value="all">All</option>
                    <option value="btech">B.Tech</option>
                    <option value="bca">BCA</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Problem Statement</label>
                <textarea required rows={3} value={pDesc} onChange={(e) => setPDesc(e.target.value)} className="admin-input" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Sample Input</label>
                  <textarea rows={2} value={pSampleIn} onChange={(e) => setPSampleIn(e.target.value)} className="admin-input font-mono text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Sample Output</label>
                  <textarea rows={2} value={pSampleOut} onChange={(e) => setPSampleOut(e.target.value)} className="admin-input font-mono text-xs" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Constraints (one per line)</label>
                  <textarea rows={2} value={pConstraints} onChange={(e) => setPConstraints(e.target.value)} className="admin-input text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Hints (one per line)</label>
                  <textarea rows={2} value={pHints} onChange={(e) => setPHints(e.target.value)} className="admin-input text-xs" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Tags (comma separated)</label>
                <input value={pTags} onChange={(e) => setPTags(e.target.value)} className="admin-input" />
              </div>

              <div className="space-y-2 border-t border-slate-200 dark:border-slate-800 pt-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                    Judge Test Cases ({pTestCases.length}) — Hidden cases are stripped from student GET APIs
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setPTestCases((prev) => [
                        ...prev,
                        { id: `tc-${Date.now()}-${prev.length + 1}`, input: '', expectedOutput: '', isHidden: true },
                      ])
                    }
                    className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700"
                  >
                    + Add Test Case
                  </button>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {pTestCases.map((tc, idx) => (
                    <div key={tc.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-600 dark:text-slate-300">Case {idx + 1}</span>
                        <div className="flex items-center gap-3">
                          <label className="inline-flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(tc.isHidden)}
                              onChange={(e) =>
                                setPTestCases((prev) =>
                                  prev.map((row, i) => (i === idx ? { ...row, isHidden: e.target.checked } : row))
                                )
                              }
                            />
                            <span>Hidden Judge Case</span>
                          </label>
                          {pTestCases.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setPTestCases((prev) => prev.filter((_, i) => i !== idx))}
                              className="text-rose-600 font-semibold"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          placeholder="Stdin input"
                          value={tc.input}
                          onChange={(e) =>
                            setPTestCases((prev) =>
                              prev.map((row, i) => (i === idx ? { ...row, input: e.target.value } : row))
                            )
                          }
                          className="admin-input font-mono text-xs"
                        />
                        <input
                          placeholder="Expected stdout"
                          value={tc.expectedOutput}
                          onChange={(e) =>
                            setPTestCases((prev) =>
                              prev.map((row, i) => (i === idx ? { ...row, expectedOutput: e.target.value } : row))
                            )
                          }
                          className="admin-input font-mono text-xs"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsProblemModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : 'Save Problem'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-xl">
            <h4 className="text-lg font-bold text-slate-900 dark:text-slate-100">Confirm Deletion</h4>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Permanently remove <span className="font-semibold">{confirmDelete.label}</span> from MongoDB?
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold"
              >
                Delete Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
