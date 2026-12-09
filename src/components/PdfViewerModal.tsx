import React, { useEffect, useState } from 'react';
import {
  X,
  Download,
  ZoomIn,
  ZoomOut,
  Sparkles,
  FileText,
  Share2,
  Check,
  ThumbsUp,
  BrainCircuit,
  ExternalLink,
  AlertCircle,
  Loader2,
  RefreshCw
} from 'lucide-react';
import { Note } from '../types';
import { MarkdownRenderer } from './MarkdownRenderer';

interface PdfViewerModalProps {
  note: Note | null;
  onClose: () => void;
  onLikeNote: (noteId: string) => void;
  onSummarizeNoteWithAi: (noteText: string, subject: string, topic: string, noteUrl?: string) => void;
  isPyq?: boolean;
}

export const PdfViewerModal: React.FC<PdfViewerModalProps> = ({
  note,
  onClose,
  onLikeNote,
  onSummarizeNoteWithAi,
  isPyq = false
}) => {
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [copied, setCopied] = useState<boolean>(false);
  const [liked, setLiked] = useState<boolean>(false);
  const [pdfStatus, setPdfStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [pdfError, setPdfError] = useState<string>('');
  const [reloadNonce, setReloadNonce] = useState<number>(0);
  const [privateBlobUrl, setPrivateBlobUrl] = useState<string | null>(null);

  const isPrivateContributionFile = Boolean(note?.downloadUrl?.startsWith('/api/pyq-contributions/'));

  useEffect(() => {
    setZoomLevel(100);
    setCopied(false);
    setLiked(Boolean(note?.likedByMe));
    setPdfError('');

    let createdBlobUrl: string | null = null;

    if (!note || note.fileType !== 'pdf' || !note.downloadUrl) {
      setPrivateBlobUrl(null);
      setPdfStatus('ready');
      return;
    }

    const controller = new AbortController();
    setPdfStatus('loading');
    setPrivateBlobUrl(null);

    const token = (() => {
      try {
        return JSON.parse(localStorage.getItem('smart-study-buddy-user') || '{}').token || '';
      } catch {
        return '';
      }
    })();

    const headers: Record<string, string> = isPrivateContributionFile
      ? token
        ? { Authorization: `Bearer ${token}` }
        : {}
      : { Range: 'bytes=0-1023' };

    fetch(note.downloadUrl, {
      headers,
      signal: controller.signal
    })
      .then(async (res) => {
        if (!res.ok && res.status !== 206) {
          throw new Error(`Document request returned HTTP ${res.status}.`);
        }
        const contentType = (res.headers.get('content-type') || '').toLowerCase();
        if (contentType.includes('text/html') || contentType.includes('application/json')) {
          throw new Error('The requested PDF file is unavailable or returned a non-PDF response.');
        }

        if (isPrivateContributionFile) {
          const blob = await res.blob();
          const headText = await blob.slice(0, 5).text();
          if (blob.size < 64 || headText !== '%PDF-') {
            throw new Error('This file does not appear to be a valid readable PDF document.');
          }
          createdBlobUrl = URL.createObjectURL(blob);
          if (!controller.signal.aborted) {
            setPrivateBlobUrl(createdBlobUrl);
            setPdfStatus('ready');
          } else {
            URL.revokeObjectURL(createdBlobUrl);
          }
          return;
        }

        const chunk = new Uint8Array(await res.arrayBuffer());
        const signature = String.fromCharCode(...chunk.slice(0, 5));
        if (chunk.length < 64 || signature !== '%PDF-') {
          throw new Error('This file does not appear to be a valid readable PDF document.');
        }
        if (!controller.signal.aborted) {
          setPdfStatus('ready');
        }
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setPdfError(err instanceof Error ? err.message : 'Unable to load PDF preview.');
        setPdfStatus('error');
      });

    return () => {
      controller.abort();
      if (createdBlobUrl) URL.revokeObjectURL(createdBlobUrl);
    };
  }, [note?.id, note?.fileType, note?.downloadUrl, isPrivateContributionFile, reloadNonce]);

  if (!note) return null;

  const pdfRenderSrc = privateBlobUrl || note.downloadUrl;
  const pdfDownloadUrl = privateBlobUrl
    ? privateBlobUrl
    : note.downloadUrl
    ? `${note.downloadUrl}${note.downloadUrl.includes('?') ? '&' : '?'}download=1`
    : undefined;

  const handleCopyText = async () => {
    const shareText = note.downloadUrl ? `${note.title} (${window.location.origin}${note.downloadUrl})` : note.content;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const handleDownloadNote = () => {
    if (note.fileType === 'pdf' && pdfDownloadUrl) {
      const element = document.createElement('a');
      element.href = pdfDownloadUrl;
      element.download = `${note.title.replace(/\s+/g, '_')}.pdf`;
      element.rel = 'noopener';
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      return;
    }
    const element = document.createElement('a');
    const file = new Blob([note.content], { type: 'text/markdown;charset=utf-8' });
    const objectUrl = URL.createObjectURL(file);
    element.href = objectUrl;
    element.download = `${note.title.replace(/\s+/g, '_')}_StudyGuide.md`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    URL.revokeObjectURL(objectUrl);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-2 backdrop-blur-sm sm:p-4">
      <div className="flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
        {/* PDF / Study Guide Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-800 bg-slate-900 p-3 text-white sm:flex-nowrap sm:gap-4 sm:p-4">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-500/30 bg-indigo-500/20 text-indigo-300">
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="truncate text-sm font-bold text-white">{note.title}</h3>
                <span className="shrink-0 rounded-md bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-slate-300">
                  {note.fileType === 'pdf' ? 'Uploaded PDF Document' : 'Academic Study Guide'}
                </span>
              </div>
              <p className="truncate text-[11px] text-slate-300">
                {note.subjectName} · Sem {note.semester}
                {note.module ? ` · ${note.module}` : ''}
                {note.fileSize ? ` · ${note.fileSize}` : ''}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-1.5 sm:gap-2">
            {!isPyq && (note.content || note.downloadUrl) && (
              <button
                type="button"
                onClick={() =>
                  onSummarizeNoteWithAi(
                    note.content,
                    note.subjectName,
                    note.topic,
                    note.fileType === 'pdf' ? note.downloadUrl : undefined
                  )
                }
                className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-indigo-700"
                title="AI Summarize & Generate Flashcards"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">AI Summarize</span>
              </button>
            )}

            <div className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 p-1">
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.max(75, z - 15))}
                className="rounded-lg p-1 text-slate-300 hover:bg-slate-700"
                title="Zoom Out"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="px-1 font-mono text-[10px] font-bold text-slate-300">{zoomLevel}%</span>
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.min(150, z + 15))}
                className="rounded-lg p-1 text-slate-300 hover:bg-slate-700"
                title="Zoom In"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopyText}
              className="rounded-xl bg-slate-800 p-2 text-slate-300 transition hover:bg-slate-700"
              title="Copy Reference"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Share2 className="h-4 w-4" />}
            </button>

            {note.fileType === 'pdf' && pdfRenderSrc && !isPrivateContributionFile && (
              <a
                href={pdfRenderSrc}
                target="_blank"
                rel="noreferrer"
                className="hidden sm:inline-flex items-center gap-1 rounded-xl bg-slate-800 px-3 py-2 text-xs font-bold text-slate-200 transition hover:bg-slate-700"
                title="Open PDF in New Tab"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Open Tab</span>
              </a>
            )}

            <button
              type="button"
              onClick={handleDownloadNote}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-indigo-700"
              title="Download PDF"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Download</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close document preview"
              className="ml-1 rounded-xl bg-slate-800 p-2 text-slate-400 transition hover:bg-slate-700 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Viewer Body */}
        <div className="flex flex-1 justify-center overflow-y-auto bg-slate-100 p-3 dark:bg-slate-950 sm:p-6">
          <div
            style={{ fontSize: `${(zoomLevel / 100) * 0.95}rem` }}
            className="flex w-full max-w-4xl flex-col space-y-5 overflow-x-hidden rounded-2xl border border-slate-200/80 bg-white p-4 text-slate-900 shadow-md dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 sm:p-8"
          >
            <div className="border-b border-slate-200 pb-4 dark:border-slate-800">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-md border border-indigo-200/80 bg-indigo-50 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300">
                  {note.topic}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">Updated: {note.createdAt}</span>
              </div>
              <h1 className="text-xl font-black text-slate-900 dark:text-white sm:text-2xl">{note.title}</h1>
            </div>

            {note.summary && (
              <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/80 p-4 text-xs leading-relaxed text-indigo-950 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-100">
                <span className="mb-1.5 flex items-center gap-1.5 font-bold uppercase tracking-wider text-indigo-950 dark:text-indigo-100">
                  <BrainCircuit className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                  Study Overview
                </span>
                <MarkdownRenderer content={note.summary} />
              </div>
            )}

            {note.fileType === 'pdf' && note.downloadUrl ? (
              <div className="flex flex-1 flex-col space-y-3">
                {pdfStatus === 'error' ? (
                  <div className="flex min-h-[380px] flex-col items-center justify-center gap-3 rounded-xl border border-rose-200 bg-rose-50/70 p-6 text-center dark:border-rose-900 dark:bg-rose-950/30">
                    <AlertCircle className="h-8 w-8 text-rose-600 dark:text-rose-400" />
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        Unable to embed PDF preview in this browser view
                      </h4>
                      <p className="max-w-md text-xs text-slate-600 dark:text-slate-300">
                        {pdfError || 'The document preview failed to initialize cleanly.'}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setReloadNonce((n) => n + 1)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        <RefreshCw className="h-3.5 w-3.5" /> Retry Preview
                      </button>
                      <a
                        href={note.downloadUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                      >
                        <ExternalLink className="h-3.5 w-3.5" /> Open PDF in New Tab
                      </a>
                      <a
                        href={pdfDownloadUrl}
                        download={`${note.title.replace(/\s+/g, '_')}.pdf`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <Download className="h-3.5 w-3.5" /> Download PDF
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="relative min-h-[480px] flex-1">
                    {pdfStatus === 'loading' && (
                      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50/90 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-300">
                        <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
                        <span>Validating and loading PDF document...</span>
                      </div>
                    )}
                    <iframe
                      key={`${note.id}-${zoomLevel}-${reloadNonce}-${Boolean(privateBlobUrl)}`}
                      title={note.title}
                      src={pdfRenderSrc ? `${pdfRenderSrc}#zoom=${zoomLevel}&view=FitH` : undefined}
                      onLoad={() => setPdfStatus((prev) => (prev === 'error' ? 'error' : 'ready'))}
                      onError={() => {
                        setPdfError('Browser PDF plugin could not render this frame.');
                        setPdfStatus('error');
                      }}
                      className="min-h-[480px] h-full w-full rounded-xl border border-slate-200 bg-white dark:border-slate-700"
                    />
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-slate-500 dark:text-slate-400">
                    Uploaded by {note.authorName}
                  </span>
                  <div className="flex items-center gap-3">
                    {pdfRenderSrc && !isPrivateContributionFile && (
                      <a
                        href={pdfRenderSrc}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        Open PDF in New Tab <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <a
                      href={pdfDownloadUrl}
                      download={`${note.title.replace(/\s+/g, '_')}.pdf`}
                      className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline dark:text-emerald-400"
                    >
                      Save File <Download className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            ) : (
              <div className="overflow-x-hidden rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 sm:p-6">
                <MarkdownRenderer content={note.content} />
              </div>
            )}

            <div className="flex items-center justify-between border-t border-slate-200 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              {!isPyq ? (
                <button
                  type="button"
                  disabled={liked}
                  onClick={() => {
                    if (!liked) {
                      setLiked(true);
                      onLikeNote(note.id);
                    }
                  }}
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 transition ${
                    liked
                      ? 'border-rose-200/80 bg-rose-50 font-bold text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300'
                      : 'border-slate-200/80 bg-slate-100 text-slate-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  <ThumbsUp className={`h-3.5 w-3.5 ${liked ? 'fill-rose-500 text-rose-500' : ''}`} />
                  <span>{Math.max(0, note.likes)} {note.likes === 1 ? 'Like' : 'Likes'}</span>
                </button>
              ) : (
                <span className="font-semibold">Previous Year Examination Archive</span>
              )}

              <span>Smart Study Buddy Library</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
