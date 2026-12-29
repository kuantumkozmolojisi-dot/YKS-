import test from 'node:test';
import assert from 'node:assert/strict';
import { clearStudyData, exportBackup, importBackup } from '../src/lib/backup';
import { normalizePrefs } from '../src/lib/preferences';
import { toMember, type StatusRow } from '../src/lib/studyGroups';

const memory = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
};

test('yedek API anahtarını taşımaz ve geri yüklenir', () => {
  const a = memory();
  a.setItem('yks_akce_points_v1', '7');
  a.setItem('yks_ai_settings', '{"geminiApiKey":"gizli"}');
  const file = exportBackup(a);
  assert.ok(!file.includes('gizli'));
  const b = memory();
  assert.equal(importBackup(file, b), 1);
  assert.equal(b.getItem('yks_akce_points_v1'), '7');
  clearStudyData(b);
  assert.equal(b.getItem('yks_akce_points_v1'), null);
  assert.throws(() => importBackup('{"app":"baska"}', b));
});

test('bilinmeyen tercih değerleri varsayılana döner', () => {
  assert.equal(normalizePrefs({ character: 'ejderha', pomoMins: 3 }).character, 'kedi');
  assert.equal(normalizePrefs({ pomoMins: 3 }).pomoMins, 25);
});

test('grup üyesinin canlı süresi eklenir ve sınırda durur', () => {
  const now = new Date(2026, 11, 29, 12, 0, 0).getTime();
  const row: StatusRow = {
    user_id: 'u', display_name: 'A', character: 'panda', day: '2026-12-29', seconds: 100, subject: 'tarih',
    studying_since: new Date(now - 60_000).toISOString(), studying_until: new Date(now + 60_000).toISOString(),
  };
  const m = toMember('u', row, [{ day: '2026-12-28', seconds: 50 }, { day: '2026-12-29', seconds: 100 }], now);
  assert.equal(m.todaySecs, 160);
  assert.equal(m.weekSecs, 210);
  assert.equal(toMember('u', row, [], now + 3_600_000).studying, false);
  assert.equal(toMember('u', row, [], now + 3_600_000).todaySecs, 220);
});
