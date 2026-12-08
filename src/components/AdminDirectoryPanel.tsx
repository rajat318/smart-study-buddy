import React, { useEffect, useState } from 'react';
import { Degree, Resource, Subject, User } from '../types';

interface Props {
  kind: 'degrees' | 'resources' | 'students';
}

const headers = () => ({
  Authorization: `Bearer ${JSON.parse(localStorage.getItem('smart-study-buddy-user') || '{}').token || ''}`
});

export const AdminDirectoryPanel: React.FC<Props> = ({ kind }) => {
  const [items, setItems] = useState<Array<Degree | Resource | User>>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [form, setForm] = useState({
    title: '',
    channelName: '',
    category: 'Video Tutorial' as Resource['category'],
    type: 'youtube_playlist' as NonNullable<Resource['type']>,
    language: 'Hindi',
    playlistUrl: '',
    subjectId: '',
    description: '',
    tags: 'Video, Curriculum'
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadItems = () => {
    const endpoint =
      kind === 'degrees' ? '/api/admin/degrees' : kind === 'resources' ? '/api/admin/resources' : '/api/admin/students';
    fetch(endpoint, { headers: headers() })
      .then((response) => response.json())
      .then((data) => setItems(data[kind] || []))
      .catch(() => setItems([]));
  };

  useEffect(() => {
    loadItems();
    if (kind === 'resources') {
      fetch('/api/admin/subjects', { headers: headers() })
        .then((response) => response.json())
        .then((data) => setSubjects(data.subjects || []));
    }
  }, [kind]);

  const title =
    kind === 'degrees' ? 'Degree & Branch Manager' : kind === 'resources' ? 'Resource & Links Manager' : 'Student Directory';

  const resetForm = () => {
    setEditingId(null);
    setForm({
      title: '',
      channelName: '',
      category: 'Video Tutorial',
      type: 'youtube_playlist',
      language: 'Hindi',
      playlistUrl: '',
      subjectId: '',
      description: '',
      tags: 'Video, Curriculum'
    });
  };

  const saveResource = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage(null);
    const response = await fetch(editingId ? `/api/admin/resources/${editingId}` : '/api/admin/resources', {
      method: editingId ? 'PUT' : 'POST',
      headers: { ...headers(), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: form.title,
        channelName: form.channelName || 'Academic Reference',
        category: form.category,
        type: form.type,
        language: form.language,
        playlistUrl: form.playlistUrl,
        link: form.playlistUrl,
        subjectId: form.subjectId,
        description: form.description,
        tags: form.tags
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean)
      })
    });
    const data = await response.json();
    if (response.ok) {
      setMessage({ type: 'ok', text: editingId ? 'Resource updated.' : 'Resource added.' });
      resetForm();
      loadItems();
    } else {
      setMessage({ type: 'err', text: data.error || 'Unable to save resource.' });
    }
  };

  const deleteResource = async (id: string) => {
    if (!window.confirm('Delete this resource?')) return;
    await fetch(`/api/admin/resources/${id}`, { method: 'DELETE', headers: headers() });
    loadItems();
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">Admin management</p>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white">{title}</h2>
      </div>

      {kind === 'resources' && (
        <form
          onSubmit={saveResource}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2 lg:grid-cols-3"
        >
          <input
            required
            placeholder="Resource / Video / Book Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="admin-input"
          />
          <input
            placeholder="Channel / Publisher / Author"
            value={form.channelName}
            onChange={(e) => setForm({ ...form, channelName: e.target.value })}
            className="admin-input"
          />
          <select
            value={form.category}
            onChange={(e) => {
              const cat = e.target.value as Resource['category'];
              const nextType =
                cat === 'Book'
                  ? 'reference_book'
                  : cat === 'PDF Note' || cat === 'Documentation' || cat === 'Lab Manual'
                  ? 'documentation'
                  : 'youtube_playlist';
              setForm({ ...form, category: cat, type: nextType });
            }}
            className="admin-input"
          >
            <option value="Video Tutorial">Video Tutorial / Playlist</option>
            <option value="PDF Note">PDF Note Link</option>
            <option value="Book">Reference Book</option>
            <option value="Lab Manual">Lab Manual</option>
            <option value="Documentation">Official Docs</option>
          </select>

          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value as NonNullable<Resource['type']> })}
            className="admin-input"
          >
            <option value="youtube_playlist">YouTube Playlist</option>
            <option value="youtube_video">YouTube Video</option>
            <option value="reference_book">Reference Book Link</option>
            <option value="documentation">PDF / Documentation Link</option>
          </select>

          <select
            value={form.language}
            onChange={(e) => setForm({ ...form, language: e.target.value })}
            className="admin-input"
          >
            <option value="Hindi">Hindi</option>
            <option value="English">English</option>
            <option value="Bilingual">Bilingual</option>
          </select>

          <select
            required
            value={form.subjectId}
            onChange={(e) => setForm({ ...form, subjectId: e.target.value })}
            className="admin-input"
          >
            <option value="">Target Subject</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.degreeId?.toUpperCase()} Sem {subject.semester} · {subject.code} - {subject.name}
              </option>
            ))}
          </select>

          <input
            required
            type="url"
            placeholder="External URL (https://...)"
            value={form.playlistUrl}
            onChange={(e) => setForm({ ...form, playlistUrl: e.target.value })}
            className="admin-input sm:col-span-2"
          />
          <input
            placeholder="Tags (comma separated)"
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
            className="admin-input"
          />
          <input
            placeholder="Short description (optional)"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="admin-input sm:col-span-2 lg:col-span-3"
          />

          <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
            <button type="submit" className="flex-1 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-700">
              {editingId ? 'Update Resource' : 'Add Resource'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
            )}
          </div>
          {message && (
            <p
              className={`text-sm font-semibold sm:col-span-2 lg:col-span-3 ${
                message.type === 'ok' ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {message.text}
            </p>
          )}
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => {
          if (kind === 'degrees') {
            const degree = item as Degree;
            return (
              <div key={degree.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <h3 className="font-black text-slate-900 dark:text-white">{degree.name}</h3>
                <p className="mt-1 text-sm text-slate-500">
                  {degree.totalSemesters} semesters · {degree.specializations.length} branches
                </p>
              </div>
            );
          }
          if (kind === 'resources') {
            const resource = item as Resource;
            return (
              <div key={resource.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-1 flex flex-wrap gap-1.5">
                  <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                    {resource.category}
                  </span>
                  {resource.language && (
                    <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                      {resource.language}
                    </span>
                  )}
                </div>
                <h3 className="font-black text-slate-900 dark:text-white">{resource.title}</h3>
                <p className="mt-1 text-xs text-slate-500">
                  {resource.channelName || resource.category} · {resource.subjectName} · Sem {resource.semester}
                </p>
                <div className="mt-3 flex gap-3">
                  <a
                    href={resource.playlistUrl || resource.link}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-indigo-600 dark:text-indigo-400"
                  >
                    Open link
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(resource.id);
                      setForm({
                        title: resource.title,
                        channelName: resource.channelName || '',
                        category: resource.category || 'Video Tutorial',
                        type: resource.type || 'youtube_playlist',
                        language: resource.language || 'Hindi',
                        playlistUrl: resource.playlistUrl || resource.link,
                        subjectId: resource.subjectId,
                        description: resource.description || '',
                        tags: (resource.tags || []).join(', ')
                      });
                    }}
                    className="text-xs font-bold text-emerald-600 dark:text-emerald-400"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteResource(resource.id)}
                    className="text-xs font-bold text-rose-600 dark:text-rose-400"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          }
          const student = item as User;
          return (
            <div key={student.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h3 className="font-black text-slate-900 dark:text-white">{student.name}</h3>
              <p className="mt-1 text-sm text-slate-500">{student.email}</p>
              <p className="mt-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                {student.degreeId} · Semester {student.semester}
              </p>
            </div>
          );
        })}
        {items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-sm text-slate-500 dark:border-slate-700">
            No records available.
          </div>
        )}
      </div>
    </div>
  );
};
