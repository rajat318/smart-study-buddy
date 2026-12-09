import React, { useState, useRef, useEffect } from 'react';
import { X, BrainCircuit, Send, Bot, User, Copy, Check, Loader2 } from 'lucide-react';
import { ChatMessage, Degree, Specialization } from '../types';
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
      text: `Hello! I am your AI Academic Mentor for ${selectedDegree?.shortName || 'University'} (${specName}, Semester ${activeSemester}). Ask me any concept questions, technical code queries, legal sections, design principles, or follow-up questions.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [input, setInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const getQuickPresets = () => {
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
          'Explain IPC Section 300 exceptions (Murder vs Culpable Homicide)',
          'Landmark cases on Basic Structure Doctrine (Kesavananda Bharati)',
          'Essential elements of a valid contract under Indian Contract Act',
          'How to draft an argument for Moot Court Memorial?'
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
          'How Banker Algorithm prevents Operating System Deadlocks?'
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
          syllabusTopics: syllabusTopics.slice(0, 12)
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
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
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
              placeholder={`Ask about ${contextSubject} or follow up...`}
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
