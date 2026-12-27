import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Gamepad2,
  NotebookPen,
  Search,
  Star,
} from 'lucide-react';
import {
  GlossaryCategory,
  HIGH_YIELD_TABLES,
  HISTORY_GLOSSARY,
  HISTORY_UNITS,
} from '../data/tarihStudioData';
import { ExamResult, Question } from '../data/types';
import { TarihAtlasMap } from './TarihAtlasMap';
import { TarihGames } from './TarihGames';
import { TarihNotebook } from './TarihNotebook';

type StudioTab =
  | 'units'
  | 'glossary'
  | 'chronology'
  | 'atlas'
  | 'games'
  | 'notebook';

interface TarihStudioProps {
  savedResults: ExamResult[];
  onAskAIAboutQuestion?: (question: Question) => void;
  onGoToHistoryExams?: () => void;
}

const UNITS_DONE_KEY = 'yks_tarih_units_done_v1';
const FAV_TERMS_KEY = 'yks_tarih_fav_terms_v1';

export const TarihStudio: React.FC<TarihStudioProps> = ({
  savedResults,
  onAskAIAboutQuestion,
  onGoToHistoryExams,
}) => {
  const [activeTab, setActiveTab] = useState<StudioTab>('units');
  const [selectedUnitId, setSelectedUnitId] = useState<string>(HISTORY_UNITS[0].id);
  const [selectedTableId, setSelectedTableId] = useState<string>(HIGH_YIELD_TABLES[0].id);
  const [glossarySearch, setGlossarySearch] = useState('');
  const [glossaryCat, setGlossaryCat] = useState<'Tümü' | 'Favoriler' | GlossaryCategory>('Tümü');

  const [completedUnits, setCompletedUnits] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(UNITS_DONE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [favTermIds, setFavTermIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(FAV_TERMS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [gameStats, setGameStats] = useState({ masteredCount: 0, bestChrono: 0 });
  const [openMistakes, setOpenMistakes] = useState(0);

  useEffect(() => {
    try {
      const m = localStorage.getItem('yks_tarih_mastered_cards_v1');
      const b = localStorage.getItem('yks_tarih_chrono_best_v1');
      setGameStats({
        masteredCount: m ? (JSON.parse(m) as string[]).length : 0,
        bestChrono: b ? Number(b) : 0,
      });
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      let resolved: string[] = [];
      const rawRes = localStorage.getItem('yks_hata_defteri_resolved_v1');
      if (rawRes) resolved = JSON.parse(rawRes);
      let count = 0;
      const seen = new Set<string>();
      for (const res of savedResults) {
        for (const q of res.questions || []) {
          if (res.userAnswers?.[q.id] === q.correctAnswer) continue;
          const k = `${res.id}:${q.id}`;
          if (seen.has(k)) continue;
          seen.add(k);
          if (!resolved.includes(k)) count++;
        }
      }
      setOpenMistakes(count);
    } catch {
      setOpenMistakes(0);
    }
  }, [savedResults]);

  useEffect(() => {
    try {
      localStorage.setItem(UNITS_DONE_KEY, JSON.stringify(completedUnits));
    } catch {
      // ignore
    }
  }, [completedUnits]);

  useEffect(() => {
    try {
      localStorage.setItem(FAV_TERMS_KEY, JSON.stringify(favTermIds));
    } catch {
      // ignore
    }
  }, [favTermIds]);

  const activeUnit = useMemo(
    () => HISTORY_UNITS.find((u) => u.id === selectedUnitId) ?? HISTORY_UNITS[0],
    [selectedUnitId]
  );

  const activeTable = useMemo(
    () => HIGH_YIELD_TABLES.find((t) => t.id === selectedTableId) ?? HIGH_YIELD_TABLES[0],
    [selectedTableId]
  );

  const filteredGlossary = useMemo(() => {
    const q = glossarySearch.trim().toLocaleLowerCase('tr');
    return HISTORY_GLOSSARY.filter((item) => {
      if (glossaryCat === 'Favoriler' && !favTermIds.includes(item.id)) return false;
      if (glossaryCat !== 'Tümü' && glossaryCat !== 'Favoriler' && item.category !== glossaryCat) {
        return false;
      }
      if (q) {
        const hay = `${item.term} ${item.definition} ${item.category}`.toLocaleLowerCase('tr');
        return hay.includes(q);
      }
      return true;
    });
  }, [glossarySearch, glossaryCat, favTermIds]);

  const toggleUnitDone = (id: string) => {
    setCompletedUnits((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleFavTerm = (id: string) => {
    setFavTermIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const tabs: { id: StudioTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'units', label: 'Üniteler & Notlar', icon: BookOpen },
    { id: 'glossary', label: 'Kavram Sözlüğü', icon: Search },
    { id: 'chronology', label: 'Kronoloji Arenası', icon: Clock },
    { id: 'atlas', label: 'Harita Atlası', icon: Compass },
    { id: 'games', label: 'Kartlar & Oyunlar', icon: Gamepad2 },
    { id: 'notebook', label: 'Hata & Not Defteri', icon: NotebookPen },
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Editorial Hero Banner */}
      <section className="relative rounded-2xl overflow-hidden bg-slate-950 min-h-[220px] flex items-end">
        <img
          src="/src/assets/images/tarih_studio_hero_1798361285969.jpg"
          alt="Tarih arşivi çalışma masası"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/65 to-slate-950/25" />

        <div className="relative z-10 w-full p-6 sm:p-9 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-xs font-medium text-slate-300">
              TYT &amp; AYT Tarih · Görsel notlar, atlas, kronoloji ve hata defteri
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-[-0.025em] leading-tight text-balance">
              Tarih Atölyesi
            </h1>
            <p className="text-sm text-slate-200/90 leading-relaxed">
              Ünite özetlerinden kazandıran tablolara, etkileşimli tarih haritasından kronoloji sıralama oyununa ve gerçek deneme hatalarını toplayan deftere kadar eksiksiz çalışma merkezi.
            </p>
          </div>

          {onGoToHistoryExams && (
            <button
              onClick={onGoToHistoryExams}
              className="self-start lg:self-end px-5 py-2.5 rounded-lg bg-white text-slate-950 text-sm font-semibold hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              Deneme ve Bankalara Geç
            </button>
          )}
        </div>
      </section>

      {/* Unified KPI Rail */}
      <div className="surface-card rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200/80 dark:divide-slate-800">
        <div className="p-4 sm:p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Tamamlanan Ünite</p>
          <p className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
            {completedUnits.length} / {HISTORY_UNITS.length}
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Öğrenilen Kavram Kartı</p>
          <p className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
            {gameStats.masteredCount} / {HISTORY_GLOSSARY.length}
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Kronoloji Rekor Serisi</p>
          <p className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
            {gameStats.bestChrono}
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Açık Hata Kaydı</p>
          <p className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
            {openMistakes}
          </p>
        </div>
      </div>

      {/* Studio Sub-Navigation */}
      <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-xl overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-white dark:bg-[#111622] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Studio View */}
      {activeTab === 'units' && (
        <div className="space-y-10">
          {/* Unit Notes Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <aside className="lg:col-span-4 surface-card rounded-xl divide-y divide-slate-200/80 dark:divide-slate-800 overflow-hidden">
              {HISTORY_UNITS.map((unit) => {
                const active = unit.id === activeUnit.id;
                const done = completedUnits.includes(unit.id);
                return (
                  <button
                    key={unit.id}
                    onClick={() => setSelectedUnitId(unit.id)}
                    className={`w-full text-left px-4 py-3.5 flex items-start justify-between gap-3 transition-colors ${
                      active
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <div className="min-w-0">
                      <p
                        className={`text-[11px] font-mono tabular-nums ${
                          active ? 'text-slate-300 dark:text-slate-600' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {unit.order}. Ünite · {unit.period}
                      </p>
                      <p className="text-sm font-semibold mt-0.5 leading-snug">{unit.title}</p>
                    </div>
                    {done && (
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-1 ${
                          active ? 'text-emerald-400 dark:text-emerald-600' : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </aside>

            <article className="lg:col-span-8 surface-card rounded-xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-5">
                <div className="space-y-1.5">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {activeUnit.order}. Ünite · {activeUnit.scope} · {activeUnit.period}
                  </p>
                  <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                    {activeUnit.title}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
                    {activeUnit.summary}
                  </p>
                </div>
                <button
                  onClick={() => toggleUnitDone(activeUnit.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    completedUnits.includes(activeUnit.id)
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                      : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {completedUnits.includes(activeUnit.id) ? 'Tamamlandı' : 'Üniteyi Tamamla'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeUnit.keyPoints.map((kp) => (
                  <div
                    key={kp.heading}
                    className="p-4 rounded-xl bg-slate-50/80 dark:bg-[#0d1422] border border-slate-200/70 dark:border-slate-800 space-y-1.5"
                  >
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {kp.heading}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {kp.detail}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/25 border border-blue-200/80 dark:border-blue-900/60">
                  <p className="text-xs font-bold text-blue-900 dark:text-blue-300">
                    ÖSYM Kritik Notu
                  </p>
                  <p className="text-xs text-blue-900/85 dark:text-blue-200/90 mt-1 leading-relaxed">
                    {activeUnit.osymNote}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-900/60">
                  <p className="text-xs font-bold text-amber-900 dark:text-amber-300">
                    Soru Çözüm İpucu
                  </p>
                  <p className="text-xs text-amber-900/85 dark:text-amber-200/90 mt-1 leading-relaxed">
                    {activeUnit.examTip}
                  </p>
                </div>
              </div>
            </article>
          </div>

          {/* Kazandıran Tablolar */}
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                  Kazandıran Karşılaştırma Tabloları
                </h2>
                <p className="text-sm text-stone-600 dark:text-slate-400 mt-1">
                  Savaşlar, antlaşmalar, ilkler, padişahlar, isyanlar, Divan ve Atatürk&apos;ün sözleri tek bakışta.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1 p-1 bg-stone-200/70 dark:bg-[#141b29] rounded-lg">
                {HIGH_YIELD_TABLES.map((t) => {
                  const labels: Record<string, string> = {
                    savaslar: 'Savaşlar',
                    antlasmalar: 'Antlaşmalar',
                    ilkler: 'Tarihte İlkler',
                    divan: 'Divan',
                    ilkeler: 'Atatürk İlkeleri',
                    padisahlar: 'Padişahlar',
                    'isyanlar-cemiyetler': 'İsyan & Cemiyet',
                    'ataturk-sozleri': 'Atatürk Sözleri',
                  };
                  return (
                    <button
                      key={t.id}
                      onClick={() => setSelectedTableId(t.id)}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                        selectedTableId === t.id
                          ? 'bg-white dark:bg-[#d99b38] text-stone-900 dark:text-[#090c12] shadow-sm'
                          : 'text-stone-600 dark:text-slate-300'
                      }`}
                    >
                      {labels[t.id] || t.title}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="surface-card rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {activeTable.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {activeTable.subtitle}
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0d1422]">
                      {activeTable.columns.map((col) => (
                        <th
                          key={col}
                          className="px-6 py-3 text-xs font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap"
                        >
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                    {activeTable.rows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`px-6 py-3.5 text-sm ${
                              cIdx === 0
                                ? 'font-semibold text-slate-900 dark:text-white whitespace-nowrap'
                                : 'text-slate-600 dark:text-slate-300'
                            } ${cIdx === 1 ? 'tabular-nums whitespace-nowrap' : ''}`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'glossary' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={glossarySearch}
                onChange={(e) => setGlossarySearch(e.target.value)}
                placeholder="Kavram veya tanım ara (ör. ikta, istimalet, tevhid-i tedrisat)..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111622] pl-9 pr-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
              />
            </div>

            <select
              value={glossaryCat}
              onChange={(e) =>
                setGlossaryCat(e.target.value as 'Tümü' | 'Favoriler' | GlossaryCategory)
              }
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111622] px-3 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100"
            >
              <option value="Tümü">Tüm Kavramlar ({HISTORY_GLOSSARY.length})</option>
              <option value="Favoriler">Yıldızlılar ({favTermIds.length})</option>
              {Array.from(new Set(HISTORY_GLOSSARY.map((g) => g.category))).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {filteredGlossary.length === 0 ? (
            <div className="surface-card rounded-xl p-10 text-center text-sm text-slate-500 dark:text-slate-400">
              Aramanla eşleşen kavram bulunamadı.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredGlossary.map((item) => {
                const isFav = favTermIds.includes(item.id);
                return (
                  <article key={item.id} className="surface-card rounded-xl p-5 flex flex-col justify-between gap-3">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            {item.category}
                          </p>
                          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mt-0.5">
                            {item.term}
                          </h3>
                        </div>
                        <button
                          onClick={() => toggleFavTerm(item.id)}
                          aria-label={isFav ? 'Favorilerden çıkar' : 'Favorilere ekle'}
                          className={`p-1.5 rounded-md transition-colors ${
                            isFav
                              ? 'text-amber-500'
                              : 'text-slate-300 hover:text-slate-600 dark:text-slate-600 dark:hover:text-slate-300'
                          }`}
                        >
                          <Star className={`w-4 h-4 ${isFav ? 'fill-amber-500' : ''}`} />
                        </button>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {item.definition}
                      </p>
                    </div>
                    {item.example && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                        {item.example}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'chronology' && (
        <TarihGames mode="kronoloji" onStatsChange={setGameStats} />
      )}

      {activeTab === 'atlas' && <TarihAtlasMap />}

      {activeTab === 'games' && (
        <TarihGames mode="oyunlar" onStatsChange={setGameStats} />
      )}

      {activeTab === 'notebook' && (
        <TarihNotebook
          savedResults={savedResults}
          onAskAIAboutQuestion={onAskAIAboutQuestion}
          onMistakeCountChange={setOpenMistakes}
        />
      )}
    </div>
  );
};
