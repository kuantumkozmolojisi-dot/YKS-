import { getTodayDateKey } from './progressStore';

const KEY = 'yks_daily_question_v1';
/** Bir günün sorular için ayırdığı blok; günler arası tekrarı önler. */
const PER_DAY = 10;

export interface DailyProgress {
  dateKey: string;
  step: number;
  picked: number | null;
  solved: number;
  correct: number;
}

export function freshProgress(dateKey: string): DailyProgress {
  return { dateKey, step: 0, picked: null, solved: 0, correct: 0 };
}

export function dailyIndex(dateKey: string, step: number, poolSize: number): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  const day = Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
  return (day * PER_DAY + step) % poolSize;
}

export function loadDailyProgress(dateKey = getTodayDateKey()): DailyProgress {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null') as DailyProgress | null;
    if (saved && saved.dateKey === dateKey) return saved;
  } catch {
    // bozuk kayıt: güne sıfırdan başla
  }
  return freshProgress(dateKey);
}

export function saveDailyProgress(progress: DailyProgress): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // ignore storage errors
  }
}
