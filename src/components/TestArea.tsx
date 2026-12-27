import React, { useEffect, useMemo, useState } from 'react';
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
  const [timeRemaining, setTimeRemaining] = useState(exam.durationMinutes * 60);
  const [selectedSubject, setSelectedSubject] = useState<string>('ALL');
  const [showFormulaModal, setShowFormulaModal] = useState(false);
  const [showCalculator, setShowCalculator] = useState(false);
  const [calcInput, setCalcInput] = useState('');
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'xlarge'>('large');
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [showPaletteInFull, setShowPaletteInFull] = useState(false);
  const [showFinishConfirm, setShowFinishConfirm] = useState(false);

  const toggleFullScreenMode = () => {
    setIsFullScreen((prev) => {
      const next = !prev;
      if (next) {
        setShowPaletteInFull(false);
        try {
          if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen().catch(() => {
              // gracefully keep CSS fullscreen inside restricted iframes
            });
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

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement && isFullScreen) {
        // Keep CSS focus mode unless user explicitly presses Escape or Çık
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, [isFullScreen]);

  useEffect(() => {
    const generated = generateQuestionsForExam(exam.id);
    setBaseQuestions(generated);
    setCurrentIndex(0);
    setSelectedSubject('ALL');
  }, [exam]);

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

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Keyboard shortcuts for faster solving
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showCalculator || showFormulaModal || showFinishConfirm) return;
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
  }, [displayedQuestions, currentIndex, showCalculator, showFormulaModal, showFinishConfirm, isFullScreen]);

  if (baseQuestions.length === 0 || displayedQuestions.length === 0) {
    return (
      <div className="p-12 text-center text-sm text-slate-500">
        Deneme soruları hazırlanıyor...
      </div>
    );
  }

  const currentQ = displayedQuestions[currentIndex] || displayedQuestions[0];

  const handleSelectAnswer = (optionIdx: number) => {
    setUserAnswers((prev) => ({ ...prev, [currentQ.id]: optionIdx }));
  };

  const toggleBookmark = () => {
    setBookmarked((prev) => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }));
  };

  const formatTime = (secs: number) => {
    const hrs = Math.floor(secs / 3600);
    const mins = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${hrs > 0 ? hrs + ':' : ''}${mins.toString().padStart(2, '0')}:${s
      .toString()
      .padStart(2, '0')}`;
  };

  const handleSubmitExam = () => {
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

    baseQuestions.forEach((q) => {
      if (!sectionResults[q.subject]) {
        sectionResults[q.subject] = { correct: 0, wrong: 0, blank: 0, net: 0 };
      }
      const userAns = userAnswers[q.id];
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

    confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });

    const result: ExamResult = {
      id: `res-${Date.now()}`,
      examId: exam.id,
      examTitle: exam.title,
      examType: exam.type,
      date: new Date().toISOString(),
      durationUsedSeconds: exam.durationMinutes * 60 - timeRemaining,
      totalQuestions: baseQuestions.length,
      totalCorrect,
      totalWrong,
      totalBlank,
      totalNet,
      sectionResults,
      difficultyStats,
      userAnswers,
      questions: baseQuestions,
    };

    onFinishExam(result);
  };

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
      className={`bg-slate-50 dark:bg-slate-950 pb-12 ${
        isFullScreen ? 'fixed inset-0 z-50 overflow-y-auto' : 'rounded-xl'
      }`}
    >
      {/* Top Exam Bar */}
      <header className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {exam.type} · {displayedQuestions.length} soru görüntüleniyor
          </p>
          <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50 truncate max-w-xs sm:max-w-lg">
            {exam.title}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="inline-flex items-center gap-2 rounded-lg bg-slate-100 dark:bg-slate-800 px-3 py-2 font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-slate-50">
            <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            {formatTime(timeRemaining)}
          </div>

          <button
            onClick={toggleFullScreenMode}
            title="Tam ekran okuma modu (Kısayol: F)"
            aria-label="Tam ekran"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {isFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            <span className="hidden sm:inline">{isFullScreen ? 'Tam Ekrandan Çık' : 'Tam Ekran Oku'}</span>
          </button>

          {isFullScreen && (
            <button
              onClick={() => setShowPaletteInFull((v) => !v)}
              title="Soru paletini göster/gizle (Kısayol: P)"
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              {showPaletteInFull ? 'Paleti Gizle' : 'Paleti Göster'}
            </button>
          )}

          <button
            onClick={onCancel}
            className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Çıkış
          </button>

          <button
            onClick={() => setShowFinishConfirm(true)}
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            Sınavı Bitir
          </button>
        </div>
      </header>

      {/* Subject Filter + Difficulty Sort + Tools */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-2.5 space-y-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            onClick={() => {
              setSelectedSubject('ALL');
              setCurrentIndex(0);
            }}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              selectedSubject === 'ALL'
                ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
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
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {sec.name} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2 text-xs">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={difficultyMode}
              onChange={(e) => {
                setDifficultyMode(e.target.value as DifficultyMode);
                setCurrentIndex(0);
              }}
              aria-label="Zorluk sıralaması"
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <BookOpen className="w-3.5 h-3.5" /> Formüller
            </button>
            <button
              onClick={() => setShowCalculator(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Calculator className="w-3.5 h-3.5" /> Hesap
            </button>
            <select
              value={fontSize}
              onChange={(e) => setFontSize(e.target.value as 'normal' | 'large' | 'xlarge')}
              aria-label="Yazı boyutu"
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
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
        } mx-auto px-4 sm:px-6 mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start`}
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
            className={`rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 ${
              isFullScreen ? 'p-8 sm:p-12 shadow-sm' : 'p-6 sm:p-10'
            } space-y-8`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3 text-xs">
                <span className="font-mono font-bold text-base text-slate-900 dark:text-slate-50 tabular-nums">
                  Soru {currentIndex + 1}/{displayedQuestions.length}
                </span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                <span className="font-medium text-slate-600 dark:text-slate-300">
                  {currentQ.subject}
                </span>
                {currentQ.topic && (
                  <>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                    <span className="text-slate-500 dark:text-slate-400">{currentQ.topic}</span>
                  </>
                )}
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                <span className={`font-semibold ${diffTextClass}`}>
                  Zorluk: {currentQ.difficulty}
                </span>
              </div>

              <button
                onClick={toggleBookmark}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  bookmarked[currentQ.id]
                    ? 'border-amber-500 bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                {bookmarked[currentQ.id] ? 'İşaretli' : 'İşaretle'}
              </button>
            </div>

            <div
              className={`font-medium text-slate-900 dark:text-slate-50 leading-relaxed max-w-4xl ${
                fontSize === 'xlarge'
                  ? 'text-2xl sm:text-3xl leading-relaxed'
                  : fontSize === 'large'
                  ? 'text-xl sm:text-2xl leading-relaxed'
                  : 'text-base sm:text-lg leading-relaxed'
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
                    onClick={() => handleSelectAnswer(idx)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors flex items-center gap-4 ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50 text-blue-950 dark:bg-blue-950/50 dark:border-blue-500 dark:text-blue-100'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200'
                    } ${
                      fontSize === 'xlarge'
                        ? 'text-xl py-5'
                        : fontSize === 'large'
                        ? 'text-lg py-4'
                        : 'text-sm sm:text-base py-3.5'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono font-bold text-sm shrink-0 ${
                        isSelected
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="flex-1">{opt.replace(/^[A-E]\)\s*/, '')}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
              <button
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                disabled={currentIndex === 0}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" /> Önceki
              </button>

              <span className="hidden sm:inline text-xs text-slate-400">
                Kısayol: A–E şık · Oklar ilerle · F tam ekran{isFullScreen ? ' · P palet' : ''}
              </span>

              <button
                onClick={() =>
                  setCurrentIndex((i) => Math.min(displayedQuestions.length - 1, i + 1))
                }
                disabled={currentIndex === displayedQuestions.length - 1}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-40 transition-colors"
              >
                Sonraki <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Palette */}
        {(!isFullScreen || showPaletteInFull) && (
        <div className={isFullScreen ? 'lg:col-span-3' : 'lg:col-span-4'}>
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sticky top-28 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-50">
                Soru Paleti
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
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
                    className={`h-9 rounded-md text-xs font-mono font-semibold tabular-nums transition-colors relative ${
                      isCurrent ? 'ring-2 ring-blue-600 ring-offset-1 dark:ring-offset-slate-900' : ''
                    } ${
                      isAnswered
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {idx + 1}
                    {isBookmarked && (
                      <span className="sr-only"> (işaretli)</span>
                    )}
                    {isBookmarked && (
                      <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-amber-500" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-50">
                Hesap Makinesi
              </h3>
              <button
                onClick={() => setShowCalculator(false)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                Kapat
              </button>
            </div>
            <div className="rounded-lg bg-slate-100 dark:bg-slate-800 px-3 py-3 text-right font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-50 overflow-x-auto">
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
                    className="h-11 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-mono font-bold text-slate-800 dark:text-slate-100"
                  >
                    {btn}
                  </button>
                )
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setCalcInput((prev) => prev.slice(0, -1))}
                className="rounded-lg border border-slate-200 dark:border-slate-700 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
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
                className="rounded-lg bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Hesapla (=)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Formulas Modal */}
      {showFormulaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 max-h-[80vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                YKS Formül & Özet Kartları
              </h3>
              <button
                onClick={() => setShowFormulaModal(false)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                Kapat
              </button>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {FORMULAS.map((f) => (
                <div key={f.title} className="py-3 space-y-1.5">
                  <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                    {f.subject} · {f.title}
                  </p>
                  <pre className="text-xs font-mono text-slate-700 dark:text-slate-300 whitespace-pre-wrap bg-slate-50 dark:bg-slate-800/70 p-3 rounded-lg">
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 text-center space-y-4">
            <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto" />
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
              Sınavı bitirmek istiyor musun?
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {answeredCount} soru cevaplandı · {baseQuestions.length - answeredCount} boş soru var.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setShowFinishConfirm(false)}
                className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Geri Dön
              </button>
              <button
                onClick={handleSubmitExam}
                className="flex-1 rounded-lg bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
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
