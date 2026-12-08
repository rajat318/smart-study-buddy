import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Plus, 
  FileText, 
  Sparkles, 
  Users, 
  BookOpen, 
  CheckCircle2, 
  Upload,
  Cpu,
  Code,
  Scale,
  Palette,
  GraduationCap,
  Layers,
  FolderPlus
} from 'lucide-react';
import { Subject, Note, User, Degree, Specialization, DegreeId } from '../types';
import { SUPPORTED_DEGREES, DEGREE_SEMESTERS } from '../data/curriculumData';

interface AdminPanelProps {
  user: User | null;
  subjects: Subject[];
  notes: Note[];
  selectedDegree: Degree;
  selectedSpecialization?: Specialization;
  onAddNote: (noteData: Partial<Note>) => Promise<void>;
  onAddSubject?: (subjectData: Partial<Subject>) => Promise<void>;
  onToggleAdminRole: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  user,
  subjects,
  notes,
  selectedDegree,
  selectedSpecialization,
  onAddNote,
  onAddSubject,
  onToggleAdminRole
}) => {
  const isAdmin = user?.role === 'admin';
  const [activeAdminTab, setActiveAdminTab] = useState<'notes' | 'subjects'>('notes');

  // Form State for Publishing Notes
  const [targetDegreeId, setTargetDegreeId] = useState<DegreeId>(selectedDegree.id);
  const targetDegree = SUPPORTED_DEGREES.find((d) => d.id === targetDegreeId) || SUPPORTED_DEGREES[0];
  const [targetSpecId, setTargetSpecId] = useState<string>(selectedSpecialization?.id || targetDegree.specializations[0].id);
  const [targetSemester, setTargetSemester] = useState<number>(1);
  const [title, setTitle] = useState<string>('');
  
  // Available subjects for current target degree + sem
  const filteredSubjects = subjects.filter((s) => s.degreeId === targetDegreeId && s.semester === targetSemester);
  const [subjectId, setSubjectId] = useState<string>(filteredSubjects[0]?.id || subjects[0]?.id || '');
  const [topic, setTopic] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [authorName, setAuthorName] = useState<string>(user?.name || 'Prof. Ananya Sharma');

  // Form State for Adding New Subject
  const [newSubCode, setNewSubCode] = useState<string>('');
  const [newSubName, setNewSubName] = useState<string>('');
  const [newSubCredits, setNewSubCredits] = useState<number>(4);
  const [newSubDesc, setNewSubDesc] = useState<string>('');
  const [newSubTopics, setNewSubTopics] = useState<string>('');

  const [loading, setLoading] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleDegreeChange = (dId: DegreeId) => {
    setTargetDegreeId(dId);
    const d = SUPPORTED_DEGREES.find((deg) => deg.id === dId) || SUPPORTED_DEGREES[0];
    setTargetSpecId(d.specializations[0].id);
    setTargetSemester(1);
    const subs = subjects.filter((s) => s.degreeId === dId && s.semester === 1);
    if (subs.length > 0) setSubjectId(subs[0].id);
  };

  const handleSemesterChange = (sem: number) => {
    setTargetSemester(sem);
    const subs = subjects.filter((s) => s.degreeId === targetDegreeId && s.semester === sem);
    if (subs.length > 0) setSubjectId(subs[0].id);
  };

  const handlePublishNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;

    setLoading(true);
    setSuccessMsg(null);

    const targetSub = subjects.find((s) => s.id === subjectId) || filteredSubjects[0] || subjects[0];

    try {
      await onAddNote({
        title,
        subjectId: targetSub ? targetSub.id : `sub-custom-${Date.now()}`,
        subjectName: targetSub ? targetSub.name : 'University Academic Course',
        degreeId: targetDegreeId,
        specializationId: targetSpecId,
        semester: targetSemester,
        topic: topic || (targetSub ? targetSub.topics[0] : 'Core Concepts'),
        content,
        fileType: 'markdown',
        authorName
      });

      setTitle('');
      setContent('');
      setTopic('');
      setSuccessMsg(`✅ Note published for ${targetDegree.shortName} (Sem ${targetSemester})!`);
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      alert('Failed to publish note.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubCode || !newSubName) return;

    setLoading(true);
    setSuccessMsg(null);

    try {
      if (onAddSubject) {
        await onAddSubject({
          code: newSubCode.toUpperCase().trim(),
          name: newSubName.trim(),
          degreeId: targetDegreeId,
          specializationId: targetSpecId,
          semester: targetSemester,
          credits: Number(newSubCredits) || 4,
          description: newSubDesc || `${newSubName} syllabus and study course.`,
          topics: newSubTopics ? newSubTopics.split(',').map((t) => t.trim()).filter(Boolean) : ['Foundations', 'Applied Principles', 'Case Studies']
        });
      }

      setNewSubCode('');
      setNewSubName('');
      setNewSubDesc('');
      setNewSubTopics('');
      setSuccessMsg(`✅ Subject ${newSubCode.toUpperCase()} added to ${targetDegree.shortName} Catalog!`);
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      alert('Failed to add subject.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      {/* Admin Mode Status Banner */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md text-white">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-black text-white">
                Faculty Admin & Curriculum Desk
              </h2>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${
                isAdmin ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
              }`}>
                {isAdmin ? 'Admin Mode' : 'Student Mode'}
              </span>
            </div>
            <p className="text-xs text-slate-300">
              Manage multi-degree course catalog, add subjects for B.Tech/BCA/Law/Multimedia, and publish verified notes.
            </p>
          </div>
        </div>

        <button
          onClick={onToggleAdminRole}
          className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white border border-white/20 shrink-0 transition-all"
        >
          {isAdmin ? 'Switch to Student View' : 'Grant Demo Admin Access'}
        </button>
      </div>

      {/* Quick Stats Across Multi-Degrees */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200/80 p-4 rounded-2xl text-center shadow-xs">
          <GraduationCap className="w-5 h-5 text-indigo-600 mx-auto mb-1" />
          <span className="text-xl font-black text-slate-900 block">{SUPPORTED_DEGREES.length}</span>
          <span className="text-[10px] font-bold text-slate-400 uppercase">Degree Programs</span>
        </div>
        <div className="bg-white border border-slate-200/80 p-4 rounded-2xl text-center shadow-xs">
          <BookOpen className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
          <span className="text-xl font-black text-slate-900 block">{subjects.length}</span>
          <span className="text-[10px] font-bold text-slate-400 uppercase">Active Subjects</span>
        </div>
        <div className="bg-white border border-slate-200/80 p-4 rounded-2xl text-center shadow-xs">
          <FileText className="w-5 h-5 text-blue-600 mx-auto mb-1" />
          <span className="text-xl font-black text-slate-900 block">{notes.length}</span>
          <span className="text-[10px] font-bold text-slate-400 uppercase">Verified Notes</span>
        </div>
        <div className="bg-white border border-slate-200/80 p-4 rounded-2xl text-center shadow-xs">
          <Users className="w-5 h-5 text-amber-500 mx-auto mb-1" />
          <span className="text-xl font-black text-slate-900 block">3,450+</span>
          <span className="text-[10px] font-bold text-slate-400 uppercase">Active Students</span>
        </div>
      </div>

      {/* Admin Action Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveAdminTab('notes')}
          className={`px-4 py-2.5 text-xs font-black border-b-2 transition-all flex items-center gap-2 ${
            activeAdminTab === 'notes'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Upload className="w-4 h-4" />
          <span>Publish Study Notes</span>
        </button>

        <button
          onClick={() => setActiveAdminTab('subjects')}
          className={`px-4 py-2.5 text-xs font-black border-b-2 transition-all flex items-center gap-2 ${
            activeAdminTab === 'subjects'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <FolderPlus className="w-4 h-4" />
          <span>Add Curriculum Subject</span>
        </button>
      </div>

      {/* Target Program & Branch Scope Filter */}
      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-3">
        <div className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-2">
          <Layers className="w-4 h-4 text-indigo-600" />
          <span>Target Academic Scope (Degree • Branch • Semester)</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Degree */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">Degree Program</label>
            <select
              value={targetDegreeId}
              onChange={(e) => handleDegreeChange(e.target.value as DegreeId)}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
            >
              {SUPPORTED_DEGREES.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.shortName})
                </option>
              ))}
            </select>
          </div>

          {/* Branch */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">Branch / Specialization</label>
            <select
              value={targetSpecId}
              onChange={(e) => setTargetSpecId(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
            >
              {targetDegree.specializations.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* Semester */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">Semester (1 to {targetDegree.totalSemesters})</label>
            <select
              value={targetSemester}
              onChange={(e) => handleSemesterChange(Number(e.target.value))}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
            >
              {Array.from({ length: targetDegree.totalSemesters }, (_, i) => i + 1).map((sem) => (
                <option key={sem} value={sem}>
                  Semester {sem} {sem >= 7 ? '(Honours Track)' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold animate-fadeIn flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* TAB 1: Publish Notes */}
      {activeAdminTab === 'notes' && (
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 space-y-6 shadow-md text-slate-900">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <Upload className="w-4 h-4 text-indigo-600" />
            <span>Publish Verified Notes for {targetDegree.shortName} (Sem {targetSemester})</span>
          </h3>

          <form onSubmit={handlePublishNote} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Note Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Master ROS 2 Publisher Nodes & Topics"
                  className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Select Subject ({filteredSubjects.length} available)
                </label>
                <select
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {filteredSubjects.length > 0 ? (
                    filteredSubjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.code} - {s.name}
                      </option>
                    ))
                  ) : (
                    subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.degreeId?.toUpperCase() || 'GEN'} Sem {s.semester}: {s.code} - {s.name}
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Topic / Unit
                </label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. Unit 2: ROS 2 Architecture & Node Graphs"
                  className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Author / Faculty Name
                </label>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Note Content / Markdown Text
              </label>
              <textarea
                rows={8}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write or paste study material, algorithms, code examples, case references, or visual diagrams..."
                className="w-full bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !title || !content}
              className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-black text-xs uppercase tracking-wider shadow-xs transition-all active:scale-95"
            >
              {loading ? 'Publishing...' : 'Publish Note to University Library'}
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: Add Curriculum Subject */}
      {activeAdminTab === 'subjects' && (
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 space-y-6 shadow-md text-slate-900">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <FolderPlus className="w-4 h-4 text-indigo-600" />
            <span>Add New Subject to {targetDegree.shortName} (Sem {targetSemester})</span>
          </h3>

          <form onSubmit={handleCreateSubject} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Subject Code
                </label>
                <input
                  type="text"
                  value={newSubCode}
                  onChange={(e) => setNewSubCode(e.target.value)}
                  placeholder="e.g. BT-CS-504"
                  className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Subject Title
                </label>
                <input
                  type="text"
                  value={newSubName}
                  onChange={(e) => setNewSubName(e.target.value)}
                  placeholder="e.g. Deep Reinforcement Learning & Autonomous Agents"
                  className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Credits (L-T-P)
                </label>
                <input
                  type="number"
                  value={newSubCredits}
                  onChange={(e) => setNewSubCredits(Number(e.target.value))}
                  min={1}
                  max={12}
                  className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Core Topics (comma-separated)
                </label>
                <input
                  type="text"
                  value={newSubTopics}
                  onChange={(e) => setNewSubTopics(e.target.value)}
                  placeholder="e.g. Markov Decision Processes, Q-Learning, Policy Gradients"
                  className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Subject Syllabus Description
              </label>
              <textarea
                rows={4}
                value={newSubDesc}
                onChange={(e) => setNewSubDesc(e.target.value)}
                placeholder="Detailed objectives and overview for this university course..."
                className="w-full bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !newSubCode || !newSubName}
              className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-black text-xs uppercase tracking-wider shadow-xs transition-all active:scale-95"
            >
              {loading ? 'Adding Subject...' : 'Register Subject in University Catalog'}
            </button>
          </form>
        </div>
      )}

    </div>
  );
};
