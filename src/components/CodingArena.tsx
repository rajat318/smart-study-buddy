import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Editor from '@monaco-editor/react';
import {
  Play,
  Send,
  Sparkles,
  RotateCcw,
  Sun,
  Moon,
  Terminal as TerminalIcon,
  CheckCircle2,
  XCircle,
  Clock,
  HardDrive,
  AlertTriangle,
  Lightbulb,
  Cpu,
  ChevronDown,
  Copy,
  Check,
  Zap,
  Code2,
  Search,
  History,
  Trophy,
  Lock
} from 'lucide-react';
import {
  Problem,
  CodeLanguage,
  ExecutionResult,
  AiCodeHelpResponse,
  AiCodeHelpAction,
  Degree,
  CodeExecutionStatusResponse,
  CodeSubmission,
  CodingProgressSummary
} from '../types';
import { CURATED_CODING_PROBLEMS } from '../data/codingArenaData';
import { MarkdownRenderer } from './MarkdownRenderer';

interface CodingArenaProps {
  selectedDegree?: Degree;
  initialProblemId?: string | null;
  onOpenAiTutor?: () => void;
}

export const CodingArena: React.FC<CodingArenaProps> = ({
  selectedDegree,
  initialProblemId
}) => {
  // Problems State
  const [problems, setProblems] = useState<Problem[]>(CURATED_CODING_PROBLEMS);
  const [problemsLoading, setProblemsLoading] = useState<boolean>(true);
  const [problemsError, setProblemsError] = useState<string>('');
  const [selectedProblemId, setSelectedProblemId] = useState<string>(initialProblemId || CURATED_CODING_PROBLEMS[0].id);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [solvedFilter, setSolvedFilter] = useState<'all' | 'solved' | 'unsolved'>('all');

  // Execution Service & Student Progress State
  const [sandboxStatus, setSandboxStatus] = useState<CodeExecutionStatusResponse | null>(null);
  const [submissions, setSubmissions] = useState<CodeSubmission[]>([]);
  const [progress, setProgress] = useState<CodingProgressSummary | null>(null);

  // Editor State
  const [language, setLanguage] = useState<CodeLanguage>('python');
  const [theme, setTheme] = useState<'vs-dark' | 'light'>('vs-dark');
  const [fontSize, setFontSize] = useState<number>(14);
  const [code, setCode] = useState<string>('');
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  // Execution & Terminal State
  const [activeTab, setActiveTab] = useState<'testcases' | 'custom-stdin' | 'terminal' | 'submissions' | 'ai-mentor'>('testcases');
  const [customStdin, setCustomStdin] = useState<string>('');
  const [selectedTestCaseIndex, setSelectedTestCaseIndex] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null);

  // AI Assistant State
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResponse, setAiResponse] = useState<AiCodeHelpResponse | null>(null);
  const [showHintIndex, setShowHintIndex] = useState<number | null>(null);
  const [submissionCelebration, setSubmissionCelebration] = useState<boolean>(false);

  const currentProblem = problems.find((p) => p.id === selectedProblemId) || problems[0];

  const getAuthHeaders = useCallback((): Record<string, string> => {
    try {
      const token = JSON.parse(localStorage.getItem('smart-study-buddy-user') || '{}').token || '';
      return token ? { Authorization: `Bearer ${token}` } : {};
    } catch {
      return {};
    }
  }, []);

  const loadStudentProgressAndHistory = useCallback(async () => {
    const authHeaders = getAuthHeaders();
    if (!authHeaders.Authorization) return;
    try {
      const [progRes, subRes] = await Promise.all([
        fetch('/api/coding/progress', { headers: authHeaders }),
        fetch('/api/coding/submissions', { headers: authHeaders })
      ]);
      if (progRes.ok) {
        const progData = await progRes.json();
        setProgress(progData as CodingProgressSummary);
      }
      if (subRes.ok) {
        const subData = await subRes.json();
        if (Array.isArray(subData.submissions)) setSubmissions(subData.submissions);
      }
    } catch {
      // silent background sync
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    if (initialProblemId) setSelectedProblemId(initialProblemId);
  }, [initialProblemId]);

  useEffect(() => {
    if (currentProblem?.starterCode) {
      setCode(currentProblem.starterCode[language] || `// Write your ${language} solution here`);
    }
    setExecutionResult(null);
    setAiResponse(null);
    setShowHintIndex(null);
    setSubmissionCelebration(false);
    setSelectedTestCaseIndex(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProblemId, language, currentProblem?.id]);

  // Load MongoDB problems, sandbox health, & student coding progress on mount
  useEffect(() => {
    setProblemsLoading(true);
    setProblemsError('');
    const trackParam =
      selectedDegree?.id === 'btech' || selectedDegree?.id === 'bca'
        ? `?degreeTrack=${selectedDegree.id}`
        : '';

    fetch(`/api/coding/problems${trackParam}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load coding problems.');
        if (Array.isArray(data.problems) && data.problems.length > 0) {
          setProblems(data.problems);
        }
      })
      .catch((err: unknown) => {
        setProblemsError(err instanceof Error ? err.message : 'Unable to reach problem bank; showing offline set.');
      })
      .finally(() => setProblemsLoading(false));

    fetch('/api/code/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setSandboxStatus(data as CodeExecutionStatusResponse);
      })
      .catch(() => {});

    loadStudentProgressAndHistory();
  }, [selectedDegree?.id, loadStudentProgressAndHistory]);

  const categories = useMemo(
    () => Array.from(new Set(problems.map((p) => p.category))).sort(),
    [problems]
  );

  const solvedSet = useMemo(() => new Set(progress?.solvedProblemIds || []), [progress]);
  const attemptedSet = useMemo(() => new Set(progress?.attemptedProblemIds || []), [progress]);

  const filteredProblems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return problems.filter((p) => {
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.tags && p.tags.some((t) => t.toLowerCase().includes(q)));
      const matchesDiff = difficultyFilter === 'all' || p.difficulty.toLowerCase() === difficultyFilter.toLowerCase();
      const matchesCat = categoryFilter === 'all' || p.category === categoryFilter;
      const isSolved = solvedSet.has(p.id);
      const matchesSolved =
        solvedFilter === 'all' ||
        (solvedFilter === 'solved' && isSolved) ||
        (solvedFilter === 'unsolved' && !isSolved);
      return matchesSearch && matchesDiff && matchesCat && matchesSolved;
    });
  }, [problems, searchQuery, difficultyFilter, categoryFilter, solvedFilter, solvedSet]);

  const problemSubmissions = useMemo(
    () => submissions.filter((s) => s.problemId === currentProblem?.id),
    [submissions, currentProblem?.id]
  );

  // Handle Code Reset
  const handleResetCode = () => {
    if (currentProblem && currentProblem.starterCode) {
      setCode(currentProblem.starterCode[language] || '');
      setExecutionResult(null);
    }
  };

  // Handle Copy Code
  const handleCopyCode = () => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const executeCodeRequest = async (isSubmit: boolean, forceCustomStdin = false) => {
    const useCustomStdin = !isSubmit && (forceCustomStdin || activeTab === 'custom-stdin');
    const hasCustomInput = Boolean(customStdin.trim()) || forceCustomStdin;
    if (isSubmit) setIsSubmitting(true);
    else setIsRunning(true);
    setActiveTab(useCustomStdin && hasCustomInput ? 'terminal' : 'testcases');
    if (!isSubmit) setSubmissionCelebration(false);

    try {
      const payload = {
        language,
        sourceCode: code,
        problemId: currentProblem.id,
        isSubmit,
        stdin: useCustomStdin && hasCustomInput ? customStdin : undefined
      };

      const res = await fetch('/api/code/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (data.result) {
        setExecutionResult(data.result);
        if (data.result.serviceUnavailable) {
          setSandboxStatus((prev) =>
            prev ? { ...prev, available: false, statusMessage: data.error || prev.statusMessage } : null
          );
          setExecutionResult({
            ...data.result,
            stderr: 'Code execution is temporarily unavailable.'
          });
        }
        if (Array.isArray(data.result.testCaseResults) && data.result.testCaseResults.length > 0) {
          const firstFail = data.result.testCaseResults.findIndex((r: { passed: boolean }) => !r.passed);
          setSelectedTestCaseIndex(firstFail >= 0 ? firstFail : 0);
        }
        if (isSubmit) {
          if (data.result.status === 'Accepted') setSubmissionCelebration(true);
          await loadStudentProgressAndHistory();
        }
      } else if (data.error) {
        setExecutionResult({
          stdout: '',
          stderr: data.serviceUnavailable ? 'Code execution is temporarily unavailable.' : data.error,
          exitCode: 1,
          executionTimeMs: 0,
          memoryKb: 0,
          status: data.serviceUnavailable ? 'Service Unavailable' : 'Runtime Error',
          serviceUnavailable: Boolean(data.serviceUnavailable)
        });
      }
    } catch (err: unknown) {
      setExecutionResult({
        stdout: '',
        stderr: `Network Error: ${err instanceof Error ? err.message : 'Request failed'}`,
        exitCode: 1,
        executionTimeMs: 0,
        memoryKb: 0,
        status: 'Internal Error'
      });
    } finally {
      setIsRunning(false);
      setIsSubmitting(false);
    }
  };

  const handleRunCode = () => executeCodeRequest(false, false);
  const handleRunCustomStdin = () => executeCodeRequest(false, true);
  const handleSubmitCode = () => executeCodeRequest(true, false);

  // Call Gemini AI for Socratic Debugging, Complexity Analysis, Optimization, or Hints
  const handleAiHelp = async (action: AiCodeHelpAction) => {
    if (isAiLoading) return;
    setIsAiLoading(true);
    setAiError(null);
    setActiveTab('ai-mentor');

    try {
      const res = await fetch('/api/code/ai-help', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({
          action,
          code,
          language,
          problemTitle: currentProblem.title,
          problemDescription: currentProblem.description,
          errorLogs: executionResult?.stderr || undefined,
          testCaseVerdict: executionResult ? `${executionResult.status} (${executionResult.passedTestCases || 0}/${executionResult.totalTestCases || 0} passed)` : undefined
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'AI coding assistant request failed.');
      }
      if (data.aiHelp) {
        setAiResponse(data.aiHelp);
      }
    } catch (err: any) {
      setAiError(err.message || 'Unable to get AI coding assistance.');
    } finally {
      setIsAiLoading(false);
    }
  };

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'Easy':
        return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case 'Medium':
        return 'text-amber-700 bg-amber-50 border-amber-200';
      case 'Hard':
        return 'text-rose-700 bg-rose-50 border-rose-200';
      default:
        return 'text-indigo-700 bg-indigo-50 border-indigo-200';
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Banner Header */}
      <div className="bg-slate-900 text-white rounded-3xl p-5 sm:p-6 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 relative z-10">
          <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-md bg-indigo-600 text-white text-[11px] font-extrabold uppercase tracking-wider">
              Coding Practice
            </span>
            <span className="px-2.5 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[11px] font-bold border border-slate-700">
              {selectedDegree?.shortName || 'B.Tech & BCA'} Arena
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
            In-Browser Coding & Practice Arena
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mt-1 leading-relaxed">
            Practice multi-language algorithms with Monaco Editor, test case evaluation, submission history, and educational AI mentorship.
          </p>
        </div>

        {/* Coding Progress Dashboard Strip */}
        <div className="flex flex-wrap items-center gap-3 bg-white/5 border border-white/10 p-3 rounded-2xl">
          <div className="text-center px-2">
            <div className="text-[11px] text-slate-400 font-medium flex items-center gap-1 justify-center">
              <Trophy className="w-3 h-3 text-amber-400" />
              Solved
            </div>
            <div className="text-base font-black text-emerald-300">
              {progress?.solvedProblemIds.length ?? 0}/{problems.length}
            </div>
          </div>
          <div className="w-px h-8 bg-white/10" />
          <div className="text-center px-2">
            <div className="text-[11px] text-slate-400 font-medium">Easy / Med / Hard</div>
            <div className="text-xs font-bold text-slate-200 mt-0.5">
              {progress?.easySolved ?? 0}E • {progress?.mediumSolved ?? 0}M • {progress?.hardSolved ?? 0}H
            </div>
          </div>
          <div className="w-px h-8 bg-white/10" />
          <div className="text-center px-2">
            <div className="text-[11px] text-slate-400 font-medium">Submissions</div>
            <div className="text-base font-black text-indigo-300">{progress?.totalSubmissions ?? submissions.length}</div>
          </div>
        </div>
      </div>
    </div>

    {problemsError && (
      <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-300">
        {problemsError}
      </div>
    )}

    {/* Main Grid: Problem Explorer + Monaco Editor & Terminal */}
    <div className="flex flex-col gap-4 xl:grid xl:grid-cols-12">

      {/* LEFT COLUMN: Problem Explorer & Details (5 cols) */}
      <div className="space-y-4 xl:col-span-5">

        {/* Problem Selector & Filter Bar */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-3 shadow-2xs space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Code2 className="w-3.5 h-3.5 text-indigo-600" />
              Select Problem ({filteredProblems.length})
            </span>

            {/* Difficulty Filter */}
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg text-[10px] font-bold">
              {['all', 'easy', 'medium', 'hard'].map((diff) => (
                <button
                  key={diff}
                  onClick={() => setDifficultyFilter(diff)}
                  className={`px-2 py-0.5 rounded-md capitalize transition-all ${
                    difficultyFilter === diff
                      ? 'bg-white dark:bg-slate-700 text-indigo-700 dark:text-indigo-300 shadow-2xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>

          {/* Search + Category + Status Filters */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search DSA problems (Two Sum, DP, Trees)..."
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={solvedFilter}
              onChange={(e) => setSolvedFilter(e.target.value as 'all' | 'solved' | 'unsolved')}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              <option value="all">All Status</option>
              <option value="solved">Solved</option>
              <option value="unsolved">Unsolved</option>
            </select>
          </div>

          {/* Problem List */}
          <div className="max-h-52 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
            {problemsLoading ? (
              <div className="py-6 text-center text-xs text-slate-400">Loading coding problems...</div>
            ) : filteredProblems.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500">No problems match your filters.</div>
            ) : (
              filteredProblems.map((prob) => {
                const isSelected = prob.id === currentProblem?.id;
                const isSolved = solvedSet.has(prob.id);
                const isAttempted = attemptedSet.has(prob.id);
                return (
                  <button
                    key={prob.id}
                    onClick={() => setSelectedProblemId(prob.id)}
                    className={`w-full text-left p-2 rounded-xl text-xs transition-all flex items-center justify-between border ${
                      isSelected
                        ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-700 text-indigo-900 dark:text-indigo-200 font-bold shadow-2xs'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800 border-transparent text-slate-700 dark:text-slate-300 font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      {isSolved ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      ) : isAttempted ? (
                        <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      ) : (
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            prob.difficulty === 'Easy'
                              ? 'bg-emerald-500'
                              : prob.difficulty === 'Medium'
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                          }`}
                        />
                      )}
                      <span className="truncate">{prob.title}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${getDifficultyColor(prob.difficulty)}`}>
                        {prob.difficulty}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Active Problem Statement Card */}
        {currentProblem && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-4 max-h-[640px] overflow-y-auto custom-scrollbar">

            {/* Header: Title & Meta */}
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className={`text-xs font-bold px-2 py-0.5 rounded-md border ${getDifficultyColor(currentProblem.difficulty)}`}>
                  {currentProblem.difficulty}
                </span>
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                  {currentProblem.category}
                </span>
                {solvedSet.has(currentProblem.id) && (
                  <span className="text-xs font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-md flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Solved
                  </span>
                )}
                {typeof currentProblem.hiddenTestCount === 'number' && currentProblem.hiddenTestCount > 0 && (
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    +{currentProblem.hiddenTestCount} hidden judge cases
                  </span>
                )}
              </div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                {currentProblem.title}
              </h2>
            </div>

            {/* Problem Description */}
            <div className="text-slate-700 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800 pt-3">
              <MarkdownRenderer content={currentProblem.description} />
            </div>

            {/* Sample Input & Output */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
                Sample Test Example
              </span>
              <div className="bg-slate-900 text-slate-200 p-3 rounded-xl font-mono text-xs space-y-2">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Input (stdin):</span>
                  <pre className="text-emerald-400 whitespace-pre-wrap">{currentProblem.sampleInput}</pre>
                </div>
                <div className="border-t border-slate-800 pt-2">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Expected Output (stdout):</span>
                  <pre className="text-amber-300 whitespace-pre-wrap">{currentProblem.sampleOutput}</pre>
                </div>
              </div>
            </div>

            {/* Constraints */}
            {currentProblem.constraints && currentProblem.constraints.length > 0 && (
              <div className="space-y-1.5 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200/80 dark:border-slate-700">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 block">
                  Constraints & Limits
                </span>
                <ul className="list-disc list-inside text-xs text-slate-600 dark:text-slate-300 space-y-1 font-mono">
                  {currentProblem.constraints.map((c, i) => (
                    <li key={i}>
                      <MarkdownRenderer compact content={c} className="inline" />
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Socratic Hints Accordion */}
            {currentProblem.hints && currentProblem.hints.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                  Guided Hints ({currentProblem.hints.length})
                </span>
                <div className="space-y-1.5">
                  {currentProblem.hints.map((hint, idx) => (
                    <div key={idx} className="border border-amber-200/80 dark:border-amber-900/60 rounded-xl overflow-hidden bg-amber-50/40 dark:bg-amber-950/30">
                      <button
                        onClick={() => setShowHintIndex(showHintIndex === idx ? null : idx)}
                        className="w-full text-left px-3 py-2 text-xs font-bold text-amber-900 dark:text-amber-200 flex items-center justify-between"
                      >
                        <span>Hint {idx + 1}</span>
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showHintIndex === idx ? 'rotate-180' : ''}`} />
                      </button>
                      {showHintIndex === idx && (
                        <div className="px-3 pb-2.5 text-xs text-amber-900 dark:text-amber-100 border-t border-amber-200/60 dark:border-amber-900/60 pt-2 leading-relaxed">
                          <MarkdownRenderer compact content={hint} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tags */}
            {currentProblem.tags && currentProblem.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-2">
                {currentProblem.tags.map((t, i) => (
                  <span key={i} className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                    #{t}
                  </span>
                ))}
              </div>
            )}

          </div>
        )}

        </div>

        {/* RIGHT COLUMN: Monaco Editor + Interactive Terminal (7 cols) */}
        <div className="space-y-4 xl:col-span-7">
          
          {/* Monaco Editor Container */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-md overflow-hidden flex flex-col">
            
            {/* Editor Toolbar */}
            <div className="bg-slate-950 px-4 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
              
              {/* Language Selector */}
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-indigo-400" />
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as CodeLanguage)}
                  className="bg-slate-800 border border-slate-700 text-white text-xs font-bold rounded-lg px-2.5 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="python">Python 3 (3.10)</option>
                  <option value="javascript">JavaScript (Node 18)</option>
                  <option value="cpp">C++ (GCC 10.2)</option>
                  <option value="c">C (GCC 10.2)</option>
                  <option value="java">Java (OpenJDK 15)</option>
                </select>
              </div>

              {/* Editor Controls & AI Help Fast Actions */}
              <div className="flex items-center gap-1.5">
                
                {/* AI Debug */}
                <button
                  onClick={() => handleAiHelp('debug')}
                  disabled={isAiLoading}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 border border-indigo-500/40 text-xs font-bold transition-all"
                  title="Gemini AI Socratic Code Debugger"
                >
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                  <span className="hidden sm:inline">Debug Error</span>
                </button>

                {/* AI Complexity */}
                <button
                  onClick={() => handleAiHelp('complexity')}
                  disabled={isAiLoading}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600/30 hover:bg-blue-600/50 text-blue-300 border border-blue-500/40 text-xs font-bold transition-all"
                  title="Analyze Big-O Time & Space Complexity"
                >
                  <Cpu className="w-3.5 h-3.5 text-blue-400" />
                  <span className="hidden sm:inline">Big-O Audit</span>
                </button>

                {/* AI Optimize */}
                <button
                  onClick={() => handleAiHelp('optimize')}
                  disabled={isAiLoading}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 border border-emerald-500/40 text-xs font-bold transition-all"
                  title="Suggest Algorithmic & Code Quality Improvements"
                >
                  <Zap className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="hidden sm:inline">Improve</span>
                </button>

                {/* Theme Toggle */}
                <button
                  onClick={() => setTheme(theme === 'vs-dark' ? 'light' : 'vs-dark')}
                  className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white border border-slate-700 transition-all"
                  title="Toggle Monaco Theme"
                >
                  {theme === 'vs-dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                </button>

                {/* Reset Code */}
                <button
                  onClick={handleResetCode}
                  className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white border border-slate-700 transition-all"
                  title="Reset to Starter Code"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                {/* Copy Code */}
                <button
                  onClick={handleCopyCode}
                  className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white border border-slate-700 transition-all"
                  title="Copy Code"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>

            </div>

            {/* Monaco Code Editor */}
            <div className="h-80 sm:h-96 w-full">
              <Editor
                height="100%"
                language={language === 'c' || language === 'cpp' ? 'cpp' : language}
                theme={theme}
                value={code}
                onChange={(val) => setCode(val || '')}
                options={{
                  fontSize,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 4,
                  lineNumbers: 'on',
                  wordWrap: 'on',
                  padding: { top: 12, bottom: 12 },
                  suggestOnTriggerCharacters: true
                }}
              />
            </div>

            {/* Bottom Action Strip: Run & Submit */}
            <div className="bg-slate-950 px-4 py-2.5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-slate-400 text-xs font-mono">
                <span>Font:</span>
                <button 
                  onClick={() => setFontSize(Math.max(12, fontSize - 1))}
                  className="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 text-[10px]"
                >
                  A-
                </button>
                <span className="text-slate-200">{fontSize}px</span>
                <button 
                  onClick={() => setFontSize(Math.min(20, fontSize + 1))}
                  className="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 text-[10px]"
                >
                  A+
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {sandboxStatus && !sandboxStatus.available && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                    Code execution is temporarily unavailable.
                  </span>
                )}

                {/* Run Code Button */}
                <button
                  onClick={handleRunCode}
                  disabled={isRunning || isSubmitting || Boolean(sandboxStatus && !sandboxStatus.available)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold border border-slate-700 transition-all shadow-xs active:scale-95 disabled:opacity-50"
                >
                  <Play className={`w-3.5 h-3.5 text-emerald-400 ${isRunning ? 'animate-spin' : ''}`} />
                  <span>{isRunning ? 'Running...' : 'Run Code'}</span>
                </button>

                {/* Submit Solution Button */}
                <button
                  onClick={handleSubmitCode}
                  disabled={isRunning || isSubmitting || Boolean(sandboxStatus && !sandboxStatus.available)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-md transition-all active:scale-95 disabled:opacity-50"
                >
                  <Send className={`w-3.5 h-3.5 ${isSubmitting ? 'animate-spin' : ''}`} />
                  <span>{isSubmitting ? 'Evaluating...' : 'Submit Solution'}</span>
                </button>
              </div>
            </div>

          </div>

          {/* Submission Success Banner */}
          {submissionCelebration && (
            <div className="bg-emerald-950/90 border border-emerald-500 p-4 rounded-2xl text-white shadow-md flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-400 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-6 h-6 text-emerald-300" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-emerald-200">
                    🎉 Accepted! All Test Cases Passed!
                  </h3>
                  <p className="text-xs text-emerald-100/80">
                    Excellent work! Your code successfully satisfied all standard and hidden boundary cases.
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleAiHelp('complexity')}
                className="px-3 py-1.5 bg-white text-emerald-900 rounded-xl text-xs font-black hover:bg-emerald-50 shadow-md shrink-0"
              >
                Inspect Big-O
              </button>
            </div>
          )}

          {/* INTERACTIVE TERMINAL & OUTPUT PANEL */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
            
            {/* Terminal Tab Bar */}
            <div className="bg-slate-100/90 dark:bg-slate-950/60 px-3 py-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between flex-wrap gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                
                <button
                  onClick={() => setActiveTab('testcases')}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    activeTab === 'testcases'
                      ? 'bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 shadow-2xs border border-slate-200 dark:border-slate-700'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Test Cases</span>
                  {executionResult?.testCaseResults && (
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                      executionResult.status === 'Accepted' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {executionResult.passedTestCases}/{executionResult.totalTestCases}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab('custom-stdin')}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    activeTab === 'custom-stdin'
                      ? 'bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 shadow-2xs border border-slate-200 dark:border-slate-700'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <TerminalIcon className="w-3.5 h-3.5" />
                  <span>Custom Stdin</span>
                </button>

                <button
                  onClick={() => setActiveTab('terminal')}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    activeTab === 'terminal'
                      ? 'bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 shadow-2xs border border-slate-200 dark:border-slate-700'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Console Logs</span>
                </button>

                <button
                  onClick={() => setActiveTab('submissions')}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    activeTab === 'submissions'
                      ? 'bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 shadow-2xs border border-slate-200 dark:border-slate-700'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <History className="w-3.5 h-3.5" />
                  <span>Submissions ({problemSubmissions.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('ai-mentor')}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    activeTab === 'ai-mentor'
                      ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-2xs'
                      : 'text-indigo-600 hover:bg-indigo-50'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI Mentor</span>
                </button>

              </div>

              {/* Execution Metrics (Time & Memory) */}
              {executionResult && (
                <div className="hidden sm:flex items-center gap-3 text-[11px] font-mono text-slate-500">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-400" />
                    {executionResult.executionTimeMs} ms
                  </span>
                  <span className="flex items-center gap-1">
                    <HardDrive className="w-3 h-3 text-slate-400" />
                    {executionResult.memoryKb} KB
                  </span>
                </div>
              )}
            </div>

            {/* TAB CONTENTS */}
            <div className="p-4 min-h-[160px]">
              
              {/* TAB 1: Test Cases */}
              {activeTab === 'testcases' && (
                <div className="space-y-3">
                  {executionResult ? (
                    <div>
                      {/* Overall Status Banner */}
                      <div className={`p-3 rounded-xl border flex items-center justify-between mb-3 ${
                        executionResult.status === 'Accepted' 
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-rose-50 border-rose-200 text-rose-900'
                      }`}>
                        <div className="flex items-center gap-2">
                          {executionResult.status === 'Accepted' ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                          ) : (
                            <XCircle className="w-5 h-5 text-rose-600" />
                          )}
                          <span className="font-extrabold text-sm">{executionResult.status}</span>
                          {typeof executionResult.totalTestCases === 'number' && (
                            <span className="text-xs font-medium">
                              ({executionResult.passedTestCases ?? 0} of {executionResult.totalTestCases} test cases passed)
                            </span>
                          )}
                        </div>

                        {executionResult.status !== 'Accepted' && (
                          <button
                            onClick={() => handleAiHelp('debug')}
                            className="px-2.5 py-1 bg-rose-600 text-white rounded-lg text-xs font-bold hover:bg-rose-700 shadow-2xs flex items-center gap-1"
                          >
                            <Sparkles className="w-3 h-3" />
                            Debug with AI
                          </button>
                        )}
                      </div>

                      {/* Test Case Selectors */}
                      {executionResult.testCaseResults && executionResult.testCaseResults.length > 0 && (
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 flex-wrap">
                            {executionResult.testCaseResults.map((tc, idx) => (
                              <button
                                key={tc.testCaseId}
                                onClick={() => setSelectedTestCaseIndex(idx)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all ${
                                  selectedTestCaseIndex === idx
                                    ? 'bg-indigo-600 text-white border-indigo-600'
                                    : tc.passed
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                                    : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
                                }`}
                              >
                                {tc.passed ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                                <span>Case {idx + 1}</span>
                              </button>
                            ))}
                          </div>

                          {/* Selected Test Case Detail */}
                          {executionResult.testCaseResults[selectedTestCaseIndex] && (
                            <div className="bg-slate-900 text-slate-200 p-3.5 rounded-xl font-mono text-xs space-y-2">
                              <div>
                                <span className="text-slate-400 text-[10px] uppercase font-bold block">Input (stdin):</span>
                                <pre className="text-indigo-300 whitespace-pre-wrap">{executionResult.testCaseResults[selectedTestCaseIndex].input}</pre>
                              </div>
                              <div className="border-t border-slate-800 pt-2">
                                <span className="text-slate-400 text-[10px] uppercase font-bold block">Your Output (stdout):</span>
                                <pre className={`${executionResult.testCaseResults[selectedTestCaseIndex].passed ? 'text-emerald-400' : 'text-rose-400'} whitespace-pre-wrap`}>
                                  {executionResult.testCaseResults[selectedTestCaseIndex].actualOutput || '(No output produced)'}
                                </pre>
                              </div>
                              <div className="border-t border-slate-800 pt-2">
                                <span className="text-slate-400 text-[10px] uppercase font-bold block">Expected Output:</span>
                                <pre className="text-amber-300 whitespace-pre-wrap">{executionResult.testCaseResults[selectedTestCaseIndex].expectedOutput}</pre>
                              </div>
                              {executionResult.testCaseResults[selectedTestCaseIndex].error && (
                                <div className="border-t border-slate-800 pt-2 text-rose-300">
                                  <span className="text-rose-400 text-[10px] uppercase font-bold block">Error details:</span>
                                  <pre className="whitespace-pre-wrap">{executionResult.testCaseResults[selectedTestCaseIndex].error}</pre>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-slate-500">
                      <TerminalIcon className="w-8 h-8 mx-auto text-slate-400 mb-2 opacity-50" />
                      <p className="text-xs font-semibold">Click "Run Code" or "Submit Solution" to test against preconfigured test cases.</p>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: Custom Stdin */}
              {activeTab === 'custom-stdin' && (
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
                    Custom Standard Input (stdin):
                  </label>
                  <textarea
                    value={customStdin}
                    onChange={(e) => setCustomStdin(e.target.value)}
                    placeholder="Enter custom input data here (e.g. 4 \n 2 7 11 15 \n 9)..."
                    rows={4}
                    className="w-full p-3 font-mono text-xs bg-slate-900 text-emerald-400 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <div className="flex justify-end">
                    <button
                      onClick={handleRunCustomStdin}
                      disabled={isRunning || isSubmitting || Boolean(sandboxStatus && !sandboxStatus.available)}
                      className="px-3 py-1.5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-all flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>{isRunning ? 'Running...' : 'Execute with Custom Input'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 3: Console Logs */}
              {activeTab === 'terminal' && (
                <div className="space-y-2">
                  {executionResult && (
                    <div className="flex items-center justify-between text-xs px-1">
                      <span
                        className={`font-bold ${
                          executionResult.status === 'Accepted'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        Status: {executionResult.status}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500">
                        {executionResult.executionTimeMs} ms · {executionResult.memoryKb} KB
                      </span>
                    </div>
                  )}
                  <div className="bg-slate-950 text-slate-200 p-3.5 rounded-xl font-mono text-xs space-y-2 min-h-[140px] max-h-60 overflow-y-auto">
                    {executionResult ? (
                      <>
                        {executionResult.stdout && (
                          <div>
                            <span className="text-slate-500 block text-[10px] uppercase font-bold">Standard Output (stdout):</span>
                            <pre className="text-emerald-400 whitespace-pre-wrap">{executionResult.stdout}</pre>
                          </div>
                        )}
                        {executionResult.stderr && (
                          <div className="text-rose-400">
                            <span className="text-rose-500 block text-[10px] uppercase font-bold">Standard Error (stderr):</span>
                            <pre className="whitespace-pre-wrap">{executionResult.stderr}</pre>
                          </div>
                        )}
                        {!executionResult.stdout && !executionResult.stderr && (
                          <p className="text-slate-500">Program executed without producing terminal output.</p>
                        )}
                      </>
                    ) : (
                      <p className="text-slate-500">No active execution logs. Run code to inspect stdout/stderr.</p>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 4: Submission History */}
              {activeTab === 'submissions' && (
                <div className="space-y-2.5">
                  {problemSubmissions.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-500">
                      No persisted MongoDB submissions for this problem yet. Sign in and click &quot;Submit Solution&quot; to record attempts.
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {problemSubmissions.map((sub) => (
                        <div
                          key={sub.id}
                          className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 flex flex-wrap items-center justify-between gap-2 text-xs"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span
                                className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                                  sub.status === 'Accepted'
                                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                    : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                                }`}
                              >
                                {sub.status}
                              </span>
                              <span className="font-mono uppercase font-semibold text-slate-700 dark:text-slate-200">
                                {sub.language}
                              </span>
                              <span className="text-slate-500">
                                {sub.passedTestCases}/{sub.totalTestCases} cases • {sub.executionTimeMs} ms
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-400 mt-1">
                              {new Date(sub.createdAt).toLocaleString()}
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              setLanguage(sub.language);
                              setCode(sub.sourceCode);
                            }}
                            className="px-2.5 py-1 rounded-lg border border-indigo-200 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 font-bold hover:bg-indigo-100"
                          >
                            Load Code
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: AI Code Mentor */}
              {activeTab === 'ai-mentor' && (
                <div className="space-y-3">
                  {aiError && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
                      {aiError}
                    </div>
                  )}
                  {isAiLoading ? (
                    <div className="py-8 text-center space-y-2">
                      <Sparkles className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
                      <p className="text-xs font-bold text-slate-700">Gemini AI Academic Mentor is analyzing your code...</p>
                      <p className="text-[11px] text-slate-500">Examining syntax trees, Big-O bounds, and edge cases.</p>
                    </div>
                  ) : aiResponse ? (
                    <div className="bg-gradient-to-br from-indigo-50/80 via-white to-blue-50/80 dark:from-indigo-950/50 dark:via-slate-900 dark:to-blue-950/40 p-4 rounded-xl border border-indigo-200 dark:border-indigo-800/80 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-black text-indigo-950 dark:text-indigo-200 flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                          AI Feedback: {aiResponse.action.toUpperCase()}
                        </span>
                        {aiResponse.timeComplexity && (
                          <span className="text-[11px] font-bold bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-200 px-2 py-0.5 rounded-md border border-indigo-300 dark:border-indigo-700">
                            Time: {aiResponse.timeComplexity} | Space: {aiResponse.spaceComplexity || 'O(1)'}
                          </span>
                        )}
                      </div>

                      {/* Main Explanation */}
                      <div className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed bg-white dark:bg-slate-900 p-3.5 rounded-lg border border-slate-200/80 dark:border-slate-700 shadow-2xs overflow-hidden">
                        <MarkdownRenderer content={aiResponse.analysis} />
                      </div>

                      {/* Socratic Hints List */}
                      {aiResponse.hints && aiResponse.hints.length > 0 && (
                        <div className="space-y-1.5">
                          <span className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                            Socratic Action Pointers:
                          </span>
                          <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
                            {aiResponse.hints.map((h, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                                <div className="min-w-0 flex-1">
                                  <MarkdownRenderer compact content={h} />
                                </div>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Suggested Fix Concept */}
                      {aiResponse.suggestedFixConcept && (
                        <div className="bg-amber-50 dark:bg-amber-950/40 p-3 rounded-lg border border-amber-200 dark:border-amber-800/70 text-xs text-amber-900 dark:text-amber-100">
                          <strong className="mb-1 block font-bold">Optimization Direction:</strong>
                          <MarkdownRenderer compact content={aiResponse.suggestedFixConcept} />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-6 space-y-3">
                      <Sparkles className="w-8 h-8 mx-auto text-indigo-500 opacity-60" />
                      <p className="text-xs text-slate-600 font-medium max-w-sm mx-auto">
                        Get intelligent Socratic debugging, time complexity breakdowns, and algorithmic nudges without spoiling answers.
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <button
                          onClick={() => handleAiHelp('hint')}
                          className="px-3 py-1.5 bg-amber-600 text-white rounded-xl text-xs font-bold hover:bg-amber-700 shadow-2xs"
                        >
                          Progressive Hint
                        </button>
                        <button
                          onClick={() => handleAiHelp('debug')}
                          className="px-3 py-1.5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 shadow-2xs"
                        >
                          Debug Error
                        </button>
                        <button
                          onClick={() => handleAiHelp('complexity')}
                          className="px-3 py-1.5 bg-slate-800 text-white rounded-xl text-xs font-bold hover:bg-slate-700 shadow-2xs"
                        >
                          Analyze Big-O
                        </button>
                        <button
                          onClick={() => handleAiHelp('optimize')}
                          className="px-3 py-1.5 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 shadow-2xs"
                        >
                          Improve Solution
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
