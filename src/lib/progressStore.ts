// Persistent Akçe (points), Badges, YPT Subject Study Logs, and YKS Exam Countdown

export interface StudySubject {
  id: string;
  label: string;
  color: string; // Hex color for YPT timeline & desk badge
  ringClass: string;
  textClass: string;
  bgSoftClass: string;
}

export const YPT_SUBJECTS: StudySubject[] = [
  { id: 'tarih', label: 'Tarih', color: '#d99b38', ringClass: 'ring-[#d99b38]', textClass: 'text-amber-700 dark:text-[#f5b951]', bgSoftClass: 'bg-amber-500/15' },
  { id: 'edebiyat', label: 'Edebiyat', color: '#a855f7', ringClass: 'ring-purple-500', textClass: 'text-purple-700 dark:text-purple-300', bgSoftClass: 'bg-purple-500/15' },
  { id: 'turkce', label: 'Türkçe / Paragraf', color: '#ec4899', ringClass: 'ring-pink-500', textClass: 'text-pink-700 dark:text-pink-300', bgSoftClass: 'bg-pink-500/15' },
  { id: 'matematik', label: 'Matematik', color: '#3b82f6', ringClass: 'ring-blue-500', textClass: 'text-blue-700 dark:text-blue-300', bgSoftClass: 'bg-blue-500/15' },
  { id: 'fizik', label: 'Fizik', color: '#06b6d4', ringClass: 'ring-cyan-500', textClass: 'text-cyan-700 dark:text-cyan-300', bgSoftClass: 'bg-cyan-500/15' },
  { id: 'kimya', label: 'Kimya', color: '#10b981', ringClass: 'ring-emerald-500', textClass: 'text-emerald-700 dark:text-emerald-300', bgSoftClass: 'bg-emerald-500/15' },
  { id: 'biyoloji', label: 'Biyoloji', color: '#22c55e', ringClass: 'ring-green-500', textClass: 'text-green-700 dark:text-green-300', bgSoftClass: 'bg-green-500/15' },
  { id: 'cografya', label: 'Coğrafya', color: '#f97316', ringClass: 'ring-orange-500', textClass: 'text-orange-700 dark:text-orange-300', bgSoftClass: 'bg-orange-500/15' },
  { id: 'felsefe', label: 'Felsefe', color: '#8b5cf6', ringClass: 'ring-violet-500', textClass: 'text-violet-700 dark:text-violet-300', bgSoftClass: 'bg-violet-500/15' },
  { id: 'din', label: 'Din Kültürü', color: '#14b8a6', ringClass: 'ring-teal-500', textClass: 'text-teal-700 dark:text-teal-300', bgSoftClass: 'bg-teal-500/15' },
  { id: 'deneme', label: 'Genel Deneme', color: '#ef4444', ringClass: 'ring-rose-500', textClass: 'text-rose-700 dark:text-rose-300', bgSoftClass: 'bg-rose-500/15' },
];

export interface BadgeDef {
  id: string;
  title: string;
  desc: string;
  targetText: string;
}

export const BADGE_DEFS: BadgeDef[] = [
  { id: 'ilk-kivilcim', title: 'İlk Adım', desc: 'İlk Tarih üniteni veya etkinliğini tamamla.', targetText: '10+ BP' },
  { id: 'seyyah-adimi', title: 'Zaman Yolcusu', desc: 'Zaman Seferi oyununda en az 3 durağı geç.', targetText: '3 Durak' },
  { id: 'kronoloji-ustasi', title: 'Kronoloji Ustası', desc: 'Kronoloji Arenasında en az 3 seri yap.', targetText: '3 Seri' },
  { id: 'kavram-avcisi', title: 'Kavram Ustası', desc: 'En az 10 kavram kartını öğrenildi işaretle.', targetText: '10 Kart' },
  { id: 'kutuphane-bekcisi', title: 'Okuma Masası', desc: 'Okuma masalarında toplam 30 dk odaklan.', targetText: '30 dk' },
  { id: 'yazili-uzmani', title: 'Klasik Soru Ustası', desc: 'En az 3 klasik soru provasını bitir.', targetText: '3 Prova' },
  { id: 'tarih-bilgesi', title: 'Derin Odak', desc: 'En az 250 Bilgi Puanı biriktir.', targetText: '250 BP' },
  { id: 'maratoncu', title: 'Günlük Maraton', desc: 'Günlük toplam 2 saat (120 dk) çalış.', targetText: '120 dk' },
];

const AKCE_KEY = 'yks_akce_points_v1';
const BADGES_KEY = 'yks_unlocked_badges_v1';
const YPT_LOGS_KEY = 'yks_ypt_daily_logs_v1';
const YPT_GOAL_KEY = 'yks_ypt_daily_goal_mins_v1';
const ANNOUNCEMENT_KEY = 'yks_admin_announcement_v1';

export type DailyLogsMap = Record<string, Record<string, number>>; // dateKey -> subjectId -> seconds

export function getTodayDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getAkce(): number {
  try {
    return Math.max(0, Number(localStorage.getItem(AKCE_KEY) || 0) || 0);
  } catch {
    return 0;
  }
}

export function getUnlockedBadges(): string[] {
  try {
    const raw = localStorage.getItem(BADGES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function unlockBadge(badgeId: string): boolean {
  const current = getUnlockedBadges();
  if (current.includes(badgeId)) return false;
  const next = [...current, badgeId];
  try {
    localStorage.setItem(BADGES_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return true;
}

export function awardAkce(amount: number): number {
  const delta = Math.max(0, Math.round(amount));
  const next = getAkce() + delta;
  try {
    localStorage.setItem(AKCE_KEY, String(next));
  } catch {
    // ignore storage errors
  }
  if (next >= 10) unlockBadge('ilk-kivilcim');
  if (next >= 250) unlockBadge('tarih-bilgesi');
  return next;
}

export function getYptDailyLogs(): DailyLogsMap {
  try {
    const raw = localStorage.getItem(YPT_LOGS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function getTodaySubjectSeconds(dateKey = getTodayDateKey()): Record<string, number> {
  const logs = getYptDailyLogs();
  return logs[dateKey] || {};
}

export function getTodayTotalSeconds(dateKey = getTodayDateKey()): number {
  const bySub = getTodaySubjectSeconds(dateKey);
  return Object.values(bySub).reduce((acc, v) => acc + (Number(v) || 0), 0);
}

export function logStudySeconds(subjectId: string, seconds: number, dateKey = getTodayDateKey()): number {
  const add = Math.max(0, Math.floor(seconds));
  if (add === 0) return getTodayTotalSeconds(dateKey);
  const logs = getYptDailyLogs();
  const day = { ...(logs[dateKey] || {}) };
  day[subjectId] = (Number(day[subjectId]) || 0) + add;
  logs[dateKey] = day;
  try {
    localStorage.setItem(YPT_LOGS_KEY, JSON.stringify(logs));
  } catch {
    // ignore storage errors
  }
  const totalSecs = Object.values(day).reduce((acc, v) => acc + (Number(v) || 0), 0);
  if (totalSecs >= 30 * 60) unlockBadge('kutuphane-bekcisi');
  if (totalSecs >= 120 * 60) unlockBadge('maratoncu');
  return totalSecs;
}

export function getDailyGoalMinutes(): number {
  try {
    const v = Number(localStorage.getItem(YPT_GOAL_KEY) || 240);
    return Number.isFinite(v) && v >= 30 ? v : 240;
  } catch {
    return 240;
  }
}

export function setDailyGoalMinutes(mins: number): void {
  const safe = Math.max(30, Math.min(960, Math.round(mins)));
  try {
    localStorage.setItem(YPT_GOAL_KEY, String(safe));
  } catch {
    // ignore
  }
}

export function formatStudyHMS(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function formatShortDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h > 0) return `${h} sa ${m} dk`;
  if (m > 0) return `${m} dk`;
  return `${s} sn`;
}

export interface YksCountdown {
  targetYear: number;
  targetDateLabel: string;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

/**
 * Calculates live countdown to the next June YKS weekend (third Saturday of June).
 */
export function getNextYksCountdown(now = new Date()): YksCountdown {
  const thirdSaturdayOfJune = (year: number): Date => {
    const d = new Date(year, 5, 1, 10, 15, 0); // June 1, 10:15
    const firstSatOffset = (6 - d.getDay() + 7) % 7;
    const thirdSatDay = 1 + firstSatOffset + 14;
    return new Date(year, 5, thirdSatDay, 10, 15, 0);
  };

  let targetYear = now.getFullYear();
  let target = thirdSaturdayOfJune(targetYear);
  if (target.getTime() <= now.getTime()) {
    targetYear += 1;
    target = thirdSaturdayOfJune(targetYear);
  }

  const diffMs = Math.max(0, target.getTime() - now.getTime());
  const days = Math.floor(diffMs / 86400000);
  const hours = Math.floor((diffMs % 86400000) / 3600000);
  const minutes = Math.floor((diffMs % 3600000) / 60000);
  const seconds = Math.floor((diffMs % 60000) / 1000);
  const targetDateLabel = target.toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return { targetYear, targetDateLabel, days, hours, minutes, seconds };
}

export function getSavedAnnouncement(): string {
  try {
    return localStorage.getItem(ANNOUNCEMENT_KEY) || '';
  } catch {
    return '';
  }
}

export function setSavedAnnouncement(text: string): void {
  try {
    const clean = text.trim();
    if (!clean) localStorage.removeItem(ANNOUNCEMENT_KEY);
    else localStorage.setItem(ANNOUNCEMENT_KEY, clean.slice(0, 220));
  } catch {
    // ignore
  }
}
