import React from 'react';
import { Coffee, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { formatShortDuration, formatStudyHMS, YPT_SUBJECTS } from '../../lib/progressStore';
import type { StudyTimer } from './useStudyTimer';

interface Props {
  timer: StudyTimer;
  onStart: () => void;
  goalMins: number;
  onGoalChange: (mins: number) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  focusShield: boolean;
  onToggleShield: (value: boolean) => void;
}

const RADIUS = 108;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Kütüphanenin ana öğesi: halkalı büyük sayaç, ders seçimi ve günlük hedef. */
export const TimerPanel: React.FC<Props> = ({
  timer,
  onStart,
  goalMins,
  onGoalChange,
  soundEnabled,
  onToggleSound,
  focusShield,
  onToggleShield,
}) => {
  const subject = YPT_SUBJECTS.find((s) => s.id === timer.subjectId) || YPT_SUBJECTS[0];
  const studying = timer.status === 'studying';
  const goalPct = Math.min(100, Math.round((timer.todaySecs / (goalMins * 60)) * 100));
  const ringPct =
    timer.mode === 'pomodoro' ? 1 - timer.pomoLeft / (timer.pomoMins * 60) : goalPct / 100;
  const display = formatStudyHMS(timer.mode === 'pomodoro' ? timer.pomoLeft : timer.sessionSecs);
  const todayList = Object.entries(timer.bySubject)
    .filter(([, secs]) => secs > 0)
    .sort((a, b) => b[1] - a[1]);

  return (
    <section className="rounded-[2rem] bg-[#171b42] text-white p-5 sm:p-8 grid gap-8 lg:grid-cols-[auto_1fr] items-center">
      <div className="relative w-64 h-64 mx-auto">
        <svg viewBox="0 0 240 240" className="w-full h-full -rotate-90" aria-hidden="true">
          <circle cx="120" cy="120" r={RADIUS} fill="none" strokeWidth="14" stroke="#2b3166" />
          <circle
            cx="120"
            cy="120"
            r={RADIUS}
            fill="none"
            strokeWidth="14"
            strokeLinecap="round"
            stroke={studying ? '#c9f24d' : '#ff5c8d'}
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE * (1 - Math.max(0, Math.min(1, ringPct)))}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
          <span className="text-xs font-semibold text-white/70">
            {studying ? `${subject.label} çalışılıyor` : timer.status === 'break' ? 'Molada' : 'Hazır'}
          </span>
          <span className="font-display text-4xl font-extrabold tabular-nums" role="timer">
            {display}
          </span>
          <span className="text-xs text-white/70 tabular-nums">Bugün {formatShortDuration(timer.todaySecs)}</span>
        </div>
      </div>

      <div className="space-y-5 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-full bg-white/10 p-1">
            {(['stopwatch', 'pomodoro'] as const).map((m) => (
              <button
                key={m}
                onClick={() => timer.changeMode(m)}
                aria-pressed={timer.mode === m}
                className={`rounded-full px-4 py-1.5 text-xs font-bold ${timer.mode === m ? 'bg-white text-[#171b42]' : 'text-white/80'}`}
              >
                {m === 'stopwatch' ? 'Kronometre' : 'Pomodoro'}
              </button>
            ))}
          </div>
          {timer.mode === 'pomodoro' && !studying && (
            <div className="flex gap-1.5">
              {[25, 45, 50].map((m) => (
                <button
                  key={m}
                  onClick={() => timer.changePomoMins(m)}
                  aria-pressed={timer.pomoMins === m}
                  className={`rounded-full border px-3 py-1 text-xs font-bold ${timer.pomoMins === m ? 'border-[#ff8fb0] text-[#ff8fb0]' : 'border-white/25 text-white/70'}`}
                >
                  {m} dk
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Ders seçimi">
          {YPT_SUBJECTS.map((s) => (
            <button
              key={s.id}
              onClick={() => timer.changeSubject(s.id)}
              aria-pressed={timer.subjectId === s.id}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                timer.subjectId === s.id ? 'border-white bg-white text-[#171b42]' : 'border-white/20 text-white/80'
              }`}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
              {s.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={studying ? timer.pause : onStart}
            className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-full px-8 py-3 text-sm font-bold ${studying ? 'bg-[#c9f24d] text-[#171b42]' : 'bg-[#ff5c8d] text-[#171b42]'}`}
          >
            {studying ? <Coffee className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {studying ? 'Mola ver' : 'Çalışmaya başla'}
          </button>
          <button onClick={timer.reset} aria-label="Sayacı sıfırla" className="rounded-full border border-white/25 p-3">
            <RotateCcw className="w-4 h-4" />
          </button>
          <button onClick={onToggleSound} aria-label={soundEnabled ? 'Sesi kapat' : 'Sesi aç'} className="rounded-full border border-white/25 p-3">
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>

        <div className="space-y-2 border-t border-white/15 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold">Günlük hedefin %{goalPct}</span>
            <select
              aria-label="Günlük hedef"
              value={goalMins}
              onChange={(e) => onGoalChange(Number(e.target.value))}
              className="rounded-full border border-white/25 bg-[#171b42] px-3 py-1 text-xs"
            >
              {[120, 240, 360, 480, 600].map((m) => (
                <option key={m} value={m}>
                  {m / 60} saat
                </option>
              ))}
            </select>
          </div>
          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full bg-[#ff5c8d]" style={{ width: `${goalPct}%` }} />
          </div>
          {todayList.length > 0 && (
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/75 tabular-nums">
              {todayList.map(([id, secs]) => (
                <li key={id}>
                  {(YPT_SUBJECTS.find((s) => s.id === id) || YPT_SUBJECTS[0]).label}: {formatShortDuration(secs)}
                </li>
              ))}
            </ul>
          )}
          <label className="flex items-center gap-2 text-xs text-white/80 cursor-pointer pt-1">
            <input type="checkbox" checked={focusShield} onChange={(e) => onToggleShield(e.target.checked)} className="accent-[#ff5c8d]" />
            Sekmeden ayrılırsam mola ver
          </label>
        </div>
      </div>
    </section>
  );
};
