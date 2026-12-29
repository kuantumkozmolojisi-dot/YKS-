import React from 'react';
import { CHARACTERS, type CharacterId } from '../../lib/preferences';
import { Character } from './Character';

export const CharacterPicker: React.FC<{ value: CharacterId; onChange: (id: CharacterId) => void }> = ({ value, onChange }) => (
  <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Karakterini seç">
    {CHARACTERS.map((c) => (
      <button
        key={c.id}
        type="button"
        aria-pressed={value === c.id}
        onClick={() => onChange(c.id)}
        className={`flex shrink-0 flex-col items-center rounded-2xl border-2 px-2 pt-2 pb-1 ${value === c.id ? 'border-[#e8356f] bg-[#e8356f]/15' : 'border-transparent bg-stone-200/60 dark:bg-white/5'}`}
      >
        <Character id={c.id} className="h-14 w-12" />
        <span className="text-[11px] font-bold text-stone-800 dark:text-slate-200">{c.name}</span>
      </button>
    ))}
  </div>
);
