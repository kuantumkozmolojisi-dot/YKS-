import React from 'react';
import type { CharacterId } from '../../lib/preferences';

const eyes = (y = 30, dx = 7, fill = '#1f2142') => (
  <>
    <circle cx={32 - dx} cy={y} r="2.4" fill={fill} />
    <circle cx={32 + dx} cy={y} r="2.4" fill={fill} />
  </>
);
const smile = <path d="M28 37q4 3.5 8 0" fill="none" stroke="#1f2142" strokeWidth="1.8" strokeLinecap="round" />;

const HEADS: Record<CharacterId, React.ReactNode> = {
  kedi: (
    <>
      <path d="M15 28 14 8l15 9M49 28l1-20-15 9" fill="#f5a35c" />
      <circle cx="32" cy="30" r="18" fill="#f5a35c" />
      {eyes()}
      <path d="M29.5 34h5L32 37z" fill="#c8456b" />
      <path d="M10 32l11 2M10 39l11-2M54 32l-11 2M54 39l-11-2" stroke="#7a4a2a" strokeWidth="1.2" />
    </>
  ),
  baykus: (
    <>
      <path d="M14 26 15 8l12 9h10l12-9 1 18" fill="#8b6fd6" />
      <circle cx="32" cy="30" r="19" fill="#8b6fd6" />
      <circle cx="24" cy="29" r="8" fill="#fff" />
      <circle cx="40" cy="29" r="8" fill="#fff" />
      {eyes(29, 8)}
      <path d="M28.5 36h7L32 42z" fill="#f2b33d" />
    </>
  ),
  tilki: (
    <>
      <path d="M13 30 11 6l18 12M51 30l2-24-18 12" fill="#e8662f" />
      <path d="M13 28q19-24 38 0L32 50z" fill="#e8662f" />
      <path d="M15 31q10 0 14 10l3 9 3-9q4-10 14-10L32 50z" fill="#fff3e6" />
      {eyes(29, 8)}
      <circle cx="32" cy="44" r="3" fill="#1f2142" />
    </>
  ),
  panda: (
    <>
      <circle cx="17" cy="15" r="8" fill="#26284a" />
      <circle cx="47" cy="15" r="8" fill="#26284a" />
      <circle cx="32" cy="30" r="19" fill="#f7f7fb" />
      <ellipse cx="24" cy="29" rx="6" ry="7" fill="#26284a" />
      <ellipse cx="40" cy="29" rx="6" ry="7" fill="#26284a" />
      {eyes(29, 7.5, '#fff')}
      {smile}
    </>
  ),
  tavsan: (
    <>
      <ellipse cx="23" cy="13" rx="6" ry="14" fill="#e9e4f5" />
      <ellipse cx="41" cy="13" rx="6" ry="14" fill="#e9e4f5" />
      <ellipse cx="23" cy="13" rx="2.5" ry="10" fill="#ff9dbb" />
      <ellipse cx="41" cy="13" rx="2.5" ry="10" fill="#ff9dbb" />
      <circle cx="32" cy="33" r="17" fill="#e9e4f5" />
      {eyes(31)}
      {smile}
    </>
  ),
  kurbaga: (
    <>
      <circle cx="21" cy="17" r="9" fill="#63c46a" />
      <circle cx="43" cy="17" r="9" fill="#63c46a" />
      <ellipse cx="32" cy="33" rx="21" ry="17" fill="#63c46a" />
      <circle cx="21" cy="17" r="5" fill="#fff" />
      <circle cx="43" cy="17" r="5" fill="#fff" />
      {eyes(17, 11)}
      <path d="M20 37q12 9 24 0" fill="none" stroke="#1f2142" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  robot: (
    <>
      <path d="M32 14V6" stroke="#9aa6c4" strokeWidth="2.5" />
      <circle cx="32" cy="6" r="3.5" fill="#ff5c8d" />
      <rect x="13" y="13" width="38" height="34" rx="10" fill="#b8c4e0" />
      <rect x="18" y="21" width="28" height="15" rx="7" fill="#1f2142" />
      {eyes(28.5, 7, '#c9f24d')}
      <path d="M26 41h12" stroke="#1f2142" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  ada: (
    <>
      <path d="M12 46q-3-40 20-40t20 40z" fill="#4a2c3f" />
      <circle cx="32" cy="31" r="15" fill="#f1c7a4" />
      <path d="M17 27q3-17 17-16t13 14q-14 0-19-8-3 8-11 10z" fill="#4a2c3f" />
      {eyes(31, 6)}
      {smile}
    </>
  ),
  emre: (
    <>
      <circle cx="32" cy="30" r="16" fill="#d9a67e" />
      <path d="M15 28q-2-21 19-21 17 1 15 21-4-9-9-10-11 5-22 1z" fill="#1f2142" />
      {eyes(30, 6)}
      <path d="M20 30a5 5 0 1 0 12 0 5 5 0 1 0-12 0m12 0a5 5 0 1 0 12 0 5 5 0 1 0-12 0" fill="none" stroke="#1f2142" strokeWidth="1.3" />
      {smile}
    </>
  ),
};

export type CharacterMood = 'idle' | 'studying' | 'break';

/** Özgün vektör karakterler; çalışırken kitaba eğilir, molada fincan tutar. */
export const Character: React.FC<{ id: string; mood?: CharacterMood; color?: string; className?: string }> = ({
  id,
  mood = 'idle',
  color = '#454ac9',
  className = 'w-16 h-20',
}) => (
  <svg viewBox="0 0 64 80" className={className} aria-hidden="true">
    <path d="M8 80q0-28 24-28t24 28z" fill={color} />
    <g className={mood === 'studying' ? 'character-working' : undefined}>{HEADS[id as CharacterId] ?? HEADS.kedi}</g>
    {mood === 'studying' && (
      <>
        <path d="M12 70h40v10H12z" fill="#fff8e7" />
        <path d="M32 70v10M17 74h11M36 74h11" stroke="#9aa6c4" strokeWidth="1.4" />
        <path d="M45 72l9-11" stroke="#ffcf4a" strokeWidth="3.5" strokeLinecap="round" />
      </>
    )}
    {mood === 'break' && (
      <>
        <path d="M42 64h13v9q0 5-6.5 5T42 73z" fill="#fff" />
        <path d="M55 66q6 1 0 7M46 60q-3-3 0-6m5 6q-3-3 0-6" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
      </>
    )}
  </svg>
);
