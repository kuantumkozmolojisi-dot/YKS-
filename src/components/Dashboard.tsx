import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2,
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

const FEATURED_MEDIA: Record<string, string> = {
  'tyt-deneme-1': '/src/assets/images/banner_tyt_exam_1798360447259.jpg',
  'ayt-deneme-1': '/src/assets/images/banner_ayt_exam_1798360447207.jpg',
};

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
          : 'Seans tamamlandı. Kısa bir mola verebilirsin.'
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
    const userId =
      isSupabaseConfigured && supabase
        ? (await supabase.auth.getSession()).data.session?.user.id
        : undefined;
    if (supabase && userId) {
      const { data, error } = await supabase
        .from('study_goals')
        .insert([{ user_id: userId, title: goal.title, subject: goal.subject, completed: false }])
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

  const flagshipExams = useMemo(() => EXAMS.filter((e) => e.kind === 'exam'), []);
  const questionBanks = useMemo(() => EXAMS.filter((e) => e.kind === 'bank'), []);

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

  const estimatedScore = useMemo(() => {
    const raw = 100 + estTytNet * 1.32 + estAytNet * 3.0;
    const obpBonus = estObp * 0.6;
    return {
      ham: Math.min(500, Math.max(100, raw)),
      yerlestirme: Math.min(560, Math.max(100, raw + obpBonus)),
    };
  }, [estTytNet, estAytNet, estObp]);

  const completedGoalsCount = goals.filter((g) => g.completed).length;

  const totalBankQuestions = useMemo(
    () => EXAMS.reduce((sum, exam) => sum + exam.totalQuestions, 0),
    []
  );

  const subjectCoverage = useMemo(() => {
    const totals: Record<string, number> = {};
    EXAMS.forEach((exam) => {
      exam.sections.forEach((sec) => {
        const key = sec.name.replace(/^Temel\s+/i, '');
        totals[key] = (totals[key] || 0) + sec.questionCount;
      });
    });
    return Object.entries(totals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7);
  }, []);

  const maxSubjectCount = useMemo(
    () => Math.max(1, ...subjectCoverage.map(([, count]) => count)),
    [subjectCoverage]
  );

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Pomodoro SVG progress ring
  const totalPomoSeconds = pomoMode * 60;
  const ringRadius = 64;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringProgress = Math.max(0, Math.min(1, timerSeconds / totalPomoSeconds));
  const ringOffset = ringCircumference * (1 - ringProgress);

  return (
    <div className="space-y-8 pb-12">
      {/* Editorial Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-[#0d1422] text-white shadow-[0_20px_50px_-20px_rgba(15,23,42,0.35)]">
        <img
          src="/src/assets/images/hero_campus_library_1798360446551.jpg"
          alt="Sakin modern üniversite kütüphanesi"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-55 pointer-events-none"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
        <div className="relative bg-gradient-to-r from-[#090f1d]/95 via-[#090f1d]/80 to-[#090f1d]/45 px-7 py-10 sm:px-12 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-medium tracking-wide text-slate-300 tabular-nums">
                YKS 2026 Hazırlık Stüdyosu · {totalBankQuestions.toLocaleString('tr-TR')} kontrol edilmiş soru · {EXAMS.length} paket
              </p>
              <h1 className="font-display text-[clamp(2rem,3.8vw,3.25rem)] font-bold tracking-[-0.025em] leading-[1.08] text-balance text-white">
                Odaklan, tam ekran çöz ve netlerini disiplinle yükselt.
              </h1>
              <p className="text-sm sm:text-[15px] text-slate-200/90 max-w-xl leading-relaxed">
                ÖSYM formatında TYT ve AYT denemeleri, Edebiyat &amp; Tarih özel havuzu, zorluk sıralamalı soru bankaları ve öğrenci çalışma odaları tek sakin çalışma alanında.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setActiveTab('exams')}
                  className="inline-flex items-center gap-2 rounded-lg bg-white text-slate-950 px-5 py-2.5 text-sm font-semibold hover:bg-slate-100 transition-colors"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Denemelere Başla
                </button>
                <button
                  onClick={() => setActiveTab('community')}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 hover:bg-white/20 backdrop-blur-sm px-5 py-2.5 text-sm font-medium text-white transition-colors"
                >
                  <Users className="w-4 h-4" />
                  Topluluğa Katıl
                </button>
              </div>
            </div>

            {/* Clean Integrated Countdown Rail (No Nested Box Soup) */}
            <div className="lg:col-span-5 lg:border-l lg:border-white/15 lg:pl-9 pt-6 lg:pt-0 border-t lg:border-t-0 border-white/15">
              <p className="text-xs text-slate-300 mb-3">
                {timeLeft.days > 0 ? '20 Haziran 2026 YKS geri sayım' : 'YKS 2026 sınav dönemi'}
              </p>
              <div className="grid grid-cols-4 gap-4 tabular-nums">
                {[
                  { label: 'Gün', value: timeLeft.days },
                  { label: 'Saat', value: timeLeft.hours },
                  { label: 'Dakika', value: timeLeft.minutes },
                  { label: 'Saniye', value: timeLeft.seconds },
                ].map((cell) => (
                  <div key={cell.label}>
                    <div className="font-mono text-2xl sm:text-3xl font-semibold tracking-tight text-white">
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

      {/* Unified KPI Metric Rail */}
      <section className="surface-card rounded-2xl overflow-hidden">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-slate-200/80 dark:divide-slate-800/80">
          <div className="p-6 space-y-1.5">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
              En İyi TYT Neti
            </span>
            <div className="font-display text-3xl sm:text-[34px] font-bold tracking-tight tabular-nums text-slate-900 dark:text-white leading-none">
              {bestTYT ? bestTYT.totalNet.toFixed(2) : '0.00'}
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-500 truncate pt-0.5">
              {bestTYT ? bestTYT.examTitle : 'Henüz TYT kaydı yok'}
            </p>
          </div>

          <div className="p-6 space-y-1.5">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
              En İyi AYT Neti
            </span>
            <div className="font-display text-3xl sm:text-[34px] font-bold tracking-tight tabular-nums text-slate-900 dark:text-white leading-none">
              {bestAYT ? bestAYT.totalNet.toFixed(2) : '0.00'}
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-500 truncate pt-0.5">
              {bestAYT ? bestAYT.examTitle : 'Henüz AYT kaydı yok'}
            </p>
          </div>

          <div className="p-6 space-y-1.5">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
              Çözülen Deneme
            </span>
            <div className="font-display text-3xl sm:text-[34px] font-bold tracking-tight tabular-nums text-slate-900 dark:text-white leading-none">
              {savedResults.length}
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-500 pt-0.5">
              {isSupabaseConfigured ? 'Supabase senkron aktif' : 'Cihazda saklanıyor'}
            </p>
          </div>

          <div className="p-6 space-y-1.5">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
              Hedef Tamamlama
            </span>
            <div className="font-display text-3xl sm:text-[34px] font-bold tracking-tight tabular-nums text-slate-900 dark:text-white leading-none">
              {completedGoalsCount}
              <span className="text-slate-300 dark:text-slate-600 font-normal text-xl">
                /{goals.length}
              </span>
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-500 tabular-nums pt-0.5">
              {completedSessions} odak seansı
            </p>
          </div>
        </div>
      </section>

      {/* Flagship Studio Showcase (Tarih · Canlı Düello · Çalışma Odaları) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <button
          onClick={() => setActiveTab('tarih-studio')}
          className="group surface-card surface-card-hover rounded-2xl overflow-hidden text-left flex flex-col"
        >
          <div className="relative h-36 bg-[#090c12] overflow-hidden">
            <img
              src="/src/assets/images/tarih_studio_hero_1798361285969.jpg"
              alt="Tarih Atölyesi arşiv masası"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-80 group-hover:scale-[1.03] transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090c12]/90 via-[#090c12]/30 to-transparent" />
            <span className="absolute bottom-3 left-4 text-[11px] font-medium text-[#f5b951]">
              8 Ünite · 8 Tablo · Atlas · Kelime Avı
            </span>
          </div>
          <div className="p-5 space-y-1.5 flex-1">
            <h2 className="font-display text-lg font-bold text-stone-900 dark:text-white">
              Tarih Atölyesi
            </h2>
            <p className="text-xs text-stone-600 dark:text-slate-400 leading-relaxed">
              Görsel notlar, mini etkinlikler, 8 tablo, harita, Seyyah, yazılı provaları, kelime avı, çizim defteri ve Akçe.
            </p>
          </div>
        </button>

        <button
          onClick={() => setActiveTab('duels')}
          className="group surface-card surface-card-hover rounded-2xl overflow-hidden text-left flex flex-col"
        >
          <div className="relative h-36 bg-[#090c12] overflow-hidden">
            <img
              src="/src/assets/images/arena_duel_banner_1798369641648.jpg"
              alt="Çok oyunculu canlı düello arenası"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-80 group-hover:scale-[1.03] transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090c12]/90 via-[#090c12]/30 to-transparent" />
            <span className="absolute bottom-3 left-4 text-[11px] font-medium text-[#f5b951]">
              1v1 · 2v1 · Takım · Sınırsız
            </span>
          </div>
          <div className="p-5 space-y-1.5 flex-1">
            <h2 className="font-display text-lg font-bold text-stone-900 dark:text-white">
              Çok Oyunculu Düello
            </h2>
            <p className="text-xs text-stone-600 dark:text-slate-400 leading-relaxed">
              1v1, 2v1, istediğin kişi sayısında takımlı ya da sınırsız oyuncu ve sorulu canlı yarışmalar kur.
            </p>
          </div>
        </button>

        <button
          onClick={() => setActiveTab('rooms')}
          className="group surface-card surface-card-hover rounded-2xl overflow-hidden text-left flex flex-col"
        >
          <div className="relative h-36 bg-[#090c12] overflow-hidden">
            <img
              src="/src/assets/images/study_room_library_1798369642331.jpg"
              alt="4 kişilik masalı YPT sanal kütüphane"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-80 group-hover:scale-[1.03] transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090c12]/90 via-[#090c12]/30 to-transparent" />
            <span className="absolute bottom-3 left-4 text-[11px] font-medium text-[#f5b951]">
              YPT · 4 Kişilik Masalar · Gruplar
            </span>
          </div>
          <div className="p-5 space-y-1.5 flex-1">
            <h2 className="font-display text-lg font-bold text-stone-900 dark:text-white">
              Sanal Kütüphane
            </h2>
            <p className="text-xs text-stone-600 dark:text-slate-400 leading-relaxed">
              4 kişilik masalara otur; çalıştığında lamban ve öğrenci figürün odadaki herkeste canlı yansın.
            </p>
          </div>
        </button>
      </section>


      {/* Main Content Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Left 8-col Primary Stage */}
        <div className="lg:col-span-8 space-y-7">
          {/* Flagship Full Exams with Photography */}
          <div className="space-y-4">
            <div className="flex items-end justify-between">
              <div>
                <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Tam Formatlı Deneme Sınavları
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Gerçek ÖSYM soru sayısı ve süresiyle tam ekran prova yap.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('exams')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800 dark:text-blue-400 transition-colors"
              >
                Tüm paketler <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {flagshipExams.map((exam) => (
                <article
                  key={exam.id}
                  className="surface-card surface-card-hover rounded-2xl overflow-hidden flex flex-col"
                >
                  <div className="relative h-36 bg-slate-900 overflow-hidden">
                    <img
                      src={FEATURED_MEDIA[exam.id] || '/src/assets/images/banner_tyt_exam_1798360447259.jpg'}
                      alt={exam.shortTitle}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-85"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = 'none';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />
                    <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between text-white">
                      <div>
                        <span className="text-[11px] font-medium text-slate-200/90 tabular-nums">
                          {exam.type} · {exam.totalQuestions} soru · {exam.durationMinutes} dk
                        </span>
                        <h3 className="font-display text-lg font-bold tracking-tight leading-tight">
                          {exam.shortTitle}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {exam.description}
                    </p>
                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                      <button
                        onClick={() => startExam(exam, 'easy-to-hard')}
                        className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
                      >
                        Kolay → Zor
                      </button>
                      <button
                        onClick={() => startExam(exam, 'standard')}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-white px-4 py-2 text-xs font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        Sınavı Başlat
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Question Banks Hairline Directory (Visual Rhythm Break from Cards!) */}
          <div className="surface-card rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  Soru Bankaları ve Özel Paketler
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Konu ağırlıklı tekrar ve yeni eklenen +105 özgün karma havuz.
                </p>
              </div>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                {questionBanks.length} banka
              </span>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/90">
              {questionBanks.map((bank) => {
                const best = savedResults
                  .filter((r) => r.examId === bank.id)
                  .sort((a, b) => b.totalNet - a.totalNet)[0];
                return (
                  <div
                    key={bank.id}
                    className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/35 transition-colors"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 tabular-nums">
                        <span className="font-semibold text-blue-700 dark:text-blue-400">
                          {bank.type}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{bank.totalQuestions} soru</span>
                        <span aria-hidden="true">·</span>
                        <span>{bank.durationMinutes} dk</span>
                        {best && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                              En iyi: {best.totalNet.toFixed(1)} net
                            </span>
                          </>
                        )}
                      </div>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {bank.shortTitle}
                      </h3>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        onClick={() => startExam(bank, 'easy-to-hard')}
                        className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
                      >
                        Kolay → Zor
                      </button>
                      <button
                        onClick={() => startExam(bank, 'standard')}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-slate-900 dark:hover:border-slate-400 transition-colors"
                      >
                        Çöz
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Net Trend Chart */}
          <div className="surface-card rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  Net Gelişim Grafiği
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tamamladığın son denemelerin gerçek net karşılaştırması.
                </p>
              </div>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                {recentChartData.length} kayıt
              </span>
            </div>

            {recentChartData.length === 0 ? (
              <div className="py-11 text-center text-xs text-slate-500 dark:text-slate-400 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-dashed border-slate-200 dark:border-slate-800">
                İlk denemeni tamamladığında net gelişim eğrin burada otomatik olarak oluşacak.
              </div>
            ) : (
              <div className="h-44 flex items-end gap-3 pt-4 border-b border-slate-200/80 dark:border-slate-800">
                {recentChartData.map((r, idx) => {
                  const pct = Math.max(8, Math.min(100, (Math.max(0, r.totalNet) / maxChartNet) * 100));
                  return (
                    <div key={r.id || idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                      <span className="text-[11px] font-mono font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                        {r.totalNet.toFixed(1)}
                      </span>
                      <div
                        className={`w-full max-w-[44px] rounded-t-md ${
                          r.examType === 'TYT'
                            ? 'bg-slate-900 dark:bg-blue-500'
                            : 'bg-blue-700 dark:bg-slate-400'
                        }`}
                        style={{ height: `${pct}%` }}
                        title={`${r.examTitle}: ${r.totalNet.toFixed(2)} net`}
                      />
                      <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 pb-1.5">
                        {r.examType}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="pt-1 grid grid-cols-3 gap-5 text-xs">
              {(['Kolay', 'Orta', 'Zor'] as const).map((level) => {
                const s = difficultySummary[level];
                const attempted = s.correct + s.wrong;
                const rate = attempted > 0 ? Math.round((s.correct / attempted) * 100) : 0;
                return (
                  <div key={level} className="space-y-1.5">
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

          {/* Study Goals */}
          <div className="surface-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                Çalışma Hedefleri
              </h2>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                {completedGoalsCount} / {goals.length}
              </span>
            </div>

            <form onSubmit={handleAddGoal} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={newGoalTitle}
                onChange={(e) => setNewGoalTitle(e.target.value)}
                placeholder="Bugün tamamlayacağın hedefi yaz..."
                maxLength={120}
                className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <select
                value={newGoalSubject}
                onChange={(e) => setNewGoalSubject(e.target.value)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200"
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
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 dark:bg-white px-4 py-2 text-xs font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Ekle
              </button>
            </form>

            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {goals.map((g) => (
                <li key={g.id} className="py-3 flex items-center justify-between gap-3">
                  <button
                    onClick={() => handleToggleGoal(g)}
                    className="flex items-center gap-3 text-left flex-1 min-w-0 group"
                  >
                    <CheckCircle2
                      className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                        g.completed
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-300 group-hover:text-slate-500 dark:text-slate-600'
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
                      {g.subject}
                    </span>
                  </button>
                  <button
                    onClick={() => handleDeleteGoal(g.id)}
                    aria-label="Hedefi sil"
                    className="text-slate-300 hover:text-rose-600 dark:text-slate-600 dark:hover:text-rose-400 transition-colors p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right 4-col Utility Rail */}
        <div className="lg:col-span-4 space-y-6">
          {/* Circular Ring Pomodoro Widget */}
          <div className="surface-card rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-white">
                Odaklanma Sayacı
              </h2>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                {completedSessions} seans
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg">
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
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {m === 5 ? '5 dk mola' : `${m} dk`}
                </button>
              ))}
            </div>

            {/* Clean SVG Ring */}
            <div className="flex justify-center py-2">
              <div className="relative w-40 h-40 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 150 150" aria-hidden="true">
                  <circle
                    cx="75"
                    cy="75"
                    r={ringRadius}
                    fill="none"
                    strokeWidth="6"
                    className="stroke-slate-100 dark:stroke-slate-800"
                  />
                  <circle
                    cx="75"
                    cy="75"
                    r={ringRadius}
                    fill="none"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    className={`transition-[stroke-dashoffset] duration-300 ${
                      pomoMode === 5
                        ? 'stroke-emerald-600 dark:stroke-emerald-400'
                        : 'stroke-slate-900 dark:stroke-blue-400'
                    }`}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-3xl font-bold tabular-nums tracking-tight text-slate-900 dark:text-white">
                    {formatTimer(timerSeconds)}
                  </span>
                  <span className="text-[11px] text-slate-400 mt-1">
                    {isTimerRunning
                      ? 'Çalışılıyor'
                      : pomoMode === 5
                      ? 'Mola hazır'
                      : 'Hazır'}
                  </span>
                </div>
              </div>
            </div>

            {pomoNotice && (
              <p className="text-xs text-center font-medium text-emerald-700 dark:text-emerald-400">
                {pomoNotice}
              </p>
            )}

            <div className="flex gap-2">
              <button
                onClick={() => {
                  setPomoNotice(null);
                  setIsTimerRunning((r) => !r);
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 dark:bg-white py-2.5 text-xs font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors"
              >
                {isTimerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                {isTimerRunning ? 'Duraklat' : 'Başlat'}
              </button>
              <button
                onClick={() => {
                  setIsTimerRunning(false);
                  setTimerSeconds(pomoMode * 60);
                  setPomoNotice(null);
                }}
                aria-label="Sayacı sıfırla"
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Score Estimator */}
          <div className="surface-card rounded-2xl p-6 space-y-4">
            <div>
              <h2 className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-white">
                Hızlı Puan Tahmini
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Yaklaşık ham ve OBP dahil yerleştirme hesabı.
              </p>
            </div>

            <div className="space-y-3.5 text-xs">
              <label className="block space-y-1.5">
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
                  className="w-full accent-slate-900 dark:accent-blue-400"
                />
              </label>

              <label className="block space-y-1.5">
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
                  className="w-full accent-slate-900 dark:accent-blue-400"
                />
              </label>

              <label className="block space-y-1.5">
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
                  className="w-full accent-slate-900 dark:accent-blue-400"
                />
              </label>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-3 tabular-nums">
              <div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                  Tahmini Ham
                </span>
                <span className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                  {estimatedScore.ham.toFixed(1)}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                  Yerleştirme
                </span>
                <span className="font-display text-2xl font-bold text-blue-700 dark:text-blue-400">
                  {estimatedScore.yerlestirme.toFixed(1)}
                </span>
              </div>
            </div>
          </div>

          {/* Subject Coverage Overview */}
          <div className="surface-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-white">
                Ders Dağılım Özeti
              </h2>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                {totalBankQuestions.toLocaleString('tr-TR')}
              </span>
            </div>
            <div className="space-y-3">
              {subjectCoverage.map(([label, count]) => (
                <div key={label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-300 truncate">
                      {label}
                    </span>
                    <span className="font-mono text-slate-400 tabular-nums">
                      {count}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-slate-800 dark:bg-blue-400"
                      style={{ width: `${Math.max(8, (count / maxSubjectCount) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
