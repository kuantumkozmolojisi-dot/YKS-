import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COMPARISONS, WRITERS } from '../src/data/yazarEserData';

test('yazar-eser havuzunda kimlikler benzersiz ve temel alanlar dolu', () => {
  const ids = WRITERS.map((writer) => writer.id);
  assert.equal(new Set(ids).size, ids.length, 'Yazar kimlikleri benzersiz olmalı');
  assert.ok(WRITERS.length >= 80, 'Çekirdek çalışma havuzu geniş olmalı');
  for (const writer of WRITERS) {
    assert.ok(writer.name.trim(), 'Yazar adı boş olmamalı');
    assert.ok(writer.biography.trim(), `${writer.name}: biyografi boş olmamalı`);
    assert.ok(writer.works.length > 0, `${writer.name}: en az bir eser/kaynak bulunmalı`);
    assert.ok(writer.examNote.trim(), `${writer.name}: kısa sınav notu bulunmalı`);
    assert.ok(writer.memoryHook.trim(), `${writer.name}: hafıza ipucu bulunmalı`);
  }
});

test('karşılaştırmalar yalnızca mevcut yazar kimliklerine bağlanır', () => {
  const ids = new Set(WRITERS.map((writer) => writer.id));
  const comparisonIds = COMPARISONS.map((item) => item.id);
  assert.equal(new Set(comparisonIds).size, comparisonIds.length, 'Karşılaştırma kimlikleri benzersiz olmalı');
  assert.ok(COMPARISONS.length >= 12);
  for (const item of COMPARISONS) {
    assert.ok(ids.has(item.leftId), `${item.id}: sol yazar bulunmalı`);
    assert.ok(ids.has(item.rightId), `${item.id}: sağ yazar bulunmalı`);
    assert.ok(item.difference.trim());
    assert.ok(item.examTrap.trim());
  }
});

test('sık karıştırılan temel yazar-eser eşleşmeleri havuzda bulunur', () => {
  const has = (writerId: string, work: string) =>
    WRITERS.find((writer) => writer.id === writerId)?.works.includes(work) ?? false;
  assert.ok(has('yusuf-has-hacip', 'Kutadgu Bilig'));
  assert.ok(has('kasgarli-mahmud', 'Divânu Lugâti’t-Türk'));
  assert.ok(has('fuzuli', 'Leylâ vü Mecnun'));
  assert.ok(has('baki', 'Kanûnî Mersiyesi'));
  assert.ok(has('mehmet-rauf', 'Eylül'));
  assert.ok(has('halit-ziya-usakligil', 'Mai ve Siyah'));
  assert.ok(has('omer-seyfettin', 'Kaşağı'));
  assert.ok(has('sait-faik-abasiyanik', 'Semaver'));
  assert.ok(has('orhan-veli-kanik', 'Garip'));
  assert.ok(has('oguz-atay', 'Tutunamayanlar'));
});
