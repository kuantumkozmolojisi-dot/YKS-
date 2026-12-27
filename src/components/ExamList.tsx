import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Play,
  Trophy,
} from 'lucide-react';
import { DifficultyMode, EXAMS, Exam, ExamResult } from '../data/yksData';

interface ExamListProps {
  startExam: (exam: Exam, mode: DifficultyMode) => void;
  savedResults: ExamResult[];
}

const MODE_OPTIONS: Array<{ value: DifficultyMode; label: string }> = [
  { value: 'standard', label: 'Standart ÖSYM Sırası' },
  { value: 'easy-to-hard', label: 'Kolay → Orta → Zor' },
  { value: 'hard-to-easy', label: 'Zor → Orta → Kolay' },
  { value: 'only-easy', label: 'Sadece Kolay Sorular' },
  { value: 'only-medium', label: 'Sadece Orta Sorular' },
  { value: 'only-hard', label: 'Sadece Zor Sorular' },
];

const EXAM_MEDIA: Record<string, string> = {
  'tyt-deneme-1': '/src/assets/images/banner_tyt_exam_1798360447259.webp',
  'ayt-deneme-1': '/src/assets/images/banner_ayt_exam_1798360447207.webp',
};

function formatDuration(seconds?: number): string {
  if (!seconds || seconds <= 0) return '—';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m} dk ${s.toString().padStart(2, '0')} sn`;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export const ExamList: React.FC<ExamListProps> = ({ startExam, savedResults }) => {
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'TYT' | 'AYT'>('ALL');
  const [kindFilter, setKindFilter] = useState<'ALL' | 'exam' | 'bank'>('ALL');
  const [solvedFilter, setSolvedFilter] = useState<'ALL' | 'SOLVED' | 'UNSOLVED'>('ALL');
  const [difficultyMode, setDifficultyMode] = useState<DifficultyMode>('easy-to-hard');
  const [rankingExamId, setRankingExamId] = useState<string>('ALL');

  const totalQuestionPool = EXAMS.reduce((sum, e) => sum + e.totalQuestions, 0);

  const solvedExamIds = useMemo(
    () => new Set(savedResults.map((r) => r.examId)),
    [savedResults]
  );

  const filteredExams = useMemo(() => {
    const list = EXAMS.filter((e) => {
      const isSolved = solvedExamIds.has(e.id);
      const matchType = typeFilter === 'ALL' || e.type === typeFilter;
      const matchKind = kindFilter === 'ALL' || e.kind === kindFilter;
      const matchSolved =
        solvedFilter === 'ALL' ||
        (solvedFilter === 'SOLVED' && isSolved) ||
        (solvedFilter === 'UNSOLVED' && !isSolved);
      return matchType && matchKind && matchSolved;
    });

    // Place solved exams with best net order clearly identifiable
    return [...list].sort((a, b) => {
      if (solvedFilter === 'SOLVED') {
        const bestA = Math.max(...savedResults.filter((r) => r.examId === a.id).map((r) => r.totalNet), -999);
        const bestB = Math.max(...savedResults.filter((r) => r.examId === b.id).map((r) => r.totalNet), -999);
        return bestB - bestA;
      }
      return 0;
    });
  }, [typeFilter, kindFilter, solvedFilter, solvedExamIds, savedResults]);

  const flagship = filteredExams.filter((e) => e.kind === 'exam');
  const banks = filteredExams.filter((e) => e.kind === 'bank');

  // Real leaderboard rows derived ONLY from actual completed exams (no fake users)
  const leaderboardRows = useMemo(() => {
    const pool =
      rankingExamId === 'ALL'
        ? savedResults
        : savedResults.filter((r) => r.examId === rankingExamId);
    return [...pool]
      .sort((a, b) => {
        if (b.totalNet !== a.totalNet) return b.totalNet - a.totalNet;
        const da = a.durationUsedSeconds ?? Number.MAX_SAFE_INTEGER;
        const db = b.durationUsedSeconds ?? Number.MAX_SAFE_INTEGER;
        return da - db;
      })
      .slice(0, 20);
  }, [savedResults, rankingExamId]);

  const renderCardMeta = (exam: Exam) => {
    const attempts = savedResults.filter((r) => r.examId === exam.id);
    const bestNet = attempts.length > 0 ? Math.max(...attempts.map((a) => a.totalNet)) : null;
    return { attempts, bestNet, isSolved: attempts.length > 0 };
  };

  return (
    <div className="space-y-9 pb-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 border-b border-slate-200/80 dark:border-slate-800 pb-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
            Soru Havuzu · {totalQuestionPool.toLocaleString('tr-TR')} soru · {EXAMS.length} paket · {solvedExamIds.size} çözüldü
          </p>
          <h1 className="font-display text-3xl sm:text-[38px] font-bold tracking-[-0.025em] text-slate-900 dark:text-white leading-tight">
            Deneme Sınavları ve Soru Bankaları
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
            Her denemenin çözülme durumunu filtrele, kendi ve gerçek kullanıcıların sonuç sıralamasını incele.
          </p>
        </div>

        <label className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">
          <ArrowUpDown className="w-3.5 h-3.5 shrink-0" />
          <span className="whitespace-nowrap">Sıralama:</span>
          <select
            value={difficultyMode}
            onChange={(e) => setDifficultyMode(e.target.value as DifficultyMode)}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#171c46] px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100"
          >
            {MODE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Filter Bar including Solved / Unsolved */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-lg">
          {(['ALL', 'TYT', 'AYT'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                typeFilter === t
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t === 'ALL' ? 'Tüm Sınavlar' : t}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-lg">
          {([
            { id: 'ALL', label: 'Hepsi' },
            { id: 'exam', label: 'Deneme Sınavı' },
            { id: 'bank', label: 'Soru Bankası' },
          ] as const).map((k) => (
            <button
              key={k.id}
              onClick={() => setKindFilter(k.id)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                kindFilter === k.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {k.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-lg">
          {([
            { id: 'ALL', label: 'Tüm Durumlar' },
            { id: 'SOLVED', label: 'Çözülenler' },
            { id: 'UNSOLVED', label: 'Çözülmeyenler' },
          ] as const).map((s) => (
            <button
              key={s.id}
              onClick={() => setSolvedFilter(s.id)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                solvedFilter === s.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {filteredExams.length === 0 && (
        <div className="surface-card rounded-2xl py-12 px-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Seçili filtrelere uygun deneme veya soru bankası bulunamadı.
        </div>
      )}

      {/* Flagship Timed Exams */}
      {flagship.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            Tam Formatlı ÖSYM Denemeleri
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {flagship.map((exam) => {
              const { attempts, bestNet, isSolved } = renderCardMeta(exam);
              return (
                <article
                  key={exam.id}
                  className="surface-card surface-card-hover rounded-2xl overflow-hidden flex flex-col"
                >
                  <div className="relative h-44 bg-slate-900 overflow-hidden">
                    <img
                      src={EXAM_MEDIA[exam.id] || '/src/assets/images/banner_tyt_exam_1798360447259.webp'}
                      alt={exam.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-85"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = 'none';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />
                    <div className="absolute bottom-4 left-5 right-5 text-white space-y-1">
                      <p className="text-xs font-medium text-slate-200/90 tabular-nums">
                        {exam.type} · {exam.track} · {exam.totalQuestions} soru · {exam.durationMinutes} dk
                      </p>
                      <h3 className="font-display text-xl font-bold tracking-tight leading-snug">
                        {exam.title}
                      </h3>
                    </div>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                    <div className="space-y-4">
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {exam.description}
                      </p>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-300 tabular-nums pt-3 border-t border-slate-100 dark:border-slate-800">
                        {exam.sections.map((sec, idx) => (
                          <span key={sec.name}>
                            {sec.name} ({sec.questionCount})
                            {idx < exam.sections.length - 1 && (
                              <span className="ml-3 text-slate-300 dark:text-slate-700" aria-hidden="true">
                                ·
                              </span>
                            )}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
                      <div className="text-xs tabular-nums">
                        {isSolved && bestNet !== null ? (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="w-4 h-4" />
                            Çözüldü · En iyi {bestNet.toFixed(2)} net ({attempts.length})
                          </span>
                        ) : (
                          <span className="text-slate-400">Çözülmedi</span>
                        )}
                      </div>
                      <button
                        onClick={() => startExam(exam, difficultyMode)}
                        className="inline-flex items-center gap-2 rounded-lg bg-slate-900 dark:bg-white px-5 py-2.5 text-xs font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors shrink-0"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        {isSolved ? 'Tekrar Çöz' : 'Başlat'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Question Banks */}
      {banks.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            Soru Bankaları ve Özel Paketler
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {banks.map((exam) => {
              const { attempts, bestNet, isSolved } = renderCardMeta(exam);
              return (
                <article
                  key={exam.id}
                  className="surface-card surface-card-hover rounded-2xl p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-blue-700 dark:text-blue-400">
                          {exam.type}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{exam.track || 'Genel'}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {exam.durationMinutes} dk
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <BookOpen className="w-3.5 h-3.5" />
                          {exam.totalQuestions} soru
                        </span>
                      </div>
                    </div>

                    <h3 className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white leading-snug">
                      {exam.title}
                    </h3>

                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {exam.description}
                    </p>

                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-x-2.5 gap-y-1 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                      {exam.sections.map((sec, idx) => (
                        <span key={sec.name}>
                          {sec.name} ({sec.questionCount})
                          {idx < exam.sections.length - 1 && (
                            <span className="ml-2.5 text-slate-300 dark:text-slate-700" aria-hidden="true">
                              ·
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
                    <div className="space-y-1.5 flex-1 min-w-[140px]">
                      <div className="text-xs tabular-nums">
                        {isSolved && bestNet !== null ? (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
                            <Award className="w-3.5 h-3.5" />
                            Çözüldü · {bestNet.toFixed(2)} net ({attempts.length})
                          </span>
                        ) : (
                          <span className="text-slate-400">Çözülmedi</span>
                        )}
                      </div>
                      {isSolved && bestNet !== null && (
                        <div className="h-1.5 w-full max-w-[160px] rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-emerald-600 dark:bg-emerald-500"
                            style={{
                              width: `${Math.max(4, Math.min(100, (Math.max(0, bestNet) / exam.totalQuestions) * 100))}%`,
                            }}
                          />
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => startExam(exam, difficultyMode)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-white px-4 py-2 text-xs font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors shrink-0"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      {isSolved ? 'Tekrar Çöz' : 'Başlat'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Real User Leaderboard / Ranking */}
      <section className="surface-card rounded-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <h2 className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                Gerçek Kullanıcı Sıralaması
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Yalnızca tamamlanmış gerçek deneme sonuçları net ve süreye göre sıralanır. Hiçbir sahte/bot kayıt yer almaz.
            </p>
          </div>

          <select
            value={rankingExamId}
            onChange={(e) => setRankingExamId(e.target.value)}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 shrink-0"
          >
            <option value="ALL">Tüm Deneme &amp; Bankalar</option>
            {EXAMS.map((e) => (
              <option key={e.id} value={e.id}>
                {e.shortTitle}
              </option>
            ))}
          </select>
        </div>

        {leaderboardRows.length === 0 ? (
          <div className="py-12 px-6 text-center text-xs text-slate-500 dark:text-slate-400">
            Henüz bu listede tamamlanmış gerçek bir deneme sonucu bulunmuyor. İlk denemeyi çözdüğünde sıralaman burada anında görünür.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs tabular-nums">
              <thead className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="py-3 px-6 font-semibold">Sıra</th>
                  <th className="py-3 px-4 font-semibold">Öğrenci</th>
                  <th className="py-3 px-4 font-semibold">Alan</th>
                  <th className="py-3 px-4 font-semibold">Deneme / Banka</th>
                  <th className="py-3 px-4 font-semibold">D / Y / B</th>
                  <th className="py-3 px-4 font-semibold">Süre</th>
                  <th className="py-3 px-4 font-semibold">Tarih</th>
                  <th className="py-3 px-6 font-semibold text-right">Net</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {leaderboardRows.map((row, idx) => (
                  <tr
                    key={row.id || `${row.examId}-${idx}`}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/35 transition-colors"
                  >
                    <td className="py-3.5 px-6 font-mono font-bold text-slate-900 dark:text-white">
                      {idx + 1}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {row.userName || 'Kayıtsız Öğrenci'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400">
                      {row.userTrack || '—'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300 max-w-[220px] truncate">
                      {row.examTitle}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {row.totalCorrect} / {row.totalWrong} / {row.totalBlank}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {formatDuration(row.durationUsedSeconds)}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {formatDate(row.date)}
                    </td>
                    <td className="py-3.5 px-6 text-right font-mono font-bold text-blue-700 dark:text-blue-400 whitespace-nowrap">
                      {row.totalNet.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
