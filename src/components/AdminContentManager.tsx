import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  Code2,
  Edit3,
  ExternalLink,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { InternshipCategory, InternshipOpportunity, InternshipSourcePlatform, Problem, TestCase } from '../types';

type ManagerTab = 'problems' | 'internships';

interface AdminContentManagerProps {
  defaultTab?: ManagerTab;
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
  defaultTab = 'problems',
  onChanged,
}) => {
  const [tab, setTab] = useState<ManagerTab>(defaultTab);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [internships, setInternships] = useState<InternshipOpportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDifficultyOrTrack, setFilterDifficultyOrTrack] = useState('all');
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

  // Internship modal state
  const [isInternshipModalOpen, setIsInternshipModalOpen] = useState(false);
  const [editingInternship, setEditingInternship] = useState<InternshipOpportunity | null>(null);
  const [iTitle, setITitle] = useState('');
  const [iCompany, setICompany] = useState('');
  const [iCategory, setICategory] = useState<InternshipCategory>('all');
  const [iLocation, setILocation] = useState('Remote');
  const [iType, setIType] = useState('Internship');
  const [iWorkMode, setIWorkMode] = useState<'Remote' | 'Hybrid' | 'On-site'>('Remote');
  const [iIsPaid, setIIsPaid] = useState(true);
  const [iStipend, setIStipend] = useState('₹15,000/month');
  const [iDuration, setIDuration] = useState('3 Months');
  const [iDeadline, setIDeadline] = useState('2026-12-31');
  const [iApplyUrl, setIApplyUrl] = useState('https://');
  const [iPlatform, setIPlatform] = useState<InternshipSourcePlatform>('Direct Portal');
  const [iEligibility, setIEligibility] = useState('');
  const [iRequirements, setIRequirements] = useState('');
  const [iIsSample, setIIsSample] = useState(false);
  const [iDesc, setIDesc] = useState('');
  const [iTags, setITags] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<{ kind: ManagerTab; id: string; label: string } | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [probRes, intRes] = await Promise.all([
        fetch('/api/admin/problems', { headers: getAuthHeaders() }),
        fetch('/api/admin/internships', { headers: getAuthHeaders() }),
      ]);
      const probData = await probRes.json();
      const intData = await intRes.json();
      if (!probRes.ok) throw new Error(probData.error || 'Failed to load coding problems.');
      if (!intRes.ok) throw new Error(intData.error || 'Failed to load internships.');
      setProblems(probData.problems || []);
      setInternships(intData.internships || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to load content.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    setPage(1);
    setFilterDifficultyOrTrack('all');
    setSearchQuery('');
  }, [tab]);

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

  const openInternshipCreate = () => {
    setEditingInternship(null);
    setITitle('');
    setICompany('');
    setICategory('all');
    setILocation('Remote');
    setIType('Internship');
    setIWorkMode('Remote');
    setIIsPaid(true);
    setIStipend('₹15,000/month');
    setIDuration('3 Months');
    setIDeadline('2026-12-31');
    setIApplyUrl('https://');
    setIPlatform('Direct Portal');
    setIEligibility('');
    setIRequirements('');
    setIIsSample(false);
    setIDesc('');
    setITags('');
    setIsInternshipModalOpen(true);
  };

  const openInternshipEdit = (item: InternshipOpportunity) => {
    setEditingInternship(item);
    setITitle(item.title);
    setICompany(item.company);
    setICategory(item.degreeCategory);
    setILocation(item.location);
    setIType(item.type);
    setIWorkMode(item.workMode || 'Hybrid');
    setIIsPaid(typeof item.isPaid === 'boolean' ? item.isPaid : !item.stipend.toLowerCase().includes('unpaid'));
    setIStipend(item.stipend);
    setIDuration(item.duration);
    setIDeadline(item.deadline);
    setIApplyUrl(item.applyUrl);
    setIPlatform(item.sourcePlatform);
    setIEligibility(item.eligibility || '');
    setIRequirements((item.requirements || []).join('\n'));
    setIIsSample(Boolean(item.isSample));
    setIDesc(item.description);
    setITags((item.tags || []).join(', '));
    setIsInternshipModalOpen(true);
  };

  const saveInternship = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const payload = {
        title: iTitle.trim(),
        company: iCompany.trim(),
        degreeCategory: iCategory,
        location: iLocation.trim(),
        type: iType.trim(),
        workMode: iWorkMode,
        isPaid: iIsPaid,
        stipend: iStipend.trim(),
        duration: iDuration.trim(),
        deadline: iDeadline.trim(),
        applyUrl: iApplyUrl.trim(),
        sourcePlatform: iPlatform,
        eligibility: iEligibility.trim(),
        requirements: iRequirements.split('\n').map((s) => s.trim()).filter(Boolean),
        isSample: iIsSample,
        description: iDesc.trim(),
        tags: iTags.split(',').map((s) => s.trim()).filter(Boolean),
      };
      const url = editingInternship
        ? `/api/admin/internships/${editingInternship.id}`
        : '/api/admin/internships';
      const method = editingInternship ? 'PUT' : 'POST';
      const res = await fetch(url, { method, headers: getAuthHeaders(), body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save internship.');
      setIsInternshipModalOpen(false);
      setStatusMsg(editingInternship ? `Updated internship "${iTitle.trim()}".` : `Created internship "${iTitle.trim()}".`);
      await loadData();
      onChanged?.();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to save internship.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setError('');
    try {
      const endpoint =
        confirmDelete.kind === 'problems'
          ? `/api/admin/problems/${confirmDelete.id}`
          : `/api/admin/internships/${confirmDelete.id}`;
      const res = await fetch(endpoint, { method: 'DELETE', headers: getAuthHeaders() });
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
    const matchDiff = filterDifficultyOrTrack === 'all' || p.difficulty === filterDifficultyOrTrack;
    const matchSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q);
    return matchDiff && matchSearch;
  });

  const filteredInternships = internships.filter((item) => {
    const matchCat = filterDifficultyOrTrack === 'all' || item.degreeCategory === filterDifficultyOrTrack;
    const matchSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.company.toLowerCase().includes(q) ||
      item.location.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const totalItems = tab === 'problems' ? filteredProblems.length : filteredInternships.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedProblems = filteredProblems.slice((safePage - 1) * pageSize, safePage * pageSize);
  const pagedInternships = filteredInternships.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Coding Arena & Internship Opportunities
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Publish, edit, and validate MongoDB-persisted coding problems and verified internship listings.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setTab('problems')}
              className={`px-3.5 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-colors ${
                tab === 'problems'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Code2 className="w-4 h-4" />
              Coding Problems ({problems.length})
            </button>
            <button
              onClick={() => setTab('internships')}
              className={`px-3.5 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-colors ${
                tab === 'internships'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Briefcase className="w-4 h-4" />
              Internships ({internships.length})
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex flex-1 flex-col sm:flex-row gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder={
                  tab === 'problems' ? 'Search problems by title or category...' : 'Search by role, company, or location...'
                }
                className="admin-input pl-9"
              />
            </div>
            <select
              value={filterDifficultyOrTrack}
              onChange={(e) => {
                setFilterDifficultyOrTrack(e.target.value);
                setPage(1);
              }}
              className="admin-input sm:w-48"
            >
              {tab === 'problems' ? (
                <>
                  <option value="all">All Difficulties</option>
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </>
              ) : (
                <>
                  <option value="all">All Degree Tracks</option>
                  <option value="btech">B.Tech</option>
                  <option value="bca">BCA</option>
                  <option value="law">LLB / Law</option>
                  <option value="multimedia">Multimedia</option>
                </>
              )}
            </select>
          </div>
          <button
            onClick={tab === 'problems' ? openProblemCreate : openInternshipCreate}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            {tab === 'problems' ? 'Add Coding Problem' : 'Add Internship'}
          </button>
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
          <div className="p-10 text-center text-sm text-slate-500">Loading records...</div>
        ) : tab === 'problems' ? (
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
                          onClick={() => setConfirmDelete({ kind: 'problems', id: p.id, label: p.title })}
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
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Role & Company</th>
                  <th className="py-3 px-4">Track</th>
                  <th className="py-3 px-4">Stipend & Duration</th>
                  <th className="py-3 px-4">Portal</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {pagedInternships.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-500">
                      No matching internships found.
                    </td>
                  </tr>
                ) : (
                  pagedInternships.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">{item.title}</div>
                        <div className="text-xs text-slate-500">
                          {item.company} • {item.location}
                        </div>
                      </td>
                      <td className="py-3 px-4 uppercase text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                        {item.degreeCategory}
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                        {item.stipend} • {item.duration}
                      </td>
                      <td className="py-3 px-4">
                        <a
                          href={item.applyUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
                        >
                          {item.sourcePlatform}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                        <button
                          onClick={() => openInternshipEdit(item)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/40"
                          title="Edit internship"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() =>
                            setConfirmDelete({ kind: 'internships', id: item.id, label: `${item.title} (${item.company})` })
                          }
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                          title="Delete internship"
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
              Page {safePage} of {totalPages} ({totalItems} records)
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

              {/* Judge Test Cases Editor */}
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

      {/* Internship Form Modal */}
      {isInternshipModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {editingInternship ? 'Edit Internship Opportunity' : 'Add Internship Opportunity'}
              </h3>
              <button onClick={() => setIsInternshipModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={saveInternship} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Role Title</label>
                  <input required value={iTitle} onChange={(e) => setITitle(e.target.value)} className="admin-input" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Company / Organization</label>
                  <input required value={iCompany} onChange={(e) => setICompany(e.target.value)} className="admin-input" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Degree Category</label>
                  <select
                    value={iCategory}
                    onChange={(e) => setICategory(e.target.value as InternshipCategory)}
                    className="admin-input"
                  >
                    <option value="all">All Programs</option>
                    <option value="btech">B.Tech</option>
                    <option value="bca">BCA</option>
                    <option value="law">LLB / Law</option>
                    <option value="multimedia">Multimedia</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Source Platform</label>
                  <select
                    value={iPlatform}
                    onChange={(e) => setIPlatform(e.target.value as InternshipSourcePlatform)}
                    className="admin-input"
                  >
                    <option value="Direct Portal">Direct Portal</option>
                    <option value="AICTE">AICTE</option>
                    <option value="Internshala">Internshala</option>
                    <option value="LinkedIn">LinkedIn</option>
                    <option value="Lawctopus">Lawctopus</option>
                    <option value="AngelList">AngelList</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Location</label>
                  <input required value={iLocation} onChange={(e) => setILocation(e.target.value)} className="admin-input" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Work Mode</label>
                  <select
                    value={iWorkMode}
                    onChange={(e) => setIWorkMode(e.target.value as 'Remote' | 'Hybrid' | 'On-site')}
                    className="admin-input"
                  >
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="On-site">On-site</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Role Type</label>
                  <input required value={iType} onChange={(e) => setIType(e.target.value)} className="admin-input" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Stipend</label>
                  <input required value={iStipend} onChange={(e) => setIStipend(e.target.value)} className="admin-input" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Duration</label>
                  <input required value={iDuration} onChange={(e) => setIDuration(e.target.value)} className="admin-input" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Deadline (YYYY-MM-DD)</label>
                  <input required value={iDeadline} onChange={(e) => setIDeadline(e.target.value)} className="admin-input" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Apply URL (https://...)</label>
                  <input required type="url" value={iApplyUrl} onChange={(e) => setIApplyUrl(e.target.value)} className="admin-input" />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-6 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={iIsPaid} onChange={(e) => setIIsPaid(e.target.checked)} />
                  <span>Paid Stipend Opportunity</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={iIsSample} onChange={(e) => setIIsSample(e.target.checked)} />
                  <span>Mark as Illustrative Sample Listing</span>
                </label>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Eligibility Criteria</label>
                <input
                  value={iEligibility}
                  onChange={(e) => setIEligibility(e.target.value)}
                  placeholder="e.g. Pursuing B.Tech / BCA Sem 4-8 with Git portfolio"
                  className="admin-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Requirements (one per line)</label>
                <textarea rows={2} value={iRequirements} onChange={(e) => setIRequirements(e.target.value)} className="admin-input text-xs" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Description</label>
                <textarea required rows={3} value={iDesc} onChange={(e) => setIDesc(e.target.value)} className="admin-input" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Tags (comma separated)</label>
                <input value={iTags} onChange={(e) => setITags(e.target.value)} className="admin-input" />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsInternshipModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : 'Save Internship'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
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
