import React from 'react';
import { formatStudyHMS, YPT_SUBJECTS } from '../../lib/progressStore';
import type { SeatOccupant } from '../StudyDeskFigure';
import { Character } from './Character';

interface Props {
  index: number;
  occupants: SeatOccupant[];
  myId: string;
  nowMs: number;
  onSit: (seatIndex: number) => void;
}

const Seat: React.FC<{ who?: SeatOccupant; isMe: boolean; nowMs: number; far: boolean; onSit: () => void; label: string }> = ({ who, isMe, nowMs, far, onSit, label }) => {
  if (!who) {
    return (
      <button type="button" onClick={onSit} aria-label={label} className="group flex h-[132px] flex-col items-center justify-center gap-1 rounded-2xl hover:bg-white/10">
        <svg viewBox="0 0 48 48" className="h-12 w-12" aria-hidden="true">
          <path d="M12 6h24v20H12z" rx="6" fill="#8a5a34" />
          <path d="M8 27h32v7H8z" fill="#a8713f" />
          <path d="M11 34v10M37 34v10" stroke="#6b4327" strokeWidth="4" />
        </svg>
        <span className="text-[11px] font-bold text-white/60 group-hover:text-white">Otur</span>
      </button>
    );
  }
  const subject = YPT_SUBJECTS.find((s) => s.id === who.subjectId) || YPT_SUBJECTS[0];
  const live = who.status === 'studying' && who.sessionStartedAt ? Math.max(0, Math.floor((nowMs - who.sessionStartedAt) / 1000)) : 0;
  const figure = <Character id={who.character || 'kedi'} mood={who.status} color={subject.color} className="h-[76px] w-16" />;
  const tag = (
    <span className={`max-w-full rounded-xl px-2 py-1 text-center leading-tight ${isMe ? 'bg-[#ff5c8d] text-[#171b42]' : 'bg-[#171b42] text-white'}`}>
      <span className="block truncate text-[11px] font-bold">{isMe ? `${who.name} (sen)` : who.name}</span>
      <span className="block text-[10px] font-semibold tabular-nums opacity-85">
        {formatStudyHMS(who.todaySecs + live)} {who.status === 'studying' ? subject.label : who.status === 'break' ? 'mola' : 'hazır'}
      </span>
    </span>
  );
  return (
    <div className="flex h-[132px] min-w-0 flex-col items-center justify-end gap-1">
      {far ? <>{tag}{figure}</> : <>{figure}{tag}</>}
    </div>
  );
};

/** Ahşap masa: iki kişi karşıda, iki kişi yakında; biri çalışınca lamba yanar. */
export const LibraryTable: React.FC<Props> = ({ index, occupants, myId, nowMs, onSit }) => {
  const lit = occupants.some((o) => o.status === 'studying');
  const seat = (s: number, far: boolean) => {
    const who = occupants.find((o) => o.seatIndex === s);
    return <Seat who={who} isMe={who?.id === myId} nowMs={nowMs} far={far} onSit={() => onSit(s)} label={`Masa ${index + 1}, sandalye ${s + 1}: otur`} />;
  };
  return (
    <section aria-label={`Masa ${index + 1}`} className="rounded-[2rem] bg-[#232857] p-3">
      <div className="flex justify-between px-2 pb-1 text-xs font-bold text-white/70">
        <span>Masa {index + 1}</span>
        <span className="tabular-nums">{occupants.length}/4</span>
      </div>
      <div className="grid grid-cols-2 gap-2">{seat(0, true)}{seat(1, true)}</div>
      <svg viewBox="0 0 320 64" className="relative -my-1 block w-full" aria-hidden="true">
        <rect x="4" y="8" width="312" height="44" rx="14" fill="#b57a45" />
        <rect x="4" y="44" width="312" height="12" rx="6" fill="#86542c" />
        <path d="M20 20h90M200 38h96M60 36h50M220 18h60" stroke="#c98f57" strokeWidth="2" strokeLinecap="round" />
        {lit && <ellipse cx="160" cy="34" rx="80" ry="20" fill="#ffe08a" opacity="0.45" />}
        <path d="M160 40V14" stroke="#33365f" strokeWidth="4" strokeLinecap="round" />
        <path d="M144 18q16-22 32 0z" fill={lit ? '#ffcf4a' : '#5b5f8c'} />
        <ellipse cx="160" cy="42" rx="13" ry="4" fill="#33365f" />
        <rect x="56" y="17" width="34" height="9" rx="2" fill="#e8356f" />
        <rect x="59" y="26" width="34" height="9" rx="2" fill="#c9f24d" />
        <rect x="236" y="22" width="18" height="18" rx="4" fill="#f4f4fb" />
      </svg>
      <div className="grid grid-cols-2 gap-2">{seat(2, false)}{seat(3, false)}</div>
    </section>
  );
};
