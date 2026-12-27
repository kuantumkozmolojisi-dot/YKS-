import { EXTRA2_TURKCE, EXTRA2_TARIH, EXTRA2_COGRAFYA, EXTRA2_FELSEFE, EXTRA2_DIN, EXTRA2_MATEMATIK } from './tytExtraPools';
import { Question, buildShuffledOptions } from './types';
import {
  RawConcept,
  TYT_TURKCE_ITEMS,
  TYT_TARIH_ITEMS,
  TYT_COGRAFYA_ITEMS,
  TYT_FELSEFE_ITEMS,
  TYT_DIN_ITEMS,
} from './tytVerbalPools';
import {
  TYT_FIZIK_ITEMS,
  TYT_KIMYA_ITEMS,
  TYT_BIYO_ITEMS,
} from './tytSciencePools';
import {
  EXTRA_PARAGRAF_ITEMS,
  EXTRA_BIYO_ITEMS,
  EXTRA_FIZIK_ITEMS,
  EXTRA_KIMYA_ITEMS,
  EXTRA_DIN_ITEMS,
  EXTRA_SOSYAL_ITEMS,
} from './extraFocusPools';

function makeTytMathQuestion(idx: number, qNum: number): Question {
  const seed = qNum * 17 + idx * 5;
  const mode = idx % 10;
  const variant = Math.floor(idx / 10);

  if (mode === 0) {
    // Percentage loss/cost problem
    const pct = [10, 20, 25, 40, 50, 60][variant % 6];
    const remaining = 100 - pct;
    const needed = Number(((pct / remaining) * 100).toFixed(2));
    const displayAns = Number.isInteger(needed) ? `%${needed}` : `%${needed.toFixed(1)}`;
    const candidates = [`%${pct}`, `%${pct + 10}`, `%${Math.max(5, pct - 5)}`, `%${Math.round(needed + 15)}`, `%${Math.round(needed + 25)}`].filter(
      (c) => c !== displayAns
    );
    const { options, correctAnswer } = buildShuffledOptions(
      displayAns,
      [candidates[0], candidates[1], candidates[2], candidates[3]],
      seed
    );
    const goods = ['cam ürünlerin', 'porselen tabakların', 'yumurtaların', 'seramik vazoların', 'bardakların', 'kavanozların'][variant % 6];
    return {
      id: `tyt-mat-${qNum}`,
      examType: 'TYT',
      subject: 'Matematik',
      topic: 'Yüzde Problemleri',
      questionNumber: qNum,
      text: `Bir satıcının aldığı ${goods} %${pct}\'${({10:'u',20:'si',25:'i',40:'ı',50:'si',60:'ı'} as Record<number,string>)[pct]} taşıma sırasında kırılıyor. Satıcının zarar etmemesi için sağlam kalan ürünlerin birim satış fiyatını yüzde kaç artırması gerekir?`,
      options,
      correctAnswer,
      explanation: `100 ürün 100 TL\'ye alınsın. ${remaining} ürün sağlam kalır. Aynı 100 TL gelir için oran 100 / ${remaining} olduğundan fiyat ${displayAns} artırılmalıdır.`,
      difficulty: pct === 40 || pct === 60 ? 'Zor' : 'Orta',
    };
  }
  if (mode === 1) {
    // Linear equation
    const a = (variant % 6) + 2;
    const b = (variant % 7) + 1;
    const x = (variant % 8) + 3;
    const y = a * x - b;
    const { options, correctAnswer } = buildShuffledOptions(
      `${x}`,
      [`${x + 1}`, `${x - 1}`, `${x + 2}`, `${x + 4}`],
      seed
    );
    return {
      id: `tyt-mat-${qNum}`,
      examType: 'TYT',
      subject: 'Matematik',
      topic: 'Denklemler',
      questionNumber: qNum,
      text: `${a}x − ${b} = ${y} denklemini sağlayan x gerçel sayısı kaçtır?`,
      options,
      correctAnswer,
      explanation: `${a}x = ${y} + ${b} = ${y + b} ⇒ x = ${y + b} / ${a} = ${x} bulunur.`,
      difficulty: 'Kolay',
    };
  }
  if (mode === 2) {
    // Speed / distance problem
    const v1 = ((variant % 5) + 5) * 10;
    const v2 = ((variant % 4) + 4) * 10;
    const t = (variant % 4) + 2;
    const dist = (v1 + v2) * t;
    const { options, correctAnswer } = buildShuffledOptions(
      `${t} saat`,
      [`${t + 1} saat`, `${t + 2} saat`, `${Math.max(1, t - 1)} saat`, `${t + 3} saat`],
      seed
    );
    return {
      id: `tyt-mat-${qNum}`,
      examType: 'TYT',
      subject: 'Matematik',
      topic: 'Hareket Problemleri',
      questionNumber: qNum,
      text: `Aralarında ${dist} km uzaklık bulunan A ve B kentlerinden iki araç birbirine doğru sırasıyla ${v1} km/sa ve ${v2} km/sa sabit hızlarla aynı anda hareket ediyor. Araçlar kaç saat sonra karşılaşır?`,
      options,
      correctAnswer,
      explanation: `Birbirine doğru hareket eden araçların bağıl hızı ${v1} + ${v2} = ${v1 + v2} km/sa olur. Süre t = ${dist} / ${v1 + v2} = ${t} saat.`,
      difficulty: 'Orta',
    };
  }
  if (mode === 3) {
    // Ratio problem
    const k = (variant % 7) + 2;
    const p = [3, 4, 5][variant % 3];
    const q = [2, 3, 2][variant % 3];
    const total = k * (p + q);
    const part = k * p;
    const d1 = `${k * q}`;
    const d2 = `${part + k}`;
    const d3 = `${Math.max(1, part - k)}`;
    const d4 = `${total}`;
    const { options, correctAnswer } = buildShuffledOptions(`${part}`, [d1, d2, d3, d4], seed);
    return {
      id: `tyt-mat-${qNum}`,
      examType: 'TYT',
      subject: 'Matematik',
      topic: 'Oran-Orantı',
      questionNumber: qNum,
      text: `Bir sınıftaki kız ve erkek öğrenci sayılarının oranı ${p}/${q}\'dir. Sınıfta toplam ${total} öğrenci bulunduğuna göre kız öğrenci sayısı kaçtır?`,
      options,
      correctAnswer,
      explanation: `${p}k + ${q}k = ${p + q}k = ${total} ⇒ k = ${k}. Kız öğrenci sayısı ${p}k = ${p}·${k} = ${part}.`,
      difficulty: 'Kolay',
    };
  }
  if (mode === 4) {
    // Arithmetic mean
    const m = (variant % 8) + 11;
    const step = (variant % 3) + 2;
    const added = m + 5 * step;
    const newMean = m + step;
    const { options, correctAnswer } = buildShuffledOptions(
      `${newMean}`,
      [`${m + 1}`, `${m + step + 2}`, `${m + step + 1}`, `${m - 1}`],
      seed
    );
    return {
      id: `tyt-mat-${qNum}`,
      examType: 'TYT',
      subject: 'Matematik',
      topic: 'Veri ve İstatistik',
      questionNumber: qNum,
      text: `4 sayının aritmetik ortalaması ${m}\'dir. Bu gruba ${added} sayısı eklendiğinde oluşan yeni grubun aritmetik ortalaması kaç olur?`,
      options,
      correctAnswer,
      explanation: `İlk 4 sayının toplamı 4·${m} = ${4 * m}. Yeni toplam ${4 * m + added}. 5 sayıya bölününce ortalama ${(4 * m + added) / 5} = ${newMean} bulunur.`,
      difficulty: 'Orta',
    };
  }
  if (mode === 5) {
    // Combinatorics C(n,2)
    const n = (variant % 8) + 5;
    const val = (n * (n - 1)) / 2;
    const { options, correctAnswer } = buildShuffledOptions(
      `${val}`,
      [`${n * (n - 1)}`, `${val + n}`, `${val - 2}`, `${val + 3}`],
      seed
    );
    return {
      id: `tyt-mat-${qNum}`,
      examType: 'TYT',
      subject: 'Matematik',
      topic: 'Kombinasyon',
      questionNumber: qNum,
      text: `${n} takımlı bir turnuvada her takım diğer her takımla birer kez maç yapacaktır. Turnuvada toplam kaç maç oynanır?`,
      options,
      correctAnswer,
      explanation: `Her maç 2 takımın ikili seçimi olduğundan C(${n}, 2) = ${n}·${n - 1} / 2 = ${val} maç oynanır.`,
      difficulty: 'Orta',
    };
  }
  if (mode === 6) {
    // Geometry interior angle of regular polygon
    const sidesList = [5, 6, 8, 9, 10, 12, 15, 18, 20, 24];
    const sides = sidesList[variant % sidesList.length];
    const ext = 360 / sides;
    const interior = 180 - ext;
    const d1 = `${ext}°`;
    const d2 = `${interior - 10}°`;
    const d3 = `${Math.min(179, interior + 5)}°`;
    const d4 = `${interior - 15}°`;
    const { options, correctAnswer } = buildShuffledOptions(`${interior}°`, [d1, d2, d3, d4], seed);
    return {
      id: `tyt-mat-${qNum}`,
      examType: 'TYT',
      subject: 'Matematik',
      topic: 'Çokgenler',
      questionNumber: qNum,
      text: `Kenar sayısı ${sides} olan bir düzgün çokgenin bir iç açısının ölçüsü kaç derecedir?`,
      options,
      correctAnswer,
      explanation: `Dış açı = 360° / ${sides} = ${ext}°. İç açı = 180° − ${ext}° = ${interior}°.`,
      difficulty: 'Zor',
    };
  }
  if (mode === 7) {
    // Sets (inclusion-exclusion)
    const total = 30 + (variant % 6) * 5;
    const a = Math.round(total * 0.6);
    const b = Math.round(total * 0.5);
    const none = (variant % 4) + 2;
    const union = total - none;
    const both = a + b - union;
    const { options, correctAnswer } = buildShuffledOptions(
      `${both}`,
      [`${both + 2}`, `${both - 1}`, `${both + 4}`, `${both + 1}`],
      seed
    );
    return {
      id: `tyt-mat-${qNum}`,
      examType: 'TYT',
      subject: 'Matematik',
      topic: 'Kümeler',
      questionNumber: qNum,
      text: `${total} kişilik bir grupta ${a} kişi İngilizce, ${b} kişi Almanca bilmektedir. Her iki dili de bilmeyen ${none} kişi olduğuna göre hem İngilizce hem Almanca bilen kaç kişi vardır?`,
      options,
      correctAnswer,
      explanation: `s(İ ∪ A) = ${total} − ${none} = ${union}. s(İ ∩ A) = ${a} + ${b} − ${union} = ${both} bulunur.`,
      difficulty: 'Orta',
    };
  }
  if (mode === 8) {
    // Functions composition / evaluation
    const m = (variant % 4) + 2;
    const c = (variant % 5) + 1;
    const xVal = (variant % 5) + 2;
    const ans = m * xVal + c;
    const { options, correctAnswer } = buildShuffledOptions(
      `${ans}`,
      [`${ans + m}`, `${ans - c}`, `${ans + 2}`, `${ans - 1}`],
      seed
    );
    return {
      id: `tyt-mat-${qNum}`,
      examType: 'TYT',
      subject: 'Matematik',
      topic: 'Fonksiyonlar',
      questionNumber: qNum,
      text: `Gerçel sayılarda tanımlı f(x + 1) = ${m}x + ${c} fonksiyonu için f(${xVal + 1}) değeri kaçtır?`,
      options,
      correctAnswer,
      explanation: `x + 1 = ${xVal + 1} ⇒ x = ${xVal} yazılır. f(${xVal + 1}) = ${m}·${xVal} + ${c} = ${ans} bulunur.`,
      difficulty: 'Zor',
    };
  }
  // mode === 9: Age problem (exact integer answer)
  const years = (variant % 5) + 3;
  const child = (variant % 6) + 5;
  const parent = child + 24 + (variant % 4);
  const futureParent = parent + years;
  const futureChild = child + years;
  const diff = futureParent - futureChild;
  const { options, correctAnswer } = buildShuffledOptions(
    `${diff}`,
    [`${diff + years}`, `${diff - years}`, `${diff + 2}`, `${diff - 2}`],
    seed
  );
  return {
    id: `tyt-mat-${qNum}`,
    examType: 'TYT',
    subject: 'Matematik',
    topic: 'Yaş Problemleri',
    questionNumber: qNum,
    text: `Bir babanın bugünkü yaşı ${parent}, çocuğunun bugünkü yaşı ${child} olarak veriliyor. ${years} yıl sonra baba ile çocuğun yaşları farkı kaç olur?`,
    options,
    correctAnswer,
    explanation: `İki kişi arasındaki yaş farkı zamanla değişmez: ${parent} − ${child} = ${diff} (veya ${futureParent} − ${futureChild} = ${diff}).`,
    difficulty: 'Kolay',
  };
}

function buildFromConcept(
  item: RawConcept,
  subject: string,
  id: string,
  qNum: number
): Question {
  const { options, correctAnswer } = buildShuffledOptions(
    item.correct,
    item.distractors,
    qNum * 29 + subject.length * 13
  );
  return {
    id,
    examType: 'TYT',
    subject,
    topic: item.topic,
    questionNumber: qNum,
    text: item.text,
    options,
    correctAnswer,
    explanation: item.explanation,
    difficulty: item.difficulty,
  };
}

function expandConceptPool(
  pool: RawConcept[],
  count: number,
  subject: string,
  prefix: string,
  startNum: number
): Question[] {
  const out: Question[] = [];
  for (let i = 0; i < count; i++) {
    const item = pool[i % pool.length];
    const round = Math.floor(i / pool.length);
    const q = buildFromConcept(item, subject, `${prefix}-${startNum + i}`, startNum + i);
    if (round > 0) {
      q.topic = `${item.topic} (Tekrar ${round + 1})`;
    }
    out.push(q);
  }
  return out;
}

// 1 Standard Full TYT Exam (120 UNIQUE questions: Türkçe 40, Sosyal 20, Matematik 40, Fen 20)
export function generateTytStandard120(): Question[] {
  const questions: Question[] = [];
  let n = 1;

  for (const q of expandConceptPool(TYT_TURKCE_ITEMS, 40, 'Türkçe', 'tyt1-tr', n)) {
    questions.push({ ...q, questionNumber: n++ });
  }
  const sosyalSources = [
    ...expandConceptPool(TYT_TARIH_ITEMS, 5, 'Sosyal Bilgiler', 'tyt1-sos-t', n),
    ...expandConceptPool(TYT_COGRAFYA_ITEMS, 5, 'Sosyal Bilgiler', 'tyt1-sos-c', n + 5),
    ...expandConceptPool(TYT_FELSEFE_ITEMS, 5, 'Sosyal Bilgiler', 'tyt1-sos-f', n + 10),
    ...expandConceptPool(TYT_DIN_ITEMS, 5, 'Sosyal Bilgiler', 'tyt1-sos-d', n + 15),
  ];
  for (const q of sosyalSources) {
    questions.push({ ...q, questionNumber: n++ });
  }
  for (let i = 0; i < 40; i++) {
    questions.push({ ...makeTytMathQuestion(i, n++), subject: 'Temel Matematik', id: `tyt1-mat-${i + 1}` });
  }
  const fenSources = [
    ...expandConceptPool(TYT_FIZIK_ITEMS, 7, 'Fen Bilimleri', 'tyt1-fen-f', n),
    ...expandConceptPool(TYT_KIMYA_ITEMS, 7, 'Fen Bilimleri', 'tyt1-fen-k', n + 7),
    ...expandConceptPool(TYT_BIYO_ITEMS, 6, 'Fen Bilimleri', 'tyt1-fen-b', n + 14),
  ];
  for (const q of fenSources) {
    questions.push({ ...q, questionNumber: n++ });
  }
  return questions;
}

// 500-question Mega TYT Bank across all 9 TYT subjects (enriched with extra unique pools)
export function generateTyt500Bank(): Question[] {
  const questions: Question[] = [];
  let n = 1;

  const extraTarih = EXTRA_SOSYAL_ITEMS.filter((i) => i.topic === 'Sosyal - Tarih');
  const extraCog = EXTRA_SOSYAL_ITEMS.filter((i) => i.topic === 'Sosyal - Coğrafya');
  const extraFel = EXTRA_SOSYAL_ITEMS.filter((i) => i.topic === 'Sosyal - Felsefe');

  const trPool = [...TYT_TURKCE_ITEMS, ...EXTRA_PARAGRAF_ITEMS, ...EXTRA2_TURKCE];
  const tarPool = [...TYT_TARIH_ITEMS, ...extraTarih, ...EXTRA2_TARIH];
  const cogPool = [...TYT_COGRAFYA_ITEMS, ...extraCog, ...EXTRA2_COGRAFYA];
  const felPool = [...TYT_FELSEFE_ITEMS, ...extraFel, ...EXTRA2_FELSEFE];
  const dinPool = [...TYT_DIN_ITEMS, ...EXTRA_DIN_ITEMS, ...EXTRA2_DIN];
  const fizPool = [...TYT_FIZIK_ITEMS, ...EXTRA_FIZIK_ITEMS];
  const kimPool = [...TYT_KIMYA_ITEMS, ...EXTRA_KIMYA_ITEMS];
  const bioPool = [...TYT_BIYO_ITEMS, ...EXTRA_BIYO_ITEMS];

  for (const q of expandConceptPool(trPool, 100, 'Türkçe', 'tyt500-tr', n)) {
    questions.push({ ...q, questionNumber: n++ });
  }
  for (const q of expandConceptPool(tarPool, 60, 'Tarih', 'tyt500-tar', n)) {
    questions.push({ ...q, questionNumber: n++ });
  }
  for (const q of expandConceptPool(cogPool, 60, 'Coğrafya', 'tyt500-cog', n)) {
    questions.push({ ...q, questionNumber: n++ });
  }
  for (const q of expandConceptPool(felPool, 40, 'Felsefe', 'tyt500-fel', n)) {
    questions.push({ ...q, questionNumber: n++ });
  }
  for (const q of expandConceptPool(dinPool, 40, 'Din Kültürü', 'tyt500-din', n)) {
    questions.push({ ...q, questionNumber: n++ });
  }
  // Parametrik üreteç bazı soru metinlerini yineleyebilir; yinelenenler elle yazılmış sorularla değiştirilir.
  const seenMathTexts = new Set<string>();
  const spareMath = [...EXTRA2_MATEMATIK];
  for (let i = 0; i < 100; i++) {
    const num = n++;
    let q = makeTytMathQuestion(i, num);
    const spare = seenMathTexts.has(q.text) ? spareMath.shift() : undefined;
    if (spare) q = buildFromConcept(spare, 'Matematik', '', num);
    seenMathTexts.add(q.text);
    questions.push({ ...q, subject: 'Matematik', id: `tyt500-mat-${i + 1}` });
  }
  for (const q of expandConceptPool(fizPool, 40, 'Fizik', 'tyt500-fiz', n)) {
    questions.push({ ...q, questionNumber: n++ });
  }
  for (const q of expandConceptPool(kimPool, 30, 'Kimya', 'tyt500-kim', n)) {
    questions.push({ ...q, questionNumber: n++ });
  }
  for (const q of expandConceptPool(bioPool, 30, 'Biyoloji', 'tyt500-bio', n)) {
    questions.push({ ...q, questionNumber: n++ });
  }
  return questions;
}
