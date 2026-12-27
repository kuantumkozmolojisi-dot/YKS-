import React, { useState } from 'react';
import { ArrowUpDown, Award, BookOpen, Clock, Play } from 'lucide-react';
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

export const ExamList: React.FC<ExamListProps> = ({ startExam, savedResults }) => {
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'TYT' | 'AYT'>('ALL');
  const [kindFilter, setKindFilter] = useState<'ALL' | 'exam' | 'bank'>('ALL');
  const [difficultyMode, setDifficultyMode] = useState<DifficultyMode>('easy-to-hard');

  const filteredExams = EXAMS.filter(
    (e) =>
      (typeFilter === 'ALL' || e.type === typeFilter) &&
      (kindFilter === 'ALL' || e.kind === kindFilter)
  );

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Soru Havuzu</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">1.000+ soru</span>
            <span aria-hidden="true">·</span>
            <span>Kolay / Orta / Zor sıralama</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            TYT ve AYT Deneme & Soru Bankaları
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            1 tam TYT denemesi (120), 1 tam AYT denemesi (80), 500 soruluk TYT bankası ve Edebiyat, Tarih, Coğrafya, Felsefe Grubu, Matematik ile Fen derslerini içeren 300 soruluk yeni AYT bankası.
          </p>
        </div>
      </div>

      {/* Interactive Filter Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {(['ALL', 'TYT', 'AYT'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  typeFilter === t
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {t === 'ALL' ? 'Tümü' : t}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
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
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {k.label}
              </button>
            ))}
          </div>
        </div>

        {/* Difficulty Sort Selector */}
        <label className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
          <ArrowUpDown className="w-4 h-4 shrink-0" />
          <span className="whitespace-nowrap">Başlangıç Sıralaması:</span>
          <select
            value={difficultyMode}
            onChange={(e) => setDifficultyMode(e.target.value as DifficultyMode)}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100"
          >
            {MODE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredExams.map((exam) => {
          const attempts = savedResults.filter((r) => r.examId === exam.id);
          const bestNet = attempts.length > 0 ? Math.max(...attempts.map((a) => a.totalNet)) : null;

          return (
            <div
              key={exam.id}
              className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between gap-6"
            >
              <div className="space-y-3">
                {/* Unboxed metadata row */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-blue-600 dark:text-blue-400">
                      {exam.type}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{exam.kind === 'exam' ? 'Deneme Sınavı' : 'Mega Soru Bankası'}</span>
                    {exam.track && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{exam.track}</span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-3 tabular-nums">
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

                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50 leading-snug">
                  {exam.title}
                </h2>

                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {exam.description}
                </p>

                {/* Sections hairline table */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                    Bölüm dağılımı
                  </p>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-700 dark:text-slate-300 tabular-nums">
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
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {bestNet !== null ? (
                    <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
                      <Award className="w-4 h-4" />
                      En iyi net: {bestNet.toFixed(2)} ({attempts.length} deneme)
                    </span>
                  ) : (
                    <span>Henüz çözülmedi</span>
                  )}
                </div>

                <button
                  onClick={() => startExam(exam, difficultyMode)}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
                >
                  <Play className="w-4 h-4 fill-current" />
                  Başlat
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
