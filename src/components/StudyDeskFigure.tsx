import React from 'react';
import { Coffee } from 'lucide-react';
import { formatStudyHMS, YPT_SUBJECTS } from '../lib/progressStore';

export type DeskMemberStatus = 'idle' | 'studying' | 'break';

export interface SeatOccupant {
  id: string;
  name: string;
  track: string;
  tableIndex: number;
  seatIndex: number;
  status: DeskMemberStatus;
  subjectId: string;
  sessionStartedAt: number | null;
  todaySecs: number;
  note: string;
  isCreator?: boolean;
}

interface StudyDeskFigureProps {
  occupant: SeatOccupant | null;
  isMe: boolean;
  nowMs: number;
  seatLabel: string;
  onSit?: () => void;
  disabled?: boolean;
}

/**
 * Illustrated YPT-style student desk avatar for a single seat around a 4-seat library table.
 * Lights up with warm bronze lamp glow & live study timer when actively studying.
 */
export const StudyDeskFigure: React.FC<StudyDeskFigureProps> = ({
  occupant,
  isMe,
  nowMs,
  seatLabel,
  onSit,
  disabled,
}) => {
  if (!occupant) {
    return (
      <button
        type="button"
        onClick={onSit}
        disabled={disabled}
        className="group relative flex flex-col items-center justify-center rounded-xl border border-dashed border-stone-300 dark:border-[#2a364d] bg-stone-50/60 dark:bg-[#0b0f17]/70 p-2.5 min-h-[112px] text-center hover:border-[#ff5c8d] hover:bg-[#ff5c8d]/5 transition-colors disabled:opacity-50"
      >
        <svg viewBox="0 0 64 48" className="w-12 h-9 opacity-45 group-hover:opacity-80 transition-opacity" aria-hidden="true">
          {/* Empty desk surface & chair arc */}
          <rect x="10" y="22" width="44" height="16" rx="4" className="fill-stone-300 dark:fill-[#2b3166]" />
          <path d="M22 22 C22 10, 42 10, 42 22" fill="none" strokeWidth="3" className="stroke-stone-400 dark:stroke-[#334155]" />
          <rect x="20" y="27" width="16" height="7" rx="1.5" className="fill-stone-100/70 dark:fill-[#0f1623]" />
        </svg>
        <span className="text-[11px] font-medium text-stone-500 dark:text-slate-400 group-hover:text-amber-700 dark:group-hover:text-[#ff8fb0] mt-1">
          {seatLabel} · Otur
        </span>
      </button>
    );
  }

  const subject = YPT_SUBJECTS.find((s) => s.id === occupant.subjectId) || YPT_SUBJECTS[0];
  const isStudying = occupant.status === 'studying';
  const isBreak = occupant.status === 'break';

  const liveSessionSecs =
    isStudying && occupant.sessionStartedAt
      ? Math.max(0, Math.floor((nowMs - occupant.sessionStartedAt) / 1000))
      : 0;
  const displayedTotalSecs = occupant.todaySecs + liveSessionSecs;

  return (
    <div
      className={`relative flex flex-col items-center rounded-xl border p-2.5 min-h-[112px] text-center transition-all ${
        isStudying
          ? 'border-[#ff5c8d]/80 bg-[#ff5c8d]/10 shadow-[0_0_24px_-8px_rgba(217,155,56,0.55)]'
          : isBreak
          ? 'border-emerald-500/40 bg-emerald-500/5'
          : 'border-stone-300 dark:border-[#2b3166] bg-white/90 dark:bg-[#151940]'
      } ${isMe ? 'ring-1 ring-[#ff8fb0]/70' : ''}`}
    >
      {/* Top tiny status dot & break cup */}
      <div className="w-full flex items-center justify-between text-[10px] mb-0.5 px-0.5">
        <span
          className="inline-block w-2 h-2 rounded-full shrink-0"
          style={{ backgroundColor: isStudying ? subject.color : isBreak ? '#10b981' : '#64748b' }}
          title={isStudying ? 'Ders çalışıyor' : isBreak ? 'Molada' : 'Masada hazır'}
        />
        <span className="font-mono text-[10px] font-semibold tabular-nums text-stone-700 dark:text-slate-200 truncate">
          {formatStudyHMS(displayedTotalSecs)}
        </span>
      </div>

      {/* Student-at-desk SVG Figure */}
      <div className="relative w-16 h-12 flex items-center justify-center">
        {isStudying && (
          <div
            className="absolute inset-x-1 top-0 h-10 rounded-full blur-md opacity-45 motion-safe:animate-pulse pointer-events-none"
            style={{ backgroundColor: subject.color }}
          />
        )}
        <svg viewBox="0 0 80 60" className="w-16 h-12 relative z-10" aria-hidden="true">
          {/* Chair back */}
          <rect x="27" y="4" width="26" height="14" rx="7" className="fill-stone-400/50 dark:fill-[#334155]" />
          {/* Student shoulders / hoodie */}
          <path
            d="M22 34 C22 21, 58 21, 58 34 Z"
            fill={isStudying ? subject.color : isBreak ? '#10b981' : '#64748b'}
            opacity={isStudying ? '0.95' : '0.65'}
          />
          {/* Student head (tilted slightly lower when actively studying) */}
          <circle
            cx="40"
            cy={isStudying ? '20' : '17'}
            r="9"
            className="fill-[#f1c7a4] dark:fill-[#e4b692]"
          />
          {/* Hair cap */}
          <path
            d={
              isStudying
                ? 'M31 19 C31 10, 49 10, 49 19 C45 16, 35 16, 31 19 Z'
                : 'M31 16 C31 7, 49 7, 49 16 C45 13, 35 13, 31 16 Z'
            }
            className="fill-stone-800 dark:fill-[#1e293b]"
          />
          {/* Wooden desk edge */}
          <rect x="6" y="34" width="68" height="18" rx="4" className="fill-amber-900/20 dark:fill-[#1e2536] stroke-amber-900/35 dark:stroke-[#334155]" strokeWidth="1" />
          {/* Open notebook on desk */}
          <rect x="24" y="37" width="32" height="11" rx="1.5" className={isStudying ? 'fill-[#fff8e7]' : 'fill-stone-200 dark:fill-[#cbd5e1]'} />
          <line x1="40" y1="37" x2="40" y2="48" stroke="#94a3b8" strokeWidth="1" />
          {isStudying && (
            <>
              <line x1="27" y1="41" x2="37" y2="41" stroke={subject.color} strokeWidth="1.2" opacity="0.7" />
              <line x1="27" y1="44" x2="35" y2="44" stroke="#64748b" strokeWidth="1" opacity="0.5" />
              <line x1="43" y1="41" x2="53" y2="41" stroke={subject.color} strokeWidth="1.2" opacity="0.7" />
              {/* Writing hand / pen tip */}
              <line
                x1="46"
                y1="44"
                x2="52"
                y2="38"
                stroke="#ff8fb0"
                strokeWidth="2"
                strokeLinecap="round"
                className="motion-safe:animate-pulse"
              />
            </>
          )}
          {/* Desk lamp */}
          <path d="M12 46 L12 31 L19 26" fill="none" strokeWidth="2" strokeLinecap="round" className="stroke-stone-600 dark:stroke-[#64748b]" />
          <polygon
            points="16,23 23,28 19,31 14,27"
            fill={isStudying ? '#ff8fb0' : '#64748b'}
          />
          {isStudying && (
            <polygon points="19,31 32,46 14,46" fill="#ff8fb0" opacity="0.18" />
          )}
        </svg>

        {isBreak && (
          <Coffee className="w-3.5 h-3.5 text-emerald-500 absolute right-0 bottom-1" />
        )}
      </div>

      {/* Name & Subject */}
      <p className="text-[11px] font-bold text-stone-900 dark:text-white truncate w-full mt-0.5 leading-tight">
        {isMe ? `${occupant.name} (Sen)` : occupant.name}
      </p>
      <p
        className={`text-[10px] font-medium truncate w-full ${
          isStudying
            ? subject.textClass
            : isBreak
            ? 'text-emerald-600 dark:text-emerald-400'
            : 'text-stone-500 dark:text-slate-400'
        }`}
      >
        {isStudying ? `${subject.label} çalışıyor` : isBreak ? 'Molada' : 'Masada hazır'}
      </p>
    </div>
  );
};
