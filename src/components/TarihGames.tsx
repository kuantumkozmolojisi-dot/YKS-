import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Shuffle,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  GlossaryCategory,
  HISTORY_GLOSSARY,
  HistoryEra,
  TIMELINE_EVENTS,
  TimelineEvent,
} from '../data/tarihStudioData';
import { EXAMS, generateQuestionsForExam } from '../data/yksData';
import { Question } from '../data/types';
import { TarihWordSearch } from './TarihWordSearch';
import { playTone } from '../lib/audio';

function shuffleArray<T>(list: T[]): T[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const BEST_CHRONO_KEY = 'yks_tarih_chrono_best_v1';
const MASTERED_CARDS_KEY = 'yks_tarih_mastered_cards_v1';

interface TarihGamesProps {
  mode: 'kronoloji' | 'oyunlar';
  onStatsChange?: (stats: { masteredCount: number; bestChrono: number }) => void;
}

export const TarihGames: React.FC<TarihGamesProps> = ({ mode, onStatsChange }) => {
  // ---------------- KRONOLOJİ ARENASI ----------------
  const [selectedEra, setSelectedEra] = useState<'Tümü' | HistoryEra>('Tümü');
  const [chronoView, setChronoView] = useState<'game' | 'timeline'>('game');
  const [roundEvents, setRoundEvents] = useState<TimelineEvent[]>(() =>
    shuffleArray(TIMELINE_EVENTS).slice(0, 5)
  );
  const [chronoChecked, setChronoChecked] = useState(false);
  const [chronoStreak, setChronoStreak] = useState(0);
  const [bestChrono, setBestChrono] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(BEST_CHRONO_KEY) || 0);
    } catch {
      return 0;
    }
  });

  // ---------------- FLASHCARDS ----------------
  const [gameTab, setGameTab] = useState<'cards' | 'match' | 'wordsearch' | 'quiz'>('cards');
  const [cardCat, setCardCat] = useState<'Tümü' | GlossaryCategory>('Tümü');
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [masteredIds, setMasteredIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(MASTERED_CARDS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // ---------------- MATCHING GAME ----------------
  const [matchPairs, setMatchPairs] = useState(() => shuffleArray(HISTORY_GLOSSARY).slice(0, 6));
  const [leftOrder, setLeftOrder] = useState<string[]>([]);
  const [rightOrder, setRightOrder] = useState<string[]>([]);
  const [pickedTermId, setPickedTermId] = useState<string | null>(null);
  const [pickedDefId, setPickedDefId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [matchMoves, setMatchMoves] = useState(0);
  const [matchFeedback, setMatchFeedback] = useState<'idle' | 'ok' | 'wrong'>('idle');

  // ---------------- QUICK HISTORY QUIZ ----------------
  const historyQuestionPool = useMemo<Question[]>(() => {
    const collected: Question[] = [];
    const seen = new Set<string>();
    for (const ex of EXAMS) {
      for (const q of generateQuestionsForExam(ex.id)) {
        if (!q.subject.toLocaleLowerCase('tr').includes('tarih')) continue;
        const key = q.text.toLowerCase().slice(0, 60);
        if (seen.has(key)) continue;
        seen.add(key);
        collected.push(q);
      }
    }
    return collected;
  }, []);

  const [quizDeck, setQuizDeck] = useState<Question[]>([]);
  const [quizPos, setQuizPos] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  useEffect(() => {
    onStatsChange?.({ masteredCount: masteredIds.length, bestChrono });
  }, [masteredIds.length, bestChrono, onStatsChange]);

  useEffect(() => {
    try {
      localStorage.setItem(MASTERED_CARDS_KEY, JSON.stringify(masteredIds));
    } catch {
      // ignore
    }
  }, [masteredIds]);

  const initMatchRound = () => {
    const selected = shuffleArray(HISTORY_GLOSSARY).slice(0, 6);
    setMatchPairs(selected);
    setLeftOrder(shuffleArray(selected.map((p) => p.id)));
    setRightOrder(shuffleArray(selected.map((p) => p.id)));
    setPickedTermId(null);
    setPickedDefId(null);
    setMatchedIds([]);
    setMatchMoves(0);
    setMatchFeedback('idle');
  };

  useEffect(() => {
    if (leftOrder.length === 0) {
      initMatchRound();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (quizDeck.length === 0 && historyQuestionPool.length > 0) {
      setQuizDeck(shuffleArray(historyQuestionPool).slice(0, 10));
    }
  }, [historyQuestionPool, quizDeck.length]);

  const startNewChronoRound = (era: 'Tümü' | HistoryEra = selectedEra) => {
    const pool =
      era === 'Tümü' ? TIMELINE_EVENTS : TIMELINE_EVENTS.filter((e) => e.era === era);
    const source = pool.length >= 5 ? pool : TIMELINE_EVENTS;
    setRoundEvents(shuffleArray(source).slice(0, 5));
    setChronoChecked(false);
  };

  const moveEvent = (idx: number, dir: -1 | 1) => {
    if (chronoChecked) return;
    const target = idx + dir;
    if (target < 0 || target >= roundEvents.length) return;
    setRoundEvents((prev) => {
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const correctOrderIds = useMemo(
    () => [...roundEvents].sort((a, b) => a.year - b.year).map((e) => e.id),
    [roundEvents]
  );

  const exactChronoMatches = useMemo(
    () => roundEvents.filter((ev, i) => ev.id === correctOrderIds[i]).length,
    [roundEvents, correctOrderIds]
  );

  const checkChronoRound = () => {
    setChronoChecked(true);
    if (exactChronoMatches === roundEvents.length) {
      playTone('complete');
      const nextStreak = chronoStreak + 1;
      setChronoStreak(nextStreak);
      if (nextStreak > bestChrono) {
        setBestChrono(nextStreak);
        try {
          localStorage.setItem(BEST_CHRONO_KEY, String(nextStreak));
        } catch {
          // ignore
        }
      }
    } else {
      playTone('wrong');
      setChronoStreak(0);
    }
  };

  const filteredCards = useMemo(() => {
    if (cardCat === 'Tümü') return HISTORY_GLOSSARY;
    return HISTORY_GLOSSARY.filter((c) => c.category === cardCat);
  }, [cardCat]);

  const activeCard = filteredCards[cardIndex % Math.max(1, filteredCards.length)];

  const toggleMastered = (id: string) => {
    setMasteredIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleMatchPick = (side: 'term' | 'def', id: string) => {
    if (matchedIds.includes(id)) return;
    const nextTerm = side === 'term' ? id : pickedTermId;
    const nextDef = side === 'def' ? id : pickedDefId;

    if (side === 'term') setPickedTermId(id);
    else setPickedDefId(id);

    if (nextTerm && nextDef) {
      setMatchMoves((m) => m + 1);
      if (nextTerm === nextDef) {
        playTone('ok');
        setMatchedIds((prev) => [...prev, nextTerm]);
        setPickedTermId(null);
        setPickedDefId(null);
        setMatchFeedback('ok');
      } else {
        playTone('wrong');
        setMatchFeedback('wrong');
        setTimeout(() => {
          setPickedTermId(null);
          setPickedDefId(null);
          setMatchFeedback('idle');
        }, 420);
      }
    }
  };

  const activeQuizQ = quizDeck[quizPos];

  if (mode === 'kronoloji') {
    const timelineFiltered =
      selectedEra === 'Tümü'
        ? TIMELINE_EVENTS
        : TIMELINE_EVENTS.filter((e) => e.era === selectedEra);

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Kronoloji Arenası
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Olayları eskiden yeniye sıralayarak tarih akışını refleks hâline getir ya da zaman çizelgesini tara.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-lg shrink-0">
            <button
              onClick={() => setChronoView('game')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                chronoView === 'game'
                  ? 'bg-white dark:bg-[#171c46] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Sıralama Oyunu
            </button>
            <button
              onClick={() => setChronoView('timeline')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                chronoView === 'timeline'
                  ? 'bg-white dark:bg-[#171c46] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Zaman Çizelgesi ({TIMELINE_EVENTS.length})
            </button>
          </div>
        </div>

        {/* Era Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {(['Tümü', 'İlk Çağ', 'Türk-İslam', 'Osmanlı', 'Millî Mücadele & İnkılap', 'Çağdaş Dünya'] as const).map(
            (era) => {
              const active = selectedEra === era;
              return (
                <button
                  key={era}
                  onClick={() => {
                    setSelectedEra(era);
                    if (chronoView === 'game') startNewChronoRound(era);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                      : 'bg-white dark:bg-[#171c46] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                  }`}
                >
                  {era}
                </button>
              );
            }
          )}
        </div>

        {chronoView === 'game' ? (
          <div className="surface-card rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-3 tabular-nums">
                <span>
                  Seri: <strong className="text-slate-900 dark:text-white">{chronoStreak}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Trophy className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  Rekor: <strong className="text-slate-900 dark:text-white">{bestChrono}</strong>
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Üstte en eski, altta en yeni olay olacak biçimde sırala.
              </p>
            </div>

            <div className="space-y-2.5">
              {roundEvents.map((ev, idx) => {
                const isCorrectSlot = chronoChecked && ev.id === correctOrderIds[idx];
                const isWrongSlot = chronoChecked && !isCorrectSlot;
                return (
                  <div
                    key={ev.id}
                    className={`flex items-center justify-between gap-4 rounded-xl border p-4 transition-colors ${
                      isCorrectSlot
                        ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/25'
                        : isWrongSlot
                          ? 'border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/25'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#151940]'
                    }`}
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <span className="font-mono text-sm font-bold text-slate-500 dark:text-slate-400 w-6 shrink-0 tabular-nums pt-0.5">
                        0{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          {ev.title}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                          {ev.era} · {ev.significance}
                          {chronoChecked && (
                            <span className="ml-2 font-mono font-semibold text-slate-900 dark:text-slate-100">
                              ({ev.displayDate})
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {chronoChecked ? (
                        isCorrectSlot ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="w-4 h-4" /> Doğru
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-rose-400">
                            <XCircle className="w-4 h-4" /> Hatalı sıra
                          </span>
                        )
                      ) : (
                        <>
                          <button
                            onClick={() => moveEvent(idx, -1)}
                            disabled={idx === 0}
                            aria-label="Yukarı taşı"
                            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#171c46] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => moveEvent(idx, 1)}
                            disabled={idx === roundEvents.length - 1}
                            aria-label="Aşağı taşı"
                            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#171c46] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {chronoChecked && (
              <div className="rounded-lg bg-slate-100 dark:bg-slate-800/70 p-4 text-sm text-slate-700 dark:text-slate-200 space-y-1">
                <p className="font-bold">
                  Sonuç: {exactChronoMatches} / {roundEvents.length} doğru sıra
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Doğru akış:{' '}
                  {[...roundEvents]
                    .sort((a, b) => a.year - b.year)
                    .map((e) => `${e.displayDate} ${e.title}`)
                    .join(' → ')}
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {!chronoChecked ? (
                <button
                  onClick={checkChronoRound}
                  className="px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold transition-colors"
                >
                  Sıralamayı Kontrol Et
                </button>
              ) : (
                <button
                  onClick={() => startNewChronoRound()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold"
                >
                  <RotateCcw className="w-4 h-4" />
                  Yeni Tur Başlat
                </button>
              )}
              <button
                onClick={() => startNewChronoRound()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Shuffle className="w-4 h-4" />
                Karıştır
              </button>
            </div>
          </div>
        ) : (
          <div className="surface-card rounded-xl divide-y divide-slate-200/80 dark:divide-slate-800">
            {timelineFiltered.map((ev) => (
              <div
                key={ev.id}
                className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6"
              >
                <span className="font-mono text-xs font-bold text-blue-700 dark:text-blue-400 sm:w-32 shrink-0 tabular-nums">
                  {ev.displayDate}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {ev.title}{' '}
                    <span className="font-normal text-xs text-slate-500 dark:text-slate-400">
                      · {ev.era}
                    </span>
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                    {ev.summary}
                  </p>
                </div>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-right shrink-0">
                  {ev.significance}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ---------------- OYUNLAR & KARTLAR ----------------
  const allMatched = matchedIds.length === matchPairs.length && matchPairs.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Kavram Kartları, Eşleştirme ve Hızlı Test
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Ezberi aktif tekrara dönüştür; kavramları pekiştir ve gerçek tarih sorularıyla hız kazan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-stone-200/70 dark:bg-[#1e2352] rounded-lg shrink-0">
          {([
            { id: 'cards', label: 'Bilgi Kartları' },
            { id: 'match', label: 'Eşleştirme' },
            { id: 'wordsearch', label: 'Kelime Avı' },
            { id: 'quiz', label: 'Hızlı Test' },
          ] as const).map((t) => (
            <button
              key={t.id}
              onClick={() => setGameTab(t.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                gameTab === t.id
                  ? 'bg-white dark:bg-[#ff5c8d] text-stone-900 dark:text-[#0e1130] shadow-sm'
                  : 'text-stone-600 dark:text-slate-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {gameTab === 'wordsearch' && <TarihWordSearch />}

      {gameTab === 'cards' && activeCard && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <select
              value={cardCat}
              onChange={(e) => {
                setCardCat(e.target.value as 'Tümü' | GlossaryCategory);
                setCardIndex(0);
                setCardFlipped(false);
              }}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#171c46] px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100"
            >
              <option value="Tümü">Tüm Kategoriler ({HISTORY_GLOSSARY.length})</option>
              {Array.from(new Set(HISTORY_GLOSSARY.map((g) => g.category))).map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              Kart {(cardIndex % filteredCards.length) + 1} / {filteredCards.length} · Öğrenilen:{' '}
              <strong className="text-slate-900 dark:text-white">{masteredIds.length}</strong>
            </p>
          </div>

          <button
            onClick={() => setCardFlipped((f) => !f)}
            className="w-full min-h-[250px] surface-card rounded-2xl p-8 flex flex-col items-center justify-center text-center transition-transform active:scale-[0.99] cursor-pointer"
          >
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">
              {cardFlipped ? 'Tanım ve Bağlam' : `${activeCard.category} · Çevirmek için tıkla`}
            </p>
            {!cardFlipped ? (
              <h3 className="font-display text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
                {activeCard.term}
              </h3>
            ) : (
              <div className="max-w-xl space-y-3">
                <p className="text-lg font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                  {activeCard.definition}
                </p>
                {activeCard.example && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">{activeCard.example}</p>
                )}
              </div>
            )}
          </button>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setCardIndex((i) => (i - 1 + filteredCards.length) % filteredCards.length);
                  setCardFlipped(false);
                }}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#171c46] text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                <ChevronLeft className="w-4 h-4" /> Önceki
              </button>
              <button
                onClick={() => {
                  setCardIndex((i) => (i + 1) % filteredCards.length);
                  setCardFlipped(false);
                }}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#171c46] text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Sonraki <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => {
                toggleMastered(activeCard.id);
                if (!masteredIds.includes(activeCard.id)) {
                  setCardIndex((i) => (i + 1) % filteredCards.length);
                  setCardFlipped(false);
                }
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                masteredIds.includes(activeCard.id)
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                  : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {masteredIds.includes(activeCard.id) ? 'Öğrenildi' : 'Biliyorum, Geç'}
            </button>
          </div>
        </div>
      )}

      {gameTab === 'match' && (
        <div className="surface-card rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              Eşleşme: <strong className="text-slate-900 dark:text-white">{matchedIds.length} / {matchPairs.length}</strong>
              <span className="mx-2" aria-hidden="true">·</span>
              Hamle: <strong className="text-slate-900 dark:text-white">{matchMoves}</strong>
            </div>
            <button
              onClick={initMatchRound}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Yeni Set
            </button>
          </div>

          {allMatched ? (
            <div className="py-10 text-center space-y-3">
              <Trophy className="w-8 h-8 text-amber-500 mx-auto" />
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Tebrikler! {matchMoves} hamlede tüm kavramları eşleştirdin.
              </h3>
              <button
                onClick={initMatchRound}
                className="px-5 py-2.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold"
              >
                Tekrar Oyna
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Kavramlar</p>
                {leftOrder.map((id) => {
                  const item = matchPairs.find((p) => p.id === id);
                  if (!item) return null;
                  const done = matchedIds.includes(id);
                  const active = pickedTermId === id;
                  return (
                    <button
                      key={`t-${id}`}
                      disabled={done}
                      onClick={() => handleMatchPick('term', id)}
                      className={`w-full text-left px-4 py-3 rounded-lg border text-sm font-semibold transition-colors ${
                        done
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 opacity-75'
                          : active
                            ? matchFeedback === 'wrong'
                              ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-200'
                              : 'border-blue-700 bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200'
                            : 'bg-white dark:bg-[#151940] border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:border-slate-400'
                      }`}
                    >
                      {item.term}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Tanımlar</p>
                {rightOrder.map((id) => {
                  const item = matchPairs.find((p) => p.id === id);
                  if (!item) return null;
                  const done = matchedIds.includes(id);
                  const active = pickedDefId === id;
                  return (
                    <button
                      key={`d-${id}`}
                      disabled={done}
                      onClick={() => handleMatchPick('def', id)}
                      className={`w-full text-left px-4 py-3 rounded-lg border text-xs leading-relaxed transition-colors ${
                        done
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 opacity-75'
                          : active
                            ? matchFeedback === 'wrong'
                              ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-200'
                              : 'border-blue-700 bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200'
                            : 'bg-white dark:bg-[#151940] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                      }`}
                    >
                      {item.definition}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {gameTab === 'quiz' && (
        <div className="surface-card rounded-xl p-6 space-y-5">
          {quizDone ? (
            <div className="py-10 text-center space-y-3">
              <Trophy className="w-8 h-8 text-amber-500 mx-auto" />
              <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {quizScore} / {quizDeck.length} Doğru
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Gerçek TYT ve AYT Tarih soru havuzundan seçilen 10 soruluk hızlı tur tamamlandı.
              </p>
              <button
                onClick={() => {
                  setQuizDeck(shuffleArray(historyQuestionPool).slice(0, 10));
                  setQuizPos(0);
                  setQuizAnswer(null);
                  setQuizScore(0);
                  setQuizDone(false);
                }}
                className="px-5 py-2.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold"
              >
                Yeni 10 Soru Başlat
              </button>
            </div>
          ) : activeQuizQ ? (
            <>
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-slate-800 pb-3 tabular-nums">
                <span>
                  Soru {quizPos + 1} / {quizDeck.length} · {activeQuizQ.subject} · {activeQuizQ.difficulty}
                </span>
                <span>
                  Doğru: <strong className="text-slate-900 dark:text-white">{quizScore}</strong>
                </span>
              </div>

              <p className="text-base font-semibold text-slate-900 dark:text-white leading-relaxed">
                {activeQuizQ.text}
              </p>

              <div className="space-y-2.5">
                {activeQuizQ.options.map((opt, idx) => {
                  const answered = quizAnswer !== null;
                  const isCorrect = idx === activeQuizQ.correctAnswer;
                  const isPicked = idx === quizAnswer;
                  let cls =
                    'bg-white dark:bg-[#151940] border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-slate-400';
                  if (answered) {
                    if (isCorrect) {
                      cls =
                        'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-400 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200 font-semibold';
                    } else if (isPicked) {
                      cls =
                        'bg-rose-50 dark:bg-rose-950/35 border-rose-400 dark:border-rose-700 text-rose-900 dark:text-rose-200';
                    } else {
                      cls = 'bg-slate-50 dark:bg-[#151940] border-slate-200 dark:border-slate-800 opacity-60';
                    }
                  }
                  return (
                    <button
                      key={idx}
                      disabled={answered}
                      onClick={() => {
                        setQuizAnswer(idx);
                        if (idx === activeQuizQ.correctAnswer) setQuizScore((s) => s + 1);
                      }}
                      className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {quizAnswer !== null && (
                <div className="space-y-3 pt-2">
                  <div className="p-4 rounded-lg bg-slate-100 dark:bg-slate-800/70 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                    <strong>Açıklama: </strong>
                    {activeQuizQ.explanation}
                  </div>
                  <button
                    onClick={() => {
                      if (quizPos + 1 >= quizDeck.length) setQuizDone(true);
                      else {
                        setQuizPos((p) => p + 1);
                        setQuizAnswer(null);
                      }
                    }}
                    className="px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold"
                  >
                    {quizPos + 1 >= quizDeck.length ? 'Sonucu Gör' : 'Sonraki Soru'}
                  </button>
                </div>
              )}
            </>
          ) : null}
        </div>
      )}
    </div>
  );
};
