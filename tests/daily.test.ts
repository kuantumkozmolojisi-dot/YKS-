import test from 'node:test';
import assert from 'node:assert/strict';
import { dailyIndex } from '../src/lib/dailyQuestion';
import { getNextYksCountdown, getTodayTotalSeconds } from '../src/lib/progressStore';
import { createSession, MAX_SESSION_MS, pendingSeconds, settleSession } from '../src/lib/studySession';

const store = new Map<string, string>();
Object.assign(globalThis, {
  localStorage: {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  },
});

test('günün sorusu ertesi gün ve sonraki adımda değişir', () => {
  const today = dailyIndex('2026-12-29', 0, 97);
  assert.notEqual(dailyIndex('2026-12-30', 0, 97), today);
  assert.notEqual(dailyIndex('2026-12-29', 1, 97), today);
});

test('geri sayım saniyeyi verir', () => {
  const a = getNextYksCountdown(new Date(2027, 0, 1, 12, 0, 0));
  const b = getNextYksCountdown(new Date(2027, 0, 1, 12, 0, 1));
  assert.equal((a.seconds - b.seconds + 60) % 60, 1);
});

test('oturum süresi bir kez sayılır ve gece yarısında bölünür', () => {
  store.clear();
  const start = new Date(2026, 11, 29, 23, 59, 0).getTime();
  const later = start + 180_000;
  let s = settleSession(createSession('tarih', start), later);
  s = settleSession(s, later);
  assert.equal(getTodayTotalSeconds('2026-12-29'), 60);
  assert.equal(getTodayTotalSeconds('2026-12-30'), 120);
});

test('pomodoro ve unutulan kronometre sınırda durur', () => {
  assert.equal(pendingSeconds(createSession('tarih', 0, 1500), 9_999_999), 1500);
  assert.equal(pendingSeconds(createSession('tarih', 0), MAX_SESSION_MS * 3), MAX_SESSION_MS / 1000);
});
