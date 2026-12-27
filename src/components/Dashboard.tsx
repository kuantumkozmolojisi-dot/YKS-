import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Play,
  Plus,
  Trash2,
  Trophy,
  Users,
} from 'lucide-react';
import { DifficultyMode, EXAMS, Exam, ExamResult, StudyGoal } from '../data/yksData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

interface DashboardProps {
  setActiveTab: (tab: string) => void;
  startExam: (exam: Exam, mode?: DifficultyMode) => void;
  savedResults: ExamResult[];
}

const GOALS_KEY = 'yks_master_study_goals_v1';

const DEFAULT_GOALS: StudyGoal[] = [
  {
    id: 'goal-1',
    title: 'TYT Türkçe 40 soruluk paragraf seti çöz',
    subject: 'Türkçe',
    targetQuestions: 40,
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'goal-2',
    title: 'AYT Edebiyat dönem-eser tekrarını bitir',
    subject: 'AYT Edebiyat',
    targetQuestions: 30,
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'goal-3',
    title: 'AYT Matematik türev ve integralden 25 soru çöz',
    subject: 'AYT Matematik',
    targetQuestions: 25,
    completed: true,
    createdAt: new Date().toISOString(),
  },
];

export const Dashboard: React.FC<DashboardProps> = ({
  setActiveTab,
  startExam,
  savedResults,
}) => {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  // Pomodoro state
  const [pomoMode, setPomoMode] = useState<25 | 50 | 5>(25);
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(0);
  const [pomoNotice, setPomoNotice] = useState<string | null>(null);

  // Study goals state
  const [goals, setGoals] = useState<StudyGoal[]>([]);
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalSubject, setNewGoalSubject] = useState('Matematik');

  // YKS Score Estimator state
  const [estTytNet, setEstTytNet] = useState(75);
  const [estAytNet, setEstAytNet] = useState(50);
  const [estObp, setEstObp] = useState(88);

  useEffect(() => {
    const targetDate = new Date('2026-06-20T10:15:00').getTime();
    const tick = () => {
      const diff = Math.max(0, targetDate - Date.now());
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!isTimerRunning) return;
    if (timerSeconds <= 0) {
      setIsTimerRunning(false);
      if (pomoMode !== 5) setCompletedSessions((s) => s + 1);
      setPomoNotice(
        pomoMode === 5
          ? 'Mola tamamlandı. Yeni odak seansına başlayabilirsin.'
          : 'Çalışma seansı tamamlandı. Kısa bir mola verebilirsin.'
      );
      return;
    }
    const id = setInterval(() => setTimerSeconds((prev) => prev - 1), 1000);
    return () => clearInterval(id);
  }, [isTimerRunning, timerSeconds, pomoMode]);

  useEffect(() => {
    const loadGoals = async () => {
      let localGoals: StudyGoal[] = DEFAULT_GOALS;
      try {
        const raw = localStorage.getItem(GOALS_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) localGoals = parsed;
        }
      } catch {
        localGoals = DEFAULT_GOALS;
      }

      if (isSupabaseConfigured && supabase) {
        try {
          const { data, error } = await supabase
            .from('study_goals')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(50);
          if (!error && data && data.length > 0) {
            const mapped: StudyGoal[] = data.map((row: any) => ({
              id: row.id,
              title: row.title,
              subject: row.subject || 'Genel',
              targetQuestions: row.target_questions ?? undefined,
              completed: !!row.completed,
              createdAt: row.created_at,
            }));
            setGoals(mapped);
            localStorage.setItem(GOALS_KEY, JSON.stringify(mapped));
            return;
          }
        } catch {
          // fallback silently to local storage
        }
      }

      setGoals(localGoals);
    };
    loadGoals();
  }, []);

  const persistGoals = (next: StudyGoal[]) => {
    setGoals(next);
    localStorage.setItem(GOALS_KEY, JSON.stringify(next));
  };

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newGoalTitle.trim();
    if (!clean) return;
    const goal: StudyGoal = {
      id: `goal-${Date.now()}`,
      title: clean.slice(0, 120),
      subject: newGoalSubject,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('study_goals')
        .insert([{ title: goal.title, subject: goal.subject, completed: false }])
        .select()
        .single();
      if (!error && data?.id) goal.id = data.id;
    }
    persistGoals([goal, ...goals]);
    setNewGoalTitle('');
  };

  const handleToggleGoal = async (goal: StudyGoal) => {
    const next = goals.map((g) => (g.id === goal.id ? { ...g, completed: !g.completed } : g));
    persistGoals(next);
    if (isSupabaseConfigured && supabase && !goal.id.startsWith('goal-')) {
      await supabase
        .from('study_goals')
        .update({ completed: !goal.completed })
        .eq('id', goal.id);
    }
  };

  const handleDeleteGoal = async (id: string) => {
    persistGoals(goals.filter((g) => g.id !== id));
    if (isSupabaseConfigured && supabase && !id.startsWith('goal-')) {
      await supabase.from('study_goals').delete().eq('id', id);
    }
  };

  const bestTYT = useMemo(
    () =>
      savedResults
        .filter((r) => r.examType === 'TYT')
        .sort((a, b) => b.totalNet - a.totalNet)[0],
    [savedResults]
  );
  const bestAYT = useMemo(
    () =>
      savedResults
        .filter((r) => r.examType === 'AYT')
        .sort((a, b) => b.totalNet - a.totalNet)[0],
    [savedResults]
  );

  // Real difficulty accuracy across saved results
  const difficultySummary = useMemo(() => {
    const acc = {
      Kolay: { correct: 0, wrong: 0, blank: 0 },
      Orta: { correct: 0, wrong: 0, blank: 0 },
      Zor: { correct: 0, wrong: 0, blank: 0 },
    };
    savedResults.forEach((r) => {
      if (r.difficultyStats) {
        (['Kolay', 'Orta', 'Zor'] as const).forEach((d) => {
          acc[d].correct += r.difficultyStats?.[d]?.correct || 0;
          acc[d].wrong += r.difficultyStats?.[d]?.wrong || 0;
          acc[d].blank += r.difficultyStats?.[d]?.blank || 0;
        });
      } else if (Array.isArray(r.questions)) {
        r.questions.forEach((q) => {
          const ans = r.userAnswers?.[q.id];
          if (ans === undefined) acc[q.difficulty].blank++;
          else if (ans === q.correctAnswer) acc[q.difficulty].correct++;
          else acc[q.difficulty].wrong++;
        });
      }
    });
    return acc;
  }, [savedResults]);

  const recentChartData = useMemo(() => savedResults.slice(0, 8).reverse(), [savedResults]);
  const maxChartNet = useMemo(
    () => Math.max(40, ...recentChartData.map((r) => Math.max(0, r.totalNet))),
    [recentChartData]
  );

  // Approximate YKS placement score formula (informative estimate)
  const estimatedScore = useMemo(() => {
    const raw = 100 + estTytNet * 1.32 + estAytNet * 3.0;
    const obpBonus = estObp * 0.6;
    return {
      ham: Math.min(500, Math.max(100, raw)),
      yerlestirme: Math.min(560, Math.max(100, raw + obpBonus)),
    };
  }, [estTytNet, estAytNet, estObp]);

  const completedGoalsCount = goals.filter((g) => g.completed).length;

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Hero Split */}
      <section className="relative overflow-hidden rounded-2xl bg-slate-900 text-white border border-slate-800">
        <img
          src="/src/assets/images/yks_study_hero_1798356894653.jpg"
          alt="YKS çalışma masası"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
        <div className="relative bg-gradient-to-r from-slate-950/92 via-slate-900/82 to-slate-900/60 p-7 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs font-medium text-blue-300">
                YKS 2026 Hazırlık Platformu · 1.300+ Özgün &amp; Güncel Soru
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight text-balance">
                Denemeni tam ekran çöz, netlerini izle ve toplulukla birlikte yüksel.
              </h1>
              <p className="text-sm sm:text-base text-slate-200 max-w-xl leading-relaxed">
                AYT Edebiyat ve Tarih özel bankası, Paragraf, Biyoloji, Fizik ve Sosyal ağırlıklı odak havuzu, zorluk sıralaması ve e-posta doğrulamasız hızlı kayıt tek platformda.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  onClick={() => setActiveTab('exams')}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 transition-colors"
                >
                  <Play className="w-4 h-4 fill-current" />
                  Denemelere Başla
                </button>
                <button
                  onClick={() => setActiveTab('community')}
                  className="inline-flex items-center gap-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors"
                >
                  <Users className="w-4 h-4" />
                  Öğrenci Topluluğu
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl bg-slate-950/65 backdrop-blur-md border border-white/15 p-6">
              <p className="text-xs font-medium text-slate-300 mb-4">
                {timeLeft.days > 0 ? '20 Haziran 2026 YKS geri sayım' : 'YKS 2026 sınav dönemi aktif'}
              </p>
              <div className="grid grid-cols-4 gap-3 text-center tabular-nums">
                {[
                  { label: 'Gün', value: timeLeft.days },
                  { label: 'Saat', value: timeLeft.hours },
                  { label: 'Dakika', value: timeLeft.minutes },
                  { label: 'Saniye', value: timeLeft.seconds },
                ].map((cell) => (
                  <div
                    key={cell.label}
                    className="rounded-lg bg-slate-900/80 border border-white/10 py-3 px-2"
                  >
                    <div className="text-2xl sm:text-3xl font-bold font-mono text-white">
                      {String(cell.value).padStart(2, '0')}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1">{cell.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>En İyi TYT Neti</span>
            <Trophy className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
            {bestTYT ? bestTYT.totalNet.toFixed(2) : '0.00'}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
            {bestTYT ? bestTYT.examTitle : 'Henüz TYT kaydı yok'}
          </p>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>En İyi AYT Neti</span>
            <Award className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
            {bestAYT ? bestAYT.totalNet.toFixed(2) : '0.00'}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
            {bestAYT ? bestAYT.examTitle : 'Henüz AYT kaydı yok'}
          </p>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Çözülen Deneme</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
            {savedResults.length}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isSupabaseConfigured ? 'Supabase senkron aktif' : 'Yerel depolamada kayıtlı'}
          </p>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Hedef İlerlemesi</span>
            <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
            {completedGoalsCount}/{goals.length}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {completedSessions} odak seansı tamamlandı
          </p>
        </div>
      </section>

      {/* Main Panel Grid: Exams + Study Goals + Pomodoro */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Quick Exam Launch & Net Chart */}
        <div className="lg:col-span-8 space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                Deneme Sınavları ve Soru Bankaları
              </h2>
              <button
                onClick={() => setActiveTab('exams')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400"
              >
                Tümünü Aç <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {EXAMS.map((exam) => (
                <div
                  key={exam.id}
                  className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <span className="font-semibold text-blue-600 dark:text-blue-400">
                        {exam.type}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{exam.kind === 'exam' ? 'Deneme' : 'Banka'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{exam.totalQuestions} soru</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
                      {exam.shortTitle}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      {exam.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <button
                      onClick={() => startExam(exam, 'easy-to-hard')}
                      className="text-xs font-semibold text-slate-600 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 transition-colors"
                    >
                      Kolay → Zor
                    </button>
                    <button
                      onClick={() => startExam(exam, 'standard')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 px-3.5 py-2 text-xs font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white transition-colors"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      Başlat
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Net Trend Chart (Real Data) */}
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                  Net Gelişim Grafiği
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tamamladığın son deneme sonuçlarının gerçek net karşılaştırması.
                </p>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {recentChartData.length} kayıt
              </span>
            </div>

            {recentChartData.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
                İlk denemeni tamamladığında net gelişim grafiğin burada otomatik çizilecek.
              </div>
            ) : (
              <div className="h-44 flex items-end gap-3 pt-4 border-b border-slate-200 dark:border-slate-800">
                {recentChartData.map((r, idx) => {
                  const pct = Math.max(6, Math.min(100, (Math.max(0, r.totalNet) / maxChartNet) * 100));
                  return (
                    <div key={r.id || idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                      <span className="text-[11px] font-mono font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                        {r.totalNet.toFixed(1)}
                      </span>
                      <div
                        className={`w-full max-w-[44px] rounded-t-md transition-all ${
                          r.examType === 'TYT'
                            ? 'bg-blue-600 dark:bg-blue-500'
                            : 'bg-slate-700 dark:bg-slate-400'
                        }`}
                        style={{ height: `${pct}%` }}
                        title={`${r.examTitle}: ${r.totalNet.toFixed(2)} net`}
                      />
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 pb-1">
                        {r.examType}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Difficulty Accuracy Row */}
            <div className="pt-2 grid grid-cols-3 gap-4 text-xs">
              {(['Kolay', 'Orta', 'Zor'] as const).map((level) => {
                const s = difficultySummary[level];
                const attempted = s.correct + s.wrong;
                const rate = attempted > 0 ? Math.round((s.correct / attempted) * 100) : 0;
                return (
                  <div key={level} className="space-y-1">
                    <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 font-medium">
                      <span>{level}</span>
                      <span className="font-mono tabular-nums">{attempted > 0 ? `%${rate}` : '—'}</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          level === 'Kolay'
                            ? 'bg-emerald-600'
                            : level === 'Orta'
                            ? 'bg-amber-500'
                            : 'bg-rose-600'
                        }`}
                        style={{ width: `${rate}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-slate-400 tabular-nums">
                      {s.correct} D · {s.wrong} Y · {s.blank} B
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Weekly Study Goals */}
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                Çalışma Hedefleri
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {completedGoalsCount} / {goals.length} tamamlandı
              </span>
            </div>

            <form onSubmit={handleAddGoal} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={newGoalTitle}
                onChange={(e) => setNewGoalTitle(e.target.value)}
                placeholder="Yeni çalışma hedefi ekle..."
                maxLength={120}
                className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <select
                value={newGoalSubject}
                onChange={(e) => setNewGoalSubject(e.target.value)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                {['Türkçe', 'Matematik', 'AYT Edebiyat', 'AYT Tarih', 'AYT Matematik', 'Fizik', 'Kimya', 'Biyoloji'].map(
                  (s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  )
                )}
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors shrink-0"
              >
                <Plus className="w-4 h-4" />
                Ekle
              </button>
            </form>

            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {goals.map((g) => (
                <li key={g.id} className="py-3 flex items-center justify-between gap-3">
                  <button
                    onClick={() => handleToggleGoal(g)}
                    className="flex items-center gap-3 text-left flex-1 min-w-0"
                  >
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${
                        g.completed
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-300 dark:text-slate-600'
                      }`}
                    />
                    <span
                      className={`text-sm truncate ${
                        g.completed
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {g.title}
                    </span>
                    <span className="text-xs text-slate-400 shrink-0 hidden sm:inline">
                      · {g.subject}
                    </span>
                  </button>
                  <button
                    onClick={() => handleDeleteGoal(g.id)}
                    aria-label="Hedefi sil"
                    className="text-slate-400 hover:text-red-600 transition-colors p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right: Pomodoro + Score Estimator + Community Shortcut */}
        <div className="lg:col-span-4 space-y-6">
          {/* Pomodoro Widget */}
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                Odaklanma Sayacı
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {completedSessions} seans
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {([25, 50, 5] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => {
                    setIsTimerRunning(false);
                    setPomoMode(m);
                    setTimerSeconds(m * 60);
                    setPomoNotice(null);
                  }}
                  className={`py-1.5 text-xs font-semibold rounded-md transition-colors ${
                    pomoMode === m
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {m === 5 ? '5 dk mola' : `${m} dk`}
                </button>
              ))}
            </div>

            <div className="text-center py-6 rounded-lg bg-slate-50 dark:bg-slate-800/60">
              <span className="text-5xl font-bold font-mono tabular-nums tracking-tight text-slate-900 dark:text-slate-50">
                {formatTimer(timerSeconds)}
              </span>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                {isTimerRunning
                  ? 'Seans devam ediyor'
                  : pomoMode === 5
                  ? 'Mola hazır'
                  : 'Başlamaya hazır'}
              </p>
            </div>

            {pomoNotice && (
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                {pomoNotice}
              </p>
            )}

            <div className="flex gap-2">
              <button
                onClick={() => {
                  setPomoNotice(null);
                  setIsTimerRunning((r) => !r);
                }}
                className="flex-1 rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
              >
                {isTimerRunning ? 'Duraklat' : 'Başlat'}
              </button>
              <button
                onClick={() => {
                  setIsTimerRunning(false);
                  setTimerSeconds(pomoMode * 60);
                  setPomoNotice(null);
                }}
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                Sıfırla
              </button>
            </div>
          </div>

          {/* YKS Score Estimator */}
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                Hızlı Puan Tahmini
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Yaklaşık ham ve OBP dahil yerleştirme puanı hesabı.
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <label className="block space-y-1">
                <div className="flex justify-between font-medium text-slate-700 dark:text-slate-300">
                  <span>TYT Net</span>
                  <span className="font-mono tabular-nums">{estTytNet} / 120</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={120}
                  step={0.25}
                  value={estTytNet}
                  onChange={(e) => setEstTytNet(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between font-medium text-slate-700 dark:text-slate-300">
                  <span>AYT Net</span>
                  <span className="font-mono tabular-nums">{estAytNet} / 80</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={80}
                  step={0.25}
                  value={estAytNet}
                  onChange={(e) => setEstAytNet(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between font-medium text-slate-700 dark:text-slate-300">
                  <span>Diploma Notu (OBP)</span>
                  <span className="font-mono tabular-nums">{estObp}</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={100}
                  step={0.5}
                  value={estObp}
                  onChange={(e) => setEstObp(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </label>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-3 tabular-nums">
              <div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                  Tahmini Ham
                </span>
                <span className="text-xl font-bold font-mono text-slate-900 dark:text-slate-50">
                  {estimatedScore.ham.toFixed(1)}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                  Yerleştirme
                </span>
                <span className="text-xl font-bold font-mono text-blue-600 dark:text-blue-400">
                  {estimatedScore.yerlestirme.toFixed(1)}
                </span>
              </div>
            </div>
          </div>

          {/* Community Quick Card */}
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
              Öğrenci Topluluğu
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Edebiyat eser ayrımları, TYT süre yönetimi ve AYT soru tartışmalarında diğer adaylarla yardımlaş.
            </p>
            <button
              onClick={() => setActiveTab('community')}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Topluluğa Git <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
