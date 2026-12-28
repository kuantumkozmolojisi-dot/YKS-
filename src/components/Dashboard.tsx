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
import { DailyQuestion } from './DailyQuestion';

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
    <div className="space-y-10 pb-6">
      {/* Bento: geri sayım, günün sorusu ve ilerleme */}
      <section className="grid grid-cols-2 lg:grid-cols-12 gap-4">
        <div className="col-span-2 lg:col-span-7 rounded-[2rem] bg-[#c81e5b] text-white p-6 sm:p-9 flex flex-col justify-between gap-8 relative overflow-hidden">
          <div aria-hidden="true" className="bubble-field" />
          <h1 className="relative font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] leading-[1.05] max-w-md">
            Her gün bir baloncuk daha.
          </h1>
          <p className="relative flex items-end gap-3">
            <strong className="font-display font-extrabold tabular-nums leading-[0.8] text-[7rem] sm:text-[11rem] tracking-[-0.06em]">
              {countdown.days}
            </strong>
            <span className="text-sm sm:text-base font-semibold pb-1">
              gün kaldı
              <br />
              {countdown.targetYear} YKS, tahmini {countdown.targetDateLabel}
            </span>
          </p>
          <div className="relative flex flex-wrap items-center gap-3">
            <button onClick={() => startExam(primaryTyt, 'standard')} className="rounded-full bg-white text-[#171b42] px-6 py-3 text-sm font-bold hover:bg-[#ffe0ea] transition-colors">
              TYT denemesine başla
            </button>
            <button onClick={() => setActiveTab('exams')} className="rounded-full border-2 border-white/70 px-5 py-2.5 text-sm font-bold hover:bg-white/10 transition-colors">
              {totalQuestionSlots.toLocaleString('tr-TR')} soruya göz at
            </button>
          </div>
        </div>
        <div className="col-span-2 lg:col-span-5">
          <DailyQuestion />
        </div>
        {[
          { label: 'Çözülen deneme', value: String(savedResults.length), note: `${solvedExamIds.size}/${EXAMS.length} paket tamamlandı`, tone: 'app-panel' },
          { label: 'En yüksek net', value: bestNet !== null ? bestNet.toFixed(2) : '0', note: avgNet !== null ? `Ortalama ${avgNet.toFixed(1)} net` : 'İlk denemeni çöz', tone: 'bg-[#454ac9] text-white' },
          { label: 'Bugünkü odak', value: formatShortDuration(todaySecs), note: 'Okuma masalarında', tone: 'app-panel' },
          { label: 'Bilgi puanı', value: String(studyPoints), note: `${earnedBadges}/${BADGE_DEFS.length} rozet açıldı`, tone: 'bg-[#c9f24d] text-[#171b42]' },
        ].map((m) => (
          <div key={m.label} className={`col-span-1 lg:col-span-3 rounded-3xl p-5 ${m.tone}`}>
            <p className="text-sm font-semibold">{m.label}</p>
            <p className="font-display text-4xl font-extrabold tabular-nums mt-2">{m.value}</p>
            <p className="text-xs opacity-80 mt-1">{m.note}</p>
          </div>
        ))}
      </section>

      {/* Three Signature Studio Portals */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-bold text-stone-900 dark:text-[#eef0ff]">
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
            <div className="relative h-40 bg-[#0e1130] overflow-hidden">
              <img
                src="/src/assets/images/tarih_studio_hero_1798361285969.webp"
                alt="Tarih çalışma alanı"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-75 group-hover:scale-[1.03] transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0e1130]/90 via-[#0e1130]/25 to-transparent" />
              <span className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#ff8fb0]">
                <Landmark className="w-3.5 h-3.5" /> Üniteler · Atlas · Zaman Seferi
              </span>
            </div>
            <div className="p-5 space-y-1.5 flex-1">
              <h3 className="font-display text-lg font-bold text-stone-900 dark:text-[#eef0ff]">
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
            <div className="relative h-40 bg-[#0e1130] overflow-hidden">
              <img
                src="/src/assets/images/study_room_library_1798369642331.webp"
                alt="Ortak kütüphane okuma masaları"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-75 group-hover:scale-[1.03] transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0e1130]/90 via-[#0e1130]/25 to-transparent" />
              <span className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#ff8fb0]">
                <Clock className="w-3.5 h-3.5" /> 4 Kişilik Masalar · Odak Grupları
              </span>
            </div>
            <div className="p-5 space-y-1.5 flex-1">
              <h3 className="font-display text-lg font-bold text-stone-900 dark:text-[#eef0ff]">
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
            <div className="relative h-40 bg-[#0e1130] overflow-hidden">
              <img
                src="/src/assets/images/arena_duel_banner_1798369641648.webp"
                alt="Canlı düello arenası"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-75 group-hover:scale-[1.03] transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0e1130]/90 via-[#0e1130]/25 to-transparent" />
              <span className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#ff8fb0]">
                <Swords className="w-3.5 h-3.5" /> 1v1 · 2v1 · Takım · Sınırsız
              </span>
            </div>
            <div className="p-5 space-y-1.5 flex-1">
              <h3 className="font-display text-lg font-bold text-stone-900 dark:text-[#eef0ff]">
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
          <div className="flex items-end justify-between gap-4 border-b border-stone-200 dark:border-[#2b3166] pb-3">
            <h2 className="font-display text-xl font-bold text-stone-900 dark:text-[#eef0ff]">
              Öne Çıkan Deneme ve Bankalar
            </h2>
            <button
              onClick={() => setActiveTab('exams')}
              className="text-xs font-medium text-amber-800 dark:text-[#ff8fb0] hover:underline inline-flex items-center gap-1"
            >
              Tümü ({EXAMS.length}) <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-stone-200 dark:divide-[#2b3166]">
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
                    <h3 className="font-display text-base font-bold text-stone-900 dark:text-[#eef0ff] truncate">
                      {ex.title}
                    </h3>
                  </div>

                  <button
                    onClick={() => startExam(ex, 'standard')}
                    className="self-start sm:self-center px-4 py-2 rounded-lg border border-stone-300 dark:border-[#2c384e] text-xs font-semibold text-stone-900 dark:text-[#eef0ff] hover:border-[#ff5c8d] hover:text-amber-800 dark:hover:text-[#ff8fb0] transition-colors whitespace-nowrap shrink-0"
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
              <h2 className="font-display text-lg font-bold text-stone-900 dark:text-[#eef0ff]">
                Son Deneme Sonuçların
              </h2>
              {savedResults.length > 0 && (
                <button
                  onClick={() => setActiveTab('results')}
                  className="text-xs text-amber-800 dark:text-[#ff8fb0] hover:underline"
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
              <div className="divide-y divide-stone-200 dark:divide-[#2b3166]">
                {savedResults.slice(0, 4).map((r) => (
                  <div key={r.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-stone-900 dark:text-[#eef0ff] truncate">
                        {r.examTitle}
                      </p>
                      <p className="text-[11px] text-stone-500 dark:text-[#8f99aa] tabular-nums">
                        {r.date} · {r.totalCorrect}D {r.totalWrong}Y
                      </p>
                    </div>
                    <span className="font-mono font-bold text-amber-800 dark:text-[#ff8fb0] tabular-nums shrink-0">
                      {r.totalNet.toFixed(2)} net
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-stone-200 dark:border-[#2b3166]">
              <button
                onClick={() => setActiveTab('community')}
                className="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border border-stone-200 dark:border-[#2b3166] text-xs font-medium text-stone-700 dark:text-[#d5dce6] hover:border-[#ff5c8d]"
              >
                <Users className="w-3.5 h-3.5" /> Topluluk
              </button>
              <button
                onClick={() => setActiveTab('tarih-studio')}
                className="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border border-stone-200 dark:border-[#2b3166] text-xs font-medium text-stone-700 dark:text-[#d5dce6] hover:border-[#ff5c8d]"
              >
                <Compass className="w-3.5 h-3.5" /> Zaman Seferi
              </button>
            </div>
          </div>

          <div className="surface-card rounded-xl p-6 space-y-3">
            <h2 className="font-display text-base font-bold text-stone-900 dark:text-[#eef0ff] flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#ff5c8d]" /> Hızlı Formül Notları
            </h2>
            <div className="divide-y divide-stone-200 dark:divide-[#2b3166]">
              {FORMULAS.slice(0, 3).map((f) => (
                <div key={f.title} className="py-2.5 space-y-1">
                  <p className="text-xs font-semibold text-stone-800 dark:text-[#ff8fb0]">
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
