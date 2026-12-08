import React, { useState } from 'react';
import { 
  CheckSquare, 
  Plus, 
  Trash2, 
  Calendar, 
  AlertCircle, 
  Check, 
  Clock, 
  Tag 
} from 'lucide-react';
import { TodoItem } from '../types';

interface TodoTrackerProps {
  todos: TodoItem[];
  onAddTodo: (title: string, subject: string, priority: 'low' | 'medium' | 'high', dueDate: string) => void;
  onToggleTodo: (id: string, completed: boolean) => void;
  onDeleteTodo: (id: string) => void;
}

export const TodoTracker: React.FC<TodoTrackerProps> = ({
  todos,
  onAddTodo,
  onToggleTodo,
  onDeleteTodo
}) => {
  const [newTitle, setNewTitle] = useState<string>('');
  const [newSubject, setNewSubject] = useState<string>('Programming in C');
  const [newPriority, setNewPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [newDueDate, setNewDueDate] = useState<string>(new Date().toISOString().split('T')[0]);

  const [filterPriority, setFilterPriority] = useState<string>('all');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddTodo(newTitle, newSubject, newPriority, newDueDate);
    setNewTitle('');
  };

  const filteredTodos = todos.filter((t) => {
    if (filterPriority === 'all') return true;
    return t.priority === filterPriority;
  });

  const completedCount = todos.filter((t) => t.completed).length;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-indigo-600" />
            <span>Study Tasks & Exam To-Do Tracker</span>
          </h2>
          <p className="text-xs text-slate-500">
            Organize revision goals, lab practical assignments, and homework deadlines.
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 px-4 py-2 rounded-2xl text-right shadow-xs">
          <span className="text-sm font-black text-indigo-600 block">
            {completedCount} / {todos.length}
          </span>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Tasks Completed
          </span>
        </div>
      </div>

      {/* Add New Task Form */}
      <form onSubmit={handleSubmit} className="bg-white border border-slate-200/80 rounded-3xl p-5 space-y-4 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="e.g. Complete C++ Inheritance lab report..."
            className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
          />

          <input
            type="text"
            value={newSubject}
            onChange={(e) => setNewSubject(e.target.value)}
            placeholder="Subject Tag (e.g. DBMS / Java / OS)"
            className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-slate-200">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="flex items-center gap-1 text-xs">
              <span className="text-slate-500 font-bold text-[11px] uppercase mr-1">Priority:</span>
              {(['low', 'medium', 'high'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setNewPriority(p)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold capitalize border transition-all ${
                    newPriority === p
                      ? p === 'high' ? 'bg-rose-50 text-rose-700 border-rose-300' : p === 'medium' ? 'bg-amber-50 text-amber-700 border-amber-300' : 'bg-blue-50 text-blue-700 border-blue-300'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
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
              className="bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-1 text-xs text-slate-700 focus:outline-none font-medium"
            />
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Study Task</span>
          </button>
        </div>
      </form>

      {/* Task List */}
      <div className="space-y-3">
        {filteredTodos.length === 0 ? (
          <div className="bg-white border border-slate-200/80 rounded-2xl p-8 text-center text-slate-400 text-xs">
            No active study tasks. Add your revision targets above!
          </div>
        ) : (
          filteredTodos.map((todo) => (
            <div
              key={todo.id}
              className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                todo.completed
                  ? 'bg-slate-50/60 border-slate-200/60 opacity-60'
                  : 'bg-white border-slate-200/80 hover:border-slate-300 shadow-xs'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <button
                  onClick={() => onToggleTodo(todo.id, !todo.completed)}
                  className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-all ${
                    todo.completed
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'border-slate-300 bg-slate-50 hover:border-indigo-500'
                  }`}
                >
                  {todo.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </button>

                <div>
                  <h4 className={`text-xs sm:text-sm font-bold text-slate-800 ${todo.completed ? 'line-through text-slate-400' : ''}`}>
                    {todo.title}
                  </h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200/80">
                      {todo.subject}
                    </span>
                    <span className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      {todo.dueDate}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase border ${
                  todo.priority === 'high'
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : todo.priority === 'medium'
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-blue-50 text-blue-700 border-blue-200'
                }`}>
                  {todo.priority}
                </span>

                <button
                  onClick={() => onDeleteTodo(todo.id)}
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-all"
                  title="Delete Task"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

            </div>
          ))
        )}
      </div>

    </div>
  );
};
