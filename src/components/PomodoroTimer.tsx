import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bell,
  BellOff,
  Clock,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  SkipForward,
  Volume2,
  VolumeX
} from 'lucide-react';
import { PomodoroStatsResponse } from '../types';

type TimerMode = 'focus' | 'shortBreak' | 'longBreak';
type TimerStatus = 'idle' | 'running' | 'paused';

interface StoredPomodoroState {
  mode: TimerMode;
  status: TimerStatus;
  durations: Record<TimerMode, number>; // in minutes
  endTimeMs: number | null;
  remainingSeconds: number;
  subject: string;
  sessionKey: string;
  soundEnabled: boolean;
  notificationsEnabled: boolean;
}

const STORAGE_KEY = 'smart-study-buddy-pomodoro-v1';

const DEFAULT_DURATIONS: Record<TimerMode, number> = {
  focus: 25,
  shortBreak: 5,
  longBreak: 15
};

const makeSessionKey = () => `sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const readStoredState = (): StoredPomodoroState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredPomodoroState>;
      const durations: Record<TimerMode, number> = {
        focus: Math.min(90, Math.max(1, Number(parsed.durations?.focus) || 25)),
        shortBreak: Math.min(30, Math.max(1, Number(parsed.durations?.shortBreak) || 5)),
        longBreak: Math.min(60, Math.max(1, Number(parsed.durations?.longBreak) || 15))
      };
      const mode: TimerMode =
        parsed.mode === 'shortBreak' || parsed.mode === 'longBreak' ? parsed.mode : 'focus';
      const status: TimerStatus =
        parsed.status === 'running' || parsed.status === 'paused' ? parsed.status : 'idle';
      let remainingSeconds = Number(parsed.remainingSeconds);
      if (!Number.isFinite(remainingSeconds) || remainingSeconds < 0) {
        remainingSeconds = durations[mode] * 60;
      }
      if (status === 'running' && typeof parsed.endTimeMs === 'number') {
        remainingSeconds = Math.max(0, Math.ceil((parsed.endTimeMs - Date.now()) / 1000));
      }
      return {
        mode,
        status,
        durations,
        endTimeMs: status === 'running' ? parsed.endTimeMs || null : null,
        remainingSeconds,
        subject: typeof parsed.subject === 'string' ? parsed.subject : 'Deep Focus',
        sessionKey: typeof parsed.sessionKey === 'string' ? parsed.sessionKey : makeSessionKey(),
        soundEnabled: parsed.soundEnabled !== false,
        notificationsEnabled: Boolean(parsed.notificationsEnabled)
      };
    }
  } catch {
    // ignore corrupted local storage
  }
  return {
    mode: 'focus',
    status: 'idle',
    durations: { ...DEFAULT_DURATIONS },
    endTimeMs: null,
    remainingSeconds: DEFAULT_DURATIONS.focus * 60,
    subject: 'Deep Focus',
    sessionKey: makeSessionKey(),
    soundEnabled: true,
    notificationsEnabled: false
  };
};

export const PomodoroTimer: React.FC = () => {
  const [timerState, setTimerState] = useState<StoredPomodoroState>(() => readStoredState());
  const [stats, setStats] = useState<PomodoroStatsResponse | null>(null);
  const [loadingStats, setLoadingStats] = useState<boolean>(true);
  const [statusNotice, setStatusNotice] = useState<string>('');
  const [errorNotice, setErrorNotice] = useState<string>('');
  const [showSettings, setShowSettings] = useState<boolean>(false);

  const completedSessionKeysRef = useRef<Set<string>>(new Set());

  const getToken = () => {
    try {
      return JSON.parse(localStorage.getItem('smart-study-buddy-user') || '{}').token || '';
    } catch {
      return '';
    }
  };

  const fetchStats = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setLoadingStats(false);
      return;
    }
    try {
      const tz = new Date().getTimezoneOffset();
      const res = await fetch(`/api/pomodoro/sessions?tzOffsetMinutes=${tz}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = (await res.json()) as PomodoroStatsResponse;
        setStats(data);
      }
    } catch {
      // keep existing UI clean
    } finally {
      setLoadingStats(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // Persist timer state cleanly on changes so tab switches & page refreshes restore accurately
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(timerState));
    } catch {
      // ignore storage quota errors
    }
  }, [timerState]);

  const playCompletionChime = useCallback((enabled: boolean) => {
    if (!enabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.08, now + idx * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.14);
        osc.stop(now + idx * 0.14 + 0.36);
      });
    } catch {
      // audio playback optional
    }
  }, []);

  const triggerBrowserNotification = useCallback((enabled: boolean, completedMode: TimerMode) => {
    if (!enabled || typeof Notification === 'undefined') return;
    if (Notification.permission === 'granted') {
      const title =
        completedMode === 'focus' ? 'Focus Session Complete!' : 'Break Complete — Back to Study!';
      const body =
        completedMode === 'focus'
          ? 'Your completed focus session has been recorded. Take a breather.'
          : 'Ready to start your next study focus block.';
      try {
        new Notification(title, { body });
      } catch {
        // notification optional
      }
    }
  }, []);

  const persistCompletedSession = useCallback(
    async (completedMode: TimerMode, durationMinutes: number, sessionKey: string, subject: string) => {
      if (completedSessionKeysRef.current.has(sessionKey)) return;
      completedSessionKeysRef.current.add(sessionKey);

      const token = getToken();
      if (!token) {
        setStatusNotice('Timer completed. Sign in to save focus sessions to MongoDB.');
        return;
      }
      try {
        const res = await fetch('/api/pomodoro/sessions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            sessionKey,
            mode: completedMode,
            durationMinutes,
            subject: subject.trim() || 'Deep Focus',
            completedAt: new Date().toISOString()
          })
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setErrorNotice(data.error || 'Could not persist focus session.');
          return;
        }
        setErrorNotice('');
        setStatusNotice(
          completedMode === 'focus'
            ? `Recorded ${durationMinutes}m focus session in MongoDB.`
            : 'Break finished.'
        );
        await fetchStats();
      } catch {
        setErrorNotice('Network error while saving Pomodoro session.');
      }
    },
    [fetchStats]
  );

  const handleNaturalCompletion = useCallback(
    (snapshot: StoredPomodoroState) => {
      playCompletionChime(snapshot.soundEnabled);
      triggerBrowserNotification(snapshot.notificationsEnabled, snapshot.mode);
      if (snapshot.mode === 'focus') {
        persistCompletedSession(
          snapshot.mode,
          snapshot.durations.focus,
          snapshot.sessionKey,
          snapshot.subject
        );
      }
      const nextMode: TimerMode = snapshot.mode === 'focus' ? 'shortBreak' : 'focus';
      setTimerState((prev) => ({
        ...prev,
        mode: nextMode,
        status: 'idle',
        endTimeMs: null,
        remainingSeconds: prev.durations[nextMode] * 60,
        sessionKey: makeSessionKey()
      }));
    },
    [persistCompletedSession, playCompletionChime, triggerBrowserNotification]
  );

  // Wall-clock tick + visibility reconciliation for accurate background & tab-switch timing
  useEffect(() => {
    if (timerState.status !== 'running' || !timerState.endTimeMs) return;

    const reconcile = () => {
      const rem = Math.max(0, Math.ceil((timerState.endTimeMs! - Date.now()) / 1000));
      if (rem <= 0) {
        handleNaturalCompletion(timerState);
      } else {
        setTimerState((prev) =>
          prev.remainingSeconds === rem ? prev : { ...prev, remainingSeconds: rem }
        );
      }
    };

    reconcile();
    const intervalId = setInterval(reconcile, 500);
    const onVisChange = () => {
      if (document.visibilityState === 'visible') reconcile();
    };
    document.addEventListener('visibilitychange', onVisChange);

    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisChange);
    };
  }, [timerState.status, timerState.endTimeMs, timerState, handleNaturalCompletion]);

  const handleStartOrResume = () => {
    setErrorNotice('');
    setStatusNotice('');
    setTimerState((prev) => {
      const secs = prev.remainingSeconds > 0 ? prev.remainingSeconds : prev.durations[prev.mode] * 60;
      return {
        ...prev,
        status: 'running',
        remainingSeconds: secs,
        endTimeMs: Date.now() + secs * 1000
      };
    });
  };

  const handlePause = () => {
    setTimerState((prev) => {
      const rem = prev.endTimeMs ? Math.max(0, Math.ceil((prev.endTimeMs - Date.now()) / 1000)) : prev.remainingSeconds;
      return {
        ...prev,
        status: 'paused',
        endTimeMs: null,
        remainingSeconds: rem
      };
    });
  };

  const handleReset = () => {
    setStatusNotice('');
    setTimerState((prev) => ({
      ...prev,
      status: 'idle',
      endTimeMs: null,
      remainingSeconds: prev.durations[prev.mode] * 60,
      sessionKey: makeSessionKey()
    }));
  };

  const handleSkip = () => {
    setStatusNotice('Skipped to next phase (no session logged).');
    setTimerState((prev) => {
      const nextMode: TimerMode = prev.mode === 'focus' ? 'shortBreak' : 'focus';
      return {
        ...prev,
        mode: nextMode,
        status: 'idle',
        endTimeMs: null,
        remainingSeconds: prev.durations[nextMode] * 60,
        sessionKey: makeSessionKey()
      };
    });
  };

  const handleSwitchMode = (newMode: TimerMode) => {
    setStatusNotice('');
    setTimerState((prev) => ({
      ...prev,
      mode: newMode,
      status: 'idle',
      endTimeMs: null,
      remainingSeconds: prev.durations[newMode] * 60,
      sessionKey: makeSessionKey()
    }));
  };

  const handleDurationChange = (targetMode: TimerMode, rawVal: number) => {
    const clamped =
      targetMode === 'focus'
        ? Math.min(90, Math.max(1, rawVal))
        : targetMode === 'shortBreak'
        ? Math.min(30, Math.max(1, rawVal))
        : Math.min(60, Math.max(1, rawVal));
    setTimerState((prev) => {
      const nextDurations = { ...prev.durations, [targetMode]: clamped };
      const shouldResetClock = prev.mode === targetMode && prev.status === 'idle';
      return {
        ...prev,
        durations: nextDurations,
        remainingSeconds: shouldResetClock ? clamped * 60 : prev.remainingSeconds
      };
    });
  };

  const handleToggleNotifications = async () => {
    if (timerState.notificationsEnabled) {
      setTimerState((prev) => ({ ...prev, notificationsEnabled: false }));
      return;
    }
    if (typeof Notification === 'undefined') {
      setErrorNotice('Browser notifications are not supported in this browser.');
      return;
    }
    if (Notification.permission === 'default') {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setErrorNotice('Notification permission was declined by browser.');
        return;
      }
    } else if (Notification.permission === 'denied') {
      setErrorNotice('Browser notifications are blocked in site settings.');
      return;
    }
    setErrorNotice('');
    setTimerState((prev) => ({ ...prev, notificationsEnabled: true }));
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const totalModeSeconds = timerState.durations[timerState.mode] * 60;
  const progressPercentage = Math.min(
    100,
    Math.max(0, ((totalModeSeconds - timerState.remainingSeconds) / Math.max(1, totalModeSeconds)) * 100)
  );

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-600" />
            <span>Study Focus Pomodoro Timer</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Wall-clock accurate intervals that stay synchronized across tabs and page reloads, persisted to MongoDB.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTimerState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300"
            title={timerState.soundEnabled ? 'Mute completion chime' : 'Enable completion chime'}
          >
            {timerState.soundEnabled ? <Volume2 className="w-4 h-4 text-indigo-600" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={handleToggleNotifications}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300"
            title={timerState.notificationsEnabled ? 'Disable browser alerts' : 'Enable browser alerts'}
          >
            {timerState.notificationsEnabled ? (
              <Bell className="w-4 h-4 text-emerald-600" />
            ) : (
              <BellOff className="w-4 h-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setShowSettings((v) => !v)}
            className={`px-3 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 ${
              showSettings
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            <Settings2 className="w-3.5 h-3.5" />
            Durations
          </button>
        </div>
      </div>

      {statusNotice && (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
          {statusNotice}
        </div>
      )}
      {errorNotice && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-4 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
          {errorNotice}
        </div>
      )}

      {/* Configurable Durations Drawer */}
      {showSettings && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs shadow-xs">
          <div>
            <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Focus Duration (min)</label>
            <input
              type="number"
              min={1}
              max={90}
              value={timerState.durations.focus}
              onChange={(e) => handleDurationChange('focus', Number(e.target.value))}
              className="admin-input"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Short Break (min)</label>
            <input
              type="number"
              min={1}
              max={30}
              value={timerState.durations.shortBreak}
              onChange={(e) => handleDurationChange('shortBreak', Number(e.target.value))}
              className="admin-input"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Long Break (min)</label>
            <input
              type="number"
              min={1}
              max={60}
              value={timerState.durations.longBreak}
              onChange={(e) => handleDurationChange('longBreak', Number(e.target.value))}
              className="admin-input"
            />
          </div>
        </div>
      )}

      {/* Main Timer Display Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 text-center shadow-md relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-slate-100 dark:bg-slate-800">
          <div className="bg-indigo-600 h-full transition-all duration-300" style={{ width: `${progressPercentage}%` }} />
        </div>

        {/* Mode Selector */}
        <div className="flex items-center justify-center gap-1.5 mb-6 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl border border-slate-200/80 dark:border-slate-700 max-w-md mx-auto">
          <button
            type="button"
            onClick={() => handleSwitchMode('focus')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
              timerState.mode === 'focus'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Focus ({timerState.durations.focus}m)
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode('shortBreak')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
              timerState.mode === 'shortBreak'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Short ({timerState.durations.shortBreak}m)
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode('longBreak')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
              timerState.mode === 'longBreak'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Long ({timerState.durations.longBreak}m)
          </button>
        </div>

        {/* Optional Subject Tag */}
        <div className="max-w-xs mx-auto mb-3">
          <input
            type="text"
            value={timerState.subject}
            onChange={(e) => setTimerState((prev) => ({ ...prev, subject: e.target.value }))}
            placeholder="Session topic / subject..."
            className="w-full text-center px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
          />
        </div>

        {/* Clock Display */}
        <div className="font-mono text-6xl sm:text-7xl font-black text-slate-900 dark:text-white tracking-widest my-4">
          {formatTime(timerState.remainingSeconds)}
        </div>

        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-6 flex items-center justify-center gap-2">
          <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
          <span>
            Status: <strong className="capitalize text-slate-800 dark:text-slate-200">{timerState.status}</strong>
          </span>
        </div>

        {/* Controls: Start / Pause / Resume / Reset / Skip */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          {timerState.status === 'running' ? (
            <button
              type="button"
              onClick={handlePause}
              className="px-7 py-3 rounded-2xl font-bold text-sm text-white bg-amber-600 hover:bg-amber-700 shadow-xs flex items-center gap-2"
            >
              <Pause className="w-4 h-4 fill-white" />
              <span>Pause</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStartOrResume}
              className="px-7 py-3 rounded-2xl font-bold text-sm text-white bg-indigo-600 hover:bg-indigo-700 shadow-xs flex items-center gap-2"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>{timerState.status === 'paused' ? 'Resume' : 'Start Focus'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700 text-xs font-bold inline-flex items-center gap-1.5"
            title="Reset Timer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>

          <button
            type="button"
            onClick={handleSkip}
            className="px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700 text-xs font-bold inline-flex items-center gap-1.5"
            title="Skip to next interval without logging"
          >
            <SkipForward className="w-4 h-4" />
            Skip
          </button>
        </div>
      </div>

      {/* Daily & Weekly MongoDB Focus Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4">
          <div className="text-[11px] font-bold uppercase text-slate-400">Today Focus</div>
          <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-1">
            {loadingStats ? '—' : `${stats?.todayFocusMinutes ?? 0} min`}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">{stats?.todaySessions ?? 0} completed sessions</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4">
          <div className="text-[11px] font-bold uppercase text-slate-400">This Week (7d)</div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {loadingStats ? '—' : `${stats?.weeklyFocusMinutes ?? 0} min`}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">{stats?.weeklySessions ?? 0} completed sessions</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4">
          <div className="text-[11px] font-bold uppercase text-slate-400">All-Time Logged</div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
            {loadingStats ? '—' : `${stats?.totalFocusMinutes ?? 0} min`}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">{stats?.totalSessions ?? 0} focus sessions</div>
        </div>
      </div>

      {/* Recent Persisted Sessions */}
      {stats && stats.recentSessions.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 text-xs font-bold uppercase tracking-wider text-slate-500">
            Recent Persisted Focus Sessions
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-48 overflow-y-auto text-xs">
            {stats.recentSessions.slice(0, 8).map((s) => (
              <div key={s.id} className="px-5 py-2.5 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-800 dark:text-slate-100">{s.subject || 'Deep Focus'}</span>
                  <span className="text-slate-400 ml-2">({s.durationMinutes} min)</span>
                </div>
                <span className="text-slate-400">{new Date(s.completedAt).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
