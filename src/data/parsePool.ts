import type { RawConcept } from './tytVerbalPools';

/** Boru (|) ayraçlı soru satırlarını havuz kaydına çevirir. */
export function parsePool(block: string): RawConcept[] {
  return block
    .trim()
    .split('\n')
    .map((line) => {
      const [topic, text, correct, d1, d2, d3, d4, explanation] = line.split('|').map((s) => s.trim());
      return { topic, text, correct, distractors: [d1, d2, d3, d4], explanation, difficulty: 'Orta' as const };
    });
}
