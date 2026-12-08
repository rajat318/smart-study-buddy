import React, { useState } from 'react';
import { 
  X, 
  Download, 
  ZoomIn, 
  ZoomOut, 
  Sparkles, 
  FileText, 
  Share2, 
  Check, 
  Printer, 
  ThumbsUp, 
  BookOpen, 
  BrainCircuit 
} from 'lucide-react';
import { Note } from '../types';

interface PdfViewerModalProps {
  note: Note | null;
  onClose: () => void;
  onLikeNote: (noteId: string) => void;
  onSummarizeNoteWithAi: (noteText: string, subject: string, topic: string) => void;
}

export const PdfViewerModal: React.FC<PdfViewerModalProps> = ({
  note,
  onClose,
  onLikeNote,
  onSummarizeNoteWithAi
}) => {
  if (!note) return null;

  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [copied, setCopied] = useState<boolean>(false);
  const [liked, setLiked] = useState<boolean>(false);

  const handleCopyText = () => {
    navigator.clipboard.writeText(note.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadNote = () => {
    const element = document.createElement('a');
    const file = new Blob([note.content], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${note.title.replace(/\s+/g, '_')}_Notes.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200/80 rounded-3xl max-w-4xl w-full h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 text-slate-900">
        
        {/* PDF Document Toolbar */}
        <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-4 text-white">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white line-clamp-1">
                {note.title}
              </h3>
              <p className="text-[11px] text-slate-300">
                {note.subjectName} • Sem {note.semester} • {note.authorName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* AI Summarize & Flashcards Generator */}
            <button
              onClick={() => onSummarizeNoteWithAi(note.content, note.subjectName, note.topic)}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all"
              title="AI Summarize & Generate Flashcards"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">AI Summarize</span>
            </button>

            {/* Zoom controls */}
            <div className="hidden md:flex items-center gap-1 bg-slate-800 p-1 rounded-xl border border-slate-700">
              <button
                onClick={() => setZoomLevel((z) => Math.max(75, z - 15))}
                className="p-1 hover:bg-slate-700 rounded-lg text-slate-300"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[10px] font-mono text-slate-300 px-1 font-bold">
                {zoomLevel}%
              </span>
              <button
                onClick={() => setZoomLevel((z) => Math.min(150, z + 15))}
                className="p-1 hover:bg-slate-700 rounded-lg text-slate-300"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Copy / Download */}
            <button
              onClick={handleCopyText}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all"
              title="Copy Note Text"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
            </button>

            <button
              onClick={handleDownloadNote}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all"
              title="Download Note File"
            >
              <Download className="w-4 h-4" />
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Note Content Viewer Canvas */}
        <div className="flex-1 bg-slate-50 p-4 sm:p-8 overflow-y-auto flex justify-center">
          <div
            style={{ fontSize: `${(zoomLevel / 100) * 0.95}rem` }}
            className="w-full max-w-3xl bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-10 text-slate-900 shadow-md space-y-6 leading-relaxed transition-all"
          >
            {/* Simulated Note Header */}
            <div className="pb-6 border-b border-slate-200">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold text-indigo-700 uppercase tracking-widest bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-200/80">
                  {note.topic}
                </span>
                <span className="text-xs text-slate-500">
                  Date: {note.createdAt}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900">
                {note.title}
              </h1>
            </div>

            {/* AI Summary Banner */}
            {note.summary && (
              <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200/80 text-indigo-900 text-xs leading-relaxed">
                <span className="font-bold block mb-1 text-indigo-950 uppercase tracking-wider flex items-center gap-1.5">
                  <BrainCircuit className="w-3.5 h-3.5 text-indigo-600" />
                  Executive Summary
                </span>
                {note.summary}
              </div>
            )}

            {/* Note Body Text */}
            <div className="whitespace-pre-wrap font-mono text-xs sm:text-sm text-slate-800 space-y-2 bg-slate-50 p-5 rounded-xl border border-slate-200/80">
              {note.content}
            </div>

            {/* Footer / Engagement */}
            <div className="pt-6 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    if (!liked) {
                      setLiked(true);
                      onLikeNote(note.id);
                    }
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition-all ${
                    liked
                      ? 'bg-rose-50 text-rose-700 border-rose-200/80 font-bold'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200/80'
                  }`}
                >
                  <ThumbsUp className={`w-3.5 h-3.5 ${liked ? 'fill-rose-500 text-rose-500' : ''}`} />
                  <span>{note.likes + (liked ? 1 : 0)} Likes</span>
                </button>
              </div>

              <span>Source: BCA Study Buddy Library</span>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
