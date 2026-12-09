import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, FileUp, Loader2, ShieldCheck, X } from 'lucide-react';
import { SUPPORTED_DEGREES } from '../data/curriculumData';
import { Degree, DegreeId, PyqContribution, PyqExamType, Subject } from '../types';

interface PyqContributeModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDegree: Degree;
  activeSemester: number;
  initialSubjects: Subject[];
  editingContribution?: PyqContribution | null;
  onSuccess: (contribution: PyqContribution) => void;
}

const EXAM_TYPES: PyqExamType[] = ['End-Sem', 'Mid-Sem', 'Supplementary', 'Internal', 'Practical'];

export const PyqContributeModal: React.FC<PyqContributeModalProps> = ({
  isOpen,
  onClose,
  selectedDegree,
  activeSemester,
  initialSubjects,
  editingContribution,
  onSuccess
}) => {
  const storedUser = (() => {
    try {
      return JSON.parse(localStorage.getItem('smart-study-buddy-user') || '{}');
    } catch {
      return {};
    }
  })();

  const [universityName, setUniversityName] = useState(storedUser.college || '');
  const [degreeId, setDegreeId] = useState<DegreeId>(selectedDegree.id || 'btech');
  const [specializationId, setSpecializationId] = useState(storedUser.specializationId || 'all');
  const [semester, setSemester] = useState<number>(activeSemester || 1);
  const [subjectId, setSubjectId] = useState<string>('');
  const [subjectName, setSubjectName] = useState<string>('');
  const [subjectCode, setSubjectCode] = useState<string>('');
  const [examYear, setExamYear] = useState<number>(new Date().getFullYear() - 1);
  const [examType, setExamType] = useState<PyqExamType>('End-Sem');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [permissionConfirmed, setPermissionConfirmed] = useState(false);
  const [shareAttributionConsent, setShareAttributionConsent] = useState(false);
  const [file, setFile] = useState<File | null>(null);

  const [availableSubjects, setAvailableSubjects] = useState<Subject[]>(initialSubjects);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [resultBanner, setResultBanner] = useState<{ status: string; message: string } | null>(null);

  const activeDegreeObj = SUPPORTED_DEGREES.find((d) => d.id === degreeId) || SUPPORTED_DEGREES[0];
  const filteredSubjects = availableSubjects.filter(
    (s) => s.degreeId === degreeId && s.semester === semester
  );

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setResultBanner(null);
    if (editingContribution) {
      setUniversityName(editingContribution.universityName || storedUser.college || '');
      setDegreeId(editingContribution.degreeId);
      setSpecializationId(editingContribution.specializationId || 'all');
      setSemester(editingContribution.semester);
      setSubjectId(editingContribution.subjectId || '');
      setSubjectName(editingContribution.subjectName || '');
      setSubjectCode(editingContribution.subjectCode || '');
      setExamYear(editingContribution.examYear);
      setExamType(editingContribution.examType);
      setTitle(editingContribution.title);
      setDescription(editingContribution.description || '');
      setPermissionConfirmed(true);
      setShareAttributionConsent(Boolean(editingContribution.shareAttributionConsent));
      setFile(null);
    } else {
      setUniversityName(storedUser.college || '');
      setDegreeId(selectedDegree.id);
      setSpecializationId(storedUser.specializationId || 'all');
      setSemester(activeSemester || 1);
      setSubjectId('');
      setSubjectName('');
      setSubjectCode('');
      setExamYear(new Date().getFullYear() - 1);
      setExamType('End-Sem');
      setTitle('');
      setDescription('');
      setPermissionConfirmed(false);
      setShareAttributionConsent(false);
      setFile(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, editingContribution?.id]);

  useEffect(() => {
    if (!isOpen) return;
    fetch(`/api/curriculum/subjects?degree=${degreeId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data?.subjects) && data.subjects.length > 0) {
          setAvailableSubjects(data.subjects);
        }
      })
      .catch(() => {});
  }, [degreeId, isOpen]);

  const handleSelectCurriculumSuggestion = (selectedId: string) => {
    setSubjectId(selectedId);
    const found = filteredSubjects.find((s) => s.id === selectedId);
    if (found) {
      setSubjectName(found.name);
      setSubjectCode(found.code || '');
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResultBanner(null);

    if (!storedUser.token) {
      setError('Please sign in with your student account to contribute question papers.');
      return;
    }
    if (!permissionConfirmed) {
      setError('Please confirm that you have permission to share this question paper.');
      return;
    }
    if (!editingContribution && !file) {
      setError('Please attach a valid PDF question paper file.');
      return;
    }
    if (!universityName.trim()) {
      setError('Please enter your university or institution name.');
      return;
    }
    if (subjectName.trim().length < 2) {
      setError('Please enter the subject name (or pick a curriculum suggestion).');
      return;
    }

    setSubmitting(true);
    try {
      const form = new FormData();
      if (file) form.append('file', file);
      form.append('universityName', universityName.trim());
      form.append('degreeId', degreeId);
      form.append('specializationId', specializationId || 'all');
      form.append('semester', String(semester));
      if (subjectId) form.append('subjectId', subjectId);
      form.append('subjectName', subjectName.trim());
      if (subjectCode.trim()) form.append('subjectCode', subjectCode.trim());
      form.append('examYear', String(examYear));
      form.append('examType', examType);
      if (title.trim()) form.append('title', title.trim());
      if (description.trim()) form.append('description', description.trim());
      form.append('permissionConfirmed', String(permissionConfirmed));
      form.append('shareAttributionConsent', String(shareAttributionConsent));

      const endpoint = editingContribution
        ? `/api/pyq-contributions/${editingContribution.id}`
        : '/api/pyqs/contribute';
      const method = editingContribution ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { Authorization: `Bearer ${storedUser.token}` },
        body: form
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to process question paper upload.');
      }

      const contrib: PyqContribution = data.contribution;
      let statusMessage = 'Submitted for verification.';
      if (contrib.status === 'Published') {
        statusMessage = 'Verified and published to the community PYQ archive.';
      } else if (contrib.status === 'Under Admin Review' || contrib.status === 'AI Verified') {
        statusMessage = 'Queued in private review for administrator confirmation before publication.';
      } else if (contrib.status === 'Pending Verification' || contrib.status === 'Verification Failed') {
        statusMessage = 'Saved safely in private storage. Automated verification can be retried from My Contributions.';
      } else if (contrib.status === 'Rejected') {
        statusMessage = contrib.rejectionReason || 'Document was declined during verification checks.';
      }

      setResultBanner({ status: contrib.status, message: statusMessage });
      onSuccess(contrib);
    } catch (err: any) {
      setError(err.message || 'Failed to upload contribution.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 p-3 backdrop-blur-xs">
      <div className="w-full max-w-2xl rounded-3xl border border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <h3 className="text-base sm:text-lg font-black flex items-center gap-2">
              <FileUp className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>{editingContribution ? 'Edit & Resubmit Question Paper' : 'Contribute Question Paper (PYQ)'}</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Help fellow students prepare. Uploaded PDFs remain private until screening completes.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contribute modal"
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {resultBanner && (
            <div
              className={`rounded-xl border p-3.5 space-y-2 ${
                resultBanner.status === 'Rejected'
                  ? 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2 font-bold">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Status: {resultBanner.status}
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  className="underline font-semibold"
                >
                  Done
                </button>
              </div>
              <p>{resultBanner.message}</p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                University / Institution Name *
              </label>
              <input
                type="text"
                required
                value={universityName}
                onChange={(e) => setUniversityName(e.target.value)}
                placeholder="e.g. Institute of Engineering & Technology / University Name"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Degree Program *</label>
              <select
                value={degreeId}
                onChange={(e) => {
                  setDegreeId(e.target.value as DegreeId);
                  setSemester(1);
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {SUPPORTED_DEGREES.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.shortName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Specialization (if applicable)
              </label>
              <select
                value={specializationId}
                onChange={(e) => setSpecializationId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="all">All Specializations / Core</option>
                {activeDegreeObj.specializations.map((sp) => (
                  <option key={sp.id} value={sp.id}>
                    {sp.shortName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Semester (supports past semesters) *
              </label>
              <select
                value={semester}
                onChange={(e) => setSemester(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {Array.from({ length: activeDegreeObj.totalSemesters }, (_, i) => i + 1).map((sem) => (
                  <option key={sem} value={sem}>
                    Semester {sem}
                  </option>
                ))}
              </select>
            </div>

            {filteredSubjects.length > 0 && (
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Curriculum Subject Suggestions (optional quick-fill)
                </label>
                <select
                  value={filteredSubjects.some((s) => s.id === subjectId) ? subjectId : ''}
                  onChange={(e) => handleSelectCurriculumSuggestion(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="">Enter subject manually below (not restricted to catalog)</option>
                  {filteredSubjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} - {s.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Subject Name *</label>
              <input
                type="text"
                required
                value={subjectName}
                onChange={(e) => {
                  setSubjectName(e.target.value);
                  if (subjectId && !subjectId.startsWith('custom-')) {
                    setSubjectId('');
                  }
                }}
                placeholder="e.g. Data Structures & Algorithms"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Subject Code (optional)
              </label>
              <input
                type="text"
                value={subjectCode}
                onChange={(e) => setSubjectCode(e.target.value)}
                placeholder="e.g. BCA504 / CS301"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Examination Year *</label>
              <input
                type="number"
                min={1990}
                max={2100}
                required
                value={examYear}
                onChange={(e) => setExamYear(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Examination Type *</label>
              <select
                value={examType}
                onChange={(e) => setExamType(e.target.value as PyqExamType)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {EXAM_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Paper Title (optional — auto-generated if omitted)
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. CS301 Data Structures End-Sem Nov 2024"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                PDF Question Paper File {editingContribution ? '(optional to keep existing file)' : '(up to 50 MB) *'}
              </label>
              <input
                type="file"
                accept="application/pdf,.pdf"
                required={!editingContribution}
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="w-full rounded-xl border border-dashed border-indigo-300 bg-indigo-50/40 px-3 py-2.5 text-xs text-slate-700 dark:border-indigo-700 dark:bg-indigo-950/20 dark:text-slate-200"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Optional Description / Paper Pattern Notes
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Section A short answers + 5 long descriptive questions (70 marks)."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/50">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={permissionConfirmed}
                onChange={(e) => setPermissionConfirmed(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                I confirm this document is a legitimate past examination paper that I have permission to share, and does not contain student IDs, hall tickets, or personal answers. *
              </span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={shareAttributionConsent}
                onChange={(e) => setShareAttributionConsent(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-slate-600 dark:text-slate-400">
                Display my first name as contributor attribution on the published paper (email addresses are never shown).
              </span>
            </label>
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              Checked for PDF validity, duplicates & privacy before publishing
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>
                  {submitting
                    ? 'Uploading & Screening...'
                    : editingContribution
                    ? 'Save & Resubmit'
                    : 'Submit Question Paper'}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
