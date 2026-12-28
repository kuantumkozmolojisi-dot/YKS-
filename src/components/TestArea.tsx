import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  Bookmark,
  BookOpen,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Clock,
  Maximize2,
  Minimize2,
  Pause,
  Play,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  applyDifficultyMode,
  Difficulty,
  DifficultyMode,
  Exam,
  ExamResult,
  FORMULAS,
  generateQuestionsForExam,
  Question,
} from '../data/yksData';
import { playTone } from '../lib/audio';

interface TestAreaProps {
  exam: Exam;
  initialMode?: DifficultyMode;
  onFinishExam: (result: ExamResult) => void;
  onCancel: () => void;
}

// Safe recursive-descent arithmetic parser (replaces eval)
function safeEvaluateMath(expr: string): string {
  const cleaned = expr.replace(/\s+/g, '');
  if (!cleaned || !/^[0-9+\-*/().]+$/.test(cleaned)) {
    throw new Error('Geçersiz ifade');
  }
  let pos = 0;

  const parseExpression = (): number => {
    let val = parseTerm();
    while (pos < cleaned.length && (cleaned[pos] === '+' || cleaned[pos] === '-')) {
      const op = cleaned[pos++];
      const right = parseTerm();
      val = op === '+' ? val + right : val - right;
    }
    return val;
  };

  const parseTerm = (): number => {
    let val = parseFactor();
    while (pos < cleaned.length && (cleaned[pos] === '*' || cleaned[pos] === '/')) {
      const op = cleaned[pos++];
      const right = parseFactor();
      if (op === '/') {
        if (right === 0) throw new Error('Sıfıra bölme');
        val = val / right;
      } else {
        val = val * right;
      }
    }
    return val;
  };

  const parseFactor = (): number => {
    if (cleaned[pos] === '+') {
      pos++;
      return parseFactor();
    }
    if (cleaned[pos] === '-') {
      pos++;
      return -parseFactor();
    }
    if (cleaned[pos] === '(') {
      pos++;
      const val = parseExpression();
      if (cleaned[pos] !== ')') throw new Error('Parantez hatası');
      pos++;
      return val;
    }
    const start = pos;
    while (pos < cleaned.length && /[0-9.]/.test(cleaned[pos])) pos++;
    if (start === pos) throw new Error('Sayı bekleniyor');
    const num = Number(cleaned.slice(start, pos));
    if (!Number.isFinite(num)) throw new Error('Geçersiz sayı');
    return num;
  };

  const result = parseExpression();
  if (pos !== cleaned.length || !Number.isFinite(result)) {
    throw new Error('Geçersiz ifade');
  }
  return Number.isInteger(result) ? String(result) : String(Number(result.toFixed(6)));
}

export const TestArea: React.FC<TestAreaProps> = ({
  exam,
  initialMode = 'standard',
  onFinishExam,
  onCancel,
}) => {
  const [baseQuestions, setBaseQuestions] = useState<Question[]>([]);
  const [difficultyMode, setDifficultyMode] = useState<DifficultyMode>(initialMode);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  const [bookmarked, setBookmarked] = useState<Record<string, boolean>>({});
  const [timeRemaining, setTimeRemaining] = useState(Math.max(60, exam.durationMinutes * 60));
  const [isPaused, setIsPaused] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<string>('ALL');
  const [showFormulaModal, setShowFormulaModal] = useState(false);
  const [showCalculator, setShowCalculator] = useState(false);
  const [calcInput, setCalcInput] = useState('');
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'xlarge'>('large');
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [showPaletteInFull, setShowPaletteInFull] = useState(false);
  const [showFinishConfirm, setShowFinishConfirm] = useState(false);
  const [timeExpiredNotice, setTimeExpiredNotice] = useState(false);

  // Wall-clock deadline refs so background tabs / throttled iframes never stall the exam clock
  const deadlineMsRef = useRef<number>(Date.now() + Math.max(60, exam.durationMinutes * 60) * 1000);
  const pausedRemainingMsRef = useRef<number>(Math.max(60, exam.durationMinutes * 60) * 1000);
  const autoSubmittedRef = useRef<boolean>(false);
  const warned5MinRef = useRef<boolean>(false);
  const warned1MinRef = useRef<boolean>(false);

  // Keep latest values accessible inside auto-submit callback
  const baseQuestionsRef = useRef<Question[]>([]);
  const userAnswersRef = useRef<Record<string, number>>({});
  baseQuestionsRef.current = baseQuestions;
  userAnswersRef.current = userAnswers;

  const submitExamInternal = useCallback(
    (finalRemainingSeconds: number) => {
      if (autoSubmittedRef.current) return;
      autoSubmittedRef.current = true;

      const qs = baseQuestionsRef.current;
      const ans = userAnswersRef.current;

      let totalCorrect = 0;
      let totalWrong = 0;
      let totalBlank = 0;

      const sectionResults: ExamResult['sectionResults'] = {};
      const difficultyStats: Record<
        Difficulty,
        { correct: number; wrong: number; blank: number }
      > = {
        Kolay: { correct: 0, wrong: 0, blank: 0 },
        Orta: { correct: 0, wrong: 0, blank: 0 },
        Zor: { correct: 0, wrong: 0, blank: 0 },
      };

      qs.forEach((q) => {
        if (!sectionResults[q.subject]) {
          sectionResults[q.subject] = { correct: 0, wrong: 0, blank: 0, net: 0 };
        }
        const userAns = ans[q.id];
        if (userAns === undefined) {
          totalBlank++;
          sectionResults[q.subject].blank++;
          difficultyStats[q.difficulty].blank++;
        } else if (userAns === q.correctAnswer) {
          totalCorrect++;
          sectionResults[q.subject].correct++;
          difficultyStats[q.difficulty].correct++;
        } else {
          totalWrong++;
          sectionResults[q.subject].wrong++;
          difficultyStats[q.difficulty].wrong++;
        }
      });

      let totalNet = 0;
      Object.values(sectionResults).forEach((s) => {
        s.net = s.correct - s.wrong * 0.25;
        totalNet += s.net;
      });

      playTone('complete');
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });

      const totalAllocated = Math.max(60, exam.durationMinutes * 60);
      const result: ExamResult = {
        id: `res-${Date.now()}`,
        examId: exam.id,
        examTitle: exam.title,
        examType: exam.type,
        date: new Date().toISOString(),
        durationUsedSeconds: Math.max(0, totalAllocated - finalRemainingSeconds),
        totalQuestions: qs.length,
        totalCorrect,
        totalWrong,
        totalBlank,
        totalNet,
        sectionResults,
        difficultyStats,
        userAnswers: ans,
        questions: qs,
      };

      onFinishExam(result);
    },
    [exam, onFinishExam]
  );

  // Reset questions AND wall-clock timer whenever exam changes
  useEffect(() => {
    const generated = generateQuestionsForExam(exam.id);
    const totalSecs = Math.max(60, exam.durationMinutes * 60);
    setBaseQuestions(generated);
    setUserAnswers({});
    setBookmarked({});
    setCurrentIndex(0);
    setSelectedSubject('ALL');
    setIsPaused(false);
    setTimeExpiredNotice(false);
    setShowFinishConfirm(false);
    setTimeRemaining(totalSecs);

    deadlineMsRef.current = Date.now() + totalSecs * 1000;
    pausedRemainingMsRef.current = totalSecs * 1000;
    autoSubmittedRef.current = false;
    warned5MinRef.current = false;
    warned1MinRef.current = false;
  }, [exam]);

  // High-accuracy wall-clock countdown loop (250ms tick)
  useEffect(() => {
    if (isPaused || baseQuestions.length === 0) return;

    const tick = () => {
      if (autoSubmittedRef.current) return;
      const remainingMs = Math.max(0, deadlineMsRef.current - Date.now());
      const secs = Math.ceil(remainingMs / 1000);
      setTimeRemaining((prev) => (prev !== secs ? secs : prev));

      if (secs <= 300 && secs > 60 && !warned5MinRef.current) {
        warned5MinRef.current = true;
        playTone('alert');
      }
      if (secs <= 60 && secs > 0 && !warned1MinRef.current) {
        warned1MinRef.current = true;
        playTone('alert');
      }
      if (remainingMs <= 0) {
        setTimeExpiredNotice(true);
        submitExamInternal(0);
      }
    };

    tick();
    const interval = window.setInterval(tick, 250);
    const handleVisibility = () => {
      if (!document.hidden) tick();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [isPaused, baseQuestions.length, submitExamInternal]);

  const togglePause = () => {
    if (autoSubmittedRef.current) return;
    setIsPaused((prev) => {
      if (!prev) {
        // Freeze remaining milliseconds
        pausedRemainingMsRef.current = Math.max(0, deadlineMsRef.current - Date.now());
        setTimeRemaining(Math.ceil(pausedRemainingMsRef.current / 1000));
        return true;
      }
      // Resume with a brand-new wall-clock deadline
      deadlineMsRef.current = Date.now() + pausedRemainingMsRef.current;
      return false;
    });
  };

  const toggleFullScreenMode = () => {
    setIsFullScreen((prev) => {
      const next = !prev;
      if (next) {
        setShowPaletteInFull(false);
        try {
          if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen().catch(() => {});
          }
        } catch {
          // ignore iframe restrictions
        }
      } else {
        try {
          if (document.fullscreenElement && document.exitFullscreen) {
            document.exitFullscreen().catch(() => {});
          }
        } catch {
          // ignore
        }
      }
      return next;
    });
  };

  const displayedQuestions = useMemo(() => {
    const bySubject =
      selectedSubject === 'ALL'
        ? baseQuestions
        : baseQuestions.filter((q) => q.subject === selectedSubject);
    return applyDifficultyMode(bySubject, difficultyMode);
  }, [baseQuestions, selectedSubject, difficultyMode]);

  useEffect(() => {
    if (currentIndex >= displayedQuestions.length) {
      setCurrentIndex(0);
    }
  }, [displayedQuestions.length, currentIndex]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showCalculator || showFormulaModal || showFinishConfirm || isPaused) return;
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      const current = displayedQuestions[currentIndex];
      if (!current) return;

      const lower = e.key.toLowerCase();
      if (e.key === 'ArrowRight' && currentIndex < displayedQuestions.length - 1) {
        setCurrentIndex((i) => i + 1);
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        setCurrentIndex((i) => i - 1);
      } else if (['1', '2', '3', '4', '5'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        setUserAnswers((prev) => ({ ...prev, [current.id]: idx }));
      } else if (['a', 'b', 'c', 'd', 'e'].includes(lower)) {
        const idx = lower.charCodeAt(0) - 97;
        setUserAnswers((prev) => ({ ...prev, [current.id]: idx }));
      } else if (lower === 'f') {
        toggleFullScreenMode();
      } else if (lower === 'p' && isFullScreen) {
        setShowPaletteInFull((v) => !v);
      } else if (e.key === 'Escape' && isFullScreen) {
        setIsFullScreen(false);
        try {
          if (document.fullscreenElement && document.exitFullscreen) {
            document.exitFullscreen().catch(() => {});
          }
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [displayedQuestions, currentIndex, showCalculator, showFormulaModal, showFinishConfirm, isFullScreen, isPaused]);

  if (baseQuestions.length === 0 || displayedQuestions.length === 0) {
    return (
      <div className="p-16 text-center text-sm text-stone-500 dark:text-slate-400">
        Deneme soruları hazırlanıyor...
      </div>
    );
  }

  const currentQ = displayedQuestions[currentIndex] || displayedQuestions[0];

  const formatTime = (secs: number) => {
    const hrs = Math.floor(secs / 3600);
    const mins = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${s
      .toString()
      .padStart(2, '0')}`;
  };

  const isWarning = !isPaused && timeRemaining <= 300 && timeRemaining > 60;
  const isCritical = !isPaused && timeRemaining <= 60;

  const timerToneClass = isPaused
    ? 'border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-300'
    : isCritical
      ? 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300'
      : isWarning
        ? 'border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-300'
        : 'border-stone-300 dark:border-[#2b3166] bg-stone-100/80 dark:bg-[#151940] text-stone-900 dark:text-slate-50';

  const timerLabel = isPaused
    ? 'Duraklatıldı'
    : isCritical
      ? 'Son 1 Dakika'
      : isWarning
        ? 'Son 5 Dakika'
        : 'Kalan Süre';

  const diffTextClass =
    currentQ.difficulty === 'Kolay'
      ? 'text-emerald-700 dark:text-emerald-400'
      : currentQ.difficulty === 'Orta'
        ? 'text-amber-700 dark:text-amber-400'
        : 'text-rose-700 dark:text-rose-400';

  const answeredCount = Object.keys(userAnswers).length;
  const bookmarkedCount = Object.values(bookmarked).filter(Boolean).length;

  return (
    <div
      className={`bg-[#f5f6fb] dark:bg-[#0e1130] pb-12 ${
        isFullScreen ? 'fixed inset-0 z-50 overflow-y-auto px-2 sm:px-4' : ''
      }`}
    >
      {/* Top Exam Bar */}
      <header className="sticky top-16 lg:top-0 rounded-t-3xl z-30 bg-[#f5f6fb]/95 dark:bg-[#151940]/95 backdrop-blur-xl border-b border-stone-200 dark:border-[#2b3166] px-4 py-3 flex flex-wrap items-center justify-between gap-3 rounded-t-xl">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-stone-500 dark:text-slate-400 tabular-nums">
            {exam.type} · {displayedQuestions.length} soru · {answeredCount} cevaplandı
          </p>
          <h2 className="font-display text-base sm:text-lg font-semibold text-stone-900 dark:text-slate-50 truncate max-w-xs sm:max-w-md">
            {exam.title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Wall-Clock Real-Time Timer */}
          <div
            className={`inline-flex items-center gap-2.5 rounded-lg border px-3 py-1.5 ${timerToneClass}`}
            aria-live="polite"
          >
            <Clock className="w-4 h-4 shrink-0" />
            <div className="leading-none">
              <span className="block text-[10px] font-medium opacity-80">{timerLabel}</span>
              <span className="font-mono text-sm sm:text-base font-bold tabular-nums">
                {formatTime(timeRemaining)}
              </span>
            </div>
          </div>

          <button
            onClick={togglePause}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 dark:border-[#2b3166] bg-white dark:bg-[#151940] px-3 py-2 text-xs font-semibold text-stone-800 dark:text-slate-200 hover:border-amber-500/60 transition-colors whitespace-nowrap"
          >
            {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            <span>{isPaused ? 'Devam Et' : 'Duraklat'}</span>
          </button>

          <button
            onClick={toggleFullScreenMode}
            title="Tam ekran okuma modu (Kısayol: F)"
            aria-label="Tam ekran"
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 dark:border-[#2b3166] bg-white dark:bg-[#151940] px-3 py-2 text-xs font-semibold text-stone-800 dark:text-slate-200 hover:border-stone-400 dark:hover:border-slate-500 transition-colors"
          >
            {isFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            <span className="hidden sm:inline">{isFullScreen ? 'Küçült' : 'Tam Ekran'}</span>
          </button>

          {isFullScreen && (
            <button
              onClick={() => setShowPaletteInFull((v) => !v)}
              className="rounded-lg border border-stone-300 dark:border-[#2b3166] px-3 py-2 text-xs font-semibold text-stone-700 dark:text-slate-200 whitespace-nowrap"
            >
              {showPaletteInFull ? 'Paleti Gizle' : 'Palet'}
            </button>
          )}

          <button
            onClick={onCancel}
            className="rounded-lg border border-stone-300 dark:border-[#2b3166] px-3 py-2 text-xs font-semibold text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white transition-colors"
          >
            Çıkış
          </button>

          <button
            onClick={() => setShowFinishConfirm(true)}
            className="rounded-lg bg-blue-700 hover:bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors whitespace-nowrap"
          >
            Sınavı Bitir
          </button>
        </div>
      </header>

      {timeExpiredNotice && (
        <div className="mt-4 mx-auto max-w-4xl rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-700 dark:text-rose-300 text-center">
          Süre doldu! Cevapların otomatik olarak hesaplandı.
        </div>
      )}

      {/* Subject Filter + Difficulty Sort + Tools */}
      <div className="bg-white dark:bg-[#151940] border-x border-b border-stone-200 dark:border-[#2b3166] px-4 py-3 space-y-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            onClick={() => {
              setSelectedSubject('ALL');
              setCurrentIndex(0);
            }}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              selectedSubject === 'ALL'
                ? 'bg-stone-900 text-white dark:bg-[#ff5c8d] dark:text-[#0e1130]'
                : 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-[#1e2352] dark:text-slate-300 dark:hover:bg-[#2b3166]'
            }`}
          >
            Tümü ({baseQuestions.length})
          </button>
          {exam.sections.map((sec) => {
            const count = baseQuestions.filter((q) => q.subject === sec.name).length;
            return (
              <button
                key={sec.name}
                onClick={() => {
                  setSelectedSubject(sec.name);
                  setCurrentIndex(0);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  selectedSubject === sec.name
                    ? 'bg-stone-900 text-white dark:bg-[#ff5c8d] dark:text-[#0e1130]'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-[#1e2352] dark:text-slate-300 dark:hover:bg-[#2b3166]'
                }`}
              >
                {sec.name} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="flex items-center gap-2 text-xs">
            <ArrowUpDown className="w-3.5 h-3.5 text-stone-400 dark:text-slate-500" />
            <select
              value={difficultyMode}
              onChange={(e) => {
                setDifficultyMode(e.target.value as DifficultyMode);
                setCurrentIndex(0);
              }}
              aria-label="Zorluk sıralaması"
              className="rounded-lg border border-stone-200 dark:border-[#2b3166] bg-stone-50 dark:bg-[#151940] px-2.5 py-1.5 text-xs font-semibold text-stone-800 dark:text-slate-200"
            >
              <option value="standard">Standart Sıra</option>
              <option value="easy-to-hard">Kolay → Orta → Zor</option>
              <option value="hard-to-easy">Zor → Orta → Kolay</option>
              <option value="only-easy">Sadece Kolay</option>
              <option value="only-medium">Sadece Orta</option>
              <option value="only-hard">Sadece Zor</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowFormulaModal(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 dark:border-[#2b3166] px-3 py-1.5 text-xs font-semibold text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-[#1e2352]"
            >
              <BookOpen className="w-3.5 h-3.5" /> Formüller
            </button>
            <button
              onClick={() => setShowCalculator(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 dark:border-[#2b3166] px-3 py-1.5 text-xs font-semibold text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-[#1e2352]"
            >
              <Calculator className="w-3.5 h-3.5" /> Hesap
            </button>
            <select
              value={fontSize}
              onChange={(e) => setFontSize(e.target.value as 'normal' | 'large' | 'xlarge')}
              aria-label="Yazı boyutu"
              className="rounded-lg border border-stone-200 dark:border-[#2b3166] bg-stone-50 dark:bg-[#151940] px-2.5 py-1.5 text-xs font-semibold text-stone-800 dark:text-slate-200"
            >
              <option value="normal">Yazı: Normal</option>
              <option value="large">Yazı: Büyük</option>
              <option value="xlarge">Yazı: Çok Büyük</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div
        className={`${
          isFullScreen && !showPaletteInFull
            ? 'max-w-4xl'
            : isFullScreen
              ? 'max-w-[1440px]'
              : 'max-w-7xl'
        } mx-auto mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start`}
      >
        {/* Question Card */}
        <div
          className={
            isFullScreen && !showPaletteInFull
              ? 'lg:col-span-12'
              : isFullScreen
                ? 'lg:col-span-9'
                : 'lg:col-span-8'
          }
        >
          <div
            className={`relative surface-card rounded-2xl ${
              isFullScreen ? 'p-8 sm:p-12' : 'p-6 sm:p-10'
            } space-y-8 overflow-hidden`}
          >
            {/* Privacy Overlay when Paused */}
            {isPaused && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#f5f6fb]/96 dark:bg-[#0e1130]/96 backdrop-blur-md p-8 text-center space-y-4">
                <Pause className="w-10 h-10 text-amber-600 dark:text-amber-400" />
                <div className="space-y-1">
                  <h3 className="font-display text-2xl font-bold text-stone-900 dark:text-white">
                    Sınav Duraklatıldı
                  </h3>
                  <p className="text-sm text-stone-600 dark:text-slate-400 tabular-nums">
                    Kalan süre: {formatTime(timeRemaining)} — Adil prova için sorular gizlendi.
                  </p>
                </div>
                <button
                  onClick={togglePause}
                  className="inline-flex items-center gap-2 rounded-lg bg-stone-900 dark:bg-[#ff5c8d] text-white dark:text-[#0e1130] px-6 py-2.5 text-sm font-semibold"
                >
                  <Play className="w-4 h-4" /> Kaldığın Yerden Devam Et
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-200/80 dark:border-[#2b3166]">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <span className="font-mono font-bold text-base text-stone-900 dark:text-slate-50 tabular-nums">
                  Soru {currentIndex + 1}/{displayedQuestions.length}
                </span>
                <span aria-hidden="true" className="text-stone-300 dark:text-slate-700">·</span>
                <span className="font-medium text-stone-700 dark:text-slate-300">
                  {currentQ.subject}
                </span>
                {currentQ.topic && (
                  <>
                    <span aria-hidden="true" className="text-stone-300 dark:text-slate-700">·</span>
                    <span className="text-stone-500 dark:text-slate-400">{currentQ.topic}</span>
                  </>
                )}
                <span aria-hidden="true" className="text-stone-300 dark:text-slate-700">·</span>
                <span className={`font-semibold ${diffTextClass}`}>
                  Zorluk: {currentQ.difficulty}
                </span>
              </div>

              <button
                onClick={() => setBookmarked((prev) => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }))}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  bookmarked[currentQ.id]
                    ? 'border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                    : 'border-stone-200 dark:border-[#2b3166] text-stone-600 dark:text-slate-300 hover:bg-stone-50 dark:hover:bg-[#1e2352]'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                {bookmarked[currentQ.id] ? 'İşaretli' : 'İşaretle'}
              </button>
            </div>

            <div
              className={`font-medium text-stone-900 dark:text-slate-50 max-w-4xl ${
                fontSize === 'xlarge'
                  ? 'text-2xl sm:text-3xl leading-[1.5]'
                  : fontSize === 'large'
                    ? 'text-xl sm:text-2xl leading-[1.55]'
                    : 'text-base sm:text-lg leading-[1.6]'
              }`}
            >
              {currentQ.text}
            </div>

            <div className="space-y-3">
              {currentQ.options.map((opt, idx) => {
                const isSelected = userAnswers[currentQ.id] === idx;
                return (
                  <button
                    key={idx}
                    onClick={() => setUserAnswers((prev) => ({ ...prev, [currentQ.id]: idx }))}
                    className={`w-full text-left p-4 rounded-[2rem] border-2 transition-colors flex items-center gap-4 ${
                      isSelected
                        ? 'border-blue-600 bg-blue-500/10 text-stone-950 dark:border-[#ff5c8d] dark:bg-[#ff5c8d]/12 dark:text-white'
                        : 'border-stone-200 dark:border-[#2b3166] bg-stone-50/50 dark:bg-[#151940] hover:border-stone-400 dark:hover:border-slate-600 text-stone-800 dark:text-slate-200'
                    } ${
                      fontSize === 'xlarge'
                        ? 'text-xl py-5'
                        : fontSize === 'large'
                          ? 'text-lg py-4'
                          : 'text-sm sm:text-base py-3.5'
                    }`}
                  >
                    <span
                      className={`w-9 h-9 rounded-full border-2 border-[#e8356f] flex items-center justify-center font-mono font-bold text-sm shrink-0 ${
                        isSelected
                          ? 'bg-[#171b42] border-[#171b42] text-white dark:bg-[#ff5c8d] dark:border-[#ff5c8d] dark:text-[#0e1130]'
                          : 'text-stone-700 dark:text-slate-300'
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="flex-1">{opt.replace(/^[A-E]\)\s*/, '')}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-6 border-t border-stone-200/80 dark:border-[#2b3166] flex items-center justify-between gap-3">
              <button
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                disabled={currentIndex === 0}
                className="inline-flex items-center gap-2 rounded-lg border border-stone-300 dark:border-[#2b3166] px-5 py-2.5 text-sm font-semibold text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-[#1e2352] disabled:opacity-35 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" /> Önceki
              </button>

              <span className="hidden sm:inline text-xs text-stone-400 dark:text-slate-500">
                A–E şık · Oklar ilerle · F tam ekran{isFullScreen ? ' · P palet' : ''}
              </span>

              <button
                onClick={() =>
                  setCurrentIndex((i) => Math.min(displayedQuestions.length - 1, i + 1))
                }
                disabled={currentIndex === displayedQuestions.length - 1}
                className="inline-flex items-center gap-2 rounded-lg bg-stone-900 dark:bg-white text-white dark:text-[#0e1130] px-5 py-2.5 text-sm font-semibold hover:opacity-90 disabled:opacity-35 transition-opacity"
              >
                Sonraki <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Question Palette */}
        {(!isFullScreen || showPaletteInFull) && (
          <div className={isFullScreen ? 'lg:col-span-3' : 'lg:col-span-4'}>
            <div className="surface-card rounded-2xl p-5 sticky top-28 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-stone-900 dark:text-slate-50">
                  Soru Paleti
                </h3>
                <span className="text-xs text-stone-500 dark:text-slate-400 tabular-nums font-mono">
                  {answeredCount}/{baseQuestions.length}
                </span>
              </div>

              <div className="grid grid-cols-6 sm:grid-cols-8 lg:grid-cols-5 gap-1.5 max-h-[420px] overflow-y-auto pr-1">
                {displayedQuestions.map((q, idx) => {
                  const isAnswered = userAnswers[q.id] !== undefined;
                  const isBookmarked = !!bookmarked[q.id];
                  const isCurrent = currentIndex === idx;
                  return (
                    <button
                      key={q.id}
                      onClick={() => setCurrentIndex(idx)}
                      title={`#${q.questionNumber} · ${q.subject} · ${q.difficulty}`}
                      className={`h-9 rounded-full text-xs font-mono font-semibold tabular-nums transition-colors relative ${
                        isCurrent ? 'ring-2 ring-[#ff5c8d] ring-offset-1 dark:ring-offset-[#151940]' : ''
                      } ${
                        isAnswered
                          ? 'bg-blue-700 text-white dark:bg-[#ff5c8d] dark:text-[#0e1130]'
                          : 'bg-stone-100 dark:bg-[#1e2352] text-stone-700 dark:text-slate-300 hover:bg-stone-200 dark:hover:bg-[#2b3166]'
                      }`}
                    >
                      {idx + 1}
                      {isBookmarked && (
                        <span className="sr-only"> (işaretli)</span>
                      )}
                      {isBookmarked && (
                        <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-rose-500" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-stone-200/80 dark:border-[#2b3166] flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-500 dark:text-slate-400 tabular-nums">
                <span>Cevaplandı: {answeredCount}</span>
                <span>Boş: {baseQuestions.length - answeredCount}</span>
                <span>İşaretli: {bookmarkedCount}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Safe Calculator Modal */}
      {showCalculator && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xs surface-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-stone-900 dark:text-slate-50">
                Hesap Makinesi
              </h3>
              <button
                onClick={() => setShowCalculator(false)}
                className="text-xs font-semibold text-stone-500 hover:text-stone-900 dark:hover:text-white"
              >
                Kapat
              </button>
            </div>
            <div className="surface-inset rounded-lg px-3 py-3 text-right font-mono text-xl font-bold tabular-nums text-stone-900 dark:text-slate-50 overflow-x-auto">
              {calcInput || '0'}
            </div>
            <div className="grid grid-cols-4 gap-2">
              {['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', 'C', '+'].map(
                (btn) => (
                  <button
                    key={btn}
                    onClick={() =>
                      btn === 'C'
                        ? setCalcInput('')
                        : setCalcInput((prev) => (prev === 'Hata' ? btn : prev + btn))
                    }
                    className="h-11 rounded-lg bg-stone-100 dark:bg-[#1e2352] hover:bg-stone-200 dark:hover:bg-[#2b3166] font-mono font-bold text-stone-900 dark:text-slate-100"
                  >
                    {btn}
                  </button>
                )
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setCalcInput((prev) => prev.slice(0, -1))}
                className="rounded-lg border border-stone-300 dark:border-[#2b3166] py-2.5 text-xs font-semibold text-stone-700 dark:text-slate-200"
              >
                Sil
              </button>
              <button
                onClick={() => {
                  try {
                    setCalcInput(safeEvaluateMath(calcInput));
                  } catch {
                    setCalcInput('Hata');
                  }
                }}
                className="rounded-lg bg-blue-700 py-2.5 text-xs font-semibold text-white hover:bg-blue-600"
              >
                Hesapla (=)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Formulas Modal */}
      {showFormulaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg surface-card rounded-2xl p-6 max-h-[80vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-stone-900 dark:text-slate-50">
                YKS Formül & Özet Kartları
              </h3>
              <button
                onClick={() => setShowFormulaModal(false)}
                className="text-xs font-semibold text-stone-500 hover:text-stone-900 dark:hover:text-white"
              >
                Kapat
              </button>
            </div>
            <div className="divide-y divide-stone-200/80 dark:divide-[#2b3166]">
              {FORMULAS.map((f) => (
                <div key={f.title} className="py-3 space-y-1.5">
                  <p className="text-xs font-semibold text-amber-700 dark:text-[#ff8fb0]">
                    {f.subject} · {f.title}
                  </p>
                  <pre className="surface-inset text-xs font-mono text-stone-800 dark:text-slate-300 whitespace-pre-wrap p-3 rounded-lg">
                    {f.content}
                  </pre>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Finish Confirm Modal */}
      {showFinishConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm surface-card rounded-2xl p-6 text-center space-y-4">
            <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto" />
            <h3 className="font-display text-lg font-bold text-stone-900 dark:text-slate-50">
              Sınavı bitirmek istiyor musun?
            </h3>
            <p className="text-xs text-stone-500 dark:text-slate-400 tabular-nums">
              {answeredCount} soru cevaplandı · {baseQuestions.length - answeredCount} boş soru var.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setShowFinishConfirm(false)}
                className="flex-1 rounded-lg border border-stone-300 dark:border-[#2b3166] py-2.5 text-xs font-semibold text-stone-700 dark:text-slate-200"
              >
                Geri Dön
              </button>
              <button
                onClick={() => submitExamInternal(timeRemaining)}
                className="flex-1 rounded-lg bg-blue-700 py-2.5 text-xs font-semibold text-white hover:bg-blue-600"
              >
                Bitir & Hesapla
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
