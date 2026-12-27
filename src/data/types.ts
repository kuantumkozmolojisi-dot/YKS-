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
  authorName: string;
  authorTrack: string;
  body: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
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
  const cleanDistractors = distractors
    .map((d) => d.trim())
    .filter((d) => d !== cleanCorrect)
    .slice(0, 4);

  while (cleanDistractors.length < 4) {
    cleanDistractors.push(`Yukarıdaki ifadelerden farklı olarak (${cleanDistractors.length + 1})`);
  }

  const pool = [
    { text: cleanCorrect, isCorrect: true },
    ...cleanDistractors.map((text) => ({ text, isCorrect: false })),
  ];

  // Simple deterministic LCG shuffle
  let s = Math.abs(seed * 9301 + 49297) % 233280;
  for (let i = pool.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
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
