import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bot,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

interface ResultViewProps {
  result: any;
  onBackToDashboard: () => void;
  onAskAIAboutQuestion: (question: any) => void;
}

export const ResultView: React.FC<ResultViewProps> = ({
  result,
  onBackToDashboard,
  onAskAIAboutQuestion,
}) => {
  const sectionKeys = Object.keys(result.sectionResults || {});
  const [selectedSection, setSelectedSection] = useState<string>(sectionKeys[0] || '');

  const {
    totalCorrect,
    totalWrong,
    totalBlank,
    totalNet,
    sectionResults,
    questions,
    userAnswers,
  } = result;

  const accuracyPct = useMemo(() => {
    const attempted = totalCorrect + totalWrong;
    return attempted > 0 ? Math.round((totalCorrect / attempted) * 100) : 0;
  }, [totalCorrect, totalWrong]);

  const filteredQuestions = useMemo(
    () => (questions || []).filter((q: any) => !selectedSection || q.subject === selectedSection),
    [questions, selectedSection]
  );

  return (
    <div className="space-y-8 pb-12">
      {/* Executive Result Header */}
      <section className="rounded-2xl bg-[#151940] text-white p-7 sm:p-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2.5">
          <p className="text-xs font-medium text-slate-300">
            Sınav Sonucu · ÖSYM 4 yanlış 1 doğru hesabı
          </p>
          <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight leading-tight">
            {result.examTitle}
          </h1>
          <p className="text-sm text-slate-300 max-w-xl">
            Bölüm bazlı performans özetin ve tüm soruların açıklamalı çözümleri aşağıda yer alıyor.
          </p>
        </div>

        <div className="md:text-right md:border-l md:border-white/15 md:pl-8 shrink-0">
          <span className="text-xs text-slate-400 block">Toplam Net</span>
          <span className="font-display text-4xl sm:text-5xl font-bold tabular-nums tracking-tight text-white">
            {totalNet.toFixed(2)}
          </span>
          <span className="text-xs text-emerald-400 block mt-1 tabular-nums">
            %{accuracyPct} isabet oranı
          </span>
        </div>
      </section>

      {/* Unified KPI Rail */}
      <section className="surface-card rounded-2xl overflow-hidden">
        <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 divide-x divide-slate-200/80 dark:divide-slate-800/80">
          <div className="p-6 space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Doğru
            </span>
            <div className="font-display text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
              {totalCorrect}
            </div>
          </div>

          <div className="p-6 space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-700 dark:text-rose-400">
              <XCircle className="w-3.5 h-3.5" />
              Yanlış
            </span>
            <div className="font-display text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
              {totalWrong}
            </div>
          </div>

          <div className="p-6 space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400">
              <AlertCircle className="w-3.5 h-3.5" />
              Boş
            </span>
            <div className="font-display text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
              {totalBlank}
            </div>
          </div>

          <div className="p-6 space-y-1">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
              Toplam Soru
            </span>
            <div className="font-display text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
              {totalCorrect + totalWrong + totalBlank}
            </div>
          </div>
        </div>
      </section>

      {/* Section Breakdown */}
      <section className="surface-card rounded-2xl p-6 sm:p-7 space-y-5">
        <h2 className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
          Bölüm Bazlı Net Analizi
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Object.entries(sectionResults).map(([secName, stats]: [string, any]) => {
            const totalInSec = Math.max(1, stats.correct + stats.wrong + stats.blank);
            const pct = Math.max(4, Math.min(100, (Math.max(0, stats.net) / totalInSec) * 100));
            return (
              <div
                key={secName}
                className="space-y-2.5 pb-4 border-b sm:border-b-0 border-slate-100 dark:border-slate-800"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {secName}
                  </h3>
                  <span className="font-mono text-sm font-bold text-blue-700 dark:text-blue-400 tabular-nums">
                    {stats.net.toFixed(2)}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-slate-900 dark:bg-blue-400"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {stats.correct} D · {stats.wrong} Y · {stats.blank} B
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Detailed Solutions & Review */}
      <section className="surface-card rounded-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            Soru Çözümleri ve İnceleme
          </h2>
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg overflow-x-auto">
            {sectionKeys.map((sec) => (
              <button
                key={sec}
                onClick={() => setSelectedSection(sec)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  selectedSection === sec
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {sec}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {filteredQuestions.map((q: any) => {
            const userAns = userAnswers[q.id];
            const isCorrect = userAns === q.correctAnswer;
            const isBlank = userAns === undefined;

            return (
              <article key={q.id} className="p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      Soru #{q.questionNumber}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{q.topic || q.subject}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`font-semibold ${
                        isBlank
                          ? 'text-amber-700 dark:text-amber-400'
                          : isCorrect
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {isBlank ? 'Boş Bırakıldı' : isCorrect ? '✓ Doğru' : '✗ Yanlış'}
                    </span>
                  </div>

                  <button
                    onClick={() => onAskAIAboutQuestion(q)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-slate-900 dark:hover:border-slate-400 transition-colors"
                  >
                    <Bot className="w-3.5 h-3.5" />
                    AI Koç&apos;a Sor
                  </button>
                </div>

                <p className="text-[15px] leading-relaxed text-slate-800 dark:text-slate-100">
                  {q.text}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt: string, idx: number) => {
                    const isUserChoice = userAns === idx;
                    const isRightChoice = q.correctAnswer === idx;

                    return (
                      <div
                        key={idx}
                        className={`px-3.5 py-2.5 rounded-lg text-xs font-medium border flex items-center justify-between gap-2 ${
                          isRightChoice
                            ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950 dark:bg-emerald-950/35 dark:border-emerald-800 dark:text-emerald-200'
                            : isUserChoice && !isRightChoice
                            ? 'bg-rose-50/80 border-rose-300 text-rose-950 dark:bg-rose-950/35 dark:border-rose-800 dark:text-rose-200'
                            : 'bg-slate-50/60 border-slate-200/80 text-slate-700 dark:bg-slate-900/60 dark:border-slate-800 dark:text-slate-300'
                        }`}
                      >
                        <span>{opt}</span>
                        {isRightChoice && (
                          <span className="font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                            ✓ Doğru
                          </span>
                        )}
                        {isUserChoice && !isRightChoice && (
                          <span className="font-semibold text-rose-700 dark:text-rose-400 shrink-0">
                            ✗ Cevabın
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-lg bg-slate-50 dark:bg-slate-800/50 px-4 py-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  <span className="font-semibold text-slate-900 dark:text-white mr-1.5">
                    Çözüm:
                  </span>
                  {q.explanation}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <div>
        <button
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 dark:bg-white px-5 py-2.5 text-sm font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Panele Dön
        </button>
      </div>
    </div>
  );
};
