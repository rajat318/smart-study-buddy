import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  ExternalLink,
  FileText,
  ListVideo,
  Loader2,
  Play,
  Search,
  X,
  Youtube
} from 'lucide-react';
import { Degree, Resource, Specialization } from '../types';

interface StudentResourcesProps {
  selectedDegree?: Degree;
  selectedSpecialization?: Specialization;
  activeSemester?: number;
}

const extractYouTubeVideoId = (rawUrl: string | undefined): string | null => {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      return parsed.pathname.split('/').filter(Boolean)[0] || null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsed.pathname === '/watch') return parsed.searchParams.get('v');
      if (parsed.pathname.startsWith('/embed/')) {
        const seg = parsed.pathname.replace('/embed/', '').split('/')[0];
        return seg && seg !== 'videoseries' ? seg : null;
      }
    }
  } catch {
    return null;
  }
  return null;
};

const isEmbeddableUrl = (rawUrl: string | undefined): boolean => {
  if (!rawUrl) return false;
  return rawUrl.includes('youtube.com/embed/') || rawUrl.includes('player.vimeo.com');
};

export const StudentResources: React.FC<StudentResourcesProps> = ({
  selectedDegree,
  selectedSpecialization,
  activeSemester
}) => {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<'all' | 'videos' | 'hindi' | 'pdf' | 'books'>('all');
  const [skillLevelFilter, setSkillLevelFilter] = useState<'all' | 'Beginner' | 'Intermediate' | 'Advanced'>('all');
  const [languageFilter, setLanguageFilter] = useState<'all' | 'English' | 'Hindi' | 'Bengali'>('all');
  const [scopeSemesterOnly, setScopeSemesterOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [playing, setPlaying] = useState<Resource | null>(null);

  const loadResources = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      params.set('limit', '60');
      if (selectedDegree?.id) params.set('degree', selectedDegree.id);
      if (selectedSpecialization?.id && selectedSpecialization.id !== 'all') {
        params.set('specialization', selectedSpecialization.id);
      }
      if (scopeSemesterOnly && activeSemester) {
        params.set('semester', String(activeSemester));
      }
      if (skillLevelFilter !== 'all') {
        params.set('skillLevel', skillLevelFilter);
      }
      if (languageFilter !== 'all') {
        params.set('language', languageFilter);
      }
      const res = await fetch(`/api/resources/recommended?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load learning resources.');
      setResources(data.resources || []);
    } catch (err: any) {
      setError(err.message || 'Unable to load learning resources.');
      setResources([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadResources();
  }, [selectedDegree?.id, selectedSpecialization?.id, scopeSemesterOnly, activeSemester, skillLevelFilter, languageFilter]);

  const visible = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return resources.filter((resource) => {
      const isVideo =
        resource.type === 'youtube_playlist' ||
        resource.type === 'youtube_video' ||
        resource.category === 'Video Tutorial';
      const isPdfOrDocs =
        resource.category === 'PDF Note' ||
        resource.category === 'Documentation' ||
        resource.type === 'documentation';
      const isBookOrLab =
        resource.category === 'Book' ||
        resource.category === 'Lab Manual' ||
        resource.type === 'reference_book';

      if (filter === 'videos' && !isVideo) return false;
      if (filter === 'hindi' && resource.language !== 'Hindi') return false;
      if (filter === 'pdf' && !isPdfOrDocs) return false;
      if (filter === 'books' && !isBookOrLab) return false;

      if (q) {
        return (
          resource.title.toLowerCase().includes(q) ||
          (resource.channelName || '').toLowerCase().includes(q) ||
          resource.subjectName.toLowerCase().includes(q) ||
          (resource.subjectCode || '').toLowerCase().includes(q) ||
          (resource.module || '').toLowerCase().includes(q) ||
          (resource.topics || []).some((t) => t.toLowerCase().includes(q)) ||
          (resource.description || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [resources, filter, searchQuery]);

  const renderCardThumbnail = (resource: Resource) => {
    const targetUrl = resource.embedUrl || resource.playlistUrl || resource.link;
    const videoId = extractYouTubeVideoId(resource.embedUrl) || extractYouTubeVideoId(resource.playlistUrl || resource.link);
    const isVideo =
      resource.type === 'youtube_playlist' ||
      resource.type === 'youtube_video' ||
      resource.category === 'Video Tutorial';

    if (videoId) {
      return (
        <button
          type="button"
          onClick={() => setPlaying(resource)}
          className="group relative block aspect-video w-full overflow-hidden bg-slate-900"
        >
          <img
            src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
            alt={resource.title}
            className="h-full w-full object-cover opacity-85 transition group-hover:scale-105"
          />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="rounded-full bg-white/95 p-3 text-indigo-600 shadow-lg">
              <Play className="h-5 w-5 fill-current" />
            </span>
          </span>
        </button>
      );
    }

    if (isVideo) {
      const canEmbed = isEmbeddableUrl(resource.embedUrl);
      const handleVideoClick = () => {
        if (canEmbed) {
          setPlaying(resource);
        } else {
          window.open(resource.playlistUrl || resource.link, '_blank', 'noopener,noreferrer');
        }
      };

      return (
        <button
          type="button"
          onClick={handleVideoClick}
          className="group relative flex aspect-video w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-4 text-white"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-600/90 text-white shadow-lg transition group-hover:scale-105">
            {resource.type === 'youtube_playlist' ? (
              <ListVideo className="h-6 w-6" />
            ) : (
              <Youtube className="h-6 w-6" />
            )}
          </div>
          <span className="text-xs font-bold text-slate-200 line-clamp-1">
            {resource.channelName || 'YouTube Learning Resource'}
          </span>
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-200">
            {resource.type === 'youtube_playlist' ? 'Playlist' : 'Video Search'}
          </span>
        </button>
      );
    }

    const isBook = resource.category === 'Book' || resource.type === 'reference_book';
    return (
      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/60">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
          {isBook ? (
            <BookOpen className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          ) : (
            <FileText className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          )}
          {resource.category}
        </span>
        {resource.fileSize && <span className="text-[11px] font-semibold text-slate-400">{resource.fileSize}</span>}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            {selectedDegree ? `${selectedDegree.shortName} curriculum library` : 'Subject resource library'}
          </p>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white sm:text-3xl">
            Curated Learning Resources
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            YouTube video playlists, reference books, and documentation mapped to your degree & subjects.
          </p>
        </div>

        {activeSemester && (
          <button
            type="button"
            onClick={() => setScopeSemesterOnly((prev) => !prev)}
            className={`self-start rounded-xl border px-3 py-2 text-xs font-bold transition sm:self-auto ${
              scopeSemesterOnly
                ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {scopeSemesterOnly ? `Showing Semester ${activeSemester} Only` : `All Semesters (Sem ${activeSemester} Active)`}
          </button>
        )}
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {[
            ['all', 'All Resources'],
            ['videos', 'Video Tutorials & Playlists'],
            ['hindi', 'Hindi Playlists'],
            ['pdf', 'PDF Notes & Docs'],
            ['books', 'Books & Lab Manuals']
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id as typeof filter)}
              className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                filter === id
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={skillLevelFilter}
            onChange={(e) => setSkillLevelFilter(e.target.value as typeof skillLevelFilter)}
            aria-label="Filter by skill level"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="all">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          <select
            value={languageFilter}
            onChange={(e) => setLanguageFilter(e.target.value as typeof languageFilter)}
            aria-label="Filter by language"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="all">All Languages</option>
            <option value="English">English</option>
            <option value="Hindi">Hindi</option>
            <option value="Bengali">Bengali</option>
          </select>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search subjects, modules, topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white p-12 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" /> Loading resources...
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-rose-200 bg-rose-50/70 p-8 text-center text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300">
          <AlertCircle className="h-6 w-6" />
          <p>{error}</p>
          <button
            type="button"
            onClick={() => void loadResources()}
            className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
          >
            Retry
          </button>
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 space-y-2">
          <p className="font-bold text-slate-700 dark:text-slate-200">
            No curated external resources matched these exact filters.
          </p>
          <p className="text-xs">
            Try resetting your level, language, or semester filters instead of browsing unrelated material.
          </p>
          {(filter !== 'all' || skillLevelFilter !== 'all' || languageFilter !== 'all' || scopeSemesterOnly || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setSkillLevelFilter('all');
                setLanguageFilter('all');
                setScopeSemesterOnly(false);
                setSearchQuery('');
              }}
              className="mt-1 inline-flex items-center rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((resource) => {
            const href = resource.playlistUrl || resource.link;
            const hasRealUrl = Boolean(href && href !== '#' && /^https?:\/\//i.test(href));
            return (
              <article
                key={resource.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  {renderCardThumbnail(resource)}
                  <div className="p-4">
                    <div className="mb-2 flex flex-wrap gap-1.5">
                      <span className="rounded-md bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                        {resource.channelName || resource.provider || resource.category}
                      </span>
                      <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                        External Resource
                      </span>
                      {resource.skillLevel && (
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {resource.skillLevel}
                        </span>
                      )}
                      {resource.language && (
                        <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                          {resource.language}
                        </span>
                      )}
                    </div>
                    <h2 className="line-clamp-2 text-sm font-black text-slate-900 dark:text-white">{resource.title}</h2>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {resource.subjectName} · Sem {resource.semester}
                      {resource.module ? ` · ${resource.module}` : ''}
                    </p>
                    {resource.relevanceReason && (
                      <p className="mt-1.5 rounded-lg bg-emerald-50/70 px-2 py-1 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                        Why relevant: {resource.relevanceReason}
                      </p>
                    )}
                    {resource.description && (
                      <p className="mt-2 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                        {resource.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-4 py-3 dark:border-slate-800">
                  {resource.tags && resource.tags.length > 0 ? (
                    <span className="truncate text-[10px] font-semibold text-slate-400">
                      {resource.tags.join(' · ')}
                    </span>
                  ) : (
                    <span className="text-[10px] font-semibold text-slate-400">{resource.category}</span>
                  )}
                  {hasRealUrl ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-700"
                    >
                      Open Link <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <span className="ml-auto text-[11px] font-semibold text-slate-400">Reference Entry</span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {playing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-slate-900 shadow-2xl">
            <div className="flex items-center justify-between p-3 text-white">
              <strong className="truncate text-sm">{playing.title}</strong>
              <button type="button" onClick={() => setPlaying(null)} aria-label="Close player">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="aspect-video bg-black">
              <iframe
                title={playing.title}
                src={playing.embedUrl || playing.playlistUrl}
                className="h-full w-full"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
