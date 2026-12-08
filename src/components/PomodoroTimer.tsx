import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Coffee, 
  BrainCircuit, 
  Flame, 
  Music, 
  Clock 
} from 'lucide-react';

export const PomodoroTimer: React.FC = () => {
  const [mode, setMode] = useState<'focus' | 'shortBreak' | 'longBreak'>('focus');
  const [timeLeft, setTimeLeft] = useState<number>(25 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [completedSessions, setCompletedSessions] = useState<number>(0);

  // Soundscape selection
  const [activeSound, setActiveSound] = useState<'none' | 'lofi' | 'rain' | 'library' | 'whitenoise'>('none');
  const [audioVolume, setAudioVolume] = useState<number>(0.5);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Mode timer presets
  const TIMER_PRESETS = {
    focus: 25 * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60
  };

  useEffect(() => {
    let interval: any = null;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      if (mode === 'focus') {
        setCompletedSessions((s) => s + 1);
        setMode('shortBreak');
        setTimeLeft(TIMER_PRESETS.shortBreak);
      } else {
        setMode('focus');
        setTimeLeft(TIMER_PRESETS.focus);
      }
    }
    return () => clearInterval(interval);
  }, [isRunning, timeLeft, mode]);

  const handleSwitchMode = (newMode: 'focus' | 'shortBreak' | 'longBreak') => {
    setMode(newMode);
    setIsRunning(false);
    setTimeLeft(TIMER_PRESETS[newMode]);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(TIMER_PRESETS[mode]);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progressPercentage = ((TIMER_PRESETS[mode] - timeLeft) / TIMER_PRESETS[mode]) * 100;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      
      {/* Title */}
      <div className="text-center space-y-1">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/80 text-xs font-bold uppercase tracking-wider mb-2">
          <Clock className="w-3.5 h-3.5 text-indigo-600" />
          <span>Productivity Engine</span>
        </div>
        <h2 className="text-2xl font-extrabold text-slate-900">
          Study Focus Pomodoro Timer
        </h2>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Maintain deep study momentum with structured 25-minute study intervals and ambient background soundscapes.
        </p>
      </div>

      {/* Main Timer Display Card */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-8 text-center shadow-md relative overflow-hidden text-slate-900">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-slate-100">
          <div
            className="bg-indigo-600 h-full transition-all duration-1000"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex items-center justify-center gap-2 mb-8 bg-slate-100 p-1.5 rounded-2xl border border-slate-200/80 max-w-sm mx-auto">
          <button
            onClick={() => handleSwitchMode('focus')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
              mode === 'focus' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Study Focus (25m)
          </button>
          <button
            onClick={() => handleSwitchMode('shortBreak')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
              mode === 'shortBreak' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Short Break (5m)
          </button>
          <button
            onClick={() => handleSwitchMode('longBreak')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
              mode === 'longBreak' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Long Break (15m)
          </button>
        </div>

        {/* Huge Digital Clock */}
        <div className="font-mono text-6xl sm:text-7xl font-black text-slate-900 tracking-widest my-4">
          {formatTime(timeLeft)}
        </div>

        {/* Session Stats */}
        <div className="flex items-center justify-center gap-2 text-xs text-slate-500 mb-8 font-semibold">
          <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
          <span>Completed Sessions Today: <strong className="text-slate-900">{completedSessions}</strong></span>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={() => setIsRunning(!isRunning)}
            className={`px-8 py-3.5 rounded-2xl font-bold text-sm text-white shadow-xs flex items-center gap-2 transition-all active:scale-95 ${
              isRunning
                ? 'bg-amber-600 hover:bg-amber-700'
                : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            {isRunning ? <Pause className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white" />}
            <span>{isRunning ? 'Pause Timer' : 'Start Focus Session'}</span>
          </button>

          <button
            onClick={handleReset}
            className="p-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200/80 transition-all"
            title="Reset Timer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>

      </div>

      {/* Ambient Soundscapes Selector */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Music className="w-4 h-4 text-indigo-600" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Study Soundscapes & Ambient Noise
            </h3>
          </div>
          <span className="text-[10px] text-slate-400 font-semibold">Synthesized Audio</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { id: 'none', label: 'Mute / Silence' },
            { id: 'lofi', label: '🎧 Lofi Chill Beats' },
            { id: 'rain', label: '🌧️ Soft Rain' },
            { id: 'library', label: '📚 Library Ambiance' }
          ].map((sound) => (
            <button
              key={sound.id}
              onClick={() => setActiveSound(sound.id as any)}
              className={`p-3 rounded-2xl text-xs font-bold border transition-all text-center ${
                activeSound === sound.id
                  ? 'bg-indigo-50 border-indigo-300 text-indigo-700 shadow-xs'
                  : 'bg-slate-50 border-slate-200/80 text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {sound.label}
            </button>
          ))}
        </div>
      </div>

    </div>
  );
};
