import React, { useState } from 'react';
import { 
  X, 
  BookOpen, 
  Sparkles, 
  FileText, 
  Layers, 
  CheckCircle2, 
  Download, 
  ChevronRight, 
  RotateCw, 
  BrainCircuit, 
  Flame, 
  Heart 
} from 'lucide-react';
import { Subject, Note, Flashcard } from '../types';

interface SubjectDetailModalProps {
  subject: Subject | null;
  notes: Note[];
  onClose: () => void;
  onOpenAiQuiz: (subject: Subject) => void;
  onOpenAiPaper: (subject: Subject) => void;
  onViewNote: (note: Note) => void;
}

export const SubjectDetailModal: React.FC<SubjectDetailModalProps> = ({
  subject,
  notes,
  onClose,
  onOpenAiQuiz,
  onOpenAiPaper,
  onViewNote
}) => {
  if (!subject) return null;

  const subjectNotes = notes.filter((n) => n.subjectId === subject.id || n.subjectName === subject.name);
  
  // Extract all flashcards from subject notes
  const subjectFlashcards: Flashcard[] = subjectNotes.flatMap((n) => n.flashcards || []);

  const [activeTab, setActiveTab] = useState<'syllabus' | 'notes' | 'flashcards'>('syllabus');
  const [currentFlashcardIndex, setCurrentFlashcardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200/80 rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 text-slate-900">
        
        {/* Modal Header */}
        <div className="p-6 bg-slate-900 border-b border-slate-800 flex items-start justify-between gap-4 text-white">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-extrabold text-indigo-300 bg-indigo-500/20 px-2.5 py-0.5 rounded-md border border-indigo-500/30">
                {subject.code}
              </span>
              <span className="text-xs font-semibold text-slate-300">
                BCA Semester {subject.semester} • {subject.credits} Credits
              </span>
            </div>
            <h2 className="text-xl font-extrabold text-white">
              {subject.name}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Bar */}
        <div className="p-4 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between gap-3 overflow-x-auto">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('syllabus')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'syllabus' ? 'bg-indigo-600 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200/80'
              }`}
            >
              Syllabus Topics
            </button>
            <button
              onClick={() => setActiveTab('notes')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'notes' ? 'bg-indigo-600 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200/80'
              }`}
            >
              Study Notes ({subjectNotes.length})
            </button>
            {subjectFlashcards.length > 0 && (
              <button
                onClick={() => setActiveTab('flashcards')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'flashcards' ? 'bg-indigo-600 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200/80'
                }`}
              >
                Flashcards ({subjectFlashcards.length})
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenAiQuiz(subject)}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Quiz</span>
            </button>
            <button
              onClick={() => onOpenAiPaper(subject)}
              className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200/80 text-xs font-bold flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Model Paper</span>
            </button>
          </div>
        </div>

        {/* Modal Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          
          {/* Syllabus Topics Tab */}
          {activeTab === 'syllabus' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
                {subject.description}
              </p>

              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-600" />
                <span>Core Units & Exam Topics</span>
              </h3>

              <div className="space-y-2">
                {subject.topics.map((topic, index) => (
                  <div
                    key={index}
                    className="p-3.5 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-between gap-3 hover:border-indigo-300 transition-all shadow-xs"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold flex items-center justify-center shrink-0 border border-indigo-200/80">
                        {index + 1}
                      </span>
                      <span className="text-xs font-bold text-slate-800">
                        {topic}
                      </span>
                    </div>

                    <button
                      onClick={() => onOpenAiQuiz(subject)}
                      className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 hover:underline flex items-center gap-1"
                    >
                      Quiz Topic <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notes Tab */}
          {activeTab === 'notes' && (
            <div className="space-y-3">
              {subjectNotes.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200/80 text-slate-500 text-xs">
                  No uploaded notes found for this subject yet.
                </div>
              ) : (
                subjectNotes.map((note) => (
                  <div
                    key={note.id}
                    onClick={() => onViewNote(note)}
                    className="p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-indigo-300 cursor-pointer transition-all flex items-center justify-between gap-4 group shadow-xs hover:shadow-md"
                  >
                    <div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200/80 mb-1 inline-block">
                        {note.topic}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600">
                        {note.title}
                      </h4>
                      <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                        {note.summary || note.content}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-bold text-indigo-600 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                        Read <ChevronRight className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Active Recall Flashcards Tab */}
          {activeTab === 'flashcards' && subjectFlashcards.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Card {currentFlashcardIndex + 1} of {subjectFlashcards.length}</span>
                <span className="text-indigo-600 font-bold">Click card to reveal answer</span>
              </div>

              {/* Flashcard Component */}
              <div
                onClick={() => setIsFlipped(!isFlipped)}
                className="min-h-[200px] p-8 rounded-3xl bg-gradient-to-br from-indigo-50 via-white to-blue-50 border-2 border-indigo-200 flex flex-col items-center justify-center text-center cursor-pointer shadow-md hover:border-indigo-500 transition-all select-none group relative"
              >
                <div className="absolute top-4 right-4 text-xs font-bold text-indigo-700 flex items-center gap-1">
                  <RotateCw className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform duration-500" />
                  <span>{isFlipped ? 'Answer' : 'Question'}</span>
                </div>

                <div className="max-w-md">
                  <h4 className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
                    {isFlipped
                      ? subjectFlashcards[currentFlashcardIndex].back
                      : subjectFlashcards[currentFlashcardIndex].front}
                  </h4>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center justify-between gap-2">
                <button
                  disabled={currentFlashcardIndex === 0}
                  onClick={() => {
                    setIsFlipped(false);
                    setCurrentFlashcardIndex((prev) => Math.max(0, prev - 1));
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-xs font-semibold text-slate-700 border border-slate-200/80"
                >
                  Previous Card
                </button>

                <button
                  onClick={() => setIsFlipped(!isFlipped)}
                  className="px-4 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200/80 text-xs font-bold"
                >
                  Flip Card
                </button>

                <button
                  disabled={currentFlashcardIndex === subjectFlashcards.length - 1}
                  onClick={() => {
                    setIsFlipped(false);
                    setCurrentFlashcardIndex((prev) => Math.min(subjectFlashcards.length - 1, prev + 1));
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-xs font-semibold text-slate-700 border border-slate-200/80"
                >
                  Next Card
                </button>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
