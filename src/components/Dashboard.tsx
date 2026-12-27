import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  Clock,
  Compass,
  Landmark,
  Swords,
  Users,
} from 'lucide-react';
import { DifficultyMode, Exam, ExamResult, EXAMS, FORMULAS } from '../data/yksData';
import {
  formatShortDuration,
  getAkce,
  getNextYksCountdown,
  getTodayTotalSeconds,
  getUnlockedBadges,
  BADGE_DEFS,
} from '../lib/progressStore';

interface DashboardProps {
  setActiveTab: (tab: string) => void;
  startExam: (exam: Exam, mode?: DifficultyMode) => void;
  savedResults: ExamResult[];
}

export const Dashboard: React.FC<DashboardProps> = ({
  setActiveTab,
  startExam,
  savedResults,
}) => {
  const countdown = useMemo(() => getNextYksCountdown(), []);
  const todaySecs = useMemo(() => getTodayTotalSeconds(), []);
  const studyPoints = useMemo(() => getAkce(), []);
  const earnedBadges = useMemo(() => getUnlockedBadges().length, []);

  const totalQuestionSlots = useMemo(
    () => EXAMS.reduce((acc, ex) => acc + ex.totalQuestions, 0),
    []
  );

  const solvedExamIds = useMemo(() => {
    const s = new Set<string>();
    savedResults.forEach((r) => s.add(r.examId));
    return s;
  }, [savedResults]);

  const bestNet = useMemo(() => {
    if (savedResults.length === 0) return null;
    return Math.max(...savedResults.map((r) => r.totalNet));
  }, [savedResults]);

  const avgNet = useMemo(() => {
    if (savedResults.length === 0) return null;
    const sum = savedResults.reduce((acc, r) => acc + r.totalNet, 0);
    return sum / savedResults.length;
  }, [savedResults]);

  const featuredExams = useMemo(() => {
    const ids = ['tyt-deneme-1', 'ayt-deneme-1', 'dev-tarih-edebiyat', 'dev-sayisal'];
    return ids
      .map((id) => EXAMS.find((e) => e.id === id))
      .filter((e): e is Exam => Boolean(e));
  }, []);

  const primaryTyt = EXAMS.find((e) => e.id === 'tyt-deneme-1') || EXAMS[0];

  return (
    <div className="space-y-12 pb-16">
      {/* Calm Editorial Masthead Hero (single dominant focal anchor) */}
      <section className="relative rounded-2xl overflow-hidden bg-[#0b0e14] border border-[#202938] min-h-[300px] sm:min-h-[340px] flex items-end">
        <img
          src="/src/assets/images/hero_campus_library_1798360446551.webp"
          alt="Gece çalışma kütüphanesi"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-[#0b0e14]/75 to-[#0b0e14]/30" />

        <div className="relative z-10 w-full p-7 sm:p-11 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl space-y-4">
            <p className="text-xs font-medium text-[#f2bd63] tracking-wide">
              TYT &amp; AYT · {totalQuestionSlots.toLocaleString('tr-TR')} sınav sorusu · {EXAMS.length} paket
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#f7f4ee] tracking-[-0.025em] leading-[1.08] text-balance">
              Sakin odak, gerçek soru kalitesi.
            </h1>
            <p className="text-sm sm:text-[15px] text-[#cfd5df] leading-relaxed max-w-xl">
              Gerçek süreli denemeler, özgün tarih çalışma masası, 4 kişilik ortak kütüphane odaları ve çok oyunculu canlı yarışmalar tek çatı altında.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-4">
              <button
                onClick={() => startExam(primaryTyt, 'standard')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#d99b38] hover:bg-[#e3a847] text-[#0b0e14] px-5 py-2.5 text-sm font-semibold transition-colors"
              >
                TYT Denemesine Başla
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setActiveTab('exams')}
                className="text-sm font-medium text-[#e6e9ef] hover:text-[#f2bd63] transition-colors underline underline-offset-4 decoration-white/25 hover:decoration-[#f2bd63]"
              >
                Tüm soru bankaları
              </button>
            </div>
          </div>

          {/* Quiet Countdown Callout (unboxed typography on dark masthead) */}
          <div className="lg:text-right shrink-0 border-t lg:border-t-0 lg:border-l border-white/15 pt-4 lg:pt-0 lg:pl-8">
            <p className="text-xs text-[#b8c0cd]">{countdown.targetYear} YKS&apos;ye kalan</p>
            <p className="font-display text-4xl sm:text-5xl font-bold text-[#f2bd63] tabular-nums leading-none mt-1.5">
              {countdown.days}
            </p>
            <p className="text-xs text-[#b8c0cd] mt-1.5 tabular-nums">
              gün · {countdown.targetDateLabel}
            </p>
          </div>
        </div>
      </section>

      {/* Hairline Overview Metrics (single flat bar, zero pill noise) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border-y border-stone-200 dark:border-[#202938] divide-y lg:divide-y-0 lg:divide-x divide-stone-200 dark:divide-[#202938]">
        <div className="py-5 pr-4 lg:px-6 lg:first:pl-0">
          <p className="text-xs text-stone-500 dark:text-[#8f99aa]">Çözülen Deneme</p>
          <p className="font-display text-2xl font-bold text-stone-900 dark:text-[#f4f1ea] tabular-nums mt-1">
            {savedResults.length}
          </p>
          <p className="text-[11px] text-stone-500 dark:text-[#7c8799] mt-0.5 tabular-nums">
            {solvedExamIds.size}/{EXAMS.length} paket tamamlandı
          </p>
        </div>

        <div className="py-5 pl-4 lg:px-6">
          <p className="text-xs text-stone-500 dark:text-[#8f99aa]">En Yüksek Net</p>
          <p className="font-display text-2xl font-bold text-stone-900 dark:text-[#f4f1ea] tabular-nums mt-1">
            {bestNet !== null ? bestNet.toFixed(2) : '—'}
          </p>
          <p className="text-[11px] text-stone-500 dark:text-[#7c8799] mt-0.5 tabular-nums">
            {avgNet !== null ? `Ortalama ${avgNet.toFixed(1)} net` : 'İlk denemeni çöz'}
          </p>
        </div>

        <div className="py-5 pr-4 lg:px-6">
          <p className="text-xs text-stone-500 dark:text-[#8f99aa]">Bugünkü Odak Süresi</p>
          <p className="font-display text-2xl font-bold text-stone-900 dark:text-[#f4f1ea] tabular-nums mt-1">
            {formatShortDuration(todaySecs)}
          </p>
          <p className="text-[11px] text-stone-500 dark:text-[#7c8799] mt-0.5">
            Okuma masalarında kayıtlı
          </p>
        </div>

        <div className="py-5 pl-4 lg:px-6">
          <p className="text-xs text-stone-500 dark:text-[#8f99aa]">Bilgi Puanı</p>
          <p className="font-display text-2xl font-bold text-amber-800 dark:text-[#f2bd63] tabular-nums mt-1">
            {studyPoints} BP
          </p>
          <p className="text-[11px] text-stone-500 dark:text-[#7c8799] mt-0.5 tabular-nums">
            {earnedBadges}/{BADGE_DEFS.length} rozet açıldı
          </p>
        </div>
      </section>

      {/* Three Signature Studio Portals */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-bold text-stone-900 dark:text-[#f4f1ea]">
            Çalışma Alanları
          </h2>
          <p className="text-xs text-stone-500 dark:text-[#8f99aa] hidden sm:block">
            Bir alan seç ve hemen başla
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <button
            onClick={() => setActiveTab('tarih-studio')}
            className="group surface-card surface-card-hover rounded-xl overflow-hidden text-left flex flex-col"
          >
            <div className="relative h-40 bg-[#0b0e14] overflow-hidden">
              <img
                src="/src/assets/images/tarih_studio_hero_1798361285969.webp"
                alt="Tarih çalışma alanı"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-75 group-hover:scale-[1.03] transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14]/90 via-[#0b0e14]/25 to-transparent" />
              <span className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#f2bd63]">
                <Landmark className="w-3.5 h-3.5" /> Üniteler · Atlas · Zaman Seferi
              </span>
            </div>
            <div className="p-5 space-y-1.5 flex-1">
              <h3 className="font-display text-lg font-bold text-stone-900 dark:text-[#f4f1ea]">
                Tarih Çalışma Alanı
              </h3>
              <p className="text-xs text-stone-600 dark:text-[#9aa3b2] leading-relaxed">
                Özet matrisler, etkileşimli harita, kronoloji, klasik soru provaları, eskiz defteri ve yanlış analizi.
              </p>
            </div>
          </button>

          <button
            onClick={() => setActiveTab('rooms')}
            className="group surface-card surface-card-hover rounded-xl overflow-hidden text-left flex flex-col"
          >
            <div className="relative h-40 bg-[#0b0e14] overflow-hidden">
              <img
                src="/src/assets/images/study_room_library_1798369642331.webp"
                alt="Ortak kütüphane okuma masaları"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-75 group-hover:scale-[1.03] transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14]/90 via-[#0b0e14]/25 to-transparent" />
              <span className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#f2bd63]">
                <Clock className="w-3.5 h-3.5" /> 4 Kişilik Masalar · Odak Grupları
              </span>
            </div>
            <div className="p-5 space-y-1.5 flex-1">
              <h3 className="font-display text-lg font-bold text-stone-900 dark:text-[#f4f1ea]">
                Ortak Kütüphane
              </h3>
              <p className="text-xs text-stone-600 dark:text-[#9aa3b2] leading-relaxed">
                Bir masaya otur ve ders sayacını başlat; okuma lamban odadaki herkeste canlı olarak yansın.
              </p>
            </div>
          </button>

          <button
            onClick={() => setActiveTab('duels')}
            className="group surface-card surface-card-hover rounded-xl overflow-hidden text-left flex flex-col"
          >
            <div className="relative h-40 bg-[#0b0e14] overflow-hidden">
              <img
                src="/src/assets/images/arena_duel_banner_1798369641648.webp"
                alt="Canlı düello arenası"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-75 group-hover:scale-[1.03] transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14]/90 via-[#0b0e14]/25 to-transparent" />
              <span className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#f2bd63]">
                <Swords className="w-3.5 h-3.5" /> 1v1 · 2v1 · Takım · Sınırsız
              </span>
            </div>
            <div className="p-5 space-y-1.5 flex-1">
              <h3 className="font-display text-lg font-bold text-stone-900 dark:text-[#f4f1ea]">
                Canlı Yarışma Arenası
              </h3>
              <p className="text-xs text-stone-600 dark:text-[#9aa3b2] leading-relaxed">
                1v1, 2v1 veya sınırsız katılımcılı canlı soru yarışmaları kur; davet linkiyle arkadaşlarını çağır.
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Two-Column Calm Split: Selected Exam Banks & Quick Reference */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-end justify-between gap-4 border-b border-stone-200 dark:border-[#202938] pb-3">
            <h2 className="font-display text-xl font-bold text-stone-900 dark:text-[#f4f1ea]">
              Öne Çıkan Deneme ve Bankalar
            </h2>
            <button
              onClick={() => setActiveTab('exams')}
              className="text-xs font-medium text-amber-800 dark:text-[#f2bd63] hover:underline inline-flex items-center gap-1"
            >
              Tümü ({EXAMS.length}) <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-stone-200 dark:divide-[#202938]">
            {featuredExams.map((ex) => {
              const done = solvedExamIds.has(ex.id);
              return (
                <div
                  key={ex.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-[#8f99aa]">
                      <span className="font-medium text-stone-800 dark:text-[#d5dce6]">{ex.type}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{ex.totalQuestions} soru</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{ex.durationMinutes} dk</span>
                      {done && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-700 dark:text-emerald-400 font-medium">Çözüldü</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-display text-base font-bold text-stone-900 dark:text-[#f4f1ea] truncate">
                      {ex.title}
                    </h3>
                  </div>

                  <button
                    onClick={() => startExam(ex, 'standard')}
                    className="self-start sm:self-center px-4 py-2 rounded-lg border border-stone-300 dark:border-[#2c384e] text-xs font-semibold text-stone-900 dark:text-[#edeae3] hover:border-[#d99b38] hover:text-amber-800 dark:hover:text-[#f2bd63] transition-colors whitespace-nowrap shrink-0"
                  >
                    {done ? 'Tekrar Çöz' : 'Başla'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Rail: Recent History & Quick Links + Compact Formulas */}
        <div className="lg:col-span-5 space-y-6">
          <div className="surface-card rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-stone-900 dark:text-[#f4f1ea]">
                Son Deneme Sonuçların
              </h2>
              {savedResults.length > 0 && (
                <button
                  onClick={() => setActiveTab('results')}
                  className="text-xs text-amber-800 dark:text-[#f2bd63] hover:underline"
                >
                  Detaylar
                </button>
              )}
            </div>

            {savedResults.length === 0 ? (
              <p className="text-xs text-stone-500 dark:text-[#8f99aa] leading-relaxed py-3">
                Henüz kayıtlı deneme sonucun yok. İlk denemeni tamamladığında net gelişimin ve konu analizin burada listelenir.
              </p>
            ) : (
              <div className="divide-y divide-stone-200 dark:divide-[#202938]">
                {savedResults.slice(0, 4).map((r) => (
                  <div key={r.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-stone-900 dark:text-[#f4f1ea] truncate">
                        {r.examTitle}
                      </p>
                      <p className="text-[11px] text-stone-500 dark:text-[#8f99aa] tabular-nums">
                        {r.date} · {r.totalCorrect}D {r.totalWrong}Y
                      </p>
                    </div>
                    <span className="font-mono font-bold text-amber-800 dark:text-[#f2bd63] tabular-nums shrink-0">
                      {r.totalNet.toFixed(2)} net
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-stone-200 dark:border-[#202938]">
              <button
                onClick={() => setActiveTab('community')}
                className="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border border-stone-200 dark:border-[#263246] text-xs font-medium text-stone-700 dark:text-[#d5dce6] hover:border-[#d99b38]"
              >
                <Users className="w-3.5 h-3.5" /> Topluluk
              </button>
              <button
                onClick={() => setActiveTab('tarih-studio')}
                className="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border border-stone-200 dark:border-[#263246] text-xs font-medium text-stone-700 dark:text-[#d5dce6] hover:border-[#d99b38]"
              >
                <Compass className="w-3.5 h-3.5" /> Zaman Seferi
              </button>
            </div>
          </div>

          <div className="surface-card rounded-xl p-6 space-y-3">
            <h2 className="font-display text-base font-bold text-stone-900 dark:text-[#f4f1ea] flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#d99b38]" /> Hızlı Formül Notları
            </h2>
            <div className="divide-y divide-stone-200 dark:divide-[#202938]">
              {FORMULAS.slice(0, 3).map((f) => (
                <div key={f.title} className="py-2.5 space-y-1">
                  <p className="text-xs font-semibold text-stone-800 dark:text-[#f2bd63]">
                    {f.subject} · {f.title}
                  </p>
                  <p className="font-mono text-[11px] text-stone-600 dark:text-[#9aa3b2] whitespace-pre-line leading-relaxed">
                    {f.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
