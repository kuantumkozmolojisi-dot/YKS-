import { Exam, FormulaItem, Question } from './types';
import { generateAyt300Bank, generateAytStandard80 } from './aytBank';
import { generateTyt500Bank, generateTytStandard120 } from './tytBank';
import { generateAytEdebiyatTarihBank } from './extraAytPools';
import { generateOdakBank } from './extraFocusPools';
import { generateYeni100Bank } from './extra100Bank';
import { generateYeni100V2Bank } from './extra100BankV2';
import { generateMegaTarihEdebiyatBank } from './extraMegaTarihEdebiyat';
import { generateMegaSayisalBank } from './extraMegaSayisal';
import { generateMegaSozelBank } from './extraMegaSozel';

export type {
  Difficulty,
  DifficultyMode,
  Question,
  Exam,
  ExamResult,
  StudyGoal,
  CommunityPost,
  CommunityComment,
  FormulaItem,
} from './types';
export { applyDifficultyMode, DIFFICULTY_RANK } from './types';

export const EXAMS: Exam[] = [
  {
    id: 'tyt-deneme-1',
    title: 'TYT Deneme Sınavı #1 (ÖSYM Tam Format)',
    shortTitle: 'TYT Deneme #1',
    type: 'TYT',
    kind: 'exam',
    track: 'Genel',
    durationMinutes: 165,
    totalQuestions: 120,
    description:
      'Türkçe (40), Sosyal Bilgiler (20), Temel Matematik (40) ve Fen Bilimleri (20) bölümlerinden oluşan gerçek süreli TYT deneme sınavı.',
    sections: [
      { name: 'Türkçe', questionCount: 40, startNum: 1, endNum: 40 },
      { name: 'Sosyal Bilgiler', questionCount: 20, startNum: 41, endNum: 60 },
      { name: 'Temel Matematik', questionCount: 40, startNum: 61, endNum: 100 },
      { name: 'Fen Bilimleri', questionCount: 20, startNum: 101, endNum: 120 },
    ],
  },
  {
    id: 'ayt-deneme-1',
    title: 'AYT Sayısal Deneme Sınavı #1 (ÖSYM Tam Format)',
    shortTitle: 'AYT Deneme #1',
    type: 'AYT',
    kind: 'exam',
    track: 'Sayısal',
    durationMinutes: 180,
    totalQuestions: 80,
    description:
      'Matematik (40), Fizik (14), Kimya (13) ve Biyoloji (13) derslerinden oluşan gerçek süreli AYT Sayısal deneme sınavı.',
    sections: [
      { name: 'Matematik', questionCount: 40, startNum: 1, endNum: 40 },
      { name: 'Fizik', questionCount: 14, startNum: 41, endNum: 54 },
      { name: 'Kimya', questionCount: 13, startNum: 55, endNum: 67 },
      { name: 'Biyoloji', questionCount: 13, startNum: 68, endNum: 80 },
    ],
  },
  {
    id: 'ayt-edeb-tar',
    title: 'AYT Edebiyat & Tarih Özel Bankası (115 Özgün Soru)',
    shortTitle: 'AYT Edebiyat & Tarih',
    type: 'AYT',
    kind: 'bank',
    track: 'EA / Sözel / Sayısal',
    durationMinutes: 160,
    totalQuestions: 115,
    description:
      'İslamiyet öncesinden Cumhuriyet romanına 60 AYT Edebiyat ve İlk Çağ\'dan Soğuk Savaş\'a 55 AYT Tarih sorusundan oluşan özel tekrar bankası.',
    sections: [
      { name: 'AYT Edebiyat', questionCount: 60, startNum: 1, endNum: 60 },
      { name: 'AYT Tarih', questionCount: 55, startNum: 61, endNum: 115 },
    ],
  },
  {
    id: 'odak-karma',
    title: 'Odak Karma Banka: Paragraf, Biyoloji, Fizik, Sosyal (188 Soru)',
    shortTitle: 'Odak Karma (188)',
    type: 'TYT',
    kind: 'bank',
    track: 'Genel',
    durationMinutes: 240,
    totalQuestions: 188,
    description:
      'Paragraf (35), Biyoloji (35), Fizik (35) ve Sosyal Bilgiler (36) ağırlıklı; ayrıca Din Kültürü (15), Matematik (16) ve Kimya (16) içeren yoğunlaştırılmış yeni nesil havuz.',
    sections: [
      { name: 'Paragraf', questionCount: 35, startNum: 1, endNum: 35 },
      { name: 'Biyoloji', questionCount: 35, startNum: 36, endNum: 70 },
      { name: 'Fizik', questionCount: 35, startNum: 71, endNum: 105 },
      { name: 'Sosyal Bilgiler', questionCount: 36, startNum: 106, endNum: 141 },
      { name: 'Din Kültürü', questionCount: 15, startNum: 142, endNum: 156 },
      { name: 'Matematik', questionCount: 16, startNum: 157, endNum: 172 },
      { name: 'Kimya', questionCount: 16, startNum: 173, endNum: 188 },
    ],
  },
  {
    id: 'tyt-500',
    title: 'TYT 500 Soruluk Mega Soru Bankası',
    shortTitle: 'TYT 500 Banka',
    type: 'TYT',
    kind: 'bank',
    track: 'Genel',
    durationMinutes: 450,
    totalQuestions: 500,
    description:
      'Türkçe, Paragraf, Tarih, Coğrafya, Felsefe, Din Kültürü, Matematik, Fizik, Kimya ve Biyoloji derslerinin tamamını kapsayan 500 soruluk genişletilmiş TYT havuzu.',
    sections: [
      { name: 'Türkçe', questionCount: 100, startNum: 1, endNum: 100 },
      { name: 'Tarih', questionCount: 60, startNum: 101, endNum: 160 },
      { name: 'Coğrafya', questionCount: 60, startNum: 161, endNum: 220 },
      { name: 'Felsefe', questionCount: 40, startNum: 221, endNum: 260 },
      { name: 'Din Kültürü', questionCount: 40, startNum: 261, endNum: 300 },
      { name: 'Matematik', questionCount: 100, startNum: 301, endNum: 400 },
      { name: 'Fizik', questionCount: 40, startNum: 401, endNum: 440 },
      { name: 'Kimya', questionCount: 30, startNum: 441, endNum: 470 },
      { name: 'Biyoloji', questionCount: 30, startNum: 471, endNum: 500 },
    ],
  },
  {
    id: 'ayt-300',
    title: 'AYT 300 Soruluk Mega Banka (Edebiyat, Tarih, Mat & Fen)',
    shortTitle: 'AYT 300 Banka',
    type: 'AYT',
    kind: 'bank',
    track: 'EA / Sözel / Sayısal',
    durationMinutes: 360,
    totalQuestions: 300,
    description:
      'AYT Edebiyat (60), AYT Tarih (45), AYT Coğrafya (30), AYT Felsefe Grubu (25), AYT Matematik (65), AYT Fizik (25), AYT Kimya (25) ve AYT Biyoloji (25) olmak üzere 300 soru.',
    sections: [
      { name: 'AYT Edebiyat', questionCount: 60, startNum: 1, endNum: 60 },
      { name: 'AYT Tarih', questionCount: 45, startNum: 61, endNum: 105 },
      { name: 'AYT Coğrafya', questionCount: 30, startNum: 106, endNum: 135 },
      { name: 'AYT Felsefe Grubu', questionCount: 25, startNum: 136, endNum: 160 },
      { name: 'AYT Matematik', questionCount: 65, startNum: 161, endNum: 225 },
      { name: 'AYT Fizik', questionCount: 25, startNum: 226, endNum: 250 },
      { name: 'AYT Kimya', questionCount: 25, startNum: 251, endNum: 275 },
      { name: 'AYT Biyoloji', questionCount: 25, startNum: 276, endNum: 300 },
    ],
  },
  {
    id: 'yeni-100',
    title: 'Yeni Nesil +105 Özgün Karma Banka (Tam Kontrol Edilmiş)',
    shortTitle: 'Yeni +105 Özgün',
    type: 'TYT',
    kind: 'bank',
    track: 'Genel',
    durationMinutes: 145,
    totalQuestions: 105,
    description:
      'Paragraf & Türkçe (16), AYT Edebiyat (12), AYT Tarih (12), Matematik (15), Fizik (12), Kimya (10), Biyoloji (12), Coğrafya (6), Felsefe & Din Kültürü (10) derslerinden oluşan %100 benzersiz özel paket.',
    sections: [
      { name: 'Paragraf', questionCount: 8, startNum: 1, endNum: 8 },
      { name: 'Türkçe', questionCount: 8, startNum: 9, endNum: 16 },
      { name: 'AYT Edebiyat', questionCount: 12, startNum: 17, endNum: 28 },
      { name: 'AYT Tarih', questionCount: 12, startNum: 29, endNum: 40 },
      { name: 'Matematik', questionCount: 15, startNum: 41, endNum: 55 },
      { name: 'Fizik', questionCount: 12, startNum: 56, endNum: 67 },
      { name: 'Kimya', questionCount: 10, startNum: 68, endNum: 77 },
      { name: 'Biyoloji', questionCount: 12, startNum: 78, endNum: 89 },
      { name: 'Coğrafya', questionCount: 6, startNum: 90, endNum: 95 },
      { name: 'Felsefe', questionCount: 5, startNum: 96, endNum: 100 },
      { name: 'Din Kültürü', questionCount: 5, startNum: 101, endNum: 105 },
    ],
  },
  {
    id: 'yeni-100-v2',
    title: 'Yeni Nesil +105 İleri Özgün Set #2 (Tam Denetimli)',
    shortTitle: 'Yeni +105 Set #2',
    type: 'TYT',
    kind: 'bank',
    track: 'Genel',
    durationMinutes: 150,
    totalQuestions: 105,
    description:
      'İkinci tur tamamen benzersiz 105 özgün soru: Paragraf & Türkçe (16), AYT Edebiyat (12), AYT Tarih (12), Matematik (15), Fizik (12), Kimya (10), Biyoloji (12), Coğrafya (6), Felsefe & Din (10).',
    sections: [
      { name: 'Paragraf', questionCount: 8, startNum: 1, endNum: 8 },
      { name: 'Türkçe', questionCount: 8, startNum: 9, endNum: 16 },
      { name: 'AYT Edebiyat', questionCount: 12, startNum: 17, endNum: 28 },
      { name: 'AYT Tarih', questionCount: 12, startNum: 29, endNum: 40 },
      { name: 'Matematik', questionCount: 15, startNum: 41, endNum: 55 },
      { name: 'Fizik', questionCount: 12, startNum: 56, endNum: 67 },
      { name: 'Kimya', questionCount: 10, startNum: 68, endNum: 77 },
      { name: 'Biyoloji', questionCount: 12, startNum: 78, endNum: 89 },
      { name: 'Coğrafya', questionCount: 6, startNum: 90, endNum: 95 },
      { name: 'Felsefe', questionCount: 5, startNum: 96, endNum: 100 },
      { name: 'Din Kültürü', questionCount: 5, startNum: 101, endNum: 105 },
    ],
  },
  {
    id: 'dev-tarih-edebiyat',
    title: 'Dev Özgün Tarih & Edebiyat Havuzu (100 Yeni Soru)',
    shortTitle: 'Tarih & Edeb. (+100)',
    type: 'AYT',
    kind: 'bank',
    track: 'EA / Sözel / Sayısal',
    durationMinutes: 140,
    totalQuestions: 100,
    description:
      'İlk Çağ’dan Çağdaş Türk ve Dünya Tarihi’ne 50 özgün AYT Tarih ve halk şiirinden modern romana 50 özgün AYT Edebiyat sorusundan oluşan tam denetimli set.',
    sections: [
      { name: 'AYT Tarih', questionCount: 50, startNum: 1, endNum: 50 },
      { name: 'AYT Edebiyat', questionCount: 50, startNum: 51, endNum: 100 },
    ],
  },
  {
    id: 'dev-sayisal',
    title: 'Dev Özgün Sayısal Havuzu (80 Yeni Soru)',
    shortTitle: 'Sayısal Dev (+80)',
    type: 'AYT',
    kind: 'bank',
    track: 'Sayısal',
    durationMinutes: 130,
    totalQuestions: 80,
    description:
      'Matematik (20), Fizik (20), Kimya (20) ve Biyoloji (20) derslerinden seçkin, işlem ve kavram odaklı 80 özgün soru.',
    sections: [
      { name: 'Matematik', questionCount: 20, startNum: 1, endNum: 20 },
      { name: 'Fizik', questionCount: 20, startNum: 21, endNum: 40 },
      { name: 'Kimya', questionCount: 20, startNum: 41, endNum: 60 },
      { name: 'Biyoloji', questionCount: 20, startNum: 61, endNum: 80 },
    ],
  },
  {
    id: 'dev-turkce-sosyal',
    title: 'Dev Özgün Sözel & Paragraf Havuzu (80 Yeni Soru)',
    shortTitle: 'Sözel Dev (+80)',
    type: 'TYT',
    kind: 'bank',
    track: 'Genel',
    durationMinutes: 120,
    totalQuestions: 80,
    description:
      'Paragraf (20), Türkçe (16), Coğrafya (16), Felsefe (14) ve Din Kültürü (14) derslerinden oluşan 80 özgün soru.',
    sections: [
      { name: 'Paragraf', questionCount: 20, startNum: 1, endNum: 20 },
      { name: 'Türkçe', questionCount: 16, startNum: 21, endNum: 36 },
      { name: 'Coğrafya', questionCount: 16, startNum: 37, endNum: 52 },
      { name: 'Felsefe', questionCount: 14, startNum: 53, endNum: 66 },
      { name: 'Din Kültürü', questionCount: 14, startNum: 67, endNum: 80 },
    ],
  },
];

const cachedBanks: Record<string, Question[]> = {};

export function generateQuestionsForExam(examId: string): Question[] {
  if (cachedBanks[examId]) return cachedBanks[examId];

  let questions: Question[];
  switch (examId) {
    case 'tyt-deneme-1':
      questions = generateTytStandard120();
      break;
    case 'ayt-edeb-tar':
      questions = generateAytEdebiyatTarihBank();
      break;
    case 'odak-karma':
      questions = generateOdakBank();
      break;
    case 'tyt-500':
      questions = generateTyt500Bank();
      break;
    case 'ayt-300':
      questions = generateAyt300Bank();
      break;
    case 'yeni-100':
      questions = generateYeni100Bank();
      break;
    case 'yeni-100-v2':
      questions = generateYeni100V2Bank();
      break;
    case 'dev-tarih-edebiyat':
      questions = generateMegaTarihEdebiyatBank();
      break;
    case 'dev-sayisal':
      questions = generateMegaSayisalBank();
      break;
    case 'dev-turkce-sosyal':
      questions = generateMegaSozelBank();
      break;
    case 'ayt-deneme-1':
    case 'ayt-1':
    default:
      questions = generateAytStandard80();
      break;
  }

  cachedBanks[examId] = questions;
  return questions;
}

export const FORMULAS: FormulaItem[] = [
  {
    subject: 'Matematik',
    title: 'Limit, Türev, İntegral ve Logaritma',
    content:
      'lim(x→0) sin(ax)/sin(bx) = a/b\n(f(g(x)))\' = f\'(g(x)) · g\'(x)\n∫ xⁿ dx = xⁿ⁺¹ / (n + 1) + C\nlog_b(x·y) = log_b(x) + log_b(y)\nsin(2x) = 2·sin(x)·cos(x)',
  },
  {
    subject: 'Geometri',
    title: 'Çokgenler ve Çember',
    content:
      'Düzgün n-gen iç açısı = 180° − 360°/n\nÜçgen alanı = (taban · yükseklik) / 2\nPisagor: a² + b² = c²\nDaire alanı = π·r²',
  },
  {
    subject: 'Fizik',
    title: 'Mekanik, Dalga ve Elektromanyetizma',
    content:
      'F_m = m·v²/r = m·ω²·r\nε = B·v·L   |   r = (m·v)/(q·B)\nΔx = (L·λ)/(d·n)   |   T_yay = 2π·√(m/k)\nE_k(max) = h·f − E₀',
  },
  {
    subject: 'Kimya',
    title: 'Gazlar, Denge, pH ve Elektrokimya',
    content:
      'P·V = n·R·T   |   pH + pOH = 14 (25 °C)\nKc = [Ürünler]^a / [Girenler]^b\nE°_pil = E°_katot − E°_anot\nQ = m·c·ΔT',
  },
  {
    subject: 'Biyoloji',
    title: 'Protein Sentezi ve Fizyoloji',
    content:
      'Başlangıç kodonu: AUG (Metiyonin)\nDurdurma kodonları: UAA, UAG, UGA\nFotosentez: 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂\nAktif taşıma: Az → Çok (ATP harcanır)',
  },
  {
    subject: 'Edebiyat',
    title: 'Dönemler ve İlkler Özeti',
    content:
      'İlk yerli roman: Taaşşuk-ı Talat ve Fitnat\nİlk edebi roman: İntibah\nİlk realist roman: Araba Sevdası\nİlk psikolojik roman: Eylül\nİlk köy romanı: Karabibik',
  },
];
