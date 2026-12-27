import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Coffee,
  Copy,
  Flame,
  Link2,
  Megaphone,
  Play,
  Plus,
  RotateCcw,
  ShieldAlert,
  Trophy,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { AuthUser } from '../lib/auth';
import { playTone } from '../lib/audio';
import {
  awardAkce,
  formatShortDuration,
  formatStudyHMS,
  getDailyGoalMinutes,
  getTodaySubjectSeconds,
  getTodayTotalSeconds,
  logStudySeconds,
  setDailyGoalMinutes,
  YPT_SUBJECTS,
} from '../lib/progressStore';
import { DeskMemberStatus, SeatOccupant, StudyDeskFigure } from './StudyDeskFigure';

interface StudyRoomsProps {
  currentUser: AuthUser | null;
}

interface RoomDef {
  id: string;
  title: string;
  subtitle: string;
  defaultMinutes: number;
  isCustom?: boolean;
  code?: string;
}

const DEFAULT_ROOMS: RoomDef[] = [
  { id: 'sayisal-odak', title: 'Sayısal Kütüphane', subtitle: 'Matematik, Fizik, Kimya, Biyoloji masaları', defaultMinutes: 25 },
  { id: 'ea-edeb-tarih', title: 'EA Edebiyat-Tarih', subtitle: 'Paragraf, Edebiyat ve Tarih tekrar masaları', defaultMinutes: 25 },
  { id: 'sozel-kamp', title: 'Sözel Kamp', subtitle: 'Uzun okuma ve sözel deneme salonu', defaultMinutes: 45 },
  { id: 'gece-kutuphanesi', title: 'Gece Kütüphanesi', subtitle: 'Sessiz 50/10 derin odak salonu', defaultMinutes: 50 },
];

const CUSTOM_GROUPS_KEY = 'yks_ypt_custom_groups_v1';
const TABLE_COUNT = 4; // 4 tables × 4 seats = 16 seats per room/group
const SEATS_PER_TABLE = 4;

function randomGroupCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

function readInitialRoomFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const code = new URLSearchParams(window.location.search).get('room');
    return code && code.trim().length >= 4 ? `grup-${code.trim().toUpperCase().slice(0, 6)}` : null;
  } catch {
    return null;
  }
}

export const StudyRooms: React.FC<StudyRoomsProps> = ({ currentUser }) => {
  const clientIdRef = useRef<string>(`study-${Math.random().toString(36).slice(2, 10)}`);
  const displayName =
    currentUser?.fullName?.trim() ||
    (() => {
      try {
        return localStorage.getItem('yks_student_nickname')?.trim() || '';
      } catch {
        return '';
      }
    })() ||
    'Öğrenci';
  const displayTrack = currentUser?.track || 'SAY';

  // Custom saved YPT study groups
  const [customGroups, setCustomGroups] = useState<RoomDef[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_GROUPS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [roomId, setRoomId] = useState<string>(() => readInitialRoomFromUrl() || DEFAULT_ROOMS[0].id);
  const [showGroupForm, setShowGroupForm] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [joinGroupCode, setJoinGroupCode] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  // Realtime room state
  const [members, setMembers] = useState<SeatOccupant[]>([]);
  const [connState, setConnState] = useState<'connecting' | 'connected' | 'offline'>('connecting');
  const [announcement, setAnnouncement] = useState('');
  const [announcementInput, setAnnouncementInput] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);

  // My seat & study state
  const [myTable, setMyTable] = useState<number>(0);
  const [mySeat, setMySeat] = useState<number>(0);
  const [isSeated, setIsSeated] = useState<boolean>(true);
  const [mySubjectId, setMySubjectId] = useState<string>('tarih');
  const [statusNote, setStatusNote] = useState('Odaklanıyorum');
  const [timerMode, setTimerMode] = useState<'stopwatch' | 'pomodoro'>('stopwatch');
  const [deskStatus, setDeskStatus] = useState<DeskMemberStatus>('idle');
  const [focusShield, setFocusShield] = useState(false);
  const [shieldNotice, setShieldNotice] = useState<string | null>(null);

  // Wall-clock timer tracking
  const [pomoMins, setPomoMins] = useState(25);
  const [pomoRemainingSecs, setPomoRemainingSecs] = useState(25 * 60);
  const [pomoDeadlineMs, setPomoDeadlineMs] = useState(0);
  const [sessionStartMs, setSessionStartMs] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const lastLoggedTickRef = useRef<number>(0);

  // Daily YPT stats
  const [dailyGoalMins, setDailyGoalMinsState] = useState<number>(() => getDailyGoalMinutes());
  const [todayBySubject, setTodayBySubject] = useState<Record<string, number>>(() => getTodaySubjectSeconds());
  const [todayTotalSecs, setTodayTotalSecs] = useState<number>(() => getTodayTotalSeconds());

  const channelRef = useRef<RealtimeChannel | null>(null);
  const activeRoomsList = useMemo(() => {
    const known = [...DEFAULT_ROOMS, ...customGroups];
    if (!known.some((r) => r.id === roomId) && roomId.startsWith('grup-')) {
      const code = roomId.replace('grup-', '');
      known.push({
        id: roomId,
        title: `Grup ${code}`,
        subtitle: 'Davet koduyla katıldığın özel çalışma grubu',
        defaultMinutes: 25,
        isCustom: true,
        code,
      });
    }
    return known;
  }, [customGroups, roomId]);

  const activeRoom = useMemo(
    () => activeRoomsList.find((r) => r.id === roomId) ?? DEFAULT_ROOMS[0],
    [activeRoomsList, roomId]
  );

  // Refs for callbacks
  const seatRef = useRef({ tableIndex: myTable, seatIndex: mySeat, seated: isSeated });
  const statusRef = useRef({ status: deskStatus, subjectId: mySubjectId, note: statusNote, startedAt: sessionStartMs, todaySecs: todayTotalSecs });
  useEffect(() => { seatRef.current = { tableIndex: myTable, seatIndex: mySeat, seated: isSeated }; }, [myTable, mySeat, isSeated]);
  useEffect(() => {
    statusRef.current = {
      status: deskStatus,
      subjectId: mySubjectId,
      note: statusNote,
      startedAt: sessionStartMs,
      todaySecs: todayTotalSecs,
    };
  }, [deskStatus, mySubjectId, statusNote, sessionStartMs, todayTotalSecs]);

  const pushPresence = useCallback(
    async (override?: Partial<SeatOccupant> & { seated?: boolean }) => {
      const ch = channelRef.current;
      const isCurrentlySeated = override?.seated !== undefined ? override.seated : seatRef.current.seated;
      const payload: SeatOccupant = {
        id: clientIdRef.current,
        name: displayName,
        track: displayTrack,
        tableIndex: isCurrentlySeated ? (override?.tableIndex ?? seatRef.current.tableIndex) : -1,
        seatIndex: isCurrentlySeated ? (override?.seatIndex ?? seatRef.current.seatIndex) : -1,
        status: override?.status ?? statusRef.current.status,
        subjectId: override?.subjectId ?? statusRef.current.subjectId,
        sessionStartedAt:
          override?.sessionStartedAt !== undefined
            ? override.sessionStartedAt
            : statusRef.current.startedAt,
        todaySecs: override?.todaySecs ?? statusRef.current.todaySecs,
        note: override?.note ?? statusRef.current.note,
      };
      if (ch) {
        try {
          await ch.track(payload);
        } catch {
          // ignore transient network errors
        }
      } else {
        setMembers(isCurrentlySeated ? [payload] : []);
      }
    },
    [displayName, displayTrack]
  );

  // Connect to room / study group Realtime channel
  useEffect(() => {
    setPomoMins(activeRoom.defaultMinutes);
    setPomoRemainingSecs(activeRoom.defaultMinutes * 60);
    setDeskStatus('idle');
    setSessionStartMs(null);
    setAnnouncement('');

    if (!isSupabaseConfigured || !supabase) {
      setConnState('offline');
      setMembers([
        {
          id: clientIdRef.current,
          name: displayName,
          track: displayTrack,
          tableIndex: myTable,
          seatIndex: mySeat,
          status: 'idle',
          subjectId: mySubjectId,
          sessionStartedAt: null,
          todaySecs: getTodayTotalSeconds(),
          note: statusNote,
        },
      ]);
      return;
    }

    setConnState('connecting');
    const channel = supabase.channel(`yks-library-${roomId}`, {
      config: { presence: { key: clientIdRef.current }, broadcast: { self: false } },
    });

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState<Partial<SeatOccupant>>();
        const list: SeatOccupant[] = [];
        for (const [id, metas] of Object.entries(state)) {
          const m = metas?.[metas.length - 1] || metas?.[0];
          if (!m) continue;
          list.push({
            id,
            name: m.name || 'Öğrenci',
            track: m.track || 'SAY',
            tableIndex: typeof m.tableIndex === 'number' ? m.tableIndex : -1,
            seatIndex: typeof m.seatIndex === 'number' ? m.seatIndex : -1,
            status: m.status === 'studying' || m.status === 'break' ? m.status : 'idle',
            subjectId: m.subjectId || 'tarih',
            sessionStartedAt: typeof m.sessionStartedAt === 'number' ? m.sessionStartedAt : null,
            todaySecs: Number(m.todaySecs) || 0,
            note: m.note || '',
          });
        }
        setMembers(list);
      })
      .on('broadcast', { event: 'room:announcement' }, ({ payload }) => {
        if (payload && typeof payload.text === 'string') {
          setAnnouncement(payload.text.slice(0, 140));
        }
      });

    channel.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        setConnState('connected');
        // Pick first open seat if my current seat is already taken by someone else
        const existing = channel.presenceState<Partial<SeatOccupant>>();
        const taken = new Set<string>();
        Object.entries(existing).forEach(([id, metas]) => {
          if (id === clientIdRef.current) return;
          const m = metas?.[0];
          if (m && typeof m.tableIndex === 'number' && typeof m.seatIndex === 'number' && m.tableIndex >= 0) {
            taken.add(`${m.tableIndex}-${m.seatIndex}`);
          }
        });
        let tIdx = seatRef.current.tableIndex;
        let sIdx = seatRef.current.seatIndex;
        if (taken.has(`${tIdx}-${sIdx}`)) {
          let found = false;
          for (let t = 0; t < TABLE_COUNT && !found; t++) {
            for (let s = 0; s < SEATS_PER_TABLE && !found; s++) {
              if (!taken.has(`${t}-${s}`)) {
                tIdx = t;
                sIdx = s;
                found = true;
              }
            }
          }
          setMyTable(tIdx);
          setMySeat(sIdx);
          setIsSeated(found);
        }
        await channel.track({
          id: clientIdRef.current,
          name: displayName,
          track: displayTrack,
          tableIndex: tIdx,
          seatIndex: sIdx,
          status: statusRef.current.status,
          subjectId: statusRef.current.subjectId,
          sessionStartedAt: statusRef.current.startedAt,
          todaySecs: getTodayTotalSeconds(),
          note: statusRef.current.note,
        });
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        setConnState('offline');
      }
    });

    channelRef.current = channel;
    return () => {
      supabase?.removeChannel(channel).catch(() => {});
      channelRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, displayName, displayTrack]);

  // Flush elapsed study seconds safely to localStorage YPT logs
  const flushStudySeconds = useCallback((elapsedSecs: number) => {
    if (elapsedSecs <= 0) return;
    const total = logStudySeconds(statusRef.current.subjectId, elapsedSecs);
    setTodayTotalSecs(total);
    setTodayBySubject(getTodaySubjectSeconds());
    // 1 Akçe per 5 full minutes studied
    if (elapsedSecs >= 300) {
      awardAkce(Math.floor(elapsedSecs / 300));
    }
  }, []);

  // Global 1-second clock tick for live animated desk timers & Pomodoro completion
  useEffect(() => {
    const id = window.setInterval(() => {
      const now = Date.now();
      setNowMs(now);

      if (statusRef.current.status === 'studying' && statusRef.current.startedAt) {
        const deltaSinceLastFlush = Math.floor((now - lastLoggedTickRef.current) / 1000);
        if (deltaSinceLastFlush >= 15) {
          lastLoggedTickRef.current += deltaSinceLastFlush * 1000;
          const total = logStudySeconds(statusRef.current.subjectId, deltaSinceLastFlush);
          setTodayTotalSecs(total);
          setTodayBySubject(getTodaySubjectSeconds());
        }

        if (timerMode === 'pomodoro' && pomoDeadlineMs > 0) {
          const rem = Math.max(0, Math.ceil((pomoDeadlineMs - now) / 1000));
          setPomoRemainingSecs(rem);
          if (rem === 0) {
            setDeskStatus('break');
            setSessionStartMs(null);
            setPomoDeadlineMs(0);
            awardAkce(5);
            if (soundEnabled) playTone('complete');
            pushPresence({ status: 'break', sessionStartedAt: null, todaySecs: getTodayTotalSeconds() });
          }
        }
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerMode, pomoDeadlineMs, soundEnabled, pushPresence]);

  // Optional YPT-style Focus Shield (tab-leave auto-pause warning)
  useEffect(() => {
    if (!focusShield) return;
    const onVis = () => {
      if (document.visibilityState === 'hidden' && statusRef.current.status === 'studying') {
        const elapsed = statusRef.current.startedAt
          ? Math.max(0, Math.floor((Date.now() - lastLoggedTickRef.current) / 1000))
          : 0;
        flushStudySeconds(elapsed);
        setDeskStatus('break');
        setSessionStartMs(null);
        setShieldNotice('Odak Kalkanı: Sekmeden ayrıldığın için sayacın mola moduna alındı.');
        pushPresence({ status: 'break', sessionStartedAt: null, todaySecs: getTodayTotalSeconds() });
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [focusShield, flushStudySeconds, pushPresence]);

  const startStudying = () => {
    if (!isSeated) {
      setShieldNotice('Önce masalardan boş bir sandalyeye otur.');
      return;
    }
    const now = Date.now();
    setShieldNotice(null);
    setDeskStatus('studying');
    setSessionStartMs(now);
    lastLoggedTickRef.current = now;
    if (timerMode === 'pomodoro') {
      const targetSecs = pomoRemainingSecs > 0 ? pomoRemainingSecs : pomoMins * 60;
      setPomoDeadlineMs(now + targetSecs * 1000);
    }
    if (soundEnabled) playTone('ok');
    pushPresence({
      status: 'studying',
      subjectId: mySubjectId,
      sessionStartedAt: now,
      todaySecs: getTodayTotalSeconds(),
    });
  };

  const pauseOrBreak = () => {
    const now = Date.now();
    if (deskStatus === 'studying' && lastLoggedTickRef.current > 0) {
      const delta = Math.max(0, Math.floor((now - lastLoggedTickRef.current) / 1000));
      flushStudySeconds(delta);
    }
    if (timerMode === 'pomodoro' && pomoDeadlineMs > 0) {
      setPomoRemainingSecs(Math.max(0, Math.ceil((pomoDeadlineMs - now) / 1000)));
      setPomoDeadlineMs(0);
    }
    setDeskStatus('break');
    setSessionStartMs(null);
    pushPresence({
      status: 'break',
      sessionStartedAt: null,
      todaySecs: getTodayTotalSeconds(),
    });
  };

  const resetTimer = () => {
    if (deskStatus === 'studying' && lastLoggedTickRef.current > 0) {
      flushStudySeconds(Math.max(0, Math.floor((Date.now() - lastLoggedTickRef.current) / 1000)));
    }
    setDeskStatus('idle');
    setSessionStartMs(null);
    setPomoDeadlineMs(0);
    setPomoRemainingSecs(pomoMins * 60);
    pushPresence({ status: 'idle', sessionStartedAt: null, todaySecs: getTodayTotalSeconds() });
  };

  const sitAtSeat = (tableIndex: number, seatIndex: number) => {
    const taken = members.some(
      (m) => m.id !== clientIdRef.current && m.tableIndex === tableIndex && m.seatIndex === seatIndex
    );
    if (taken) return;
    setMyTable(tableIndex);
    setMySeat(seatIndex);
    setIsSeated(true);
    setShieldNotice(null);
    pushPresence({ tableIndex, seatIndex, seated: true });
  };

  const standUp = () => {
    if (deskStatus === 'studying' && lastLoggedTickRef.current > 0) {
      flushStudySeconds(Math.max(0, Math.floor((Date.now() - lastLoggedTickRef.current) / 1000)));
    }
    setDeskStatus('idle');
    setSessionStartMs(null);
    setIsSeated(false);
    pushPresence({ seated: false, status: 'idle', sessionStartedAt: null });
  };

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newGroupName.trim();
    if (!name) return;
    const code = randomGroupCode();
    const group: RoomDef = {
      id: `grup-${code}`,
      title: name.slice(0, 32),
      subtitle: `Özel grup · Kod: ${code}`,
      defaultMinutes: 25,
      isCustom: true,
      code,
    };
    const next = [group, ...customGroups].slice(0, 8);
    setCustomGroups(next);
    try {
      localStorage.setItem(CUSTOM_GROUPS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setRoomId(group.id);
    setNewGroupName('');
    setShowGroupForm(false);
  };

  const handleJoinGroupCode = (e: React.FormEvent) => {
    e.preventDefault();
    const code = joinGroupCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    if (code.length < 4) return;
    const id = `grup-${code}`;
    if (!customGroups.some((g) => g.id === id)) {
      const next: RoomDef[] = [
        { id, title: `Grup ${code}`, subtitle: `Özel grup · Kod: ${code}`, defaultMinutes: 25, isCustom: true, code },
        ...customGroups,
      ].slice(0, 8);
      setCustomGroups(next);
      try {
        localStorage.setItem(CUSTOM_GROUPS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
    }
    setRoomId(id);
    setJoinGroupCode('');
    setShowGroupForm(false);
  };

  const copyInviteLink = () => {
    const code = activeRoom.code || activeRoom.id;
    const url = new URL(window.location.href);
    if (activeRoom.code) url.searchParams.set('room', code);
    navigator.clipboard?.writeText(url.toString()).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  };

  const sendAnnouncement = () => {
    const clean = announcementInput.trim().slice(0, 140);
    if (!clean) return;
    setAnnouncement(clean);
    setAnnouncementInput('');
    channelRef.current?.send({ type: 'broadcast', event: 'room:announcement', payload: { text: clean } });
  };

  const myActiveSubject = YPT_SUBJECTS.find((s) => s.id === mySubjectId) || YPT_SUBJECTS[0];
  const liveSessionSecs =
    deskStatus === 'studying' && sessionStartMs
      ? Math.max(0, Math.floor((nowMs - sessionStartMs) / 1000))
      : 0;
  const displayedTimer =
    timerMode === 'stopwatch'
      ? formatStudyHMS(todayTotalSecs + liveSessionSecs)
      : formatStudyHMS(pomoRemainingSecs);

  const studyingCount = members.filter((m) => m.status === 'studying').length;
  const goalPct = Math.min(100, Math.round((todayTotalSecs / Math.max(1, dailyGoalMins * 60)) * 100));

  const rankedMembers = useMemo(() => {
    return [...members]
      .map((m) => {
        const live = m.status === 'studying' && m.sessionStartedAt ? Math.max(0, Math.floor((nowMs - m.sessionStartedAt) / 1000)) : 0;
        return { ...m, totalNow: m.todaySecs + live };
      })
      .sort((a, b) => b.totalNow - a.totalNow);
  }, [members, nowMs]);

  return (
    <div className="space-y-8 pb-12">
      {/* Moody Library Hero */}
      <section className="relative rounded-2xl overflow-hidden bg-[#090c12] min-h-[205px] flex items-end border border-[#1f293b]">
        <img
          src="/src/assets/images/study_room_library_1798369642331.jpg"
          alt="4 kişilik masalı sanal kütüphane"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090c12] via-[#090c12]/70 to-[#090c12]/30" />
        <div className="relative z-10 w-full p-6 sm:p-9 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-[#f5b951]">
              YPT Tarzı Kütüphane · 4 Kişilik Masalar · Özel Çalışma Grupları · Sıfır Bot
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Sanal Kütüphane &amp; Gruplar
            </h1>
            <p className="text-sm text-slate-200/90 leading-relaxed">
              Boş bir masaya otur, dersini seç ve çalışmaya başla. Başlattığın anda masandaki öğrenci figürü ve okuma lamban odadaki herkeste canlı olarak yanar.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => setShowGroupForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#d99b38] text-[#090c12] px-4 py-2 text-xs font-bold hover:opacity-90"
            >
              <Plus className="w-3.5 h-3.5" /> Grup Oluştur / Katıl
            </button>
            {activeRoom.code && (
              <button
                onClick={copyInviteLink}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 text-white px-3.5 py-2 text-xs font-semibold hover:bg-white/20"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Link2 className="w-3.5 h-3.5" />}
                {copiedLink ? 'Link Kopyalandı' : `Davet (${activeRoom.code})`}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Create / Join Group Drawer */}
      {showGroupForm && (
        <div className="surface-card rounded-2xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <form onSubmit={handleCreateGroup} className="space-y-2.5">
            <p className="text-xs font-bold text-stone-900 dark:text-white">Yeni Çalışma Grubu Oluştur</p>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={32}
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                placeholder="Örn. 12-A Gece Kampı"
                className="flex-1 rounded-lg border border-stone-300 dark:border-[#243044] bg-white dark:bg-[#0c1018] px-3 py-2 text-xs text-stone-900 dark:text-white"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-stone-900 dark:bg-[#d99b38] text-white dark:text-[#090c12] text-xs font-semibold whitespace-nowrap"
              >
                Oluştur
              </button>
            </div>
          </form>
          <form onSubmit={handleJoinGroupCode} className="space-y-2.5">
            <p className="text-xs font-bold text-stone-900 dark:text-white">Kodla Özel Gruba Katıl</p>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={joinGroupCode}
                onChange={(e) => setJoinGroupCode(e.target.value.toUpperCase())}
                placeholder="6 haneli grup kodu..."
                className="flex-1 rounded-lg border border-stone-300 dark:border-[#243044] bg-white dark:bg-[#0c1018] px-3 py-2 font-mono text-xs uppercase tracking-widest text-stone-900 dark:text-white"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg border border-stone-300 dark:border-[#243044] text-stone-800 dark:text-white text-xs font-semibold whitespace-nowrap"
              >
                Katıl
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Room & Group Tabs */}
      <div className="flex flex-wrap gap-2">
        {activeRoomsList.map((room) => {
          const active = room.id === roomId;
          return (
            <button
              key={room.id}
              onClick={() => setRoomId(room.id)}
              className={`rounded-xl px-4 py-2.5 text-left border transition-colors ${
                active
                  ? 'border-[#d99b38] bg-[#d99b38]/12 text-stone-900 dark:text-white'
                  : 'surface-card text-stone-700 dark:text-slate-300 hover:border-stone-400 dark:hover:border-slate-600'
              }`}
            >
              <p className="font-display text-sm font-bold leading-none">{room.title}</p>
              <p className="text-[11px] text-stone-500 dark:text-slate-400 mt-1">
                {room.isCustom && room.code ? `Grup Kodu: ${room.code}` : `${room.defaultMinutes} dk`}
              </p>
            </button>
          );
        })}
      </div>

      {shieldNotice && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs font-medium text-amber-900 dark:text-amber-200 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" /> {shieldNotice}
          </span>
          <button onClick={() => setShieldNotice(null)} className="text-[11px] underline">
            Kapat
          </button>
        </div>
      )}

      {announcement && (
        <div className="rounded-xl border border-[#d99b38]/35 bg-[#d99b38]/10 px-4 py-2.5 text-xs text-stone-800 dark:text-[#f5b951] flex items-center gap-2">
          <Megaphone className="w-4 h-4 shrink-0" />
          <span className="font-medium">{announcement}</span>
        </div>
      )}

      {/* Main Split: Left 4-Seat Library Floor · Right YPT Timer & Group Board */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 4-Seat Library Floor (16 real interactive seats) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-stone-900 dark:text-white flex items-center gap-2">
                {activeRoom.title}
                <span className="text-xs font-mono font-normal text-stone-500 dark:text-slate-400">
                  ({members.length} kişi · {studyingCount} çalışıyor)
                </span>
              </h2>
              <p className="text-xs text-stone-500 dark:text-slate-400 mt-0.5">
                Bir masada boş koltuğa tıklayarak otur. Işığı yanan öğrenci figürleri şu an aktif çalışıyor.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {isSeated && (
                <button
                  onClick={standUp}
                  className="px-3 py-1.5 rounded-lg border border-stone-300 dark:border-[#243044] text-xs font-semibold text-stone-700 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-[#171e2e]"
                >
                  Masadan Kalk
                </button>
              )}
              <span className="inline-flex items-center gap-1 text-[11px] text-stone-500 dark:text-slate-400">
                {connState === 'connected' ? (
                  <>
                    <Wifi className="w-3.5 h-3.5 text-emerald-500" /> Canlı
                  </>
                ) : (
                  <>
                    <WifiOff className="w-3.5 h-3.5 text-amber-500" /> Yerel
                  </>
                )}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: TABLE_COUNT }).map((_, tIdx) => {
              const tableOccupants = members.filter((m) => m.tableIndex === tIdx);
              const tableActive = tableOccupants.filter((m) => m.status === 'studying').length;
              return (
                <div
                  key={tIdx}
                  className="surface-card rounded-2xl p-4 space-y-3 border border-stone-200 dark:border-[#1f293b]"
                >
                  <div className="flex items-center justify-between text-xs border-b border-stone-200/70 dark:border-[#1f293b] pb-2">
                    <span className="font-display font-bold text-stone-900 dark:text-white">
                      Masa {tIdx + 1} (4 Kişilik)
                    </span>
                    <span className="font-mono text-[11px] text-stone-500 dark:text-slate-400 tabular-nums">
                      {tableOccupants.length}/4 dolu · {tableActive} aktif
                    </span>
                  </div>

                  {/* 2×2 seats facing the shared library table center */}
                  <div className="grid grid-cols-2 gap-2.5">
                    {Array.from({ length: SEATS_PER_TABLE }).map((__, sIdx) => {
                      const occupant =
                        members.find((m) => m.tableIndex === tIdx && m.seatIndex === sIdx) || null;
                      return (
                        <StudyDeskFigure
                          key={sIdx}
                          occupant={occupant}
                          isMe={occupant?.id === clientIdRef.current}
                          nowMs={nowMs}
                          seatLabel={`Sandalye ${sIdx + 1}`}
                          onSit={() => sitAtSeat(tIdx, sIdx)}
                        />
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Room Announcement Broadcaster */}
          <div className="surface-card rounded-xl p-4 flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              maxLength={140}
              value={announcementInput}
              onChange={(e) => setAnnouncementInput(e.target.value)}
              placeholder="Masaya kısa duyuru veya hedef bırak (ör. 21:00'da 20 dk mola)..."
              className="flex-1 rounded-lg border border-stone-300 dark:border-[#243044] bg-white dark:bg-[#0c1018] px-3 py-2 text-xs text-stone-900 dark:text-white"
            />
            <button
              onClick={sendAnnouncement}
              className="px-4 py-2 rounded-lg border border-stone-300 dark:border-[#243044] text-xs font-semibold text-stone-800 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-[#171e2e] whitespace-nowrap"
            >
              Duyuru Sabitle
            </button>
          </div>
        </div>

        {/* Right Rail: YPT Controls + Subject Picker + Daily Stats + Live Group Ranking */}
        <div className="lg:col-span-4 space-y-4">
          {/* Timer Control Card */}
          <div className="surface-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex p-1 rounded-lg bg-stone-200/70 dark:bg-[#0c1018] gap-1">
                <button
                  onClick={() => { setTimerMode('stopwatch'); resetTimer(); }}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md ${
                    timerMode === 'stopwatch'
                      ? 'bg-white dark:bg-[#d99b38] text-stone-900 dark:text-[#090c12]'
                      : 'text-stone-600 dark:text-slate-400'
                  }`}
                >
                  Kronometre
                </button>
                <button
                  onClick={() => { setTimerMode('pomodoro'); resetTimer(); }}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md ${
                    timerMode === 'pomodoro'
                      ? 'bg-white dark:bg-[#d99b38] text-stone-900 dark:text-[#090c12]'
                      : 'text-stone-600 dark:text-slate-400'
                  }`}
                >
                  Pomodoro
                </button>
              </div>
              <button
                onClick={() => setSoundEnabled((s) => !s)}
                aria-label="Ses değiştir"
                className="p-1.5 rounded-md text-stone-500 hover:text-stone-900 dark:hover:text-white"
              >
                {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
            </div>

            <div className="text-center py-2 space-y-1">
              <p className="text-xs font-semibold" style={{ color: myActiveSubject.color }}>
                {myActiveSubject.label} · {deskStatus === 'studying' ? 'Aktif Çalışıyor' : deskStatus === 'break' ? 'Molada' : 'Hazır'}
              </p>
              <p className="font-mono text-4xl font-bold tabular-nums text-stone-900 dark:text-white">
                {displayedTimer}
              </p>
              {timerMode === 'pomodoro' && deskStatus !== 'studying' && (
                <div className="flex justify-center gap-1.5 pt-2">
                  {[25, 45, 50].map((m) => (
                    <button
                      key={m}
                      onClick={() => { setPomoMins(m); setPomoRemainingSecs(m * 60); }}
                      className={`px-2.5 py-1 rounded text-[11px] font-mono border ${
                        pomoMins === m
                          ? 'border-[#d99b38] text-amber-700 dark:text-[#f5b951]'
                          : 'border-stone-200 dark:border-[#1f293b] text-stone-500 dark:text-slate-400'
                      }`}
                    >
                      {m} dk
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              {deskStatus !== 'studying' ? (
                <button
                  onClick={startStudying}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-stone-900 dark:bg-[#d99b38] text-white dark:text-[#090c12] text-sm font-semibold hover:opacity-90"
                >
                  <Play className="w-4 h-4" /> Çalışmaya Başla
                </button>
              ) : (
                <button
                  onClick={pauseOrBreak}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-500"
                >
                  <Coffee className="w-4 h-4" /> Mola Ver
                </button>
              )}
              <button
                onClick={resetTimer}
                aria-label="Sıfırla"
                title="Sıfırla"
                className="p-2.5 rounded-lg border border-stone-300 dark:border-[#243044] text-stone-600 dark:text-slate-300"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            {/* YPT Subject Selector */}
            <div className="space-y-2 pt-2 border-t border-stone-200/70 dark:border-[#1f293b]">
              <p className="text-[11px] font-semibold text-stone-500 dark:text-slate-400">
                Çalıştığın Ders (masanda renkli görünür)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {YPT_SUBJECTS.map((subj) => {
                  const selected = mySubjectId === subj.id;
                  return (
                    <button
                      key={subj.id}
                      onClick={() => {
                        setMySubjectId(subj.id);
                        pushPresence({ subjectId: subj.id });
                      }}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-medium transition-colors ${
                        selected
                          ? 'border-stone-900 dark:border-[#f5b951] bg-stone-900/5 dark:bg-white/10 text-stone-900 dark:text-white'
                          : 'border-stone-200 dark:border-[#1f293b] text-stone-600 dark:text-slate-400'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: subj.color }} />
                      {subj.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Focus Shield */}
            <label className="flex items-center justify-between gap-2 pt-2 border-t border-stone-200/70 dark:border-[#1f293b] text-xs cursor-pointer">
              <span className="text-stone-600 dark:text-slate-300">
                Odak Kalkanı (sekme değişince mola ver)
              </span>
              <input
                type="checkbox"
                checked={focusShield}
                onChange={(e) => setFocusShield(e.target.checked)}
                className="accent-[#d99b38]"
              />
            </label>
          </div>

          {/* Daily YPT Goal & Breakdown */}
          <div className="surface-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-stone-900 dark:text-white flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-[#d99b38]" /> Bugünkü Çalışmam
              </h3>
              <select
                value={dailyGoalMins}
                onChange={(e) => {
                  const m = Number(e.target.value);
                  setDailyGoalMinsState(m);
                  setDailyGoalMinutes(m);
                }}
                className="rounded border border-stone-200 dark:border-[#243044] bg-transparent px-1.5 py-0.5 text-[11px] font-mono text-stone-600 dark:text-slate-300"
              >
                {[120, 240, 360, 480, 600].map((m) => (
                  <option key={m} value={m} className="dark:bg-[#10151f]">
                    Hedef {m / 60} sa
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between font-mono text-xs tabular-nums">
                <span className="font-bold text-stone-900 dark:text-[#f5b951]">
                  {formatShortDuration(todayTotalSecs + liveSessionSecs)}
                </span>
                <span className="text-stone-500 dark:text-slate-400">%{goalPct}</span>
              </div>
              <div className="h-2 rounded-full bg-stone-200 dark:bg-[#1f293b] overflow-hidden">
                <div
                  className="h-full bg-[#d99b38] transition-all duration-300"
                  style={{ width: `${goalPct}%` }}
                />
              </div>
            </div>

            {/* Subject distribution */}
            <div className="space-y-1 pt-1">
              {Object.entries(todayBySubject)
                .filter(([, secs]) => secs > 0)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 4)
                .map(([subId, secs]) => {
                  const sub = YPT_SUBJECTS.find((s) => s.id === subId) || YPT_SUBJECTS[0];
                  return (
                    <div key={subId} className="flex items-center justify-between text-[11px] tabular-nums">
                      <span className="inline-flex items-center gap-1.5 text-stone-600 dark:text-slate-300">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: sub.color }} />
                        {sub.label}
                      </span>
                      <span className="font-mono text-stone-500 dark:text-slate-400">
                        {formatShortDuration(secs)}
                      </span>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Live Group Ranking */}
          <div className="surface-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-stone-900 dark:text-white flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-500" /> Canlı Oda Sıralaması
              </h3>
              <span className="text-[11px] text-stone-500 dark:text-slate-400 tabular-nums">
                {rankedMembers.length} öğrenci
              </span>
            </div>

            <div className="divide-y divide-stone-200/70 dark:divide-[#1f293b]">
              {rankedMembers.map((m, i) => {
                const sub = YPT_SUBJECTS.find((s) => s.id === m.subjectId) || YPT_SUBJECTS[0];
                return (
                  <div key={m.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono font-bold text-stone-400 w-4 tabular-nums">
                        {i + 1}.
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-stone-900 dark:text-white truncate">
                          {m.id === clientIdRef.current ? `${m.name} (Sen)` : m.name}
                        </p>
                        <p className="text-[10px] text-stone-500 dark:text-slate-400 truncate">
                          {m.tableIndex >= 0 ? `Masa ${m.tableIndex + 1} · ` : ''}
                          {m.status === 'studying' ? `${sub.label} çalışıyor` : m.status === 'break' ? 'Molada' : 'Hazır'}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono font-bold text-amber-700 dark:text-[#f5b951] tabular-nums shrink-0">
                      {formatShortDuration(m.totalNow)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Share quick button for default rooms */}
          {activeRoom.code && (
            <button
              onClick={copyInviteLink}
              className="w-full py-2.5 rounded-xl border border-stone-300 dark:border-[#243044] text-xs font-semibold text-stone-700 dark:text-slate-300 inline-flex items-center justify-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" />
              {copiedLink ? 'Davet Linki Kopyalandı' : 'Grup Davet Linkini Kopyala'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
