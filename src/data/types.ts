export type Difficulty = 'Kolay' | 'Orta' | 'Zor';

export type DifficultyMode =
  | 'standard'
  | 'easy-to-hard'
  | 'hard-to-easy'
  | 'only-easy'
  | 'only-medium'
  | 'only-hard';

export interface Question {
  id: string;
  examType: 'TYT' | 'AYT';
  subject: string;
  topic?: string;
  questionNumber: number;
  text: string;
  options: string[];
  correctAnswer: number; // 0: A, 1: B, 2: C, 3: D, 4: E
  explanation: string;
  difficulty: Difficulty;
}

export interface ExamSection {
  name: string;
  questionCount: number;
  startNum: number;
  endNum: number;
}

export interface Exam {
  id: string;
  title: string;
  shortTitle: string;
  type: 'TYT' | 'AYT';
  kind: 'exam' | 'bank';
  track?: 'Genel' | 'Sayısal' | 'EA / Sözel / Sayısal';
  durationMinutes: number;
  totalQuestions: number;
  description: string;
  sections: ExamSection[];
}

export interface FormulaItem {
  subject: string;
  title: string;
  content: string;
}

export interface ExamResult {
  id: string;
  examId: string;
  examTitle: string;
  examType: 'TYT' | 'AYT';
  userName?: string;
  userTrack?: string;
  date: string;
  durationUsedSeconds?: number;
  totalQuestions: number;
  totalCorrect: number;
  totalWrong: number;
  totalBlank: number;
  totalNet: number;
  sectionResults: Record<
    string,
    { correct: number; wrong: number; blank: number; net: number }
  >;
  difficultyStats?: Record<
    Difficulty,
    { correct: number; wrong: number; blank: number }
  >;
  userAnswers: Record<string, number>;
  questions: Question[];
}

export interface StudyGoal {
  id: string;
  title: string;
  subject: string;
  targetQuestions?: number;
  dueDate?: string;
  completed: boolean;
  createdAt: string;
}

export interface CommunityComment {
  id: string;
  postId: string;
  userId?: string;
  authorName: string;
  authorTrack: string;
  body: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  userId?: string;
  authorName: string;
  authorTrack: 'SAY' | 'EA' | 'SÖZ' | 'DİL';
  category:
    | 'Soru Paylaşımı'
    | 'Çalışma Stratejisi'
    | 'TYT Tartışma'
    | 'AYT Tartışma'
    | 'Kaynak Önerisi'
    | 'Motivasyon';
  subject?: string;
  title: string;
  body: string;
  likes: number;
  solved: boolean;
  createdAt: string;
  comments: CommunityComment[];
}

// Deterministic shuffle so answers are balanced across A-E without changing between renders
export function buildShuffledOptions(
  correctText: string,
  distractors: string[],
  seed: number
): { options: string[]; correctAnswer: number } {
  const cleanCorrect = correctText.trim();
  const seen = new Set<string>([cleanCorrect.toLowerCase()]);
  const cleanDistractors: string[] = [];

  for (const raw of distractors) {
    const d = raw.trim();
    const key = d.toLowerCase();
    if (!d || seen.has(key)) continue;
    seen.add(key);
    cleanDistractors.push(d);
    if (cleanDistractors.length === 4) break;
  }

  // Generate smart, domain-consistent fallback distractors if a parametric collision occurred
  if (cleanDistractors.length < 4) {
    const numUnitMatch = cleanCorrect.match(/^([A-Za-zİıŞşĞğÜüÖöÇç\s=]+?)?(-?\d+(?:[.,]\d+)?)(\s*[%A-Za-z°²³/\-·]+)?$/);
    const fracMatch = cleanCorrect.match(/^(-?\d+)\s*\/\s*(\d+)$/);

    if (fracMatch) {
      const num = parseInt(fracMatch[1], 10);
      const den = parseInt(fracMatch[2], 10);
      const candidates = [
        `${num + 1}/${den}`,
        `${num}/${den + 1}`,
        `${Math.max(1, num - 1)}/${den}`,
        `${num + 2}/${den + 1}`,
        `${num}/${Math.max(2, den - 1)}`,
        `${den}/${Math.max(1, Math.abs(num))}`,
        `${num + 3}/${den}`,
      ];
      for (const c of candidates) {
        if (cleanDistractors.length === 4) break;
        const k = c.toLowerCase();
        if (!seen.has(k)) {
          seen.add(k);
          cleanDistractors.push(c);
        }
      }
    } else if (numUnitMatch) {
      const prefix = numUnitMatch[1] ?? '';
      const rawNum = numUnitMatch[2];
      const suffix = numUnitMatch[3] ?? '';
      const usesComma = rawNum.includes(',');
      const isDecimal = rawNum.includes('.') || rawNum.includes(',');
      const numVal = parseFloat(rawNum.replace(',', '.'));
      const step = isDecimal ? 0.5 : Math.abs(numVal) >= 100 ? 10 : Math.abs(numVal) >= 20 ? 5 : 2;
      const offsets = [step, -step, step * 2, -step * 2, step * 3, 1, -1, 3, -3, 4, 6, 8];
      for (const off of offsets) {
        if (cleanDistractors.length === 4) break;
        const v = numVal + off;
        if (v < 0 && numVal >= 0 && !prefix.includes('=') && Math.abs(off) > numVal) continue;
        const formatted = isDecimal
          ? v.toFixed(rawNum.split(/[.,]/)[1].length).replace('.', usesComma ? ',' : '.')
          : `${Math.round(v)}`;
        const candidate = `${prefix}${formatted}${suffix}`.trim();
        const k = candidate.toLowerCase();
        if (!seen.has(k)) {
          seen.add(k);
          cleanDistractors.push(candidate);
        }
      }
    }

    const neutralFallbacks = ['Hiçbiri', 'Belirlenemez', 'Yalnız III', 'I ve II', 'I, II ve III'];
    for (const nf of neutralFallbacks) {
      if (cleanDistractors.length === 4) break;
      const k = nf.toLowerCase();
      if (!seen.has(k)) {
        seen.add(k);
        cleanDistractors.push(nf);
      }
    }
  }

  const pool = [
    { text: cleanCorrect, isCorrect: true },
    ...cleanDistractors.slice(0, 4).map((text) => ({ text, isCorrect: false })),
  ];

  // Well-mixed deterministic PRNG (mulberry32) for balanced A-E distribution
  let a = (Math.floor(Math.abs(seed)) ^ 0x6d2b79f5) >>> 0;
  const nextRand = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const letters = ['A', 'B', 'C', 'D', 'E'];
  const correctAnswer = pool.findIndex((item) => item.isCorrect);
  const options = pool.map((item, idx) => `${letters[idx]}) ${item.text}`);

  return { options, correctAnswer };
}

export const DIFFICULTY_RANK: Record<Difficulty, number> = {
  Kolay: 1,
  Orta: 2,
  Zor: 3,
};

export function applyDifficultyMode(
  questions: Question[],
  mode: DifficultyMode
): Question[] {
  let list = [...questions];
  if (mode === 'only-easy') list = list.filter((q) => q.difficulty === 'Kolay');
  else if (mode === 'only-medium') list = list.filter((q) => q.difficulty === 'Orta');
  else if (mode === 'only-hard') list = list.filter((q) => q.difficulty === 'Zor');
  else if (mode === 'easy-to-hard') {
    list.sort((a, b) => DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty] || a.questionNumber - b.questionNumber);
  } else if (mode === 'hard-to-easy') {
    list.sort((a, b) => DIFFICULTY_RANK[b.difficulty] - DIFFICULTY_RANK[a.difficulty] || a.questionNumber - b.questionNumber);
  }

  return list.length > 0 ? list : questions;
}
