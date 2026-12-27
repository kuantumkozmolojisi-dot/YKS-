import React, { useEffect, useState } from 'react';
import { CheckCircle2, Compass, MapPin, RotateCcw, Trophy } from 'lucide-react';
import { SEYYAH_STOPS } from '../data/tarihParityData';
import { awardAkce, unlockBadge } from '../lib/progressStore';
import { playTone } from '../lib/audio';

interface TarihSeyyahProps {
  onAkceChange?: (newAkce: number) => void;
}

const SEYYAH_KEY = 'yks_tarih_seyyah_cleared_v1';

export const TarihSeyyah: React.FC<TarihSeyyahProps> = ({ onAkceChange }) => {
  const [clearedIds, setClearedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SEYYAH_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [picked, setPicked] = useState<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(SEYYAH_KEY, JSON.stringify(clearedIds));
    } catch {
      // ignore
    }
    if (clearedIds.length >= 3) unlockBadge('seyyah-adimi');
  }, [clearedIds]);

  const stop = SEYYAH_STOPS[activeIndex] || SEYYAH_STOPS[0];
  const isCleared = clearedIds.includes(stop.id);
  const allCleared = clearedIds.length === SEYYAH_STOPS.length;

  const handlePick = (optIdx: number) => {
    if (picked !== null) return;
    setPicked(optIdx);
    if (optIdx === stop.correctIndex) {
      playTone('ok');
      if (!clearedIds.includes(stop.id)) {
        const next = [...clearedIds, stop.id];
        setClearedIds(next);
        const total = awardAkce(stop.rewardAkce);
        onAkceChange?.(total);
        if (next.length >= 3) unlockBadge('seyyah-adimi');
      }
    } else {
      playTone('wrong');
    }
  };

  const goStop = (idx: number) => {
    setActiveIndex(idx);
    setPicked(null);
  };

  const resetJourney = () => {
    setClearedIds([]);
    setActiveIndex(0);
    setPicked(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-amber-700 dark:text-[#f5b951]">
            Tarihî Yolculuk Oyunu · 9 Durak
          </p>
          <h2 className="font-display text-2xl font-bold text-stone-900 dark:text-white mt-0.5 flex items-center gap-2">
            <Compass className="w-5 h-5 text-[#d99b38]" /> Seyyah Rotası
          </h2>
          <p className="text-sm text-stone-600 dark:text-slate-400 mt-1">
            Ötüken&apos;den Ankara&apos;ya 9 tarihi durağı ziyaret et, soruları çözerek Akçe ve rozet kazan.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="font-mono font-bold text-stone-900 dark:text-[#f5b951] tabular-nums">
            {clearedIds.length} / {SEYYAH_STOPS.length} durak geçildi
          </span>
          <button
            onClick={resetJourney}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 dark:border-[#243044] text-stone-700 dark:text-slate-300 font-semibold"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Sıfırla
          </button>
        </div>
      </div>

      {/* Horizontal Route Track */}
      <div className="surface-card rounded-2xl p-4 overflow-x-auto">
        <div className="flex items-center gap-2 min-w-[680px]">
          {SEYYAH_STOPS.map((s, idx) => {
            const done = clearedIds.includes(s.id);
            const active = idx === activeIndex;
            return (
              <React.Fragment key={s.id}>
                <button
                  onClick={() => goStop(idx)}
                  className={`flex-1 rounded-xl border px-3 py-2.5 text-center transition-colors ${
                    active
                      ? 'border-[#d99b38] bg-[#d99b38]/15 text-stone-900 dark:text-white'
                      : done
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                      : 'border-stone-200 dark:border-[#1f293b] text-stone-600 dark:text-slate-400 hover:border-[#d99b38]/60'
                  }`}
                >
                  <div className="flex items-center justify-center gap-1">
                    {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : <MapPin className="w-3.5 h-3.5" />}
                    <span className="font-mono text-[10px]">{s.order}</span>
                  </div>
                  <p className="text-xs font-bold mt-1 truncate">{s.city}</p>
                </button>
                {idx < SEYYAH_STOPS.length - 1 && (
                  <span className={`w-3 h-0.5 shrink-0 ${done ? 'bg-emerald-500' : 'bg-stone-300 dark:bg-[#243044]'}`} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {allCleared && (
        <div className="rounded-xl border border-[#d99b38]/50 bg-[#d99b38]/10 p-4 flex items-center gap-3 text-sm text-stone-900 dark:text-[#f5b951]">
          <Trophy className="w-5 h-5 shrink-0" />
          <span>Tebrikler Seyyah! 9 tarihi durağın tamamını tamamladın ve Harita Seyyahı rozetini açtın.</span>
        </div>
      )}

      {/* Active Stop Card */}
      <article className="surface-card rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200/80 dark:border-[#1f293b] pb-4">
          <div>
            <p className="text-xs text-amber-700 dark:text-[#f5b951] font-medium">
              Durak {stop.order} · {stop.era}
            </p>
            <h3 className="font-display text-2xl font-bold text-stone-900 dark:text-white mt-0.5">
              {stop.city}
            </h3>
          </div>
          <span className="font-mono text-xs font-bold text-amber-700 dark:text-[#f5b951] tabular-nums">
            +{stop.rewardAkce} Akçe {isCleared ? '· Alındı' : ''}
          </span>
        </div>

        <p className="text-sm text-stone-600 dark:text-slate-300 leading-relaxed italic">
          &ldquo;{stop.story}&rdquo;
        </p>

        <h4 className="text-base sm:text-lg font-semibold text-stone-900 dark:text-white">
          {stop.question}
        </h4>

        <div className="space-y-2.5">
          {stop.options.map((opt, idx) => {
            const revealed = picked !== null;
            const correct = idx === stop.correctIndex;
            const chosen = idx === picked;
            let cls =
              'bg-stone-50 dark:bg-[#0c1018] border-stone-200 dark:border-[#1f293b] text-stone-800 dark:text-slate-200 hover:border-[#d99b38]';
            if (revealed) {
              if (correct) cls = 'bg-emerald-500/15 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-semibold';
              else if (chosen) cls = 'bg-rose-500/15 border-rose-500 text-rose-900 dark:text-rose-200';
              else cls = 'bg-stone-100 dark:bg-[#0c1018] border-stone-200 dark:border-[#1f293b] opacity-55';
            }
            return (
              <button
                key={idx}
                disabled={revealed}
                onClick={() => handlePick(idx)}
                className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-colors ${cls}`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {picked !== null && (
          <div className="surface-inset rounded-xl p-4 space-y-3">
            <p className="text-xs text-stone-700 dark:text-slate-300 leading-relaxed">
              <strong className="text-stone-900 dark:text-[#f5b951]">Açıklama: </strong>
              {stop.explanation}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {picked !== stop.correctIndex && (
                <button
                  onClick={() => setPicked(null)}
                  className="px-4 py-2 rounded-lg border border-stone-300 dark:border-[#243044] text-xs font-semibold text-stone-800 dark:text-slate-200"
                >
                  Tekrar Dene
                </button>
              )}
              {activeIndex + 1 < SEYYAH_STOPS.length && (
                <button
                  onClick={() => goStop(activeIndex + 1)}
                  className="px-4 py-2 rounded-lg bg-stone-900 dark:bg-[#d99b38] text-white dark:text-[#090c12] text-xs font-semibold"
                >
                  Sonraki Durak: {SEYYAH_STOPS[activeIndex + 1].city}
                </button>
              )}
            </div>
          </div>
        )}
      </article>
    </div>
  );
};
