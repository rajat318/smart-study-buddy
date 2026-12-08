import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  BrainCircuit, 
  Send, 
  Bot, 
  User, 
  Copy, 
  Check, 
  Sparkles, 
  Code, 
  Loader2,
  Cpu,
  Scale,
  Palette,
  GraduationCap
} from 'lucide-react';
import { ChatMessage, Degree, Specialization } from '../types';

interface AiTutorChatModalProps {
  onClose: () => void;
  contextSubject?: string;
  selectedDegree?: Degree;
  selectedSpecialization?: Specialization;
}

export const AiTutorChatModal: React.FC<AiTutorChatModalProps> = ({
  onClose,
  contextSubject = 'Multi-Disciplinary Academic Studies',
  selectedDegree,
  selectedSpecialization
}) => {
  const degName = selectedDegree?.name || 'University Academic';
  const specName = selectedSpecialization?.name || 'Core Curriculum';

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      sender: 'ai',
      text: `Hello! I am your AI Academic Mentor for ${selectedDegree?.shortName || 'University'} (${specName}). Ask me any concept questions, technical code queries, legal sections, design principles, or exam questions!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [input, setInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const getQuickPresets = () => {
    switch (selectedDegree?.id) {
      case 'btech':
        return [
          'Explain A* Heuristic Search vs Dijkstra with code',
          'How does ROS 2 Publisher/Subscriber node graph work?',
          'Backpropagation math & gradient descent in PyTorch',
          'Solve Navier-Stokes / Fluid Mechanics differential equation'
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
          history: messages,
          contextSubject,
          degreeName: `${degName} (${selectedDegree?.shortName || ''})`,
          specialization: specName
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to get answer from AI tutor.');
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
          text: `⚠️ Error: ${err.message || 'Could not connect to AI Tutor.'}`,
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
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200/80 rounded-3xl max-w-3xl w-full h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 text-slate-900">
        
        {/* Header */}
        <div className="p-4 sm:p-5 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center justify-center">
              <BrainCircuit className="w-5 h-5 text-indigo-300 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-black text-white">
                  AI Multi-Degree Academic Mentor
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Online
                </span>
              </div>
              <p className="text-xs text-slate-300">
                {selectedDegree?.shortName || 'Degree'} • {specName} • {contextSubject}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Preset Query Chips */}
        <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center gap-2 overflow-x-auto text-[11px] scrollbar-none">
          <span className="text-slate-500 font-bold shrink-0">Suggestions:</span>
          {getQuickPresets().map((preset, idx) => (
            <button
              key={idx}
              onClick={() => setInput(preset)}
              className="px-2.5 py-1 rounded-lg bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200/80 shrink-0 transition-all font-medium"
            >
              {preset}
            </button>
          ))}
        </div>

        {/* Chat Messages */}
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 bg-slate-50/50">
          {messages.map((m) => {
            const isAi = m.sender === 'ai';
            return (
              <div
                key={m.id}
                className={`flex gap-3 ${isAi ? 'justify-start' : 'justify-end'}`}
              >
                {isAi && (
                  <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-3xl p-4 text-xs sm:text-sm leading-relaxed relative group ${
                    isAi
                      ? 'bg-white border border-slate-200/80 text-slate-800 shadow-xs'
                      : 'bg-indigo-600 text-white shadow-md'
                  }`}
                >
                  <div className="whitespace-pre-wrap font-sans">{m.text}</div>
                  
                  <div className="mt-2 flex items-center justify-between gap-4 text-[10px] text-slate-400">
                    <span>{m.timestamp}</span>
                    {isAi && (
                      <button
                        onClick={() => handleCopyText(m.text, m.id)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-500 hover:text-indigo-600 flex items-center gap-1 font-bold"
                      >
                        {copiedId === m.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span className="text-emerald-600">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy Answer</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {!isAi && (
                  <div className="w-8 h-8 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}

          {loading && (
            <div className="flex gap-3 justify-start">
              <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs flex items-center gap-2 text-xs text-slate-500 font-bold">
                <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                <span>AI Professor is analyzing and drafting response...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Footer */}
        <form
          onSubmit={handleSendMessage}
          className="p-3 sm:p-4 bg-white border-t border-slate-200 flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask AI Tutor about ${selectedDegree?.shortName || 'Curriculum'} or ${contextSubject}...`}
            className="flex-1 bg-slate-100/80 border border-slate-200/80 rounded-2xl px-4 py-3 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="px-4 sm:px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-md transition-all active:scale-95 shrink-0"
          >
            <span>Send</span>
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>
    </div>
  );
};
