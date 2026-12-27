import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRecoveryHash } from '../src/lib/recovery';

test('şifre sıfırlama bağlantısındaki jetonlar okunur', () => {
  assert.deepEqual(parseRecoveryHash('#access_token=a&refresh_token=b&type=recovery'), {
    access_token: 'a',
    refresh_token: 'b',
  });
});

test('sıfırlama dışındaki adres parçaları yok sayılır', () => {
  assert.equal(parseRecoveryHash('#access_token=a&refresh_token=b&type=signup'), null);
  assert.equal(parseRecoveryHash(''), null);
});
