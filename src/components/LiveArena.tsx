import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  LogOut,
  Play,
  RotateCcw,
  Swords,
  Trophy,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { EXAMS, generateQuestionsForExam } from '../data/yksData';
import { Question } from '../data/types';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { AuthUser } from '../lib/auth';
import { playTone } from '../lib/audio';

interface LiveArenaProps {
  currentUser: AuthUser | null;
}

interface PlayerInfo {
  id: string;
  name: string;
  track: string;
  score: number;
  answeredCount: number;
}

interface DuelScoreRow {
  id: string;
  name: string;
  track: string;
  mode: '1v1 Canlı Düello' | 'Hız Pratiği (Solo)';
  score: number;
  correct: number;
  total: number;
  date: string;
}

const DUEL_BOARD_KEY = 'yks_duel_leaderboard_v1';
const ROUND_SECONDS = 20;
const ROUND_COUNT = 10;

function randomRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

function seededPick<T>(arr: T[], seed: number, count: number): T[] {
  const copy = [...arr];
  let s = Math.abs(seed) || 1;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

export const LiveArena: React.FC<LiveArenaProps> = ({ currentUser }) => {
  const clientIdRef = useRef<string>(`u-${Math.random().toString(36).slice(2, 10)}`);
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

  const [subjectScope, setSubjectScope] = useState<'TARIH' | 'KARMA'>('TARIH');
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [isHost, setIsHost] = useState(false);
  const [connState, setConnState] = useState<'idle' | 'connecting' | 'connected' | 'offline'>('idle');
  const [copied, setCopied] = useState(false);

  const [mode, setMode] = useState<'lobby' | 'playing' | 'finished'>('lobby');
  const [isSolo, setIsSolo] = useState(false);
  const [matchSeed, setMatchSeed] = useState<number>(101);
  const [roundIndex, setRoundIndex] = useState(0);
  const [roundDeadlineMs, setRoundDeadlineMs] = useState<number>(0);
  const [secondsLeft, setSecondsLeft] = useState(ROUND_SECONDS);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [myScore, setMyScore] = useState(0);
  const [myCorrect, setMyCorrect] = useState(0);
  const [players, setPlayers] = useState<PlayerInfo[]>([]);
  const [remoteScores, setRemoteScores] = useState<Record<string, { score: number; answered: number }>>({});

  const [leaderboard, setLeaderboard] = useState<DuelScoreRow[]>(() => {
    try {
      const raw = localStorage.getItem(DUEL_BOARD_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const channelRef = useRef<RealtimeChannel | null>(null);
  const savedMatchRef = useRef(false);

  const questionPool = useMemo<Question[]>(() => {
    const out: Question[] = [];
    const seen = new Set<string>();
    for (const ex of EXAMS) {
      for (const q of generateQuestionsForExam(ex.id)) {
        if (subjectScope === 'TARIH' && !q.subject.toLocaleLowerCase('tr').includes('tarih')) {
          continue;
        }
        const k = q.text.slice(0, 70).toLowerCase();
        if (seen.has(k)) continue;
        seen.add(k);
        out.push(q);
      }
    }
    return out;
  }, [subjectScope]);

  const matchQuestions = useMemo(
    () => seededPick(questionPool, matchSeed, Math.min(ROUND_COUNT, questionPool.length)),
    [questionPool, matchSeed]
  );

  const currentQ = matchQuestions[roundIndex];

  const leaveRoom = useCallback(() => {
    if (channelRef.current && supabase) {
      supabase.removeChannel(channelRef.current).catch(() => {});
      channelRef.current = null;
    }
    setRoomCode(null);
    setConnState('idle');
    setIsHost(false);
    setIsSolo(false);
    setMode('lobby');
    setPlayers([]);
    setRemoteScores({});
    setPickedOption(null);
    setRoundIndex(0);
    setMyScore(0);
    setMyCorrect(0);
  }, []);

  useEffect(() => {
    return () => {
      if (channelRef.current && supabase) {
        supabase.removeChannel(channelRef.current).catch(() => {});
      }
    };
  }, []);

  const connectRoom = (code: string, hostFlag: boolean) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    if (!isSupabaseConfigured || !supabase) {
      setConnState('offline');
      return;
    }
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current).catch(() => {});
      channelRef.current = null;
    }

    setRoomCode(clean);
    setIsHost(hostFlag);
    setIsSolo(false);
    setConnState('connecting');
    setMode('lobby');
    setRemoteScores({});

    const channel = supabase.channel(`yks-duel-${clean}`, {
      config: { presence: { key: clientIdRef.current } },
    });

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState<{ name: string; track: string }>();
        const list: PlayerInfo[] = Object.entries(state).map(([id, metas]) => {
          const meta = metas[0];
          return {
            id,
            name: meta?.name || 'YKS Adayı',
            track: meta?.track || 'SAY',
            score: 0,
            answeredCount: 0,
          };
        });
        setPlayers(list);
      })
      .on('broadcast', { event: 'duel:start' }, ({ payload }) => {
        if (!payload) return;
        savedMatchRef.current = false;
        setSubjectScope(payload.scope === 'KARMA' ? 'KARMA' : 'TARIH');
        setMatchSeed(Number(payload.seed) || 101);
        setRoundIndex(0);
        setMyScore(0);
        setMyCorrect(0);
        setRemoteScores({});
        setPickedOption(null);
        setRoundDeadlineMs(Number(payload.deadlineMs) || Date.now() + ROUND_SECONDS * 1000);
        setMode('playing');
        playTone('alert');
      })
      .on('broadcast', { event: 'duel:score' }, ({ payload }) => {
        if (!payload || !payload.id) return;
        setRemoteScores((prev) => ({
          ...prev,
          [payload.id]: {
            score: Number(payload.score) || 0,
            answered: Number(payload.answered) || 0,
          },
        }));
      })
      .on('broadcast', { event: 'duel:next' }, ({ payload }) => {
        if (!payload) return;
        const nextIdx = Number(payload.roundIndex);
        if (Number.isFinite(nextIdx)) {
          setRoundIndex(nextIdx);
          setPickedOption(null);
          setRoundDeadlineMs(Number(payload.deadlineMs) || Date.now() + ROUND_SECONDS * 1000);
        }
      })
      .on('broadcast', { event: 'duel:finish' }, () => {
        setMode('finished');
      });

    channel.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        setConnState('connected');
        await channel.track({ name: displayName, track: displayTrack });
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        setConnState('offline');
      }
    });

    channelRef.current = channel;
  };

  const startDuelMatch = () => {
    const seed = Math.floor(Math.random() * 100000) + 7;
    const deadlineMs = Date.now() + ROUND_SECONDS * 1000;
    savedMatchRef.current = false;
    setMatchSeed(seed);
    setRoundIndex(0);
    setMyScore(0);
    setMyCorrect(0);
    setRemoteScores({});
    setPickedOption(null);
    setRoundDeadlineMs(deadlineMs);
    setMode('playing');
    playTone('alert');

    if (channelRef.current && !isSolo) {
      channelRef.current.send({
        type: 'broadcast',
        event: 'duel:start',
        payload: { seed, scope: subjectScope, deadlineMs },
      });
    }
  };

  const startSoloPractice = () => {
    leaveRoom();
    setIsSolo(true);
    savedMatchRef.current = false;
    setMatchSeed(Math.floor(Math.random() * 100000) + 19);
    setRoundIndex(0);
    setMyScore(0);
    setMyCorrect(0);
    setPickedOption(null);
    setRoundDeadlineMs(Date.now() + ROUND_SECONDS * 1000);
    setMode('playing');
  };

  // Save finished real match to leaderboard
  useEffect(() => {
    if (mode !== 'finished' || savedMatchRef.current) return;
    savedMatchRef.current = true;
    const entry: DuelScoreRow = {
      id: `duel-${Date.now()}`,
      name: displayName,
      track: displayTrack,
      mode: isSolo ? 'Hız Pratiği (Solo)' : '1v1 Canlı Düello',
      score: myScore,
      correct: myCorrect,
      total: matchQuestions.length,
      date: new Date().toISOString(),
    };
    setLeaderboard((prev) => {
      const next = [entry, ...prev].sort((a, b) => b.score - a.score).slice(0, 20);
      try {
        localStorage.setItem(DUEL_BOARD_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    playTone('complete');
  }, [mode, myScore, myCorrect, matchQuestions.length, displayName, displayTrack, isSolo]);

  // Wall-clock round countdown
  useEffect(() => {
    if (mode !== 'playing' || !roundDeadlineMs) return;
    const tick = () => {
      const rem = Math.max(0, Math.ceil((roundDeadlineMs - Date.now()) / 1000));
      setSecondsLeft(rem);
      if (rem === 0 && (isSolo || isHost)) {
        advanceRound();
      }
    };
    tick();
    const t = window.setInterval(tick, 250);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, roundDeadlineMs, roundIndex, isSolo, isHost]);

  const advanceRound = () => {
    if (roundIndex + 1 >= matchQuestions.length) {
      setMode('finished');
      if (channelRef.current && !isSolo) {
        channelRef.current.send({ type: 'broadcast', event: 'duel:finish', payload: {} });
      }
      return;
    }
    const nextIdx = roundIndex + 1;
    const nextDeadline = Date.now() + ROUND_SECONDS * 1000;
    setRoundIndex(nextIdx);
    setPickedOption(null);
    setRoundDeadlineMs(nextDeadline);
    if (channelRef.current && !isSolo) {
      channelRef.current.send({
        type: 'broadcast',
        event: 'duel:next',
        payload: { roundIndex: nextIdx, deadlineMs: nextDeadline },
      });
    }
  };

  const handleAnswer = (optIdx: number) => {
    if (pickedOption !== null || !currentQ) return;
    setPickedOption(optIdx);
    const correct = optIdx === currentQ.correctAnswer;
    const timeBonus = Math.max(0, secondsLeft) * 5;
    const nextScore = correct ? myScore + 100 + timeBonus : myScore;
    const nextCorrect = correct ? myCorrect + 1 : myCorrect;

    if (correct) playTone('ok');
    else playTone('wrong');

    setMyScore(nextScore);
    setMyCorrect(nextCorrect);

    if (channelRef.current && !isSolo) {
      channelRef.current.send({
        type: 'broadcast',
        event: 'duel:score',
        payload: { id: clientIdRef.current, score: nextScore, answered: roundIndex + 1 },
      });
    }

    if (isSolo) {
      window.setTimeout(advanceRound, 850);
    }
  };

  const copyCode = () => {
    if (!roomCode) return;
    navigator.clipboard?.writeText(roomCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Dramatic Editorial Hero */}
      <section className="relative rounded-2xl overflow-hidden bg-[#090c12] min-h-[210px] flex items-end border border-[#1f293b]">
        <img
          src="/src/assets/images/arena_duel_banner_1798369641648.jpg"
          alt="Düello arenası salonu"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090c12] via-[#090c12]/70 to-[#090c12]/30" />
        <div className="relative z-10 w-full p-6 sm:p-9 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-[#f5b951]">
              Gerçek Zamanlı Rekabet · Supabase Realtime · Sıfır Bot
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              1v1 Canlı Düello Arenası
            </h1>
            <p className="text-sm text-slate-200/90 leading-relaxed">
              6 haneli oda koduyla arkadaşınla aynı soruları eşzamanlı çöz ya da tek başına hız pratiği yaparak skorunu yükselt.
            </p>
          </div>
          {roomCode && (
            <button
              onClick={leaveRoom}
              className="self-start lg:self-end inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              <LogOut className="w-4 h-4" /> Odadan Ayrıl ({roomCode})
            </button>
          )}
        </div>
      </section>

      {mode === 'lobby' && !roomCode && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Create / Join Room */}
          <div className="lg:col-span-7 surface-card rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold text-stone-900 dark:text-white">
                Canlı Oda Kur veya Katıl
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

            <div className="flex items-center gap-1 p-1 bg-stone-200/70 dark:bg-[#0c1018] rounded-lg w-fit">
              <button
                onClick={() => setSubjectScope('TARIH')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  subjectScope === 'TARIH'
                    ? 'bg-white dark:bg-[#d99b38] text-stone-900 dark:text-[#090c12]'
                    : 'text-stone-600 dark:text-slate-300'
                }`}
              >
                Tarih Düellosu
              </button>
              <button
                onClick={() => setSubjectScope('KARMA')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  subjectScope === 'KARMA'
                    ? 'bg-white dark:bg-[#d99b38] text-stone-900 dark:text-[#090c12]'
                    : 'text-stone-600 dark:text-slate-300'
                }`}
              >
                Karma YKS
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={() => connectRoom(randomRoomCode(), true)}
                disabled={!isSupabaseConfigured}
                className="flex flex-col items-start gap-2 rounded-xl border border-stone-300 dark:border-[#243044] bg-stone-50 dark:bg-[#0c1018] p-5 text-left hover:border-[#d99b38] transition-colors disabled:opacity-50"
              >
                <Swords className="w-5 h-5 text-amber-600 dark:text-[#f5b951]" />
                <span className="font-display text-base font-bold text-stone-900 dark:text-white">
                  1v1 Oda Oluştur
                </span>
                <span className="text-xs text-stone-500 dark:text-slate-400">
                  Yeni oda kodu üret ve arkadaşına gönder.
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
                  Rakip beklemeden 10 soruda zamana karşı yarış.
                </span>
              </button>
            </div>

            <div className="pt-4 border-t border-stone-200/80 dark:border-[#1f293b] flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                maxLength={6}
                value={joinCodeInput}
                onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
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
          <div className="lg:col-span-5 surface-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-stone-900 dark:text-white flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-500" />
                Gerçek Skor Tablosu
              </h3>
              <span className="text-xs text-stone-500 dark:text-slate-400 tabular-nums">
                {leaderboard.length} kayıt
              </span>
            </div>

            {leaderboard.length === 0 ? (
              <p className="text-xs text-stone-500 dark:text-slate-400 py-8 text-center">
                Henüz tamamlanan düello veya hız pratiği kaydı yok. İlk maçını tamamla!
              </p>
            ) : (
              <div className="divide-y divide-stone-200/80 dark:divide-[#1f293b]">
                {leaderboard.slice(0, 8).map((row, idx) => (
                  <div key={row.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono font-bold text-stone-400 dark:text-slate-500 w-5 tabular-nums">
                        {idx + 1}.
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-stone-900 dark:text-white truncate">
                          {row.name}
                        </p>
                        <p className="text-[11px] text-stone-500 dark:text-slate-400">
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

      {/* Real-time Room Waiting Lobby */}
      {mode === 'lobby' && roomCode && (
        <div className="surface-card rounded-2xl p-6 sm:p-8 space-y-6 max-w-3xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200/80 dark:border-[#1f293b] pb-5">
            <div>
              <p className="text-xs text-stone-500 dark:text-slate-400">
                Oda Durumu: {connState === 'connected' ? 'Bağlandı' : connState === 'connecting' ? 'Bağlanıyor...' : 'Bağlantı Hatası'}
              </p>
              <h2 className="font-mono text-3xl font-bold tracking-[0.2em] text-stone-900 dark:text-[#f5b951] mt-1">
                {roomCode}
              </h2>
            </div>
            <button
              onClick={copyCode}
              className="inline-flex items-center gap-2 rounded-lg border border-stone-300 dark:border-[#243044] px-4 py-2 text-xs font-semibold text-stone-800 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-[#171e2e]"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Kopyalandı' : 'Kodu Kopyala'}
            </button>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold text-stone-500 dark:text-slate-400 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" /> Odadaki Gerçek Oyuncular ({players.length})
            </p>
            {players.length === 0 ? (
              <p className="text-sm text-stone-500 dark:text-slate-400">Oyuncu listesi yükleniyor...</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {players.map((p) => (
                  <div key={p.id} className="surface-inset rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-stone-900 dark:text-white">{p.name}</p>
                      <p className="text-xs text-stone-500 dark:text-slate-400">{p.track}</p>
                    </div>
                    <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      Hazır
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {players.length < 2 && (
            <p className="text-xs text-stone-500 dark:text-slate-400">
              İkinci gerçek oyuncu bekleniyor. Bu kodu paylaşabilir veya başka bir tarayıcı sekmesinden katılarak canlı maçı test edebilirsin.
            </p>
          )}

          {isHost && (
            <button
              onClick={startDuelMatch}
              className="w-full sm:w-auto px-6 py-3 rounded-lg bg-blue-700 hover:bg-blue-600 text-white text-sm font-semibold"
            >
              Düelloyu Başlat ({ROUND_COUNT} Soru)
            </button>
          )}
        </div>
      )}

      {/* Active Match Stage */}
      {mode === 'playing' && currentQ && (
        <div className="surface-card rounded-2xl p-6 sm:p-8 max-w-4xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200/80 dark:border-[#1f293b] pb-4">
            <div className="text-xs text-stone-500 dark:text-slate-400 tabular-nums">
              <strong className="text-stone-900 dark:text-white font-mono text-sm">
                Tur {roundIndex + 1}/{matchQuestions.length}
              </strong>
              <span className="mx-2">·</span>
              <span>{currentQ.subject}</span>
              <span className="mx-2">·</span>
              <span>Puanın: {myScore}</span>
            </div>

            <div className="inline-flex items-center gap-2 rounded-lg border border-stone-300 dark:border-[#243044] px-3 py-1.5 font-mono text-sm font-bold tabular-nums text-stone-900 dark:text-[#f5b951]">
              <Clock className="w-4 h-4" />
              {secondsLeft} sn
            </div>
          </div>

          {/* Live Opponent Scores */}
          {!isSolo && players.length > 1 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              {players.map((p) => {
                const isMe = p.id === clientIdRef.current;
                const sc = isMe ? myScore : remoteScores[p.id]?.score || 0;
                return (
                  <div key={p.id} className="surface-inset rounded-lg px-3 py-2 flex items-center justify-between">
                    <span className="truncate font-medium text-stone-700 dark:text-slate-300">
                      {isMe ? 'Sen' : p.name}
                    </span>
                    <span className="font-mono font-bold text-stone-900 dark:text-white tabular-nums">
                      {sc}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <h3 className="text-lg sm:text-xl font-semibold text-stone-900 dark:text-white leading-relaxed">
            {currentQ.text}
          </h3>

          <div className="space-y-2.5">
            {currentQ.options.map((opt, idx) => {
              const answered = pickedOption !== null;
              const isCorrect = idx === currentQ.correctAnswer;
              const isPicked = idx === pickedOption;
              let cls =
                'bg-stone-50/70 dark:bg-[#0c1018] border-stone-200 dark:border-[#1f293b] text-stone-800 dark:text-slate-200 hover:border-[#d99b38]';
              if (answered) {
                if (isCorrect) {
                  cls =
                    'bg-emerald-500/15 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-semibold';
                } else if (isPicked) {
                  cls =
                    'bg-rose-500/15 border-rose-500 text-rose-900 dark:text-rose-200';
                } else {
                  cls = 'bg-stone-100 dark:bg-[#0c1018] border-stone-200 dark:border-[#1f293b] opacity-55';
                }
              }
              return (
                <button
                  key={idx}
                  disabled={answered}
                  onClick={() => handleAnswer(idx)}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm transition-colors ${cls}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {!isSolo && isHost && pickedOption !== null && (
            <button
              onClick={advanceRound}
              className="px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-600 text-white text-sm font-semibold"
            >
              {roundIndex + 1 >= matchQuestions.length ? 'Sonuçları Göster' : 'Sonraki Soruya Geç'}
            </button>
          )}
        </div>
      )}

      {/* Match Summary */}
      {mode === 'finished' && (
        <div className="surface-card rounded-2xl p-8 max-w-xl mx-auto text-center space-y-5">
          <Trophy className="w-10 h-10 text-[#d99b38] mx-auto" />
          <div className="space-y-1">
            <p className="text-xs text-stone-500 dark:text-slate-400">
              {isSolo ? 'Hız Pratiği Tamamlandı' : 'Canlı Düello Tamamlandı'}
            </p>
            <h2 className="font-display text-3xl font-bold text-stone-900 dark:text-white tabular-nums">
              {myScore} Puan
            </h2>
            <p className="text-sm text-stone-600 dark:text-slate-400 tabular-nums">
              {myCorrect} / {matchQuestions.length} doğru cevap
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {(isSolo || isHost) && (
              <button
                onClick={isSolo ? startSoloPractice : startDuelMatch}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-stone-900 dark:bg-[#d99b38] text-white dark:text-[#090c12] text-sm font-semibold"
              >
                <RotateCcw className="w-4 h-4" /> Tekrar Oyna
              </button>
            )}
            <button
              onClick={leaveRoom}
              className="px-5 py-2.5 rounded-lg border border-stone-300 dark:border-[#243044] text-sm font-semibold text-stone-700 dark:text-slate-200"
            >
              Lobiye Dön
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
