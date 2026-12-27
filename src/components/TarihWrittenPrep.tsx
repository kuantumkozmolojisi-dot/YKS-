import React, { useEffect, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, FileText } from 'lucide-react';
import { WRITTEN_SCENARIOS } from '../data/tarihParityData';
import { awardAkce, unlockBadge } from '../lib/progressStore';

interface TarihWrittenPrepProps {
  onAkceChange?: (newAkce: number) => void;
}

const DONE_KEY = 'yks_tarih_written_done_v1';

export const TarihWrittenPrep: React.FC<TarihWrittenPrepProps> = ({ onAkceChange }) => {
  const [doneIds, setDoneIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(DONE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [openAnswerIds, setOpenAnswerIds] = useState<string[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    try {
      localStorage.setItem(DONE_KEY, JSON.stringify(doneIds));
    } catch {
      // ignore
    }
    if (doneIds.length >= 3) unlockBadge('yazili-uzmani');
  }, [doneIds]);

  const toggleReveal = (id: string) => {
    setOpenAnswerIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleDone = (id: string) => {
    if (doneIds.includes(id)) {
      setDoneIds((prev) => prev.filter((x) => x !== id));
      return;
    }
    const next = [...doneIds, id];
    setDoneIds(next);
    const total = awardAkce(10);
    onAkceChange?.(total);
    if (next.length >= 3) unlockBadge('yazili-uzmani');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-amber-700 dark:text-[#ff8fb0]">
            Açık Uçlu Çalışma Senaryoları · MEB &amp; YKS Uyumlu
          </p>
          <h2 className="font-display text-2xl font-bold text-stone-900 dark:text-white mt-0.5 flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#ff5c8d]" /> Klasik Soru Provaları
          </h2>
          <p className="text-sm text-stone-600 dark:text-slate-400 mt-1">
            Kendi cevabını yaz, anahtar kavramları kontrol et ve örnek tam puanlı cevapla karşılaştır.
          </p>
        </div>
        <span className="font-mono text-xs font-bold text-stone-800 dark:text-[#ff8fb0] tabular-nums">
          {doneIds.length} / {WRITTEN_SCENARIOS.length} tamamlandı
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {WRITTEN_SCENARIOS.map((sc) => {
          const revealed = openAnswerIds.includes(sc.id);
          const done = doneIds.includes(sc.id);
          return (
            <article key={sc.id} className="surface-card rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-amber-700 dark:text-[#ff8fb0]">
                    {sc.grade} · {sc.topic}
                  </span>
                  {done && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                </div>
                <p className="text-sm font-semibold text-stone-900 dark:text-white leading-relaxed">
                  {sc.prompt}
                </p>
                <textarea
                  rows={3}
                  value={drafts[sc.id] || ''}
                  onChange={(e) => setDrafts((prev) => ({ ...prev, [sc.id]: e.target.value }))}
                  placeholder="Kendi cevabını buraya taslak olarak yazabilirsin..."
                  className="w-full rounded-lg border border-stone-200 dark:border-[#2b3166] bg-stone-50 dark:bg-[#151940] px-3 py-2 text-xs text-stone-900 dark:text-slate-100 resize-y"
                />
                {revealed && (
                  <div className="surface-inset rounded-xl p-3.5 space-y-2 border border-emerald-500/30">
                    <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                      Anahtar Kavramlar: {sc.rubricKeywords.join(' · ')}
                    </p>
                    <p className="text-xs text-stone-700 dark:text-slate-300 leading-relaxed">
                      {sc.modelAnswer}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-200/70 dark:border-[#2b3166]">
                <button
                  onClick={() => toggleReveal(sc.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white"
                >
                  {revealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {revealed ? 'Cevabı Gizle' : 'Örnek Cevabı Gör'}
                </button>
                <button
                  onClick={() => toggleDone(sc.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    done
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                      : 'bg-stone-900 dark:bg-[#ff5c8d] text-white dark:text-[#0e1130]'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {done ? 'Tamamlandı' : 'Öğrendim (+10 BP)'}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
