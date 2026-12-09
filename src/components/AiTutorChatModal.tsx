import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  BrainCircuit,
  Send,
  Bot,
  User,
  Copy,
  Check,
  Loader2,
  BookOpen,
  Wrench,
  Briefcase,
  ExternalLink,
  Globe,
  Info
} from 'lucide-react';
import { ChatMessage, Degree, Specialization, TutorMode } from '../types';
import { MarkdownRenderer } from './MarkdownRenderer';

interface AiTutorChatModalProps {
  onClose: () => void;
  contextSubject?: string;
  selectedDegree?: Degree;
  selectedSpecialization?: Specialization;
  activeSemester?: number;
  syllabusTopics?: string[];
}

export const AiTutorChatModal: React.FC<AiTutorChatModalProps> = ({
  onClose,
  contextSubject = 'Multi-Disciplinary Academic Studies',
  selectedDegree,
  selectedSpecialization,
  activeSemester = 1,
  syllabusTopics = []
}) => {
  const degName = selectedDegree?.name || 'University Academic';
  const specName = selectedSpecialization?.name || 'Core Curriculum';

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      sender: 'ai',
      text: `Hello! I am your context-aware AI Mentor for **${selectedDegree?.shortName || 'University'}** (${specName}, Semester ${activeSemester}).\n\nAsk me about your syllabus subjects, practical programming & project architectures, real-world industry tools, or career & interview preparation. Switch between **Academic**, **Practical**, and **Industry & Career** modes anytime!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [mode, setMode] = useState<TutorMode>('academic');
  const [preferredLanguage, setPreferredLanguage] = useState<'auto' | 'english' | 'hindi' | 'bengali'>('auto');
  const [input, setInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const getQuickPresets = () => {
    if (mode === 'practical') {
      switch (selectedDegree?.id) {
        case 'law':
          return [
            'How are corporate M&A contracts structured in practice?',
            'Practical checklist for drafting a High Court writ petition',
            'Real-world legal tech tools used in litigation research'
          ];
        case 'multimedia':
          return [
            'Production pipeline from Blender sculpting to Unreal Engine 5',
            'How game studios optimize 3D assets for 60 FPS rendering',
            'Design system workflow using Figma variables and tokens'
          ];
        default:
          return [
            'How is Redis caching used in real-world backend APIs with Node.js?',
            'Compare REST vs WebSockets for live study collaboration apps',
            'Practical Docker + CI/CD workflow for student full-stack projects'
          ];
      }
    }
    if (mode === 'industry') {
      switch (selectedDegree?.id) {
        case 'law':
          return [
            'What skills do corporate law firms look for in final-year interns?',
            'How to prepare for judicial services vs corporate legal interviews?',
            'Impact of AI regulation and DPDP Act compliance on legal careers'
          ];
        case 'multimedia':
          return [
            'What makes a strong 3D & Motion Design portfolio reel for studios?',
            'Key industry tools for UI/UX product designers vs 3D artists',
            'How to prepare for technical art & design critique interviews'
          ];
        default:
          return [
            'What skills matter most for entry-level Backend & AI Engineering roles?',
            'How do modern AI Engineering teams evaluate RAG systems in production?',
            'Project ideas + system design topics for campus placements'
          ];
      }
    }

    switch (selectedDegree?.id) {
      case 'btech':
        return [
          'Explain A* Heuristic Search vs Dijkstra with code',
          'How does ROS 2 Publisher/Subscriber node graph work?',
          'Backpropagation math & gradient descent in PyTorch',
          'Explain dynamic programming optimal substructure with example'
        ];
      case 'law':
        return [
          'Explain IPC / BNS Murder vs Culpable Homicide distinctions',
          'Landmark cases on Basic Structure Doctrine (Kesavananda Bharati)',
          'Essential elements of a valid contract under Indian Contract Act',
          'How to structure an argument for a Moot Court Memorial'
        ];
      case 'multimedia':
        return [
          'Explain 12 Principles of Animation with 3D examples',
          'Difference between Forward Kinematics (FK) and Inverse Kinematics (IK)',
          'How does Unreal Engine 5 Lumen & Nanite pipeline work?',
          'Color harmony principles in UI/UX digital branding'
        ];
      case 'bca':
      default:
        return [
          'Explain C Pointers with dynamic malloc/free code',
          'Write SQL query for 2nd highest salary with subquery',
          'Difference between 2NF and 3NF in DBMS normalization',
          'How Banker Algorithm prevents Operating System Deadlocks'
        ];
    }
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = input.trim();
    if (!query || loading) return;

    const priorHistory = messages.filter((m) => !m.id.startsWith('err-'));
    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          history: priorHistory.slice(-8).map((m) => ({ sender: m.sender, text: m.text })),
          contextSubject,
          degreeName: `${degName} (${selectedDegree?.shortName || ''})`,
          specialization: specName,
          semester: activeSemester,
          syllabusTopics: syllabusTopics.slice(0, 12),
          mode,
          preferredLanguage
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to get answer from AI tutor.');
      }
      if (!data.text || typeof data.text !== 'string') {
        throw new Error('AI Tutor returned an empty response. Please try rephrasing.');
      }

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        mode: data.mode || mode,
        grounded: Boolean(data.grounded),
        groundingNote: typeof data.groundingNote === 'string' ? data.groundingNote : undefined,
        citations: Array.isArray(data.citations) ? data.citations : []
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'ai',
          text: `Error: ${err.message || 'Could not connect to AI Tutor right now.'}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 p-3 backdrop-blur-sm sm:p-4">
      <div className="flex h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 p-4 text-white sm:p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-indigo-500/30 bg-indigo-500/20 text-indigo-300">
              <BrainCircuit className="h-5 w-5 text-indigo-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-black text-white sm:text-base">AI Multi-Degree Academic Mentor</h2>
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                  Context Aware
                </span>
              </div>
              <p className="text-xs text-slate-300">
                {selectedDegree?.shortName || 'Degree'} · Sem {activeSemester} · {specName} · {contextSubject}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI tutor"
            className="rounded-xl bg-white/10 p-2 text-slate-300 hover:bg-white/20 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode & Language Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900/90">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'academic' as const, label: 'Academic Mode', icon: BookOpen },
              { id: 'practical' as const, label: 'Practical Mode', icon: Wrench },
              { id: 'industry' as const, label: 'Industry & Career', icon: Briefcase }
            ].map((item) => {
              const Icon = item.icon;
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-[11px] font-bold transition ${
                    active
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  <Icon className="h-3 w-3" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 text-[11px]">
            <Globe className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value as typeof preferredLanguage)}
              aria-label="Response language"
              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="auto">Auto Language</option>
              <option value="english">English</option>
              <option value="hindi">Hindi</option>
              <option value="bengali">Bengali</option>
            </select>
          </div>
        </div>

        {/* Preset Query Chips */}
        <div className="scrollbar-none flex items-center gap-2 overflow-x-auto border-b border-slate-200 bg-slate-100 px-4 py-2.5 text-[11px] dark:border-slate-800 dark:bg-slate-950/60">
          <span className="shrink-0 font-bold text-slate-500 dark:text-slate-400">Suggestions:</span>
          {getQuickPresets().map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setInput(preset)}
              className="shrink-0 rounded-lg border border-slate-200/80 bg-white px-2.5 py-1 font-medium text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {preset}
            </button>
          ))}
        </div>

        {/* Chat Messages */}
        <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50/50 p-4 dark:bg-slate-950 sm:p-6">
          {messages.map((m) => {
            const isAi = m.sender === 'ai';
            const isErr = isAi && m.id.startsWith('err-');
            return (
              <div key={m.id} className={`flex gap-3 ${isAi ? 'justify-start' : 'justify-end'}`}>
                {isAi && (
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
                    <Bot className="h-4 w-4" />
                  </div>
                )}

                <div
                  className={`group relative min-w-0 max-w-[88%] overflow-hidden rounded-3xl p-4 text-xs leading-relaxed sm:max-w-[85%] sm:text-sm ${
                    isErr
                      ? 'border border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
                      : isAi
                      ? 'border border-slate-200/80 bg-white text-slate-800 shadow-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100'
                      : 'bg-indigo-600 text-white shadow-md'
                  }`}
                >
                  {isAi && !isErr ? (
                    <MarkdownRenderer content={m.text} />
                  ) : (
                    <div className="whitespace-pre-wrap break-words font-sans">{m.text}</div>
                  )}

                  {isAi && !isErr && m.grounded && m.citations && m.citations.length > 0 && (
                    <div className="mt-3 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                      <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                        Verified Web Sources
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {m.citations.map((cite, cIdx) => (
                          <a
                            key={cIdx}
                            href={cite.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex max-w-full items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50/70 px-2 py-1 text-[10px] font-semibold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300"
                          >
                            <span className="truncate max-w-[180px]">{cite.title}</span>
                            <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {isAi && !isErr && m.groundingNote && (
                    <div className="mt-2.5 flex items-start gap-1.5 rounded-xl border border-amber-200/80 bg-amber-50/70 px-2.5 py-2 text-[10px] font-medium text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
                      <Info className="mt-0.5 h-3 w-3 shrink-0" />
                      <span>{m.groundingNote}</span>
                    </div>
                  )}

                  <div className="mt-2 flex items-center justify-between gap-4 text-[10px] text-slate-400">
                    <span>{m.timestamp}</span>
                    {isAi && !isErr && (
                      <button
                        type="button"
                        onClick={() => handleCopyText(m.text, m.id)}
                        className="flex items-center gap-1 font-bold text-slate-500 opacity-0 transition-opacity hover:text-indigo-600 group-hover:opacity-100 dark:text-slate-400"
                      >
                        {copiedId === m.id ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-600" />
                            <span className="text-emerald-600">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Copy Answer</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {!isAi && (
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-white">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            );
          })}

          {loading && (
            <div className="flex justify-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <Bot className="h-4 w-4" />
              </div>
              <div className="flex items-center gap-2 rounded-3xl border border-slate-200/80 bg-white p-4 text-xs font-medium text-slate-600 shadow-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                <span>Analyzing curriculum context...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Form */}
        <form onSubmit={handleSendMessage} className="border-t border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 sm:p-4">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                mode === 'practical'
                  ? `Ask how ${contextSubject} concepts apply in real projects, tools, or code...`
                  : mode === 'industry'
                  ? 'Ask about industry skills, career tracks, emerging tech, or interview prep...'
                  : `Ask about ${contextSubject}, syllabus concepts, or follow up...`
              }
              className="flex-1 rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white sm:text-sm"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="flex items-center gap-1.5 rounded-2xl bg-indigo-600 p-3 text-xs font-bold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-40 sm:px-5"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
