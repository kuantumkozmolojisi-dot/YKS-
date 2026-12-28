import React, { useEffect, useMemo, useState } from 'react';
import { generateQuestionsForExam } from '../data/yksData';
import { dailyIndex, loadDailyProgress, saveDailyProgress, type DailyProgress } from '../lib/dailyQuestion';
import { getTodayDateKey } from '../lib/progressStore';

/** Açık kalan sekmede gece yarısını yakalayan yerel tarih. */
function useTodayKey(): string {
  const [key, setKey] = useState(() => getTodayDateKey());
  useEffect(() => {
    const check = () => setKey(getTodayDateKey());
    const id = window.setInterval(check, 15_000);
    document.addEventListener('visibilitychange', check);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', check);
    };
  }, []);
  return key;
}

/** Panelin ana öğesi: optik formdaki gibi baloncuk karalanarak çözülen günün sorusu. */
export const DailyQuestion: React.FC = () => {
  const todayKey = useTodayKey();
  const pool = useMemo(() => generateQuestionsForExam('tyt-deneme-1').filter((q) => q.text.length <= 220), []);
  const [stored, setStored] = useState<DailyProgress>(() => loadDailyProgress());
  const progress = stored.dateKey === todayKey ? stored : loadDailyProgress(todayKey);
  const { picked, step, solved, correct } = progress;
  const question = pool[dailyIndex(todayKey, step, pool.length)];
  const answered = picked !== null;

  const update = (next: DailyProgress) => {
    saveDailyProgress(next);
    setStored(next);
  };

  const answer = (index: number) =>
    update({ ...progress, picked: index, solved: solved + 1, correct: correct + (index === question.correctAnswer ? 1 : 0) });

  return (
    <div className="optik-sheet">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-lg font-bold">Günün sorusu</h2>
        <span className="text-xs text-stone-500 dark:text-slate-400">{question.subject}</span>
      </div>
      <p className="mt-3 text-[15px] leading-relaxed">{question.text}</p>

      <div className="mt-4 space-y-1" role="group" aria-label="Şıklar">
        {question.options.map((option, index) => {
          const isCorrect = answered && index === question.correctAnswer;
          const isWrong = answered && index === picked && !isCorrect;
          const state = isCorrect ? 'is-correct' : isWrong ? 'is-wrong' : '';
          return (
            <button
              key={option}
              type="button"
              disabled={answered}
              onClick={() => answer(index)}
              className={`optik-row ${state}`}
            >
              <span className="optik-bubble">{'ABCDE'[index]}</span>
              <span className="min-w-0">{option.slice(3)}</span>
            </button>
          );
        })}
      </div>

      <p aria-live="polite" className="mt-3 text-sm leading-relaxed empty:hidden">
        {answered &&
          `${picked === question.correctAnswer ? 'Doğru.' : `Yanlış, doğru cevap ${'ABCDE'[question.correctAnswer]}.`} ${question.explanation}`}
      </p>

      {(answered || solved > 0) && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-semibold tabular-nums text-stone-500 dark:text-slate-400">
            Bugün {solved} soru, {correct} doğru
          </span>
          {answered && (
            <button type="button" onClick={() => update({ ...progress, step: step + 1, picked: null })} className="btn-primary rounded-full px-5 py-2 text-sm">
              Sonraki soru
            </button>
          )}
        </div>
      )}
    </div>
  );
};
