import React, { useMemo, useState } from 'react';
import { generateQuestionsForExam } from '../data/yksData';

const DAY_MS = 86_400_000;

/** Panelin ana öğesi: optik formdaki gibi baloncuk karalanarak çözülen günün sorusu. */
export const DailyQuestion: React.FC = () => {
  const question = useMemo(() => {
    const pool = generateQuestionsForExam('tyt-deneme-1').filter((q) => q.text.length <= 220);
    return pool[Math.floor(Date.now() / DAY_MS) % pool.length];
  }, []);
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;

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
              onClick={() => setPicked(index)}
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
    </div>
  );
};
