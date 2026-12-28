/**
 * Kütüphane çalışma oturumu. Sayaç bileşenden bağımsız olarak localStorage'da tutulur:
 * başka sayfaya geçmek veya yenilemek süreyi kaybettirmez.
 */
import { awardAkce, getTodayDateKey, getTodayTotalSeconds, logStudySeconds } from './progressStore';

const KEY = 'yks_study_session_v1';
/** Unutulan kronometre en fazla bu kadar sayılır. */
export const MAX_SESSION_MS = 4 * 60 * 60 * 1000;

export interface StudySession {
  subjectId: string;
  startedAt: number;
  /** Bu ana kadarki süre günlüğe yazıldı. */
  flushedAt: number;
  /** Pomodoro bitiş anı; kronometrede 0. */
  deadlineMs: number;
}

export function createSession(subjectId: string, now: number, pomodoroSecs = 0): StudySession {
  return { subjectId, startedAt: now, flushedAt: now, deadlineMs: pomodoroSecs ? now + pomodoroSecs * 1000 : 0 };
}

export function sessionEndMs(s: StudySession): number {
  return s.deadlineMs || s.startedAt + MAX_SESSION_MS;
}

export function pendingSeconds(s: StudySession, now: number): number {
  return Math.max(0, Math.floor((Math.min(now, sessionEndMs(s)) - s.flushedAt) / 1000));
}

/** Bekleyen süreyi günlüğe yazar (gece yarısında iki güne böler). */
export function settleSession(s: StudySession, now: number): StudySession {
  let from = s.flushedAt;
  let remaining = pendingSeconds(s, now);
  const flushedAt = s.flushedAt + remaining * 1000;
  while (remaining > 0) {
    const day = new Date(from);
    const midnight = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1).getTime();
    const chunk = Math.min(remaining, Math.max(1, Math.ceil((midnight - from) / 1000)));
    const dateKey = getTodayDateKey(day);
    const before = getTodayTotalSeconds(dateKey);
    const after = logStudySeconds(s.subjectId, chunk, dateKey);
    // Her tam 5 dakika 1 akçe
    awardAkce(Math.floor(after / 300) - Math.floor(before / 300));
    from += chunk * 1000;
    remaining -= chunk;
  }
  return { ...s, flushedAt };
}

export function loadSession(): StudySession | null {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null') as StudySession | null;
    return s && typeof s.startedAt === 'number' && typeof s.flushedAt === 'number' ? s : null;
  } catch {
    return null;
  }
}

export function saveSession(s: StudySession | null): void {
  try {
    if (s) localStorage.setItem(KEY, JSON.stringify(s));
    else localStorage.removeItem(KEY);
  } catch {
    // ignore storage errors
  }
}
