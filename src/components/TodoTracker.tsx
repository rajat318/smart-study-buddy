import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckSquare,
  Edit3,
  Plus,
  Search,
  Trash2,
  X
} from 'lucide-react';
import { TodoItem } from '../types';

type TodoStatusFilter = 'all' | 'pending' | 'completed' | 'overdue' | 'upcoming';
type TodoCategory = NonNullable<TodoItem['category']>;

type TodoActionResult = { ok: boolean; error?: string } | void;

interface TodoTrackerProps {
  todos: TodoItem[];
  onAddTodo: (
    title: string,
    subject: string,
    priority: 'low' | 'medium' | 'high',
    dueDate: string,
    category?: TodoCategory
  ) => Promise<TodoActionResult> | TodoActionResult;
  onEditTodo?: (
    id: string,
    updates: {
      title: string;
      subject: string;
      priority: 'low' | 'medium' | 'high';
      dueDate: string;
      category: TodoCategory;
    }
  ) => Promise<TodoActionResult> | TodoActionResult;
  onToggleTodo: (id: string, completed: boolean) => Promise<TodoActionResult> | TodoActionResult;
  onDeleteTodo: (id: string) => Promise<TodoActionResult> | TodoActionResult;
}

const CATEGORIES: TodoCategory[] = ['General', 'Assignment', 'Revision', 'Lab', 'Exam', 'Study Plan'];

const toLocalIsoDate = (date: Date): string =>
  new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().split('T')[0];

export const TodoTracker: React.FC<TodoTrackerProps> = ({
  todos,
  onAddTodo,
  onEditTodo,
  onToggleTodo,
  onDeleteTodo
}) => {
  const todayIso = useMemo(() => toLocalIsoDate(new Date()), []);
  const weekAheadIso = useMemo(() => toLocalIsoDate(new Date(Date.now() + 7 * 86400000)), []);

  const [newTitle, setNewTitle] = useState<string>('');
  const [newSubject, setNewSubject] = useState<string>('Core Subject');
  const [newCategory, setNewCategory] = useState<TodoCategory>('General');
  const [newPriority, setNewPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [newDueDate, setNewDueDate] = useState<string>(todayIso);

  const [statusFilter, setStatusFilter] = useState<TodoStatusFilter>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [feedback, setFeedback] = useState<string>('');
  const [errorFeedback, setErrorFeedback] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Editing modal state
  const [editingTodo, setEditingTodo] = useState<TodoItem | null>(null);
  const [editTitle, setEditTitle] = useState<string>('');
  const [editSubject, setEditSubject] = useState<string>('');
  const [editCategory, setEditCategory] = useState<TodoCategory>('General');
  const [editPriority, setEditPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [editDueDate, setEditDueDate] = useState<string>(todayIso);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || submitting) return;
    setSubmitting(true);
    setFeedback('');
    setErrorFeedback('');
    try {
      const result = await onAddTodo(
        newTitle.trim(),
        newSubject.trim() || 'General Study',
        newPriority,
        newDueDate,
        newCategory
      );
      if (result && result.ok === false) {
        setErrorFeedback(result.error || 'Could not add task right now.');
        return;
      }
      setNewTitle('');
      setFeedback('Task added successfully.');
    } finally {
      setSubmitting(false);
    }
  };

  const openEdit = (todo: TodoItem) => {
    setEditingTodo(todo);
    setEditTitle(todo.title);
    setEditSubject(todo.subject || 'General Study');
    setEditCategory(todo.category || 'General');
    setEditPriority(todo.priority);
    setEditDueDate(todo.dueDate);
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTodo || !editTitle.trim() || !onEditTodo || submitting) return;
    setSubmitting(true);
    setFeedback('');
    setErrorFeedback('');
    try {
      const result = await onEditTodo(editingTodo.id, {
        title: editTitle.trim(),
        subject: editSubject.trim() || 'General Study',
        category: editCategory,
        priority: editPriority,
        dueDate: editDueDate
      });
      if (result && result.ok === false) {
        setErrorFeedback(result.error || 'Could not update task right now.');
        return;
      }
      setEditingTodo(null);
      setFeedback('Task updated successfully.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (todo: TodoItem) => {
    setErrorFeedback('');
    const result = await onToggleTodo(todo.id, !todo.completed);
    if (result && result.ok === false) {
      setErrorFeedback(result.error || 'Could not update task status.');
    }
  };

  const handleDelete = async (todo: TodoItem) => {
    if (typeof window !== 'undefined' && !window.confirm(`Delete task "${todo.title}"?`)) {
      return;
    }
    setFeedback('');
    setErrorFeedback('');
    const result = await onDeleteTodo(todo.id);
    if (result && result.ok === false) {
      setErrorFeedback(result.error || 'Could not delete task right now.');
      return;
    }
    setFeedback('Task deleted successfully.');
  };

  const isOverdue = (t: TodoItem) => !t.completed && Boolean(t.dueDate) && t.dueDate < todayIso;
  const isUpcoming = (t: TodoItem) =>
    !t.completed && Boolean(t.dueDate) && t.dueDate >= todayIso && t.dueDate <= weekAheadIso;

  const stats = useMemo(() => {
    const completed = todos.filter((t) => t.completed).length;
    const pending = todos.filter((t) => !t.completed).length;
    const overdue = todos.filter((t) => !t.completed && Boolean(t.dueDate) && t.dueDate < todayIso).length;
    const completionPct = todos.length > 0 ? Math.round((completed / todos.length) * 100) : 0;
    return { total: todos.length, completed, pending, overdue, completionPct };
  }, [todos, todayIso]);

  const filteredTodos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return todos.filter((t) => {
      if (statusFilter === 'pending' && t.completed) return false;
      if (statusFilter === 'completed' && !t.completed) return false;
      if (statusFilter === 'overdue' && !isOverdue(t)) return false;
      if (statusFilter === 'upcoming' && !isUpcoming(t)) return false;
      if (filterPriority !== 'all' && t.priority !== filterPriority) return false;
      if (filterCategory !== 'all' && (t.category || 'General') !== filterCategory) return false;
      if (q) {
        const hay = `${t.title} ${t.subject || ''} ${t.category || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [todos, statusFilter, filterPriority, filterCategory, searchQuery, todayIso, weekAheadIso]);

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header & Completion Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-indigo-600" />
            <span>Study Tasks & Exam To-Do Tracker</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Organize revision goals, labs, assignments, and synced Study Plan items.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 px-4 py-2 rounded-2xl shadow-xs text-xs">
          <div>
            <span className="font-black text-indigo-600 dark:text-indigo-400 text-sm">
              {stats.completed}/{stats.total} ({stats.completionPct}%)
            </span>
            <span className="block text-[10px] font-bold text-slate-400 uppercase">Completed</span>
          </div>
          <div className="w-px h-7 bg-slate-200 dark:bg-slate-700" />
          <div>
            <span className="font-black text-amber-600 dark:text-amber-400 text-sm">{stats.pending}</span>
            <span className="block text-[10px] font-bold text-slate-400 uppercase">Pending</span>
          </div>
          {stats.overdue > 0 && (
            <>
              <div className="w-px h-7 bg-slate-200 dark:bg-slate-700" />
              <div>
                <span className="font-black text-rose-600 dark:text-rose-400 text-sm">{stats.overdue}</span>
                <span className="block text-[10px] font-bold text-slate-400 uppercase">Overdue</span>
              </div>
            </>
          )}
        </div>
      </div>

      {errorFeedback && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-4 py-2 text-xs font-medium text-rose-700 dark:text-rose-300 flex items-center justify-between gap-2">
          <span>{errorFeedback}</span>
          <button type="button" onClick={() => setErrorFeedback('')} className="font-bold underline">Dismiss</button>
        </div>
      )}

      {feedback && (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback('')} className="font-bold underline">Dismiss</button>
        </div>
      )}

      {/* Add New Task Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 space-y-3 shadow-xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Task title (e.g. Solve Graph Traversal PYQs)"
            className="sm:col-span-2 admin-input text-xs"
          />
          <input
            type="text"
            value={newSubject}
            onChange={(e) => setNewSubject(e.target.value)}
            placeholder="Subject tag (e.g. DBMS / DSA)"
            className="admin-input text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as TodoCategory)}
              className="admin-input w-auto text-xs"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1">
              {(['low', 'medium', 'high'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setNewPriority(p)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold capitalize border transition-all ${
                    newPriority === p
                      ? p === 'high'
                        ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-700'
                        : p === 'medium'
                        ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700'
                        : 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            <input
              type="date"
              value={newDueDate}
              onChange={(e) => setNewDueDate(e.target.value)}
              className="admin-input w-auto text-xs"
            />
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Task</span>
          </button>
        </div>
      </form>

      {/* Filters & Search Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-3.5 space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {([
            { id: 'all', label: 'All' },
            { id: 'pending', label: 'Pending' },
            { id: 'completed', label: 'Completed' },
            { id: 'overdue', label: 'Overdue' },
            { id: 'upcoming', label: 'Upcoming (7d)' }
          ] as { id: TodoStatusFilter; label: string }[]).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-colors ${
                statusFilter === tab.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks..."
              className="admin-input pl-8 text-xs"
            />
          </div>
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="admin-input text-xs"
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="admin-input text-xs"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-2.5">
        {filteredTodos.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-8 text-center text-slate-400 text-xs">
            No matching study tasks in this view.
          </div>
        ) : (
          filteredTodos.map((todo) => {
            const overdue = isOverdue(todo);
            return (
              <div
                key={todo.id}
                className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                  todo.completed
                    ? 'bg-slate-50/60 dark:bg-slate-900/50 border-slate-200/60 dark:border-slate-800 opacity-70'
                    : overdue
                    ? 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/60 shadow-xs'
                    : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-xs'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => handleToggle(todo)}
                    title={todo.completed ? 'Undo completion' : 'Mark as complete'}
                    aria-label={todo.completed ? `Undo completion for ${todo.title}` : `Mark ${todo.title} as complete`}
                    className={`w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 transition-all ${
                      todo.completed
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 hover:border-indigo-500'
                    }`}
                  >
                    {todo.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </button>

                  <div className="min-w-0">
                    <h4
                      className={`text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 truncate ${
                        todo.completed ? 'line-through text-slate-400' : ''
                      }`}
                    >
                      {todo.title}
                    </h4>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800">
                        {todo.category || 'General'}
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700">
                        {todo.subject || 'General Study'}
                      </span>
                      <span
                        className={`text-[10px] flex items-center gap-1 font-semibold ${
                          overdue ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400'
                        }`}
                      >
                        {overdue ? <AlertCircle className="w-3 h-3" /> : <Calendar className="w-3 h-3" />}
                        {todo.dueDate} {overdue ? '(Overdue)' : ''}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase border ${
                      todo.priority === 'high'
                        ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                        : todo.priority === 'medium'
                        ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                        : 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                    }`}
                  >
                    {todo.priority}
                  </span>

                  {onEditTodo && (
                    <button
                      type="button"
                      onClick={() => openEdit(todo)}
                      className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 text-slate-500 hover:text-indigo-600 transition-all"
                      title="Edit Task"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDelete(todo)}
                    className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-slate-400 hover:text-rose-600 transition-all"
                    title="Delete Task"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Edit Task Modal */}
      {editingTodo && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">Edit Study Task</h3>
              <button onClick={() => setEditingTodo(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={saveEdit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Task Title</label>
                <input required value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="admin-input" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Subject</label>
                  <input value={editSubject} onChange={(e) => setEditSubject(e.target.value)} className="admin-input" />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Category</label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value as TodoCategory)}
                    className="admin-input"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Priority</label>
                  <select
                    value={editPriority}
                    onChange={(e) => setEditPriority(e.target.value as 'low' | 'medium' | 'high')}
                    className="admin-input"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Due Date</label>
                  <input type="date" value={editDueDate} onChange={(e) => setEditDueDate(e.target.value)} className="admin-input" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingTodo(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-bold"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
