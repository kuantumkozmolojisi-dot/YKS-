import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  GraduationCap,
  Lightbulb,
  Play,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { COMPARISONS, LiteraturePeriod, WRITERS, WriterEntry } from '../data/yazarEserData';

type View = 'authors' | 'comparisons' | 'game';
type GameDirection = 'work-to-author' | 'author-to-work';
type QuizQuestion = {
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
  sourceName: string;
};

const PERIODS: LiteraturePeriod[] = [
  'İslamiyet Öncesi',
  'Geçiş Dönemi',
  'Halk Edebiyatı',
  'Divan Edebiyatı',
  'Tanzimat',
  'Servetifünun',
  'Fecr-i Âti',
  'Millî Edebiyat',
  'Cumhuriyet',
  'Dünya Edebiyatı',
];

const safeRandomItem = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)];

function shuffle<T,>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function createQuizQuestion(direction: GameDirection): QuizQuestion {
  const eligible = WRITERS.filter((writer) => writer.works.length > 0);
  const author = safeRandomItem(eligible);

  if (direction === 'work-to-author') {
    const work = safeRandomItem(author.works);
    const distractors = shuffle(eligible.filter((item) => item.id !== author.id))
      .slice(0, 3)
      .map((item) => item.name);
    return {
      prompt: 'Aşağıdaki eserin yazarı kimdir?',
      options: shuffle([author.name, ...distractors]),
      answer: author.name,
      explanation: author.examNote,
      sourceName: work,
    };
  }

  const distractorWorks = shuffle(
    eligible
      .filter((item) => item.id !== author.id)
      .flatMap((item) => item.works)
      .filter((work) => !author.works.includes(work))
      .filter((work, index, all) => all.indexOf(work) === index),
  ).slice(0, 3);
  const answer = safeRandomItem(author.works);
  return {
    prompt: 'Bu yazara ait eser hangisidir?',
    options: shuffle([answer, ...distractorWorks]),
    answer,
    explanation: author.examNote,
    sourceName: author.name,
  };
}

function readSavedIds(): string[] {
  try {
    const value = localStorage.getItem('yks_ayt_literature_favs');
    const parsed = value ? JSON.parse(value) : [];
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

const panelClass = 'rounded-3xl border border-slate-200/80 bg-white/90 shadow-sm dark:border-[#303768] dark:bg-[#171c46]';
const mutedClass = 'text-slate-500 dark:text-slate-400';
const buttonClass = 'inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-500';

export const YazarEserStudio: React.FC = () => {
  const [view, setView] = useState<View>('authors');
  const [query, setQuery] = useState('');
  const [period, setPeriod] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>(readSavedIds);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [gameDirection, setGameDirection] = useState<GameDirection>('work-to-author');
  const [gameQuestion, setGameQuestion] = useState<QuizQuestion | null>(null);
  const [gameRound, setGameRound] = useState(0);
  const [gameScore, setGameScore] = useState(0);
  const [gameChoice, setGameChoice] = useState<string | null>(null);
  const [gameFinished, setGameFinished] = useState(false);
  const [focusReading, setFocusReading] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('yks_ayt_literature_favs', JSON.stringify(savedIds));
    } catch {
      // Favoriler cihaz depolamasına yazılamazsa ekran çalışmaya devam eder.
    }
  }, [savedIds]);

  const selectedWriter = useMemo(
    () => WRITERS.find((writer) => writer.id === selectedId) ?? null,
    [selectedId],
  );

  const filteredWriters = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('tr-TR');
    return WRITERS.filter((writer) => {
      const matchesPeriod = !period || writer.period === period;
      const matchesSaved = !savedOnly || savedIds.includes(writer.id);
      const haystack = [
        writer.name,
        writer.period,
        writer.tradition,
        writer.biography,
        writer.examNote,
        ...writer.works,
        ...writer.tags,
      ].join(' ').toLocaleLowerCase('tr-TR');
      return matchesPeriod && matchesSaved && (!normalized || haystack.includes(normalized));
    });
  }, [period, query, savedIds, savedOnly]);

  const toggleSaved = (id: string) => {
    setSavedIds((current) => current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id]);
  };

  const startGame = () => {
    setGameScore(0);
    setGameRound(0);
    setGameChoice(null);
    setGameFinished(false);
    setGameQuestion(createQuizQuestion(gameDirection));
  };

  const chooseAnswer = (option: string) => {
    if (!gameQuestion || gameChoice !== null) return;
    setGameChoice(option);
    if (option === gameQuestion.answer) setGameScore((score) => score + 1);
  };

  const nextQuestion = () => {
    if (gameRound >= 9) {
      setGameFinished(true);
      return;
    }
    setGameRound((round) => round + 1);
    setGameChoice(null);
    setGameQuestion(createQuizQuestion(gameDirection));
  };

  const resetFilters = () => {
    setQuery('');
    setPeriod('');
    setSavedOnly(false);
  };

  const navButton = (id: View, label: string, icon: React.ReactNode) => (
    <button
      type="button"
      onClick={() => setView(id)}
      aria-pressed={view === id}
      className={`${buttonClass} ${view === id ? 'bg-[#c81e5b] text-white shadow-md shadow-pink-950/10' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-[#202650] dark:text-slate-200 dark:hover:bg-[#292f63]'}`}
    >
      {icon}{label}
    </button>
  );

  return (
    <section className={`space-y-6 ${focusReading ? 'fixed inset-0 z-[100] overflow-y-auto bg-[#f1f3fa] p-3 sm:p-6 dark:bg-[#0b0d24]' : ''}`}>
      <header className={`${panelClass} relative overflow-hidden p-5 sm:p-7`}>
        <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-pink-500/10 blur-3xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-pink-500/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-pink-700 dark:text-pink-300">
              <GraduationCap className="h-4 w-4" /> AYT Edebiyat · Öğrenme atölyesi
            </div>
            <h1 className="font-display text-3xl font-black tracking-tight text-slate-950 dark:text-white sm:text-4xl">
              Yazar &amp; Eser Stüdyosu
            </h1>
            <p className={`max-w-2xl text-sm leading-6 sm:text-base ${mutedClass}`}>
              Eserleri yazarlarıyla eşleştir, edebî dönemleri ayırt et ve ÖSYM tarzı ipuçlarını
              kısa notlarla pekiştir. Ezberden fazlası: karşılaştır, hatırla, uygula.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <div className="rounded-2xl bg-slate-50 px-3 py-3 text-center dark:bg-[#202650]">
              <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">{WRITERS.length}</div>
              <div className={`text-[11px] font-semibold ${mutedClass}`}>Yazar / kaynak</div>
            </div>
            <div className="rounded-2xl bg-slate-50 px-3 py-3 text-center dark:bg-[#202650]">
              <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">{COMPARISONS.length}</div>
              <div className={`text-[11px] font-semibold ${mutedClass}`}>Karşılaştırma</div>
            </div>
            <div className="rounded-2xl bg-slate-50 px-3 py-3 text-center dark:bg-[#202650]">
              <div className="text-2xl font-black tabular-nums text-slate-900 dark:text-white">{savedIds.length}</div>
              <div className={`text-[11px] font-semibold ${mutedClass}`}>Favori</div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-wrap gap-2">
        {navButton('authors', 'Yazar kartları', <BookOpen className="h-4 w-4" />)}
        {navButton('comparisons', 'Karşılaştırmalar', <ArrowLeftRight className="h-4 w-4" />)}
        {navButton('game', 'Yazar–eser oyunu', <Zap className="h-4 w-4" />)}
      </div>

      {view === 'authors' && (
        <div className="space-y-5">
          <div className={`${panelClass} grid grid-cols-1 gap-3 p-4 md:grid-cols-[minmax(0,1fr)_220px_auto]`}>
            <label className="relative block">
              <span className="sr-only">Yazar, eser veya kavram ara</span>
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Yazar, eser, dönem veya kavram ara…"
                className="w-full rounded-full border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-pink-400 focus:ring-2 focus:ring-pink-400/20 dark:border-[#303768] dark:bg-[#101536] dark:text-white"
              />
            </label>
            <label className="relative block">
              <span className="sr-only">Edebî dönem seç</span>
              <select
                value={period}
                onChange={(event) => setPeriod(event.target.value)}
                className="w-full appearance-none rounded-full border border-slate-200 bg-slate-50 px-4 py-3 pr-10 text-sm text-slate-800 outline-none focus:border-pink-400 dark:border-[#303768] dark:bg-[#101536] dark:text-white"
              >
                <option value="">Bütün dönemler</option>
                {PERIODS.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSavedOnly((value) => !value)}
                aria-pressed={savedOnly}
                className={`${buttonClass} ${savedOnly ? 'bg-amber-100 text-amber-800 dark:bg-amber-300/15 dark:text-amber-200' : 'bg-slate-100 text-slate-600 dark:bg-[#202650] dark:text-slate-200'}`}
              >
                <Bookmark className="h-4 w-4" /> Favoriler
              </button>
              <button type="button" onClick={resetFilters} className={`${buttonClass} bg-slate-100 text-slate-600 dark:bg-[#202650] dark:text-slate-200`}>
                <RotateCcw className="h-4 w-4" /> Temizle
              </button>
            </div>
          </div>

          {selectedWriter && (
            <article className={`${panelClass} overflow-hidden`}>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 p-5 dark:border-[#303768]">
                <div>
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-pink-500/10 px-3 py-1 text-xs font-bold text-pink-700 dark:text-pink-300">{selectedWriter.period}</span>
                    <span className={`text-xs ${mutedClass}`}>{selectedWriter.tradition}</span>
                  </div>
                  <h2 className="font-display text-2xl font-black text-slate-950 dark:text-white">{selectedWriter.name}</h2>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setFocusReading((value) => !value)}
                    className={`${buttonClass} bg-slate-100 text-slate-700 dark:bg-[#252b59] dark:text-slate-100`}
                  >
                    {focusReading ? 'Normal görünüme dön' : 'Tam ekran oku'}
                  </button>
                  <button type="button" onClick={() => { setSelectedId(null); setFocusReading(false); }} aria-label="Ayrıntıyı kapat" className="rounded-full bg-slate-100 p-2 text-slate-600 dark:bg-[#252b59] dark:text-white">
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
              <div className="grid gap-5 p-5 lg:grid-cols-[1fr_1fr]">
                <div className="space-y-4">
                  <section>
                    <h3 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-slate-400">Yazar bilgisi</h3>
                    <p className="text-sm leading-7 text-slate-700 dark:text-slate-200">{selectedWriter.biography}</p>
                  </section>
                  <section>
                    <h3 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-slate-400">Önemli eserler</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedWriter.works.map((work) => (
                        <span key={work} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-800 dark:border-[#303768] dark:bg-[#101536] dark:text-slate-100">{work}</span>
                      ))}
                    </div>
                  </section>
                </div>
                <div className="space-y-3">
                  <section className="rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-300/20 dark:bg-amber-300/10">
                    <div className="mb-2 flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-800 dark:text-amber-200">
                      <Lightbulb className="h-4 w-4" /> Kısa ÖSYM notu
                    </div>
                    <p className="text-sm leading-6 text-amber-950 dark:text-amber-100">{selectedWriter.examNote}</p>
                  </section>
                  <section className="rounded-2xl bg-pink-500/5 p-4">
                    <div className="mb-2 flex items-center gap-2 text-xs font-black uppercase tracking-wider text-pink-700 dark:text-pink-300">
                      <Sparkles className="h-4 w-4" /> Hafıza kancası
                    </div>
                    <p className="text-sm font-semibold leading-6 text-slate-800 dark:text-slate-100">{selectedWriter.memoryHook}</p>
                  </section>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedWriter.tags.map((tag) => <span key={tag} className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500 dark:bg-[#252b59] dark:text-slate-300">{tag}</span>)}
                  </div>
                </div>
              </div>
            </article>
          )}

          <div className="flex items-center justify-between gap-3">
            <p className={`text-sm ${mutedClass}`}><strong className="text-slate-800 dark:text-white">{filteredWriters.length}</strong> kayıt listeleniyor</p>
            <span className={`hidden items-center gap-1 text-xs sm:inline-flex ${mutedClass}`}><SlidersHorizontal className="h-3.5 w-3.5" /> Dönem ve kelimeye göre filtrele</span>
          </div>

          {filteredWriters.length === 0 ? (
            <div className={`${panelClass} p-10 text-center`}>
              <Search className="mx-auto mb-3 h-8 w-8 text-slate-300" />
              <p className="font-bold text-slate-800 dark:text-white">Eşleşen kayıt bulunamadı.</p>
              <p className={`mt-1 text-sm ${mutedClass}`}>Arama kelimesini veya dönem filtresini değiştirebilirsin.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {filteredWriters.map((writer) => (
                <article key={writer.id} className={`${panelClass} flex min-w-0 flex-col p-4 transition hover:-translate-y-0.5 hover:border-pink-300 dark:hover:border-pink-400/50`}>
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="mb-2 inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:bg-[#252b59] dark:text-slate-300">{writer.period}</span>
                      <h3 className="font-display text-lg font-extrabold text-slate-950 dark:text-white">{writer.name}</h3>
                      <p className={`mt-1 text-xs leading-5 ${mutedClass}`}>{writer.tradition}</p>
                    </div>
                    <button
                      type="button"
                      aria-label={savedIds.includes(writer.id) ? 'Favorilerden çıkar' : 'Favorilere ekle'}
                      aria-pressed={savedIds.includes(writer.id)}
                      onClick={() => toggleSaved(writer.id)}
                      className={`rounded-full p-2 ${savedIds.includes(writer.id) ? 'bg-amber-100 text-amber-700 dark:bg-amber-300/15 dark:text-amber-200' : 'bg-slate-100 text-slate-400 dark:bg-[#252b59]'}`}
                    >
                      <Bookmark className="h-4 w-4" fill={savedIds.includes(writer.id) ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <div className="mb-3 flex-1">
                    <p className="line-clamp-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{writer.biography}</p>
                    <p className="mt-3 line-clamp-2 text-xs font-semibold leading-5 text-pink-700 dark:text-pink-300">{writer.works.slice(0, 3).join(' · ')}{writer.works.length > 3 ? ' …' : ''}</p>
                  </div>
                  <button type="button" onClick={() => { setSelectedId(writer.id); setFocusReading(false); }} className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:border-pink-300 hover:text-pink-700 dark:border-[#303768] dark:text-slate-100 dark:hover:text-pink-300">
                    Kartı incele <ChevronDown className="h-4 w-4" />
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {view === 'comparisons' && (
        <div className="space-y-3">
          <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm leading-6 text-blue-950 dark:border-blue-300/20 dark:bg-blue-300/10 dark:text-blue-100">
            <strong>Karşılaştırma yöntemi:</strong> Önce iki yazarın ortak dönemini veya edebî çevresini bul; sonra eser, tür, anlayış ve ayırt edici temayı birbirinden ayır.
          </div>
          {COMPARISONS.map((comparison) => {
            const left = WRITERS.find((writer) => writer.id === comparison.leftId);
            const right = WRITERS.find((writer) => writer.id === comparison.rightId);
            if (!left || !right) return null;
            return (
              <article key={comparison.id} className={`${panelClass} overflow-hidden`}>
                <div className="border-b border-slate-100 px-5 py-4 dark:border-[#303768]">
                  <h3 className="font-display text-lg font-extrabold text-slate-950 dark:text-white">{comparison.title}</h3>
                </div>
                <div className="grid gap-3 p-4 md:grid-cols-[1fr_auto_1fr] md:items-stretch">
                  {[left, right].map((writer) => (
                    <div key={writer.id} className="rounded-2xl bg-slate-50 p-4 dark:bg-[#101536]">
                      <div className="mb-1 text-xs font-bold uppercase tracking-wider text-pink-700 dark:text-pink-300">{writer.period}</div>
                      <div className="font-display text-lg font-extrabold text-slate-900 dark:text-white">{writer.name}</div>
                      <div className={`mt-1 text-xs ${mutedClass}`}>{writer.tradition}</div>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {writer.works.slice(0, 4).map((work) => <span key={work} className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 dark:border-[#303768] dark:bg-[#171c46] dark:text-slate-200">{work}</span>)}
                      </div>
                      <button type="button" onClick={() => { setView('authors'); setSelectedId(writer.id); }} className="mt-3 text-xs font-bold text-pink-700 hover:underline dark:text-pink-300">Yazar kartını aç →</button>
                    </div>
                  ))}
                  <div className="hidden items-center justify-center text-pink-500 md:flex"><ArrowLeftRight className="h-5 w-5" /></div>
                </div>
                <div className="mx-4 mb-4 rounded-2xl border border-slate-200 p-4 dark:border-[#303768]">
                  <div className="mb-1 text-xs font-black uppercase tracking-wider text-slate-400">Temel fark</div>
                  <p className="text-sm leading-6 text-slate-700 dark:text-slate-200">{comparison.difference}</p>
                  <div className="mt-3 rounded-xl bg-amber-50 px-3 py-2.5 dark:bg-amber-300/10">
                    <div className="mb-1 text-[11px] font-black uppercase tracking-wider text-amber-800 dark:text-amber-200">Karıştırma tuzağı</div>
                    <p className="text-xs leading-5 text-amber-950 dark:text-amber-100">{comparison.examTrap}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {view === 'game' && (
        <div className="mx-auto max-w-3xl space-y-4">
          <div className={`${panelClass} overflow-hidden`}>
            <div className="bg-gradient-to-br from-[#171b42] to-[#333b80] p-6 text-white sm:p-8">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-pink-200"><Trophy className="h-4 w-4" /> Hızlı eşleştirme</div>
              <h2 className="font-display text-2xl font-black sm:text-3xl">Yazar–eser meydan okuması</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-indigo-100">10 soruluk turda doğru eşleştirmeleri bul. Her cevaptan sonra kısa açıklama ve hatırlatma notu görünür.</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <button type="button" onClick={() => { setGameDirection('work-to-author'); setGameQuestion(null); setGameChoice(null); setGameFinished(false); }} aria-pressed={gameDirection === 'work-to-author'} className={`rounded-full px-4 py-2 text-xs font-bold ${gameDirection === 'work-to-author' ? 'bg-white text-[#171b42]' : 'bg-white/10 text-white hover:bg-white/20'}`}>Eser → Yazar</button>
                <button type="button" onClick={() => { setGameDirection('author-to-work'); setGameQuestion(null); setGameChoice(null); setGameFinished(false); }} aria-pressed={gameDirection === 'author-to-work'} className={`rounded-full px-4 py-2 text-xs font-bold ${gameDirection === 'author-to-work' ? 'bg-white text-[#171b42]' : 'bg-white/10 text-white hover:bg-white/20'}`}>Yazar → Eser</button>
              </div>
            </div>
            <div className="p-5 sm:p-7">
              {!gameQuestion ? (
                <div className="py-7 text-center">
                  <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-pink-500/10 text-pink-600 dark:text-pink-300"><Zap className="h-8 w-8" /></div>
                  <h3 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">Hazır mısın?</h3>
                  <p className={`mx-auto mt-2 max-w-md text-sm leading-6 ${mutedClass}`}>Dönemler ve türler arasından karışık sorular gelecek. Cevap verdikten sonra açıklamayı dikkatlice oku.</p>
                  <button type="button" onClick={startGame} className={`${buttonClass} mt-5 bg-[#c81e5b] px-6 py-3 text-white hover:bg-[#a9164b]`}><Play className="h-4 w-4" /> Oyuna başla</button>
                </div>
              ) : gameFinished ? (
                <div className="py-6 text-center">
                  <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-300/15 dark:text-amber-200"><Trophy className="h-8 w-8" /></div>
                  <p className="text-xs font-black uppercase tracking-wider text-pink-700 dark:text-pink-300">Tur tamamlandı</p>
                  <h3 className="mt-2 font-display text-4xl font-black text-slate-950 dark:text-white">{gameScore} / 10</h3>
                  <p className={`mt-2 text-sm ${mutedClass}`}>{gameScore >= 8 ? 'Çok iyi! Eşleştirmeler sağlamlaşıyor.' : gameScore >= 5 ? 'İyi ilerleme. Karıştırdığın kartları tekrar gözden geçir.' : 'Yazar kartlarını ve karşılaştırmaları çalışıp yeniden dene.'}</p>
                  <button type="button" onClick={startGame} className={`${buttonClass} mt-5 bg-[#c81e5b] text-white`}><RotateCcw className="h-4 w-4" /> Yeniden oyna</button>
                </div>
              ) : (
                <div>
                  <div className="mb-5 flex items-center justify-between gap-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Soru {gameRound + 1} / 10</span>
                    <span className="rounded-full bg-pink-500/10 px-3 py-1.5 text-xs font-extrabold text-pink-700 dark:text-pink-300">Puan: {gameScore}</span>
                  </div>
                  <div className="mb-5 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-[#252b59]">
                    <div className="h-full rounded-full bg-pink-500 transition-all" style={{ width: `${((gameRound + 1) / 10) * 100}%` }} />
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-5 text-center dark:bg-[#101536]">
                    <div className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">{gameDirection === 'work-to-author' ? 'Eser' : 'Yazar'}</div>
                    <div className="font-display text-xl font-black leading-snug text-slate-950 dark:text-white sm:text-2xl">“{gameQuestion.sourceName}”</div>
                    <p className={`mt-2 text-sm ${mutedClass}`}>{gameQuestion.prompt}</p>
                  </div>
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {gameQuestion.options.map((option, index) => {
                      const isCorrect = option === gameQuestion.answer;
                      const isChosen = option === gameChoice;
                      const showCorrect = gameChoice !== null && isCorrect;
                      const showWrong = gameChoice !== null && isChosen && !isCorrect;
                      return (
                        <button
                          key={option}
                          type="button"
                          disabled={gameChoice !== null}
                          onClick={() => chooseAnswer(option)}
                          className={`flex min-h-[58px] items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition ${showCorrect ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-300/10 dark:text-emerald-100' : showWrong ? 'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-300/10 dark:text-rose-100' : gameChoice !== null ? 'border-slate-100 bg-slate-50 text-slate-400 dark:border-[#252b59] dark:bg-[#101536]' : 'border-slate-200 bg-white text-slate-800 hover:border-pink-400 hover:bg-pink-50/50 dark:border-[#303768] dark:bg-[#171c46] dark:text-slate-100 dark:hover:bg-pink-300/5'}`}
                        >
                          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-black text-slate-600 dark:bg-[#252b59] dark:text-slate-200">{String.fromCharCode(65 + index)}</span>
                          <span className="min-w-0 flex-1">{option}</span>
                          {showCorrect && <CheckCircle2 className="h-5 w-5 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                  {gameChoice !== null && (
                    <div className="mt-4 rounded-2xl border border-slate-200 p-4 dark:border-[#303768]">
                      <div className={`flex items-center gap-2 text-sm font-extrabold ${gameChoice === gameQuestion.answer ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>
                        {gameChoice === gameQuestion.answer ? <CheckCircle2 className="h-4 w-4" /> : <Lightbulb className="h-4 w-4" />}
                        {gameChoice === gameQuestion.answer ? 'Doğru cevap!' : `Doğru cevap: ${gameQuestion.answer}`}
                      </div>
                      <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{gameQuestion.explanation}</p>
                      <button type="button" onClick={nextQuestion} className={`${buttonClass} mt-4 w-full bg-[#c81e5b] text-white hover:bg-[#a9164b]`}>{gameRound === 9 ? 'Sonucu gör' : 'Sonraki soru'} <ChevronDown className="h-4 w-4 -rotate-90" /></button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          <p className={`text-center text-xs leading-5 ${mutedClass}`}>Sorular, çalışma havuzundaki yazar ve eser kayıtlarından rastgele üretilir. Oyun puanı cihazında hesaplanır.</p>
        </div>
      )}

      <footer className={`${panelClass} p-4 sm:p-5`}>
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-blue-500/10 p-2 text-blue-700 dark:text-blue-300"><GraduationCap className="h-5 w-5" /></div>
          <div className="min-w-0">
            <h3 className="font-bold text-slate-900 dark:text-white">MEB programı ve kaynak notu</h3>
            <p className={`mt-1 text-xs leading-5 ${mutedClass}`}>
              İçerik, 2026 YKS’ye esas MEB Türk Dili ve Edebiyatı öğretim programındaki metin–yazar ilişkisi,
              edebî dönemler ve karşılaştırma kazanımları temel alınarak hazırlanmış bir çalışma havuzudur.
              Resmî ve eksiksiz bir “kesin çıkacaklar listesi” değildir.
            </p>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs font-bold">
              <a className="text-pink-700 hover:underline dark:text-pink-300" href="https://ttkb.meb.gov.tr/meb_iys_dosyalar/2025_11/26164023_2026_yks.pdf" target="_blank" rel="noreferrer">MEB 2026 YKS öğretim programı ↗</a>
              <a className="text-pink-700 hover:underline dark:text-pink-300" href="https://ogmmateryal.eba.gov.tr/" target="_blank" rel="noreferrer">OGM Materyal ↗</a>
              <a className="text-pink-700 hover:underline dark:text-pink-300" href="https://www.osym.gov.tr/" target="_blank" rel="noreferrer">ÖSYM ↗</a>
            </div>
          </div>
        </div>
      </footer>
    </section>
  );
};
