import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Clock,
  Copy,
  Crown,
  Eye,
  Infinity as InfinityIcon,
  Link2,
  LogOut,
  Play,
  RotateCcw,
  Shield,
  Shuffle,
  Square,
  Swords,
  Trophy,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { AuthUser } from '../lib/auth';
import { playTone } from '../lib/audio';
import {
  assignRoleAndTeam,
  buildDuelShareUrl,
  buildStableQuestionPool,
  canSwitchTeam,
  computePlayerRankings,
  computeScoreDelta,
  computeTeamStandings,
  createConfigFromPreset,
  DEFAULT_DUEL_CONFIG,
  DUEL_PRESETS,
  DuelAnswerRecord,
  DuelConfig,
  DuelPlayerPresence,
  DuelPlayerStats,
  DuelPresetId,
  DuelRole,
  DuelScoreRow,
  DuelSubjectScope,
  DuelTeam,
  electHostId,
  getFormatLabel,
  getQuestionForRound,
  getTotalCapacity,
  randomRoomCode,
  reconcileAnswerRecord,
  ROUND_COUNT_OPTIONS,
  ROUND_SECONDS_OPTIONS,
  sanitizeRoomCode,
  SUBJECT_SCOPES,
  TeamScoringMode,
  validateDuelConfig,
} from '../lib/duelEngine';

interface LiveArenaProps {
  currentUser: AuthUser | null;
}

const DUEL_BOARD_KEY = 'yks_duel_leaderboard_v1';
const AUTO_ADVANCE_DELAY_MS = 1800;

function readInitialJoinCodeFromUrl(): string {
  if (typeof window === 'undefined') return '';
  try {
    const q = new URLSearchParams(window.location.search).get('duel');
    return q ? sanitizeRoomCode(q) : '';
  } catch {
    return '';
  }
}

export const LiveArena: React.FC<LiveArenaProps> = ({ currentUser }) => {
  const clientIdRef = useRef<string>(`u-${Math.random().toString(36).slice(2, 10)}`);
  const joinedAtRef = useRef<number>(Date.now());
  const connectionEpochRef = useRef<number>(0);

  const displayName =
    currentUser?.fullName?.trim() ||
    (() => {
      try {
        return localStorage.getItem('yks_student_nickname')?.trim() || '';
      } catch {
        return '';
      }
    })() ||
    'YKS Adayı';
  const displayTrack = currentUser?.track || 'SAY';

  // Configuration & Room Info
  const [config, setConfig] = useState<DuelConfig>(DEFAULT_DUEL_CONFIG);
  const [joinCodeInput, setJoinCodeInput] = useState<string>(() => readInitialJoinCodeFromUrl());
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [isRoomCreator, setIsRoomCreator] = useState(false);
  const [connState, setConnState] = useState<'idle' | 'connecting' | 'connected' | 'offline'>('idle');
  const [roomNotice, setRoomNotice] = useState<string | null>(null);
  const [copiedType, setCopiedType] = useState<'code' | 'link' | null>(null);

  // Player self state
  const [myRole, setMyRole] = useState<DuelRole>('player');
  const [myTeam, setMyTeam] = useState<DuelTeam>(null);
  const [myReady, setMyReady] = useState(false);

  // Match State
  const [mode, setMode] = useState<'lobby' | 'playing' | 'finished'>('lobby');
  const [isSolo, setIsSolo] = useState(false);
  const [matchId, setMatchId] = useState<string>('');
  const [matchSeed, setMatchSeed] = useState<number>(101);
  const [roundIndex, setRoundIndex] = useState(0);
  const [roundDeadlineMs, setRoundDeadlineMs] = useState<number>(0);
  const [secondsLeft, setSecondsLeft] = useState(20);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [roundRevealed, setRoundRevealed] = useState(false);
  const [autoAdvanceCountdown, setAutoAdvanceCountdown] = useState<number | null>(null);

  // Real-time Roster & Scores
  const [players, setPlayers] = useState<DuelPlayerPresence[]>([]);
  const [scoresByPlayer, setScoresByPlayer] = useState<Record<string, DuelPlayerStats>>({});
  const [roundAnswers, setRoundAnswers] = useState<Record<number, Record<string, DuelAnswerRecord>>>({});

  // Leaderboard (real local history only, zero bots)
  const [boardFilter, setBoardFilter] = useState<'all' | 'live' | 'solo'>('all');
  const [leaderboard, setLeaderboard] = useState<DuelScoreRow[]>(() => {
    try {
      const raw = localStorage.getItem(DUEL_BOARD_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  // Refs to prevent stale closures inside Realtime callbacks & intervals
  const channelRef = useRef<RealtimeChannel | null>(null);
  const configRef = useRef(config);
  const modeRef = useRef(mode);
  const isSoloRef = useRef(isSolo);
  const isHostRef = useRef(false);
  const myRoleRef = useRef(myRole);
  const myTeamRef = useRef(myTeam);
  const myReadyRef = useRef(myReady);
  const isRoomCreatorRef = useRef(isRoomCreator);
  const matchIdRef = useRef(matchId);
  const matchSeedRef = useRef(matchSeed);
  const roundIndexRef = useRef(roundIndex);
  const roundDeadlineRef = useRef(roundDeadlineMs);
  const playersRef = useRef(players);
  const scoresRef = useRef(scoresByPlayer);
  const roundAnswersRef = useRef(roundAnswers);
  const savedMatchIdRef = useRef<string>('');
  const lastAdvancedRoundRef = useRef<number>(-1);
  const autoAdvanceTimerRef = useRef<number | null>(null);
  const hasTrackedSelfRef = useRef<boolean>(false);
  const hasReceivedInitialConfigRef = useRef<boolean>(false);

  // Keep refs synchronized with latest React state
  useEffect(() => { configRef.current = config; }, [config]);
  useEffect(() => { modeRef.current = mode; }, [mode]);
  useEffect(() => { isSoloRef.current = isSolo; }, [isSolo]);
  useEffect(() => { myRoleRef.current = myRole; }, [myRole]);
  useEffect(() => { myTeamRef.current = myTeam; }, [myTeam]);
  useEffect(() => { myReadyRef.current = myReady; }, [myReady]);
  useEffect(() => { isRoomCreatorRef.current = isRoomCreator; }, [isRoomCreator]);
  useEffect(() => { matchIdRef.current = matchId; }, [matchId]);
  useEffect(() => { matchSeedRef.current = matchSeed; }, [matchSeed]);
  useEffect(() => { roundIndexRef.current = roundIndex; }, [roundIndex]);
  useEffect(() => { roundDeadlineRef.current = roundDeadlineMs; }, [roundDeadlineMs]);
  useEffect(() => { playersRef.current = players; }, [players]);
  useEffect(() => { scoresRef.current = scoresByPlayer; }, [scoresByPlayer]);
  useEffect(() => { roundAnswersRef.current = roundAnswers; }, [roundAnswers]);

  // Deterministic host election (continues automatically if creator leaves)
  const activeHostId = useMemo(() => electHostId(players), [players]);
  const isHost = isSolo || (roomCode !== null && activeHostId === clientIdRef.current) || (roomCode !== null && players.length === 0 && isRoomCreator);
  useEffect(() => { isHostRef.current = isHost; }, [isHost]);

  const questionPool = useMemo(() => buildStableQuestionPool(config.subjectScope), [config.subjectScope]);
  const currentQ = useMemo(
    () => getQuestionForRound(questionPool, matchSeed, roundIndex),
    [questionPool, matchSeed, roundIndex]
  );

  const activePlayers = useMemo(() => players.filter((p) => p.role === 'player'), [players]);
  const spectators = useMemo(() => players.filter((p) => p.role === 'spectator'), [players]);
  const teamAPlayers = useMemo(() => activePlayers.filter((p) => p.team === 'A'), [activePlayers]);
  const teamBPlayers = useMemo(() => activePlayers.filter((p) => p.team === 'B'), [activePlayers]);
  const rankedPlayers = useMemo(
    () => computePlayerRankings(players, scoresByPlayer),
    [players, scoresByPlayer]
  );
  const teamStandings = useMemo(
    () => computeTeamStandings(players, scoresByPlayer, config.teamScoringMode),
    [players, scoresByPlayer, config.teamScoringMode]
  );

  const myStats = scoresByPlayer[clientIdRef.current] || { score: 0, correct: 0, answered: 0 };
  const currentRoundAnswerMap = roundAnswers[roundIndex] || {};
  const answeredActiveCount = useMemo(() => {
    if (isSolo) return pickedOption !== null ? 1 : 0;
    return activePlayers.filter((p) => Boolean(currentRoundAnswerMap[p.id])).length;
  }, [isSolo, pickedOption, activePlayers, currentRoundAnswerMap]);

  const totalCap = getTotalCapacity(config);
  const formatLabel = getFormatLabel(config);

  const clearAutoAdvance = useCallback(() => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    setAutoAdvanceCountdown(null);
  }, []);

  const pushPresence = useCallback(
    async (overrides?: Partial<Pick<DuelPlayerPresence, 'role' | 'team' | 'ready' | 'isRoomCreator'>>) => {
      const ch = channelRef.current;
      if (!ch) return;
      const payload: DuelPlayerPresence = {
        id: clientIdRef.current,
        name: displayName,
        track: displayTrack,
        team: overrides?.team !== undefined ? overrides.team : myTeamRef.current,
        role: overrides?.role ?? myRoleRef.current,
        ready: overrides?.ready ?? myReadyRef.current,
        joinedAt: joinedAtRef.current,
        isRoomCreator: overrides?.isRoomCreator ?? isRoomCreatorRef.current,
      };
      try {
        await ch.track(payload);
      } catch {
        // ignore transient presence errors
      }
    },
    [displayName, displayTrack]
  );

  const broadcastEvent = useCallback((event: string, payload: Record<string, unknown>) => {
    const ch = channelRef.current;
    if (!ch || isSoloRef.current) return;
    ch.send({ type: 'broadcast', event, payload }).catch(() => {});
  }, []);

  const sendFullSync = useCallback(
    (targetId?: string) => {
      if (!channelRef.current || isSoloRef.current) return;
      broadcastEvent('duel:sync_state', {
        targetId: targetId || null,
        config: configRef.current,
        mode: modeRef.current,
        matchId: matchIdRef.current,
        matchSeed: matchSeedRef.current,
        roundIndex: roundIndexRef.current,
        deadlineMs: roundDeadlineRef.current,
        scores: scoresRef.current,
        roundAnswers: roundAnswersRef.current,
        sentAt: Date.now(),
      });
    },
    [broadcastEvent]
  );

  const finishMatchNow = useCallback(() => {
    clearAutoAdvance();
    setMode('finished');
    if (!isSoloRef.current) {
      broadcastEvent('duel:finish', {
        matchId: matchIdRef.current,
        totalRoundsPlayed: roundIndexRef.current + 1,
        scores: scoresRef.current,
      });
    }
  }, [broadcastEvent, clearAutoAdvance]);

  const advanceRound = useCallback(
    (expectedRoundIdx?: number) => {
      const currentIdx = expectedRoundIdx ?? roundIndexRef.current;
      // Idempotency guard: prevent double-firing from timer ticks or duplicate events
      if (lastAdvancedRoundRef.current >= currentIdx) return;
      if (modeRef.current !== 'playing') return;

      const cfg = configRef.current;
      const isLastFixedRound = cfg.roundCount !== null && currentIdx + 1 >= cfg.roundCount;
      lastAdvancedRoundRef.current = currentIdx;
      clearAutoAdvance();

      if (isLastFixedRound) {
        finishMatchNow();
        return;
      }

      const nextIdx = currentIdx + 1;
      const nextDeadline = Date.now() + cfg.roundSeconds * 1000;
      setRoundIndex(nextIdx);
      setPickedOption(null);
      setRoundRevealed(false);
      setRoundDeadlineMs(nextDeadline);
      setSecondsLeft(cfg.roundSeconds);

      if (!isSoloRef.current) {
        broadcastEvent('duel:next', {
          matchId: matchIdRef.current,
          roundIndex: nextIdx,
          deadlineMs: nextDeadline,
        });
      }
    },
    [broadcastEvent, clearAutoAdvance, finishMatchNow]
  );

  const scheduleAutoAdvance = useCallback(
    (forRound: number) => {
      if (autoAdvanceTimerRef.current !== null) return;
      if (lastAdvancedRoundRef.current >= forRound) return;
      setAutoAdvanceCountdown(Math.ceil(AUTO_ADVANCE_DELAY_MS / 1000));
      autoAdvanceTimerRef.current = window.setTimeout(() => {
        autoAdvanceTimerRef.current = null;
        setAutoAdvanceCountdown(null);
        if (modeRef.current === 'playing' && roundIndexRef.current === forRound) {
          if (isSoloRef.current || isHostRef.current) {
            advanceRound(forRound);
          }
        }
      }, AUTO_ADVANCE_DELAY_MS);
    },
    [advanceRound]
  );

  const leaveRoom = useCallback(() => {
    connectionEpochRef.current += 1;
    clearAutoAdvance();
    if (channelRef.current && supabase) {
      supabase.removeChannel(channelRef.current).catch(() => {});
      channelRef.current = null;
    }
    hasTrackedSelfRef.current = false;
    hasReceivedInitialConfigRef.current = false;
    setRoomCode(null);
    setConnState('idle');
    setIsRoomCreator(false);
    setIsSolo(false);
    setMode('lobby');
    setRoomNotice(null);
    setPlayers([]);
    setScoresByPlayer({});
    setRoundAnswers({});
    setPickedOption(null);
    setRoundRevealed(false);
    setRoundIndex(0);
    setMyRole('player');
    setMyTeam(null);
    setMyReady(false);
    setMatchId('');
    lastAdvancedRoundRef.current = -1;
  }, [clearAutoAdvance]);

  useEffect(() => {
    return () => {
      clearAutoAdvance();
      if (channelRef.current && supabase) {
        supabase.removeChannel(channelRef.current).catch(() => {});
      }
    };
  }, [clearAutoAdvance]);

  // Apply config change (host broadcasts immediately to everyone in lobby)
  const updateConfig = useCallback(
    (updater: (prev: DuelConfig) => DuelConfig) => {
      setConfig((prev) => {
        const next = validateDuelConfig(updater(prev));
        configRef.current = next;
        if (roomCode && !isSoloRef.current && isHostRef.current) {
          broadcastEvent('duel:config', { config: next });
        }
        return next;
      });
    },
    [broadcastEvent, roomCode]
  );

  // Re-evaluate my team slot cleanly when host changes format / capacities in lobby
  useEffect(() => {
    if (!roomCode || isSolo || mode !== 'lobby' || !hasTrackedSelfRef.current) return;
    if (config.format === 'ffa' && myTeam !== null) {
      setMyTeam(null);
      myTeamRef.current = null;
      pushPresence({ team: null, role: 'player' });
    } else if (config.format === 'teams' && myRole === 'player' && myTeam === null) {
      const assign = assignRoleAndTeam(playersRef.current, clientIdRef.current, config);
      setMyTeam(assign.team);
      setMyRole(assign.role);
      myTeamRef.current = assign.team;
      myRoleRef.current = assign.role;
      pushPresence({ team: assign.team, role: assign.role });
    }
  }, [config, roomCode, isSolo, mode, myTeam, myRole, pushPresence]);

  const parsePresenceList = useCallback((channel: RealtimeChannel): DuelPlayerPresence[] => {
    const rawState = channel.presenceState<Partial<DuelPlayerPresence>>();
    const list: DuelPlayerPresence[] = [];
    for (const [id, metas] of Object.entries(rawState)) {
      const m = metas?.[metas.length - 1] || metas?.[0];
      if (!m) continue;
      list.push({
        id,
        name: m.name || 'YKS Adayı',
        track: m.track || 'SAY',
        team: m.team === 'A' || m.team === 'B' ? m.team : null,
        role: m.role === 'spectator' ? 'spectator' : 'player',
        ready: Boolean(m.ready),
        joinedAt: Number(m.joinedAt) || Date.now(),
        isRoomCreator: Boolean(m.isRoomCreator),
      });
    }
    list.sort((a, b) => a.joinedAt - b.joinedAt);
    return list;
  }, []);

  const connectRoom = useCallback(
    (rawCode: string, creatorFlag: boolean) => {
      const clean = sanitizeRoomCode(rawCode);
      if (clean.length < 4) return;
      if (!isSupabaseConfigured || !supabase) {
        setConnState('offline');
        setRoomNotice('Canlı bağlantı kurulamadı. İnternetini kontrol et veya Solo hız pratiğini dene.');
        return;
      }

      const epoch = ++connectionEpochRef.current;
      clearAutoAdvance();
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current).catch(() => {});
        channelRef.current = null;
      }

      joinedAtRef.current = Date.now();
      hasTrackedSelfRef.current = false;
      hasReceivedInitialConfigRef.current = creatorFlag;
      setRoomCode(clean);
      setIsRoomCreator(creatorFlag);
      isRoomCreatorRef.current = creatorFlag;
      setIsSolo(false);
      isSoloRef.current = false;
      setConnState('connecting');
      setRoomNotice(null);
      setMode('lobby');
      setPlayers([]);
      setScoresByPlayer({});
      setRoundAnswers({});
      setPickedOption(null);
      setRoundRevealed(false);
      setMyReady(false);
      myReadyRef.current = false;
      lastAdvancedRoundRef.current = -1;

      const channel = supabase.channel(`yks-duel-${clean}`, {
        config: {
          presence: { key: clientIdRef.current },
          broadcast: { self: false },
        },
      });

      channel
        .on('presence', { event: 'sync' }, () => {
          if (epoch !== connectionEpochRef.current) return;
          const list = parsePresenceList(channel);
          setPlayers(list);
          playersRef.current = list;

          // Wait to finalize a joiner's slot until host's authoritative config arrives,
          // so rooms set to 2v1, 4v4, or unlimited never falsely trigger the default 1v1 cap.
          if (!hasTrackedSelfRef.current && (creatorFlag || hasReceivedInitialConfigRef.current)) {
            const cfg = configRef.current;
            const assign = creatorFlag
              ? {
                  role: 'player' as DuelRole,
                  team: (cfg.format === 'teams' ? 'A' : null) as DuelTeam,
                  full: false,
                  reason: undefined,
                }
              : assignRoleAndTeam(list, clientIdRef.current, cfg);
            hasTrackedSelfRef.current = true;
            setMyRole(assign.role);
            setMyTeam(assign.team);
            myRoleRef.current = assign.role;
            myTeamRef.current = assign.team;
            if (assign.full && assign.reason) setRoomNotice(assign.reason);
            else setRoomNotice(null);
            channel
              .track({
                id: clientIdRef.current,
                name: displayName,
                track: displayTrack,
                team: assign.team,
                role: assign.role,
                ready: false,
                joinedAt: joinedAtRef.current,
                isRoomCreator: creatorFlag,
              })
              .catch(() => {});
          }
        })
        .on('presence', { event: 'join' }, () => {
          if (epoch !== connectionEpochRef.current) return;
          // Host automatically shares latest room settings / live match state to newcomers
          if (isHostRef.current) {
            window.setTimeout(() => {
              if (epoch === connectionEpochRef.current && isHostRef.current) {
                sendFullSync();
              }
            }, 250);
          }
        })
        .on('broadcast', { event: 'duel:sync_request' }, ({ payload }) => {
          if (epoch !== connectionEpochRef.current) return;
          if (isHostRef.current) {
            sendFullSync(payload?.fromId);
          }
        })
        .on('broadcast', { event: 'duel:config' }, ({ payload }) => {
          if (epoch !== connectionEpochRef.current || !payload?.config) return;
          const validated = validateDuelConfig(payload.config as DuelConfig);
          hasReceivedInitialConfigRef.current = true;
          setConfig(validated);
          configRef.current = validated;
        })
        .on('broadcast', { event: 'duel:sync_state' }, ({ payload }) => {
          if (epoch !== connectionEpochRef.current || !payload) return;
          if (payload.targetId && payload.targetId !== clientIdRef.current) return;
          const isFirstConfigSync = !hasReceivedInitialConfigRef.current;
          if (payload.config) {
            const validated = validateDuelConfig(payload.config as DuelConfig);
            hasReceivedInitialConfigRef.current = true;
            setConfig(validated);
            configRef.current = validated;
          }
          // Assign (or re-verify) slot once authoritative host config arrives
          if (!creatorFlag && modeRef.current === 'lobby' && payload.config) {
            const validated = validateDuelConfig(payload.config as DuelConfig);
            const others = playersRef.current.filter((p) => p.id !== clientIdRef.current && p.role === 'player');
            const needTeam = validated.format === 'teams' && myRoleRef.current === 'player' && myTeamRef.current === null;
            const overCap =
              (validated.format === 'ffa' &&
                validated.maxPlayers !== null &&
                myRoleRef.current === 'player' &&
                others.length >= validated.maxPlayers) ||
              (validated.format === 'teams' &&
                myRoleRef.current === 'player' &&
                myTeamRef.current !== null &&
                !canSwitchTeam(playersRef.current, clientIdRef.current, myTeamRef.current, validated));

            if (isFirstConfigSync || !hasTrackedSelfRef.current || needTeam || overCap) {
              const assign = assignRoleAndTeam(playersRef.current, clientIdRef.current, validated);
              hasTrackedSelfRef.current = true;
              setMyRole(assign.role);
              setMyTeam(assign.team);
              myRoleRef.current = assign.role;
              myTeamRef.current = assign.team;
              if (assign.full && assign.reason) setRoomNotice(assign.reason);
              else setRoomNotice(null);
              channel
                .track({
                  id: clientIdRef.current,
                  name: displayName,
                  track: displayTrack,
                  team: assign.team,
                  role: assign.role,
                  ready: myReadyRef.current,
                  joinedAt: joinedAtRef.current,
                  isRoomCreator: false,
                })
                .catch(() => {});
            }
          }

          if (payload.mode === 'playing' && payload.matchId && payload.matchId !== matchIdRef.current) {
            const mId = String(payload.matchId);
            setMatchId(mId);
            matchIdRef.current = mId;
            setMatchSeed(Number(payload.matchSeed) || 101);
            setRoundIndex(Number(payload.roundIndex) || 0);
            roundIndexRef.current = Number(payload.roundIndex) || 0;
            const dl = Number(payload.deadlineMs) || Date.now() + configRef.current.roundSeconds * 1000;
            setRoundDeadlineMs(dl);
            roundDeadlineRef.current = dl;
            setScoresByPlayer((payload.scores as Record<string, DuelPlayerStats>) || {});
            setRoundAnswers((payload.roundAnswers as Record<number, Record<string, DuelAnswerRecord>>) || {});
            setPickedOption(null);
            setRoundRevealed(false);
            lastAdvancedRoundRef.current = (Number(payload.roundIndex) || 0) - 1;
            setMode('playing');
          }
        })
        .on('broadcast', { event: 'duel:team_assign' }, ({ payload }) => {
          if (epoch !== connectionEpochRef.current || !payload) return;
          if (payload.playerId !== clientIdRef.current) return;
          const nextTeam: DuelTeam = payload.team === 'A' || payload.team === 'B' ? payload.team : null;
          setMyTeam(nextTeam);
          myTeamRef.current = nextTeam;
          setMyRole('player');
          myRoleRef.current = 'player';
          channel
            .track({
              id: clientIdRef.current,
              name: displayName,
              track: displayTrack,
              team: nextTeam,
              role: 'player',
              ready: myReadyRef.current,
              joinedAt: joinedAtRef.current,
              isRoomCreator: creatorFlag,
            })
            .catch(() => {});
        })
        .on('broadcast', { event: 'duel:start' }, ({ payload }) => {
          if (epoch !== connectionEpochRef.current || !payload) return;
          clearAutoAdvance();
          const nextCfg = payload.config
            ? validateDuelConfig(payload.config as DuelConfig)
            : configRef.current;
          const mId = String(payload.matchId || `m-${Date.now()}`);
          setConfig(nextCfg);
          configRef.current = nextCfg;
          setMatchId(mId);
          matchIdRef.current = mId;
          setMatchSeed(Number(payload.seed) || 101);
          setRoundIndex(0);
          roundIndexRef.current = 0;
          lastAdvancedRoundRef.current = -1;
          setScoresByPlayer({});
          scoresRef.current = {};
          setRoundAnswers({});
          roundAnswersRef.current = {};
          setPickedOption(null);
          setRoundRevealed(false);
          const dl = Number(payload.deadlineMs) || Date.now() + nextCfg.roundSeconds * 1000;
          setRoundDeadlineMs(dl);
          roundDeadlineRef.current = dl;
          setSecondsLeft(nextCfg.roundSeconds);
          setMode('playing');
          playTone('alert');
        })
        .on('broadcast', { event: 'duel:answer' }, ({ payload }) => {
          if (epoch !== connectionEpochRef.current || !payload) return;
          const rec = payload as DuelAnswerRecord;
          if (!rec.matchId || rec.matchId !== matchIdRef.current) return;
          setRoundAnswers((prev) => {
            const next = reconcileAnswerRecord(prev, rec, matchIdRef.current);
            roundAnswersRef.current = next;
            return next;
          });
          setScoresByPlayer((prev) => {
            const prevStats = prev[rec.playerId] || { score: 0, correct: 0, answered: 0 };
            const next = {
              ...prev,
              [rec.playerId]: {
                score: Math.max(prevStats.score, Number(rec.totalScore) || 0),
                correct: Math.max(prevStats.correct, Number(rec.correctCount) || 0),
                answered: Math.max(prevStats.answered, Number(rec.answeredCount) || 0),
              },
            };
            scoresRef.current = next;
            return next;
          });
        })
        .on('broadcast', { event: 'duel:next' }, ({ payload }) => {
          if (epoch !== connectionEpochRef.current || !payload) return;
          if (payload.matchId && payload.matchId !== matchIdRef.current) return;
          const nextIdx = Number(payload.roundIndex);
          if (!Number.isFinite(nextIdx) || nextIdx <= roundIndexRef.current) return;
          clearAutoAdvance();
          lastAdvancedRoundRef.current = nextIdx - 1;
          setRoundIndex(nextIdx);
          roundIndexRef.current = nextIdx;
          setPickedOption(null);
          setRoundRevealed(false);
          const dl = Number(payload.deadlineMs) || Date.now() + configRef.current.roundSeconds * 1000;
          setRoundDeadlineMs(dl);
          roundDeadlineRef.current = dl;
          setSecondsLeft(configRef.current.roundSeconds);
        })
        .on('broadcast', { event: 'duel:finish' }, ({ payload }) => {
          if (epoch !== connectionEpochRef.current) return;
          if (payload?.matchId && payload.matchId !== matchIdRef.current) return;
          clearAutoAdvance();
          if (payload?.scores) {
            setScoresByPlayer((prev) => ({
              ...prev,
              ...(payload.scores as Record<string, DuelPlayerStats>),
            }));
          }
          setMode('finished');
        })
        .on('broadcast', { event: 'duel:return_lobby' }, () => {
          if (epoch !== connectionEpochRef.current) return;
          clearAutoAdvance();
          setMode('lobby');
          setPickedOption(null);
          setRoundRevealed(false);
          setMyReady(false);
          myReadyRef.current = false;
          pushPresence({ ready: false });
        });

      channel.subscribe(async (status) => {
        if (epoch !== connectionEpochRef.current) return;
        if (status === 'SUBSCRIBED') {
          setConnState('connected');
          // Wait briefly for initial presence state before locking slot, unless creator
          if (creatorFlag) {
            const initTeam: DuelTeam = configRef.current.format === 'teams' ? 'A' : null;
            hasTrackedSelfRef.current = true;
            setMyRole('player');
            setMyTeam(initTeam);
            myRoleRef.current = 'player';
            myTeamRef.current = initTeam;
            await channel.track({
              id: clientIdRef.current,
              name: displayName,
              track: displayTrack,
              team: initTeam,
              role: 'player',
              ready: false,
              joinedAt: joinedAtRef.current,
              isRoomCreator: true,
            });
          } else {
            channel
              .send({
                type: 'broadcast',
                event: 'duel:sync_request',
                payload: { fromId: clientIdRef.current },
              })
              .catch(() => {});
            // Safety fallback: if no host responds within 1.5s (e.g., creator refreshed),
            // finalize slot using current config so the user is never stuck waiting.
            window.setTimeout(() => {
              if (epoch !== connectionEpochRef.current || hasTrackedSelfRef.current) return;
              hasReceivedInitialConfigRef.current = true;
              const assign = assignRoleAndTeam(playersRef.current, clientIdRef.current, configRef.current);
              hasTrackedSelfRef.current = true;
              setMyRole(assign.role);
              setMyTeam(assign.team);
              myRoleRef.current = assign.role;
              myTeamRef.current = assign.team;
              if (assign.full && assign.reason) setRoomNotice(assign.reason);
              channel
                .track({
                  id: clientIdRef.current,
                  name: displayName,
                  track: displayTrack,
                  team: assign.team,
                  role: assign.role,
                  ready: false,
                  joinedAt: joinedAtRef.current,
                  isRoomCreator: false,
                })
                .catch(() => {});
            }, 1500);
          }
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setConnState('offline');
          setRoomNotice('Oda bağlantısında sorun oluştu. Yeniden bağlanmayı dene.');
        }
      });

      channelRef.current = channel;
    },
    [clearAutoAdvance, displayName, displayTrack, parsePresenceList, pushPresence, sendFullSync]
  );

  // Switch my team cleanly
  const handleSwitchMyTeam = (target: 'A' | 'B') => {
    if (config.format !== 'teams') return;
    if (myRole === 'player' && myTeam === target) return;
    if (!canSwitchTeam(players, clientIdRef.current, target, config)) {
      setRoomNotice(`Takım ${target} kontenjanı dolu.`);
      return;
    }
    setRoomNotice(null);
    setMyRole('player');
    setMyTeam(target);
    myRoleRef.current = 'player';
    myTeamRef.current = target;
    pushPresence({ role: 'player', team: target });
  };

  // Switch between player and spectator
  const handleToggleSpectator = () => {
    if (myRole === 'player') {
      setMyRole('spectator');
      setMyTeam(null);
      setMyReady(false);
      myRoleRef.current = 'spectator';
      myTeamRef.current = null;
      myReadyRef.current = false;
      pushPresence({ role: 'spectator', team: null, ready: false });
      return;
    }
    const assign = assignRoleAndTeam(players, clientIdRef.current, config);
    if (assign.full) {
      setRoomNotice(assign.reason || 'Oda dolu, şu an oyuncu olunamıyor.');
      return;
    }
    setRoomNotice(null);
    setMyRole('player');
    setMyTeam(assign.team);
    myRoleRef.current = 'player';
    myTeamRef.current = assign.team;
    pushPresence({ role: 'player', team: assign.team });
  };

  const handleToggleReady = () => {
    const next = !myReady;
    setMyReady(next);
    myReadyRef.current = next;
    pushPresence({ ready: next });
  };

  // Host: move another player between A and B teams
  const handleHostMovePlayer = (player: DuelPlayerPresence, targetTeam: 'A' | 'B') => {
    if (!isHost || config.format !== 'teams') return;
    if (!canSwitchTeam(players, player.id, targetTeam, config)) {
      setRoomNotice(`Takım ${targetTeam} kontenjanı dolu.`);
      return;
    }
    setRoomNotice(null);
    if (player.id === clientIdRef.current) {
      handleSwitchMyTeam(targetTeam);
    } else {
      broadcastEvent('duel:team_assign', { playerId: player.id, team: targetTeam });
    }
  };

  // Host: auto-balance players respecting Team A & Team B quotas
  const handleAutoBalanceTeams = () => {
    if (!isHost || config.format !== 'teams') return;
    const pool = [...activePlayers].sort((a, b) => a.joinedAt - b.joinedAt);
    const assignedA: string[] = [];
    const assignedB: string[] = [];
    const capA = config.teamACap ?? Number.POSITIVE_INFINITY;
    const capB = config.teamBCap ?? Number.POSITIVE_INFINITY;

    for (const p of pool) {
      const aRatio = assignedA.length / (capA === Number.POSITIVE_INFINITY ? Math.max(1, pool.length) : capA);
      const bRatio = assignedB.length / (capB === Number.POSITIVE_INFINITY ? Math.max(1, pool.length) : capB);
      let target: 'A' | 'B' | null = null;
      if (assignedA.length < capA && assignedB.length < capB) {
        target = aRatio <= bRatio ? 'A' : 'B';
      } else if (assignedA.length < capA) {
        target = 'A';
      } else if (assignedB.length < capB) {
        target = 'B';
      }
      if (!target) continue;
      if (target === 'A') assignedA.push(p.id);
      else assignedB.push(p.id);
      if (p.id === clientIdRef.current) {
        setMyTeam(target);
        myTeamRef.current = target;
        pushPresence({ team: target, role: 'player' });
      } else {
        broadcastEvent('duel:team_assign', { playerId: p.id, team: target });
      }
    }
    setRoomNotice('Takımlar dengelendi.');
  };

  const startDuelMatch = () => {
    clearAutoAdvance();
    const seed = Math.floor(Math.random() * 1000000) + 17;
    const mId = `match-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const dl = Date.now() + config.roundSeconds * 1000;
    setMatchId(mId);
    matchIdRef.current = mId;
    setMatchSeed(seed);
    matchSeedRef.current = seed;
    setRoundIndex(0);
    roundIndexRef.current = 0;
    lastAdvancedRoundRef.current = -1;
    setScoresByPlayer({});
    scoresRef.current = {};
    setRoundAnswers({});
    roundAnswersRef.current = {};
    setPickedOption(null);
    setRoundRevealed(false);
    setRoundDeadlineMs(dl);
    roundDeadlineRef.current = dl;
    setSecondsLeft(config.roundSeconds);
    setMode('playing');
    setRoomNotice(null);
    playTone('alert');

    if (!isSolo) {
      broadcastEvent('duel:start', {
        matchId: mId,
        seed,
        config: configRef.current,
        deadlineMs: dl,
      });
    }
  };

  const startSoloPractice = () => {
    leaveRoom();
    setIsSolo(true);
    isSoloRef.current = true;
    const seed = Math.floor(Math.random() * 1000000) + 29;
    const mId = `solo-${Date.now()}`;
    const dl = Date.now() + config.roundSeconds * 1000;
    setMatchId(mId);
    matchIdRef.current = mId;
    setMatchSeed(seed);
    setRoundIndex(0);
    roundIndexRef.current = 0;
    lastAdvancedRoundRef.current = -1;
    setScoresByPlayer({});
    scoresRef.current = {};
    setRoundAnswers({});
    roundAnswersRef.current = {};
    setPickedOption(null);
    setRoundRevealed(false);
    setRoundDeadlineMs(dl);
    roundDeadlineRef.current = dl;
    setSecondsLeft(config.roundSeconds);
    setMode('playing');
    playTone('alert');
  };

  const handleReturnToLobby = () => {
    clearAutoAdvance();
    setMode('lobby');
    setPickedOption(null);
    setRoundRevealed(false);
    setMyReady(false);
    myReadyRef.current = false;
    pushPresence({ ready: false });
    if (isHost && !isSolo) {
      broadcastEvent('duel:return_lobby', {});
    }
  };

  // Wall-clock round countdown + visibilitychange sync
  useEffect(() => {
    if (mode !== 'playing' || !roundDeadlineMs) return;
    const tick = () => {
      const rem = Math.max(0, Math.ceil((roundDeadlineMs - Date.now()) / 1000));
      setSecondsLeft(rem);
      if (rem === 0) {
        setRoundRevealed(true);
        if (isSoloRef.current || isHostRef.current) {
          scheduleAutoAdvance(roundIndexRef.current);
        }
      }
    };
    tick();
    const interval = window.setInterval(tick, 250);
    const onVis = () => {
      if (document.visibilityState === 'visible') tick();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [mode, roundDeadlineMs, roundIndex, scheduleAutoAdvance]);

  // Auto-advance early when ALL active players have answered the current round
  useEffect(() => {
    if (mode !== 'playing' || isSolo || !isHost) return;
    if (activePlayers.length === 0) return;
    const map = roundAnswers[roundIndex] || {};
    const allAnswered = activePlayers.every((p) => Boolean(map[p.id]));
    if (allAnswered) {
      setRoundRevealed(true);
      scheduleAutoAdvance(roundIndex);
    }
  }, [mode, isSolo, isHost, activePlayers, roundAnswers, roundIndex, scheduleAutoAdvance]);

  // Save finished real match ONCE per matchId (skip spectators)
  useEffect(() => {
    if (mode !== 'finished' || !matchId || savedMatchIdRef.current === matchId) return;
    if (!isSolo && myRole !== 'player') return;
    savedMatchIdRef.current = matchId;

    const myFinal = scoresByPlayer[clientIdRef.current] || { score: 0, correct: 0, answered: 0 };
    const totalQuestionsPlayed =
      config.roundCount !== null ? config.roundCount : Math.max(myFinal.answered, roundIndex + 1);
    const modeLabel = isSolo
      ? config.roundCount === null
        ? 'Solo · Sınırsız'
        : 'Solo Hız Pratiği'
      : getFormatLabel(config);

    const entry: DuelScoreRow = {
      id: matchId,
      name: displayName,
      track: displayTrack,
      mode: modeLabel,
      score: myFinal.score,
      correct: myFinal.correct,
      total: totalQuestionsPlayed,
      isSolo,
      date: new Date().toISOString(),
    };
    setLeaderboard((prev) => {
      const next = [entry, ...prev.filter((r) => r.id !== entry.id)]
        .sort((a, b) => b.score - a.score)
        .slice(0, 30);
      try {
        localStorage.setItem(DUEL_BOARD_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
    playTone('complete');
  }, [mode, matchId, isSolo, myRole, scoresByPlayer, config, roundIndex, displayName, displayTrack]);

  const handleAnswer = (optIdx: number) => {
    if (pickedOption !== null || !currentQ || mode !== 'playing') return;
    if (!isSolo && myRole === 'spectator') return;

    setPickedOption(optIdx);
    const isCorrect = optIdx === currentQ.correctAnswer;
    const { timeBonus, total: points } = computeScoreDelta(isCorrect, secondsLeft, config.roundSeconds);

    const prevStats = scoresRef.current[clientIdRef.current] || { score: 0, correct: 0, answered: 0 };
    const nextStats: DuelPlayerStats = {
      score: prevStats.score + points,
      correct: prevStats.correct + (isCorrect ? 1 : 0),
      answered: prevStats.answered + 1,
    };

    if (isCorrect) playTone('ok');
    else playTone('wrong');

    const record: DuelAnswerRecord = {
      matchId: matchIdRef.current,
      roundIndex: roundIndexRef.current,
      playerId: clientIdRef.current,
      name: displayName,
      track: displayTrack,
      team: myTeamRef.current,
      option: optIdx,
      isCorrect,
      timeBonus,
      points,
      totalScore: nextStats.score,
      correctCount: nextStats.correct,
      answeredCount: nextStats.answered,
      at: Date.now(),
    };

    setScoresByPlayer((prev) => {
      const next = { ...prev, [clientIdRef.current]: nextStats };
      scoresRef.current = next;
      return next;
    });
    setRoundAnswers((prev) => {
      const next = reconcileAnswerRecord(prev, record, matchIdRef.current);
      roundAnswersRef.current = next;
      return next;
    });

    if (!isSolo) {
      broadcastEvent('duel:answer', record as unknown as Record<string, unknown>);
    } else {
      setRoundRevealed(true);
      scheduleAutoAdvance(roundIndexRef.current);
    }
  };

  const copyValue = (type: 'code' | 'link') => {
    if (!roomCode) return;
    const value = type === 'code' ? roomCode : buildDuelShareUrl(roomCode);
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedType(type);
    window.setTimeout(() => setCopiedType(null), 1800);
  };

  const filteredLeaderboard = useMemo(() => {
    if (boardFilter === 'live') return leaderboard.filter((r) => !r.isSolo);
    if (boardFilter === 'solo') return leaderboard.filter((r) => r.isSolo);
    return leaderboard;
  }, [leaderboard, boardFilter]);

  const canEditLobbySettings = !roomCode || isHost;

  const renderConfigPanel = (compact = false) => (
    <div className={compact ? 'space-y-4' : 'space-y-5'}>
      {/* Format Presets */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-stone-600 dark:text-slate-300 block">
          Yarışma Formatı (1v1, 2v1, Özel veya Sınırsız)
        </label>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
          {DUEL_PRESETS.map((preset) => {
            const active = config.presetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                disabled={!canEditLobbySettings}
                onClick={() => updateConfig((prev) => createConfigFromPreset(preset.id as DuelPresetId, prev))}
                title={preset.shortDesc}
                className={`px-2.5 py-2 rounded-lg border text-xs font-semibold transition-colors disabled:opacity-50 text-center ${
                  active
                    ? 'bg-stone-900 dark:bg-[#d99b38] border-stone-900 dark:border-[#d99b38] text-white dark:text-[#090c12]'
                    : 'bg-stone-50 dark:bg-[#0c1018] border-stone-200 dark:border-[#1f293b] text-stone-700 dark:text-slate-300 hover:border-[#d99b38]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
        <p className="text-[11px] text-stone-500 dark:text-slate-400">
          Seçili mod: <strong className="text-stone-800 dark:text-[#f5b951]">{formatLabel}</strong>
          {' · '}
          {DUEL_PRESETS.find((p) => p.id === config.presetId)?.shortDesc}
        </p>
      </div>

      {/* Custom XvY or N Players Controls */}
      {(config.presetId === 'teams-custom' || config.presetId === 'ffa-custom') && (
        <div className="surface-inset rounded-xl p-4 flex flex-wrap items-center gap-4">
          {config.format === 'teams' ? (
            <>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-amber-700 dark:text-[#f5b951]">A Takımı</span>
                <input
                  type="number"
                  min={1}
                  max={50}
                  disabled={!canEditLobbySettings}
                  value={config.teamACap ?? 1}
                  onChange={(e) => {
                    const a = Math.max(1, Math.min(50, Number(e.target.value) || 1));
                    updateConfig((prev) => ({
                      ...prev,
                      teamACap: a,
                      maxPlayers: a + (prev.teamBCap ?? 1),
                    }));
                  }}
                  className="w-16 rounded-md border border-stone-300 dark:border-[#243044] bg-white dark:bg-[#090c12] px-2 py-1 text-center font-mono text-sm font-bold text-stone-900 dark:text-white"
                />
              </div>
              <span className="text-xs font-bold text-stone-400">VS</span>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-sky-700 dark:text-sky-400">B Takımı</span>
                <input
                  type="number"
                  min={1}
                  max={50}
                  disabled={!canEditLobbySettings}
                  value={config.teamBCap ?? 1}
                  onChange={(e) => {
                    const b = Math.max(1, Math.min(50, Number(e.target.value) || 1));
                    updateConfig((prev) => ({
                      ...prev,
                      teamBCap: b,
                      maxPlayers: (prev.teamACap ?? 1) + b,
                    }));
                  }}
                  className="w-16 rounded-md border border-stone-300 dark:border-[#243044] bg-white dark:bg-[#090c12] px-2 py-1 text-center font-mono text-sm font-bold text-stone-900 dark:text-white"
                />
              </div>
              <span className="text-[11px] text-stone-500 dark:text-slate-400">
                Toplam {(config.teamACap ?? 1) + (config.teamBCap ?? 1)} oyuncu (örn. 4v2, 5v1, 10v10)
              </span>
            </>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-semibold text-stone-700 dark:text-slate-300">
                Maksimum Oyuncu Sayısı:
              </span>
              <input
                type="number"
                min={2}
                max={100}
                disabled={!canEditLobbySettings}
                value={config.maxPlayers ?? 6}
                onChange={(e) => {
                  const n = Math.max(2, Math.min(100, Number(e.target.value) || 2));
                  updateConfig((prev) => ({ ...prev, maxPlayers: n }));
                }}
                className="w-20 rounded-md border border-stone-300 dark:border-[#243044] bg-white dark:bg-[#090c12] px-2 py-1 text-center font-mono text-sm font-bold text-stone-900 dark:text-white"
              />
              <span className="text-[11px] text-stone-500 dark:text-slate-400">
                2–100 arası istediğin kişi sayısını gir.
              </span>
            </div>
          )}
        </div>
      )}

      {/* Subject Scope */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label className="text-xs font-semibold text-stone-600 dark:text-slate-300">
            Ders Havuzu
          </label>
          <span className="text-[11px] font-mono text-stone-500 dark:text-slate-400 tabular-nums">
            {questionPool.length} özgün soru
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SUBJECT_SCOPES.map((s) => {
            const active = config.subjectScope === s.id;
            return (
              <button
                key={s.id}
                type="button"
                disabled={!canEditLobbySettings}
                onClick={() => updateConfig((prev) => ({ ...prev, subjectScope: s.id as DuelSubjectScope }))}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors disabled:opacity-50 ${
                  active
                    ? 'bg-stone-900 dark:bg-[#f5b951]/20 border-stone-900 dark:border-[#d99b38] text-white dark:text-[#f5b951]'
                    : 'bg-stone-50 dark:bg-[#0c1018] border-stone-200 dark:border-[#1f293b] text-stone-600 dark:text-slate-300 hover:border-[#d99b38]'
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Round Count & Round Seconds & Team Scoring */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-xs font-semibold text-stone-600 dark:text-slate-300 block">
            Soru Sayısı
          </label>
          <div className="flex flex-wrap gap-1.5">
            {ROUND_COUNT_OPTIONS.map((opt) => {
              const active = config.roundCount === opt.value;
              return (
                <button
                  key={opt.label}
                  type="button"
                  disabled={!canEditLobbySettings}
                  onClick={() => updateConfig((prev) => ({ ...prev, roundCount: opt.value }))}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-semibold border transition-colors disabled:opacity-50 ${
                    active
                      ? 'bg-stone-900 dark:bg-[#d99b38] border-stone-900 dark:border-[#d99b38] text-white dark:text-[#090c12]'
                      : 'bg-stone-50 dark:bg-[#0c1018] border-stone-200 dark:border-[#1f293b] text-stone-600 dark:text-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-stone-600 dark:text-slate-300 block">
            Soru Süresi
          </label>
          <div className="flex flex-wrap gap-1.5">
            {ROUND_SECONDS_OPTIONS.map((sec) => {
              const active = config.roundSeconds === sec;
              return (
                <button
                  key={sec}
                  type="button"
                  disabled={!canEditLobbySettings}
                  onClick={() => updateConfig((prev) => ({ ...prev, roundSeconds: sec }))}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-semibold border tabular-nums transition-colors disabled:opacity-50 ${
                    active
                      ? 'bg-stone-900 dark:bg-[#d99b38] border-stone-900 dark:border-[#d99b38] text-white dark:text-[#090c12]'
                      : 'bg-stone-50 dark:bg-[#0c1018] border-stone-200 dark:border-[#1f293b] text-stone-600 dark:text-slate-300'
                  }`}
                >
                  {sec} sn
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {config.format === 'teams' && (
        <div className="space-y-2">
          <label className="text-xs font-semibold text-stone-600 dark:text-slate-300 block">
            Takım Puanlama Yöntemi (2v1 gibi dengesiz maçlar için)
          </label>
          <div className="inline-flex p-1 rounded-lg bg-stone-200/70 dark:bg-[#0c1018] gap-1">
            {([
              { id: 'total', label: 'Toplam Puan' },
              { id: 'average', label: 'Ortalama (Dengeli)' },
            ] as { id: TeamScoringMode; label: string }[]).map((m) => (
              <button
                key={m.id}
                type="button"
                disabled={!canEditLobbySettings}
                onClick={() => updateConfig((prev) => ({ ...prev, teamScoringMode: m.id }))}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors disabled:opacity-50 ${
                  config.teamScoringMode === m.id
                    ? 'bg-white dark:bg-[#d99b38] text-stone-900 dark:text-[#090c12]'
                    : 'text-stone-600 dark:text-slate-300'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-8 pb-12">
      {/* Editorial Arena Hero */}
      <section className="relative rounded-2xl overflow-hidden bg-[#090c12] min-h-[205px] flex items-end border border-[#1f293b]">
        <img
          src="/src/assets/images/arena_duel_banner_1798369641648.webp"
          alt="Çok oyunculu canlı düello arenası"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090c12] via-[#090c12]/70 to-[#090c12]/30" />
        <div className="relative z-10 w-full p-6 sm:p-9 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-[#f5b951]">
              1v1 · 2v1 · Özel Takımlar · Sınırsız Oyuncu &amp; Soru · Sıfır Bot
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Çok Oyunculu Düello Arenası
            </h1>
            <p className="text-sm text-slate-200/90 leading-relaxed">
              İster 1v1, ister 2v1 asimetrik takım savaşı, ister kişi ve soru sınırı olmayan canlı yarışmalar kur.
            </p>
          </div>
          {roomCode && (
            <div className="flex flex-wrap items-center gap-2 self-start lg:self-end">
              {mode === 'playing' && isHost && (
                <button
                  onClick={finishMatchNow}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/20 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/30"
                >
                  <Square className="w-3.5 h-3.5" /> Yarışmayı Bitir
                </button>
              )}
              <button
                onClick={leaveRoom}
                className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
              >
                <LogOut className="w-4 h-4" /> Odadan Ayrıl ({roomCode})
              </button>
            </div>
          )}
          {!roomCode && isSolo && mode === 'playing' && (
            <button
              onClick={leaveRoom}
              className="self-start lg:self-end inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              <Square className="w-3.5 h-3.5" /> Pratiği Bitir
            </button>
          )}
        </div>
      </section>

      {roomNotice && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs font-medium text-amber-900 dark:text-amber-200 flex items-center justify-between gap-3">
          <span>{roomNotice}</span>
          <button
            onClick={() => setRoomNotice(null)}
            className="text-[11px] font-semibold underline shrink-0"
          >
            Kapat
          </button>
        </div>
      )}

      {/* PRE-LOBBY: Configure & Create / Join */}
      {mode === 'lobby' && !roomCode && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 surface-card rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200/80 dark:border-[#1f293b] pb-4">
              <h2 className="font-display text-xl font-bold text-stone-900 dark:text-white">
                Oda Kur veya Davet Koduyla Katıl
              </h2>
              <span className="inline-flex items-center gap-1.5 text-xs text-stone-500 dark:text-slate-400">
                {isSupabaseConfigured ? (
                  <>
                    <Wifi className="w-3.5 h-3.5 text-emerald-500" /> Gerçek zamanlı hazır
                  </>
                ) : (
                  <>
                    <WifiOff className="w-3.5 h-3.5 text-amber-500" /> Çevrimdışı (Solo aktif)
                  </>
                )}
              </span>
            </div>

            {renderConfigPanel()}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <button
                onClick={() => connectRoom(randomRoomCode(), true)}
                disabled={!isSupabaseConfigured}
                className="flex flex-col items-start gap-2 rounded-xl border border-[#d99b38]/60 bg-[#d99b38]/10 hover:bg-[#d99b38]/20 p-5 text-left transition-colors disabled:opacity-50"
              >
                <Swords className="w-5 h-5 text-amber-700 dark:text-[#f5b951]" />
                <span className="font-display text-base font-bold text-stone-900 dark:text-white">
                  Canlı Oda Oluştur ({formatLabel})
                </span>
                <span className="text-xs text-stone-600 dark:text-slate-400">
                  {config.roundCount === null ? 'Sınırsız soru' : `${config.roundCount} soru`} ·{' '}
                  {config.roundSeconds} sn · Oda linkiyle herkes katılsın.
                </span>
              </button>

              <button
                onClick={startSoloPractice}
                className="flex flex-col items-start gap-2 rounded-xl border border-stone-300 dark:border-[#243044] bg-stone-50 dark:bg-[#0c1018] p-5 text-left hover:border-blue-500 transition-colors"
              >
                <Play className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <span className="font-display text-base font-bold text-stone-900 dark:text-white">
                  Tek Başına Hız Pratiği
                </span>
                <span className="text-xs text-stone-500 dark:text-slate-400">
                  Beklemeden {config.roundCount === null ? 'sınırsız soruda' : `${config.roundCount} soruda`} zamana karşı yarış.
                </span>
              </button>
            </div>

            <div className="pt-4 border-t border-stone-200/80 dark:border-[#1f293b] flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                maxLength={6}
                value={joinCodeInput}
                onChange={(e) => setJoinCodeInput(sanitizeRoomCode(e.target.value))}
                placeholder="6 haneli oda kodu..."
                className="flex-1 rounded-lg border border-stone-300 dark:border-[#243044] bg-white dark:bg-[#0c1018] px-3.5 py-2.5 font-mono text-sm uppercase tracking-widest text-stone-900 dark:text-white"
              />
              <button
                onClick={() => connectRoom(joinCodeInput, false)}
                disabled={joinCodeInput.trim().length < 4 || !isSupabaseConfigured}
                className="px-5 py-2.5 rounded-lg bg-stone-900 dark:bg-[#d99b38] text-white dark:text-[#090c12] text-sm font-semibold disabled:opacity-40 whitespace-nowrap"
              >
                Odaya Katıl
              </button>
            </div>
          </div>

          {/* Real Duel Leaderboard */}
          <div className="lg:col-span-4 surface-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-stone-900 dark:text-white flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-500" />
                Gerçek Skorlar
              </h3>
              <span className="text-xs text-stone-500 dark:text-slate-400 tabular-nums">
                {filteredLeaderboard.length} kayıt
              </span>
            </div>

            <div className="inline-flex p-1 rounded-lg bg-stone-200/70 dark:bg-[#0c1018] gap-1 w-full">
              {([
                { id: 'all', label: 'Tümü' },
                { id: 'live', label: 'Canlı' },
                { id: 'solo', label: 'Solo' },
              ] as const).map((f) => (
                <button
                  key={f.id}
                  onClick={() => setBoardFilter(f.id)}
                  className={`flex-1 py-1 text-xs font-semibold rounded-md transition-colors ${
                    boardFilter === f.id
                      ? 'bg-white dark:bg-[#1f293b] text-stone-900 dark:text-white'
                      : 'text-stone-600 dark:text-slate-400'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {filteredLeaderboard.length === 0 ? (
              <p className="text-xs text-stone-500 dark:text-slate-400 py-8 text-center">
                Henüz kayıt yok. İlk yarışmanı tamamlayınca burada görünür.
              </p>
            ) : (
              <div className="divide-y divide-stone-200/80 dark:divide-[#1f293b] max-h-[420px] overflow-y-auto">
                {filteredLeaderboard.slice(0, 12).map((row, idx) => (
                  <div key={row.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono font-bold text-stone-400 dark:text-slate-500 w-5 tabular-nums">
                        {idx + 1}.
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-stone-900 dark:text-white truncate">
                          {row.name}
                        </p>
                        <p className="text-[11px] text-stone-500 dark:text-slate-400 truncate">
                          {row.mode} · {row.correct}/{row.total}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono font-bold text-amber-700 dark:text-[#f5b951] tabular-nums shrink-0">
                      {row.score} p
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* REAL-TIME WAITING ROOM LOBBY */}
      {mode === 'lobby' && roomCode && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Roster & Teams */}
          <div className="lg:col-span-7 surface-card rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200/80 dark:border-[#1f293b] pb-5">
              <div>
                <p className="text-xs text-stone-500 dark:text-slate-400 flex items-center gap-2">
                  <span>
                    {connState === 'connected'
                      ? 'Bağlandı'
                      : connState === 'connecting'
                      ? 'Bağlanıyor...'
                      : 'Bağlantı Sorunu'}
                  </span>
                  <span>·</span>
                  <span className="font-semibold text-stone-800 dark:text-[#f5b951]">
                    {formatLabel}
                  </span>
                </p>
                <h2 className="font-mono text-3xl font-bold tracking-[0.2em] text-stone-900 dark:text-[#f5b951] mt-1">
                  {roomCode}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => copyValue('code')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 dark:border-[#243044] px-3.5 py-2 text-xs font-semibold text-stone-800 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-[#171e2e]"
                >
                  {copiedType === 'code' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedType === 'code' ? 'Kopyalandı' : 'Kodu Kopyala'}
                </button>
                <button
                  onClick={() => copyValue('link')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 dark:border-[#243044] px-3.5 py-2 text-xs font-semibold text-stone-800 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-[#171e2e]"
                >
                  {copiedType === 'link' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Link2 className="w-3.5 h-3.5" />}
                  {copiedType === 'link' ? 'Link Kopyalandı' : 'Davet Linki'}
                </button>
              </div>
            </div>

            {/* Team Roster (1v1, 2v1, 2v2, XvY, Unlimited Teams) */}
            {config.format === 'teams' ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-stone-600 dark:text-slate-300 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    Oyuncular ({activePlayers.length}/{totalCap === null ? '∞' : totalCap})
                  </p>
                  {isHost && activePlayers.length >= 2 && (
                    <button
                      onClick={handleAutoBalanceTeams}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-[#f5b951] hover:underline"
                    >
                      <Shuffle className="w-3.5 h-3.5" /> Takımları Dengele
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(['A', 'B'] as const).map((teamKey) => {
                    const list = teamKey === 'A' ? teamAPlayers : teamBPlayers;
                    const cap = teamKey === 'A' ? config.teamACap : config.teamBCap;
                    const isMyTeam = myRole === 'player' && myTeam === teamKey;
                    const isFull = cap !== null && list.length >= cap;
                    const accent =
                      teamKey === 'A'
                        ? 'border-amber-500/40 dark:border-[#d99b38]/40'
                        : 'border-sky-500/40 dark:border-sky-400/40';
                    const headingColor =
                      teamKey === 'A'
                        ? 'text-amber-700 dark:text-[#f5b951]'
                        : 'text-sky-700 dark:text-sky-400';

                    return (
                      <div key={teamKey} className={`surface-inset rounded-xl p-4 border ${accent} space-y-3`}>
                        <div className="flex items-center justify-between">
                          <span className={`text-xs font-bold flex items-center gap-1.5 ${headingColor}`}>
                            <Shield className="w-3.5 h-3.5" />
                            Takım {teamKey}
                          </span>
                          <span className="font-mono text-xs text-stone-500 dark:text-slate-400 tabular-nums">
                            {list.length} / {cap === null ? '∞' : cap}
                          </span>
                        </div>

                        <div className="space-y-2 min-h-[76px]">
                          {list.length === 0 ? (
                            <p className="text-xs text-stone-400 dark:text-slate-500 py-3">
                              Henüz oyuncu yok
                            </p>
                          ) : (
                            list.map((p) => (
                              <div
                                key={p.id}
                                className="rounded-lg bg-white dark:bg-[#10151f] border border-stone-200/80 dark:border-[#1f293b] px-3 py-2 flex items-center justify-between gap-2 text-xs"
                              >
                                <div className="min-w-0">
                                  <p className="font-semibold text-stone-900 dark:text-white truncate flex items-center gap-1">
                                    {p.id === activeHostId && (
                                      <Crown className="w-3 h-3 text-amber-500 shrink-0" />
                                    )}
                                    <span className="truncate">
                                      {p.id === clientIdRef.current ? `${p.name} (Sen)` : p.name}
                                    </span>
                                  </p>
                                  <p className="text-[11px] text-stone-500 dark:text-slate-400">
                                    {p.track} · {p.ready ? 'Hazır' : 'Bekliyor'}
                                  </p>
                                </div>
                                {isHost && (
                                  <button
                                    type="button"
                                    onClick={() => handleHostMovePlayer(p, teamKey === 'A' ? 'B' : 'A')}
                                    title={`Takım ${teamKey === 'A' ? 'B' : 'A'}'ya taşı`}
                                    className="p-1.5 rounded-md border border-stone-200 dark:border-[#243044] text-stone-500 hover:text-stone-900 dark:hover:text-white shrink-0"
                                  >
                                    <ArrowLeftRight className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            ))
                          )}
                        </div>

                        {!isMyTeam && (
                          <button
                            type="button"
                            disabled={isFull}
                            onClick={() => handleSwitchMyTeam(teamKey)}
                            className="w-full py-1.5 rounded-lg border border-stone-300 dark:border-[#243044] text-xs font-semibold text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-[#171e2e] disabled:opacity-40"
                          >
                            {isFull ? 'Kontenjan Dolu' : `Takım ${teamKey}'ya Geç`}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* Free-for-all Roster (Custom N or Unlimited) */
              <div className="space-y-3">
                <p className="text-xs font-semibold text-stone-600 dark:text-slate-300 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  Bireysel Oyuncular ({activePlayers.length}/{totalCap === null ? '∞' : totalCap})
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[300px] overflow-y-auto">
                  {activePlayers.map((p) => (
                    <div
                      key={p.id}
                      className="surface-inset rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-stone-900 dark:text-white truncate flex items-center gap-1">
                          {p.id === activeHostId && <Crown className="w-3 h-3 text-amber-500 shrink-0" />}
                          <span className="truncate">
                            {p.id === clientIdRef.current ? `${p.name} (Sen)` : p.name}
                          </span>
                        </p>
                        <p className="text-[11px] text-stone-500 dark:text-slate-400">{p.track}</p>
                      </div>
                      <span
                        className={`text-[11px] font-semibold shrink-0 ${
                          p.ready ? 'text-emerald-600 dark:text-emerald-400' : 'text-stone-400 dark:text-slate-500'
                        }`}
                      >
                        {p.ready ? 'Hazır' : 'Bekliyor'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Spectators list */}
            {spectators.length > 0 && (
              <div className="pt-3 border-t border-stone-200/80 dark:border-[#1f293b] space-y-1.5">
                <p className="text-xs text-stone-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5" /> İzleyiciler ({spectators.length})
                </p>
                <p className="text-xs text-stone-600 dark:text-slate-300">
                  {spectators.map((s) => s.name).join(', ')}
                </p>
              </div>
            )}

            {/* Lobby Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-stone-200/80 dark:border-[#1f293b]">
              {myRole === 'player' && (
                <button
                  onClick={handleToggleReady}
                  className={`px-4 py-2.5 rounded-lg text-xs font-semibold border transition-colors ${
                    myReady
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'border-stone-300 dark:border-[#243044] text-stone-800 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-[#171e2e]'
                  }`}
                >
                  {myReady ? 'Hazırsın' : 'Hazırım'}
                </button>
              )}

              <button
                onClick={handleToggleSpectator}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-stone-300 dark:border-[#243044] text-xs font-semibold text-stone-700 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-[#171e2e]"
              >
                <Eye className="w-3.5 h-3.5" />
                {myRole === 'player' ? 'İzleyici Ol' : 'Oyuncu Olarak Katıl'}
              </button>

              {isHost && (
                <button
                  onClick={startDuelMatch}
                  className="ml-auto px-6 py-2.5 rounded-lg bg-stone-900 dark:bg-[#d99b38] hover:opacity-90 text-white dark:text-[#090c12] text-sm font-semibold inline-flex items-center gap-2"
                >
                  <Swords className="w-4 h-4" />
                  Yarışmayı Başlat ({config.roundCount === null ? '∞' : `${config.roundCount} Soru`})
                </button>
              )}
            </div>
            {!isHost && (
              <p className="text-xs text-stone-500 dark:text-slate-400">
                Oda yöneticisi yarışmayı başlattığında herkes aynı anda ilk soruyu görecek.
              </p>
            )}
          </div>

          {/* Live Room Settings */}
          <div className="lg:col-span-5 surface-card rounded-2xl p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-stone-900 dark:text-white">
              {isHost ? 'Canlı Oda Ayarları' : 'Yarışma Kuralları'}
            </h3>
            {renderConfigPanel(true)}
          </div>
        </div>
      )}

      {/* ACTIVE MATCH STAGE */}
      {mode === 'playing' && currentQ && (
        <div className="surface-card rounded-2xl p-6 sm:p-8 max-w-5xl mx-auto space-y-6">
          {/* Top Match Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200/80 dark:border-[#1f293b] pb-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-slate-400 tabular-nums">
              <strong className="text-stone-900 dark:text-white font-mono text-sm inline-flex items-center gap-1">
                Tur {roundIndex + 1} /{' '}
                {config.roundCount === null ? <InfinityIcon className="w-4 h-4" /> : config.roundCount}
              </strong>
              <span>·</span>
              <span>{currentQ.subject}</span>
              <span>·</span>
              <span className="font-medium text-stone-700 dark:text-[#f5b951]">
                {isSolo ? 'Solo' : formatLabel}
              </span>
              {!isSolo && (
                <>
                  <span>·</span>
                  <span>
                    {answeredActiveCount}/{activePlayers.length} cevapladı
                  </span>
                </>
              )}
              {myRole === 'spectator' && !isSolo && (
                <span className="inline-flex items-center gap-1 font-semibold text-sky-600 dark:text-sky-400">
                  <Eye className="w-3.5 h-3.5" /> İzleyici
                </span>
              )}
            </div>

            <div
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-sm font-bold tabular-nums ${
                secondsLeft <= 5
                  ? 'border-rose-500 text-rose-600 dark:text-rose-400 bg-rose-500/10'
                  : secondsLeft <= 10
                  ? 'border-amber-500 text-amber-700 dark:text-amber-300 bg-amber-500/10'
                  : 'border-stone-300 dark:border-[#243044] text-stone-900 dark:text-[#f5b951]'
              }`}
            >
              <Clock className="w-4 h-4" />
              {secondsLeft} sn
            </div>
          </div>

          {/* Live Team Scoreboard (in Team Mode) */}
          {!isSolo && config.format === 'teams' && (
            <div className="grid grid-cols-2 gap-3">
              {(['A', 'B'] as const).map((key) => {
                const st = teamStandings[key];
                const isLead = teamStandings.leader === key;
                const borderCls =
                  key === 'A'
                    ? isLead
                      ? 'border-amber-500 bg-amber-500/10'
                      : 'border-stone-200 dark:border-[#1f293b]'
                    : isLead
                    ? 'border-sky-500 bg-sky-500/10'
                    : 'border-stone-200 dark:border-[#1f293b]';
                return (
                  <div key={key} className={`surface-inset rounded-xl p-3.5 border ${borderCls} flex items-center justify-between gap-2`}>
                    <div>
                      <p className={`text-xs font-bold ${key === 'A' ? 'text-amber-700 dark:text-[#f5b951]' : 'text-sky-700 dark:text-sky-400'}`}>
                        Takım {key} ({st.memberCount} kişi)
                      </p>
                      <p className="text-[11px] text-stone-500 dark:text-slate-400 tabular-nums">
                        {config.teamScoringMode === 'average'
                          ? `Toplam: ${st.totalScore} p`
                          : `Ortalama: ${st.averageScore} p`}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-xl font-bold text-stone-900 dark:text-white tabular-nums">
                        {st.displayScore}
                      </p>
                      <p className="text-[10px] text-stone-500 dark:text-slate-400">
                        {config.teamScoringMode === 'average' ? 'ort. puan' : 'toplam'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Live Player Score Strip (scales cleanly for 2, 5, or unlimited players) */}
          {!isSolo && rankedPlayers.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {rankedPlayers.map((rp) => {
                const isMe = rp.player.id === clientIdRef.current;
                const answeredNow = Boolean(currentRoundAnswerMap[rp.player.id]);
                return (
                  <div
                    key={rp.player.id}
                    className={`shrink-0 rounded-lg border px-3 py-2 text-xs min-w-[130px] flex items-center justify-between gap-2 ${
                      isMe
                        ? 'border-[#d99b38] bg-[#d99b38]/10'
                        : 'border-stone-200 dark:border-[#1f293b] bg-stone-50 dark:bg-[#0c1018]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-stone-900 dark:text-white truncate flex items-center gap-1">
                        <span className="font-mono text-[10px] text-stone-400">#{rp.rank}</span>
                        <span className="truncate">{isMe ? 'Sen' : rp.player.name}</span>
                        {answeredNow && <Check className="w-3 h-3 text-emerald-500 shrink-0" />}
                      </p>
                      {config.format === 'teams' && rp.player.team && (
                        <p className="text-[10px] text-stone-500 dark:text-slate-400">
                          Takım {rp.player.team}
                        </p>
                      )}
                    </div>
                    <span className="font-mono font-bold text-stone-900 dark:text-white tabular-nums">
                      {rp.score}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Solo quick stats */}
          {isSolo && (
            <div className="flex items-center gap-6 text-xs text-stone-600 dark:text-slate-400 tabular-nums">
              <span>
                Puan: <strong className="font-mono text-stone-900 dark:text-[#f5b951]">{myStats.score}</strong>
              </span>
              <span>
                Doğru: <strong className="font-mono text-emerald-600 dark:text-emerald-400">{myStats.correct}</strong>
              </span>
              <span>
                Çözülen: <strong className="font-mono text-stone-900 dark:text-white">{myStats.answered}</strong>
              </span>
            </div>
          )}

          {/* Question */}
          <h3 className="text-lg sm:text-xl font-semibold text-stone-900 dark:text-white leading-relaxed">
            {currentQ.text}
          </h3>

          {/* Options */}
          <div className="space-y-2.5">
            {currentQ.options.map((opt, idx) => {
              const showReveal = pickedOption !== null || roundRevealed || secondsLeft === 0;
              const isCorrect = idx === currentQ.correctAnswer;
              const isPicked = idx === pickedOption;
              let cls =
                'bg-stone-50/70 dark:bg-[#0c1018] border-stone-200 dark:border-[#1f293b] text-stone-800 dark:text-slate-200 hover:border-[#d99b38]';
              if (showReveal) {
                if (isCorrect) {
                  cls = 'bg-emerald-500/15 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-semibold';
                } else if (isPicked) {
                  cls = 'bg-rose-500/15 border-rose-500 text-rose-900 dark:text-rose-200';
                } else {
                  cls = 'bg-stone-100 dark:bg-[#0c1018] border-stone-200 dark:border-[#1f293b] opacity-55';
                }
              }
              return (
                <button
                  key={idx}
                  disabled={pickedOption !== null || secondsLeft === 0 || (!isSolo && myRole === 'spectator')}
                  onClick={() => handleAnswer(idx)}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm transition-colors disabled:cursor-default ${cls}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {/* Explanation & Next Round Controls */}
          {(pickedOption !== null || roundRevealed) && (
            <div className="surface-inset rounded-xl p-4 space-y-3">
              {currentQ.explanation && (
                <p className="text-xs text-stone-700 dark:text-slate-300 leading-relaxed">
                  <strong className="text-stone-900 dark:text-[#f5b951]">Açıklama: </strong>
                  {currentQ.explanation}
                </p>
              )}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-stone-500 dark:text-slate-400">
                  {autoAdvanceCountdown !== null
                    ? 'Sonraki soruya geçiliyor...'
                    : isSolo
                    ? 'Devam ediliyor...'
                    : 'Diğer oyuncular bekleniyor.'}
                </span>
                {!isSolo && isHost && (
                  <button
                    onClick={() => advanceRound(roundIndex)}
                    className="px-4 py-2 rounded-lg bg-stone-900 dark:bg-[#d99b38] text-white dark:text-[#090c12] text-xs font-semibold"
                  >
                    {config.roundCount !== null && roundIndex + 1 >= config.roundCount
                      ? 'Sonuçları Göster'
                      : 'Sonraki Soruya Geç'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* MATCH SUMMARY */}
      {mode === 'finished' && (
        <div className="surface-card rounded-2xl p-6 sm:p-8 max-w-3xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <Trophy className="w-10 h-10 text-[#d99b38] mx-auto" />
            <p className="text-xs text-stone-500 dark:text-slate-400">
              {isSolo ? 'Hız Pratiği Tamamlandı' : `${formatLabel} Yarışması Tamamlandı`}
            </p>
            {!isSolo && config.format === 'teams' ? (
              <h2 className="font-display text-3xl font-bold text-stone-900 dark:text-white">
                {teamStandings.leader === 'tie'
                  ? 'Berabere Bitti'
                  : `Takım ${teamStandings.leader} Kazandı`}
              </h2>
            ) : (
              <h2 className="font-display text-3xl font-bold text-stone-900 dark:text-white tabular-nums">
                {myStats.score} Puan
              </h2>
            )}
            <p className="text-sm text-stone-600 dark:text-slate-400 tabular-nums">
              {myRole === 'player' || isSolo
                ? `${myStats.correct} / ${config.roundCount ?? Math.max(myStats.answered, roundIndex + 1)} doğru cevabın var.`
                : 'İzleyici olarak yarışı tamamladın.'}
            </p>
          </div>

          {!isSolo && config.format === 'teams' && (
            <div className="grid grid-cols-2 gap-3">
              {(['A', 'B'] as const).map((key) => {
                const st = teamStandings[key];
                const won = teamStandings.leader === key;
                return (
                  <div
                    key={key}
                    className={`surface-inset rounded-xl p-4 border text-center space-y-1 ${
                      won ? 'border-[#d99b38] bg-[#d99b38]/10' : 'border-stone-200 dark:border-[#1f293b]'
                    }`}
                  >
                    <p className="text-xs font-bold text-stone-700 dark:text-slate-300">
                      Takım {key} ({st.memberCount} kişi)
                    </p>
                    <p className="font-mono text-2xl font-bold text-stone-900 dark:text-white tabular-nums">
                      {st.displayScore} p
                    </p>
                    <p className="text-[11px] text-stone-500 dark:text-slate-400 tabular-nums">
                      Toplam {st.totalScore} · Ort. {st.averageScore}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {!isSolo && rankedPlayers.length > 0 && (
            <div className="divide-y divide-stone-200/80 dark:divide-[#1f293b] border-t border-b border-stone-200/80 dark:border-[#1f293b]">
              {rankedPlayers.map((rp) => {
                const totalShown = config.roundCount ?? Math.max(rp.answered, roundIndex + 1);
                return (
                  <div key={rp.player.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono font-bold text-stone-400 dark:text-slate-500 w-6 tabular-nums">
                        {rp.rank}.
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-stone-900 dark:text-white truncate">
                          {rp.player.id === clientIdRef.current ? `${rp.player.name} (Sen)` : rp.player.name}
                        </p>
                        <p className="text-xs text-stone-500 dark:text-slate-400">
                          {config.format === 'teams' && rp.player.team ? `Takım ${rp.player.team} · ` : ''}
                          {rp.correct}/{totalShown} doğru
                        </p>
                      </div>
                    </div>
                    <span className="font-mono font-bold text-amber-700 dark:text-[#f5b951] tabular-nums">
                      {rp.score} p
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {(isSolo || isHost) && (
              <button
                onClick={isSolo ? startSoloPractice : startDuelMatch}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-stone-900 dark:bg-[#d99b38] text-white dark:text-[#090c12] text-sm font-semibold"
              >
                <RotateCcw className="w-4 h-4" /> Tekrar Oyna
              </button>
            )}
            {!isSolo && (
              <button
                onClick={handleReturnToLobby}
                className="px-5 py-2.5 rounded-lg border border-stone-300 dark:border-[#243044] text-sm font-semibold text-stone-800 dark:text-slate-200"
              >
                Oda Lobisine Dön
              </button>
            )}
            <button
              onClick={leaveRoom}
              className="px-5 py-2.5 rounded-lg border border-stone-300 dark:border-[#243044] text-sm font-semibold text-stone-700 dark:text-slate-300"
            >
              Ana Lobiye Dön
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
