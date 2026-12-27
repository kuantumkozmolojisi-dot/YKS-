import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXAMS, generateQuestionsForExam } from '../src/data/yksData';

for (const exam of EXAMS) {
  test(`${exam.id}: soru bankası tutarlı`, () => {
    const questions = generateQuestionsForExam(exam.id);
    assert.equal(questions.length, exam.totalQuestions);
    assert.equal(new Set(questions.map((q) => q.id)).size, questions.length, 'yinelenen kimlik');

    const seen = new Set<string>();
    for (const q of questions) {
      assert.ok(q.text.trim() && q.explanation.trim(), `${q.id}: boş metin`);
      assert.equal(q.options.length, 5, `${q.id}: 5 şık olmalı`);
      const bodies = q.options.map((o) => o.slice(3).trim());
      assert.equal(new Set(bodies).size, 5, `${q.id}: yinelenen şık`);
      assert.ok(q.correctAnswer >= 0 && q.correctAnswer < 5, `${q.id}: geçersiz cevap`);
      const key = `${q.text}|${[...bodies].sort().join('|')}`;
      assert.ok(!seen.has(key), `${q.id}: yinelenen soru`);
      seen.add(key);
    }
  });
}
