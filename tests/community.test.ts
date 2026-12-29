import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanSearch, errorMessage, relativeTime } from '../src/lib/community';

test('arama metni filtre sözdizimini bozamaz', () => {
  assert.equal(cleanSearch('  a,b) or(%x*  '), 'a b or x');
});

test('göreli zaman ve hata iletileri', () => {
  const now = Date.parse('2026-12-29T12:00:00Z');
  assert.equal(relativeTime('2026-12-29T11:59:40Z', now), 'az önce');
  assert.equal(relativeTime('2026-12-28T11:00:00Z', now), '1 gün önce');
  assert.match(errorMessage({ message: 'rate_limit' }), /hızlı/);
});
