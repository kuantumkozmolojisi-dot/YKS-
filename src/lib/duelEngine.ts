import { EXAMS, generateQuestionsForExam } from '../data/yksData';
import { Question } from '../data/types';

export type DuelFormat = 'ffa' | 'teams';
export type DuelTeam = 'A' | 'B' | null;
export type DuelRole = 'player' | 'spectator';
export type TeamScoringMode = 'total' | 'average';

export type DuelSubjectScope =
  | 'TARIH'
  | 'EDEB_TARIH'
  | 'TURKCE'
  | 'MATEMATIK'
  | 'FEN'
  | 'SOSYAL'
  | 'KARMA';

export type DuelPresetId =
  | '1v1'
  | '2v1'
  | '2v2'
  | '3v1'
  | '3v2'
  | '3v3'
  | '4v4'
  | 'ffa-custom'
  | 'teams-custom'
  | 'unlimited-ffa'
  | 'unlimited-teams';

export interface DuelConfig {
  presetId: DuelPresetId;
  format: DuelFormat;
  /** null = sınırsız kişi */
  maxPlayers: number | null;
  /** Takımlı modda A takımı kontenjanı (null = sınırsız) */
  teamACap: number | null;
  /** Takımlı modda B takımı kontenjanı (null = sınırsız) */
  teamBCap: number | null;
  /** null = sınırsız soru (host bitirene kadar devam eder) */
  roundCount: number | null;
  roundSeconds: number;
  subjectScope: DuelSubjectScope;
  teamScoringMode: TeamScoringMode;
}

export interface DuelPlayerPresence {
  id: string;
  name: string;
  track: string;
  team: DuelTeam;
  role: DuelRole;
  ready: boolean;
  joinedAt: number;
  isRoomCreator?: boolean;
}

export interface DuelPlayerStats {
  score: number;
  correct: number;
  answered: number;
}

export interface DuelAnswerRecord {
  matchId: string;
  roundIndex: number;
  playerId: string;
  name: string;
  track: string;
  team: DuelTeam;
  option: number;
  isCorrect: boolean;
  timeBonus: number;
  points: number;
  totalScore: number;
  correctCount: number;
  answeredCount: number;
  at: number;
}

export interface DuelScoreRow {
  id: string;
  name: string;
  track: string;
  mode: string;
  score: number;
  correct: number;
  total: number;
  isSolo: boolean;
  date: string;
}

export interface DuelPresetDef {
  id: DuelPresetId;
  label: string;
  shortDesc: string;
  format: DuelFormat;
  maxPlayers: number | null;
  teamACap: number | null;
  teamBCap: number | null;
  recommendedScoring?: TeamScoringMode;
}

export const DUEL_PRESETS: DuelPresetDef[] = [
  {
    id: '1v1',
    label: '1v1',
    shortDesc: 'İki kişilik klasik düello',
    format: 'teams',
    maxPlayers: 2,
    teamACap: 1,
    teamBCap: 1,
    recommendedScoring: 'total',
  },
  {
    id: '2v1',
    label: '2v1',
    shortDesc: 'Asimetrik takım (2’ye 1)',
    format: 'teams',
    maxPlayers: 3,
    teamACap: 2,
    teamBCap: 1,
    recommendedScoring: 'average',
  },
  {
    id: '2v2',
    label: '2v2',
    shortDesc: 'Dört kişilik takım maçı',
    format: 'teams',
    maxPlayers: 4,
    teamACap: 2,
    teamBCap: 2,
    recommendedScoring: 'total',
  },
  {
    id: '3v1',
    label: '3v1',
    shortDesc: 'Üçe karşı tek meydan okuma',
    format: 'teams',
    maxPlayers: 4,
    teamACap: 3,
    teamBCap: 1,
    recommendedScoring: 'average',
  },
  {
    id: '3v2',
    label: '3v2',
    shortDesc: 'Beş kişilik dengeli takım',
    format: 'teams',
    maxPlayers: 5,
    teamACap: 3,
    teamBCap: 2,
    recommendedScoring: 'average',
  },
  {
    id: '3v3',
    label: '3v3',
    shortDesc: 'Altı kişilik takım savaşı',
    format: 'teams',
    maxPlayers: 6,
    teamACap: 3,
    teamBCap: 3,
    recommendedScoring: 'total',
  },
  {
    id: '4v4',
    label: '4v4',
    shortDesc: 'Sekiz kişilik dev takım',
    format: 'teams',
    maxPlayers: 8,
    teamACap: 4,
    teamBCap: 4,
    recommendedScoring: 'total',
  },
  {
    id: 'teams-custom',
    label: 'Özel XvY',
    shortDesc: 'A ve B takım sayısını kendin seç',
    format: 'teams',
    maxPlayers: 6,
    teamACap: 4,
    teamBCap: 2,
    recommendedScoring: 'average',
  },
  {
    id: 'ffa-custom',
    label: 'Herkes Tek (N)',
    shortDesc: 'İstediğin kişi sayısıyla bireysel yarış',
    format: 'ffa',
    maxPlayers: 6,
    teamACap: null,
    teamBCap: null,
  },
  {
    id: 'unlimited-ffa',
    label: 'Sınırsız Bireysel',
    shortDesc: 'Kişi sınırı yok, herkes tek yarışır',
    format: 'ffa',
    maxPlayers: null,
    teamACap: null,
    teamBCap: null,
  },
  {
    id: 'unlimited-teams',
    label: 'Sınırsız Takımlı',
    shortDesc: 'Takımlarda kişi sınırı yok',
    format: 'teams',
    maxPlayers: null,
    teamACap: null,
    teamBCap: null,
    recommendedScoring: 'average',
  },
];

export const SUBJECT_SCOPES: { id: DuelSubjectScope; label: string }[] = [
  { id: 'TARIH', label: 'Tarih' },
  { id: 'EDEB_TARIH', label: 'Edebiyat & Tarih' },
  { id: 'TURKCE', label: 'Türkçe & Paragraf' },
  { id: 'MATEMATIK', label: 'Matematik' },
  { id: 'FEN', label: 'Fen Bilimleri' },
  { id: 'SOSYAL', label: 'Sosyal Bilimler' },
  { id: 'KARMA', label: 'Karma YKS' },
];

export const ROUND_COUNT_OPTIONS: Array<{ value: number | null; label: string }> = [
  { value: 5, label: '5' },
  { value: 10, label: '10' },
  { value: 15, label: '15' },
  { value: 20, label: '20' },
  { value: 30, label: '30' },
  { value: null, label: 'Sınırsız ∞' },
];

export const ROUND_SECONDS_OPTIONS = [10, 15, 20, 30, 45];

export const DEFAULT_DUEL_CONFIG: DuelConfig = {
  presetId: '1v1',
  format: 'teams',
  maxPlayers: 2,
  teamACap: 1,
  teamBCap: 1,
  roundCount: 10,
  roundSeconds: 20,
  subjectScope: 'TARIH',
  teamScoringMode: 'total',
};

export function createConfigFromPreset(
  presetId: DuelPresetId,
  prev?: Partial<DuelConfig>
): DuelConfig {
  const def = DUEL_PRESETS.find((p) => p.id === presetId) || DUEL_PRESETS[0];
  const isAsymmetric =
    def.format === 'teams' &&
    def.teamACap !== null &&
    def.teamBCap !== null &&
    def.teamACap !== def.teamBCap;

  return {
    presetId: def.id,
    format: def.format,
    maxPlayers: def.maxPlayers,
    teamACap: def.teamACap,
    teamBCap: def.teamBCap,
    roundCount: prev?.roundCount !== undefined ? prev.roundCount : 10,
    roundSeconds: prev?.roundSeconds ?? 20,
    subjectScope: prev?.subjectScope ?? 'TARIH',
    teamScoringMode:
      def.recommendedScoring ?? (isAsymmetric ? 'average' : prev?.teamScoringMode ?? 'total'),
  };
}

export function sanitizeRoomCode(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6);
}

export function randomRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function getFormatLabel(config: DuelConfig): string {
  if (config.format === 'ffa') {
    if (config.maxPlayers === null) return 'Sınırsız · Herkes Tek';
    return `${config.maxPlayers} Kişi · Herkes Tek`;
  }
  if (config.teamACap === null && config.teamBCap === null) {
    return 'Sınırsız Takımlı';
  }
  const aLabel = config.teamACap === null ? '∞' : String(config.teamACap);
  const bLabel = config.teamBCap === null ? '∞' : String(config.teamBCap);
  return `${aLabel}v${bLabel} Takımlı`;
}

export function getTotalCapacity(config: DuelConfig): number | null {
  if (config.format === 'ffa') return config.maxPlayers;
  if (config.teamACap === null || config.teamBCap === null) return null;
  return config.teamACap + config.teamBCap;
}

export function matchesSubjectScope(subject: string, scope: DuelSubjectScope): boolean {
  const s = subject.toLocaleLowerCase('tr');
  switch (scope) {
    case 'TARIH':
      return s.includes('tarih');
    case 'EDEB_TARIH':
      return s.includes('edebiyat') || s.includes('tarih');
    case 'TURKCE':
      return s.includes('türkçe') || s.includes('paragraf') || s.includes('edebiyat');
    case 'MATEMATIK':
      return s.includes('matematik');
    case 'FEN':
      return s.includes('fizik') || s.includes('kimya') || s.includes('biyoloji') || s.includes('fen');
    case 'SOSYAL':
      return (
        s.includes('sosyal') ||
        s.includes('tarih') ||
        s.includes('coğrafya') ||
        s.includes('felsefe') ||
        s.includes('din')
      );
    case 'KARMA':
    default:
      return true;
  }
}

const poolCache = new Map<DuelSubjectScope, Question[]>();

/**
 * Produces a strictly deterministic, deduplicated, sorted question pool so
 * every browser in the same room indexes the exact same questions.
 */
export function buildStableQuestionPool(scope: DuelSubjectScope): Question[] {
  const cached = poolCache.get(scope);
  if (cached) return cached;

  const out: Question[] = [];
  const seen = new Set<string>();
  for (const ex of EXAMS) {
    for (const q of generateQuestionsForExam(ex.id)) {
      if (!matchesSubjectScope(q.subject, scope)) continue;
      const key = q.text.trim().slice(0, 80).toLocaleLowerCase('tr');
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(q);
    }
  }

  // Fallback safely if any scope unexpectedly had 0 items
  if (out.length === 0 && scope !== 'KARMA') {
    return buildStableQuestionPool('KARMA');
  }

  out.sort((a, b) => {
    const ka = `${a.subject}|${a.text}`;
    const kb = `${b.subject}|${b.text}`;
    return ka < kb ? -1 : ka > kb ? 1 : 0;
  });

  poolCache.set(scope, out);
  return out;
}

function seededShuffle<T>(arr: T[], seed: number): T[] {
  const copy = [...arr];
  let s = (Math.abs(Math.floor(seed)) || 1) >>> 0;
  const rand = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Deterministic question picker for BOTH fixed matches and truly endless (unlimited) rounds.
 * Each full cycle through the pool uses a derived cycle seed so questions don't repeat
 * until every single question in the pool has been played.
 */
export function getQuestionForRound(
  pool: Question[],
  matchSeed: number,
  roundIndex: number
): Question | null {
  if (!pool.length) return null;
  const safeRound = Math.max(0, Math.floor(roundIndex));
  const cycle = Math.floor(safeRound / pool.length);
  const offset = safeRound % pool.length;
  const cycleSeed = ((matchSeed >>> 0) + Math.imul(cycle + 1, 7919)) >>> 0;
  const shuffled = seededShuffle(pool, cycleSeed);
  return shuffled[offset] ?? pool[offset];
}

export function computeScoreDelta(
  isCorrect: boolean,
  secondsLeft: number,
  roundSeconds: number
): { base: number; timeBonus: number; total: number } {
  if (!isCorrect) return { base: 0, timeBonus: 0, total: 0 };
  const clampedLeft = Math.max(0, Math.min(roundSeconds, secondsLeft));
  const safeTotal = Math.max(1, roundSeconds);
  const timeBonus = Math.round((clampedLeft / safeTotal) * 100);
  return { base: 100, timeBonus, total: 100 + timeBonus };
}

/**
 * Deterministic host election so if the original host disconnects mid-match,
 * the room automatically continues without freezing.
 */
export function electHostId(players: DuelPlayerPresence[]): string | null {
  if (players.length === 0) return null;
  const active = players.filter((p) => p.role === 'player');
  const candidates = active.length > 0 ? active : players;
  const creator = candidates.find((p) => p.isRoomCreator);
  if (creator) return creator.id;
  const sorted = [...candidates].sort((a, b) => {
    if (a.joinedAt !== b.joinedAt) return a.joinedAt - b.joinedAt;
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });
  return sorted[0]?.id ?? null;
}

export function assignRoleAndTeam(
  existingPlayers: DuelPlayerPresence[],
  selfId: string,
  config: DuelConfig,
  preferredTeam?: DuelTeam
): { role: DuelRole; team: DuelTeam; full: boolean; reason?: string } {
  const others = existingPlayers.filter((p) => p.id !== selfId && p.role === 'player');

  if (config.format === 'ffa') {
    const cap = config.maxPlayers;
    if (cap !== null && others.length >= cap) {
      return {
        role: 'spectator',
        team: null,
        full: true,
        reason: `Oda dolu (${cap}/${cap}). İzleyici olarak katıldın.`,
      };
    }
    return { role: 'player', team: null, full: false };
  }

  // Team mode (supports symmetric 1v1, 2v2, asymmetric 2v1, 3v1, 3v2, custom, and unlimited)
  const countA = others.filter((p) => p.team === 'A').length;
  const countB = others.filter((p) => p.team === 'B').length;
  const aOpen = config.teamACap === null || countA < config.teamACap;
  const bOpen = config.teamBCap === null || countB < config.teamBCap;

  if (!aOpen && !bOpen) {
    const totalCap = getTotalCapacity(config);
    return {
      role: 'spectator',
      team: null,
      full: true,
      reason: `Tüm takım kontenjanları dolu (${totalCap ?? countA + countB} kişi). İzleyici olarak katıldın.`,
    };
  }

  if (preferredTeam === 'A' && aOpen) return { role: 'player', team: 'A', full: false };
  if (preferredTeam === 'B' && bOpen) return { role: 'player', team: 'B', full: false };

  if (aOpen && !bOpen) return { role: 'player', team: 'A', full: false };
  if (!aOpen && bOpen) return { role: 'player', team: 'B', full: false };

  // Both open: place on team with fewer players (or lower fill ratio for asymmetric teams)
  if (countA === countB) {
    if (config.teamACap !== null && config.teamBCap !== null) {
      return config.teamACap >= config.teamBCap
        ? { role: 'player', team: 'A', full: false }
        : { role: 'player', team: 'B', full: false };
    }
    return { role: 'player', team: 'A', full: false };
  }
  return countA < countB
    ? { role: 'player', team: 'A', full: false }
    : { role: 'player', team: 'B', full: false };
}

export function canSwitchTeam(
  players: DuelPlayerPresence[],
  playerId: string,
  targetTeam: 'A' | 'B',
  config: DuelConfig
): boolean {
  if (config.format !== 'teams') return false;
  const othersOnTarget = players.filter(
    (p) => p.id !== playerId && p.role === 'player' && p.team === targetTeam
  ).length;
  const cap = targetTeam === 'A' ? config.teamACap : config.teamBCap;
  return cap === null || othersOnTarget < cap;
}

export interface TeamStanding {
  team: 'A' | 'B';
  memberCount: number;
  totalScore: number;
  averageScore: number;
  totalCorrect: number;
  totalAnswered: number;
  displayScore: number;
}

export function computeTeamStandings(
  players: DuelPlayerPresence[],
  scoresByPlayer: Record<string, DuelPlayerStats>,
  scoringMode: TeamScoringMode
): { A: TeamStanding; B: TeamStanding; leader: 'A' | 'B' | 'tie' } {
  const build = (team: 'A' | 'B'): TeamStanding => {
    const members = players.filter((p) => p.role === 'player' && p.team === team);
    const memberCount = members.length;
    let totalScore = 0;
    let totalCorrect = 0;
    let totalAnswered = 0;
    for (const m of members) {
      const st = scoresByPlayer[m.id];
      if (!st) continue;
      totalScore += st.score;
      totalCorrect += st.correct;
      totalAnswered += st.answered;
    }
    const averageScore = memberCount > 0 ? Math.round(totalScore / memberCount) : 0;
    return {
      team,
      memberCount,
      totalScore,
      averageScore,
      totalCorrect,
      totalAnswered,
      displayScore: scoringMode === 'average' ? averageScore : totalScore,
    };
  };

  const A = build('A');
  const B = build('B');
  const leader: 'A' | 'B' | 'tie' =
    A.displayScore > B.displayScore ? 'A' : B.displayScore > A.displayScore ? 'B' : 'tie';
  return { A, B, leader };
}

export interface RankedPlayer {
  player: DuelPlayerPresence;
  score: number;
  correct: number;
  answered: number;
  rank: number;
}

export function computePlayerRankings(
  players: DuelPlayerPresence[],
  scoresByPlayer: Record<string, DuelPlayerStats>
): RankedPlayer[] {
  const active = players.filter((p) => p.role === 'player');
  const rows = active.map((player) => {
    const st = scoresByPlayer[player.id] || { score: 0, correct: 0, answered: 0 };
    return {
      player,
      score: st.score,
      correct: st.correct,
      answered: st.answered,
      rank: 1,
    };
  });

  rows.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.correct !== a.correct) return b.correct - a.correct;
    return a.player.name.localeCompare(b.player.name, 'tr');
  });

  rows.forEach((row, idx) => {
    if (idx > 0 && row.score === rows[idx - 1].score && row.correct === rows[idx - 1].correct) {
      row.rank = rows[idx - 1].rank;
    } else {
      row.rank = idx + 1;
    }
  });
  return rows;
}

/**
 * Idempotent answer recorder: ignores duplicate answers for the same (roundIndex, playerId)
 * or stale matchId packets.
 */
export function reconcileAnswerRecord(
  currentMap: Record<number, Record<string, DuelAnswerRecord>>,
  record: DuelAnswerRecord,
  activeMatchId: string
): Record<number, Record<string, DuelAnswerRecord>> {
  if (!activeMatchId || record.matchId !== activeMatchId) return currentMap;
  const roundMap = currentMap[record.roundIndex] || {};
  if (roundMap[record.playerId]) return currentMap; // Already recorded (idempotent)
  return {
    ...currentMap,
    [record.roundIndex]: {
      ...roundMap,
      [record.playerId]: record,
    },
  };
}

export function validateDuelConfig(cfg: DuelConfig): DuelConfig {
  const roundSeconds = Math.max(5, Math.min(120, Math.round(cfg.roundSeconds || 20)));
  const roundCount =
    cfg.roundCount === null ? null : Math.max(1, Math.min(200, Math.round(cfg.roundCount)));
  if (cfg.format === 'ffa') {
    const maxPlayers =
      cfg.maxPlayers === null ? null : Math.max(2, Math.min(100, Math.round(cfg.maxPlayers)));
    return {
      ...cfg,
      maxPlayers,
      teamACap: null,
      teamBCap: null,
      roundCount,
      roundSeconds,
    };
  }
  const teamACap =
    cfg.teamACap === null ? null : Math.max(1, Math.min(50, Math.round(cfg.teamACap)));
  const teamBCap =
    cfg.teamBCap === null ? null : Math.max(1, Math.min(50, Math.round(cfg.teamBCap)));
  const maxPlayers = teamACap === null || teamBCap === null ? null : teamACap + teamBCap;
  return {
    ...cfg,
    maxPlayers,
    teamACap,
    teamBCap,
    roundCount,
    roundSeconds,
  };
}

export function buildDuelShareUrl(roomCode: string): string {
  if (typeof window === 'undefined') return `?duel=${roomCode}`;
  const url = new URL(window.location.href);
  url.searchParams.set('duel', sanitizeRoomCode(roomCode));
  return url.toString();
}
