import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Megaphone, ShieldAlert, Trophy, Wifi, WifiOff } from 'lucide-react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { AuthUser } from '../lib/auth';
import { playTone } from '../lib/audio';
import {
  formatShortDuration,
  getDailyGoalMinutes,
  getTodayTotalSeconds,
  setDailyGoalMinutes,
  YPT_SUBJECTS,
} from '../lib/progressStore';
import { loadSession } from '../lib/studySession';
import { TimerPanel } from './library/TimerPanel';
import { useStudyTimer } from './library/useStudyTimer';
import { DeskMemberStatus, SeatOccupant } from './StudyDeskFigure';
import { LibraryTable } from './library/LibraryTable';
import { CharacterPicker } from './library/CharacterPicker';
import { Groups } from './library/Groups';
import { loadPrefs, savePrefs, type CharacterId } from '../lib/preferences';
import { pushStatus, type StudyGroup } from '../lib/studyGroups';

interface StudyRoomsProps {
  currentUser: AuthUser | null;
  onRequireLogin: () => void;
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

const SEATS_PER_TABLE = 4;

const inviteCode = (): string => (new URLSearchParams(window.location.search).get('room') || '').trim().toUpperCase().slice(0, 6);

export const StudyRooms: React.FC<StudyRoomsProps> = ({ currentUser, onRequireLogin }) => {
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

  const userId = currentUser?.provider === 'supabase' ? currentUser.id : undefined;
  const [view, setView] = useState<'halls' | 'groups'>(() => (inviteCode() ? 'groups' : 'halls'));
  const [hallId, setHallId] = useState(DEFAULT_ROOMS[0].id);
  const [group, setGroup] = useState<StudyGroup | null>(null);
  const [character, setCharacter] = useState<CharacterId>(() => loadPrefs().character);
  const roomId = view === 'groups' && group ? `grup-${group.code}` : hallId;
  const hall = DEFAULT_ROOMS.find((r) => r.id === hallId) ?? DEFAULT_ROOMS[0];
  const roomTitle = view === 'groups' && group ? group.name : hall.title;
  const tableCount = view === 'groups' && group ? Math.max(1, Math.ceil(group.max_members / SEATS_PER_TABLE)) : 4;
  const showTables = view === 'halls' || !!group;

  // Realtime room state
  const [members, setMembers] = useState<SeatOccupant[]>([]);
  const [connState, setConnState] = useState<'connecting' | 'connected' | 'offline'>('connecting');
  const [announcement, setAnnouncement] = useState('');
  const [announcementInput, setAnnouncementInput] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(() => loadPrefs().soundEnabled);

  // My seat & study state
  const [myTable, setMyTable] = useState<number>(0);
  const [mySeat, setMySeat] = useState<number>(0);
  const [isSeated, setIsSeated] = useState<boolean>(true);
  const [focusShield, setFocusShield] = useState(() => loadPrefs().focusShield);
  const [shieldNotice, setShieldNotice] = useState<string | null>(null);
  const [dailyGoalMins, setDailyGoalMinsState] = useState<number>(() => getDailyGoalMinutes());
  const timer = useStudyTimer(soundEnabled);
  const { status: deskStatus, subjectId: mySubjectId, nowMs } = timer;

  const channelRef = useRef<RealtimeChannel | null>(null);

  // Refs for callbacks
  const seatRef = useRef({ tableIndex: myTable, seatIndex: mySeat, seated: isSeated });
  const statusRef = useRef<{ status: DeskMemberStatus; subjectId: string }>({ status: deskStatus, subjectId: mySubjectId });
  seatRef.current = { tableIndex: myTable, seatIndex: mySeat, seated: isSeated };
  statusRef.current = { status: deskStatus, subjectId: mySubjectId };
  const announcementRef = useRef(announcement);
  announcementRef.current = announcement;

  // todaySecs ve sessionStartedAt aynı andan okunur; karşı tarafta süre iki kez sayılmaz.
  const buildPresence = useCallback((): SeatOccupant => {
    const seat = seatRef.current;
    const session = loadSession();
    return {
      id: clientIdRef.current,
      name: displayName,
      track: displayTrack,
      tableIndex: seat.seated ? seat.tableIndex : -1,
      seatIndex: seat.seated ? seat.seatIndex : -1,
      status: statusRef.current.status,
      subjectId: statusRef.current.subjectId,
      sessionStartedAt: session ? session.flushedAt : null,
      todaySecs: getTodayTotalSeconds(),
      note: '',
      character: loadPrefs().character,
    };
  }, [displayName, displayTrack]);

  const pushPresence = useCallback(() => {
    const payload = buildPresence();
    const ch = channelRef.current;
    if (ch && isSupabaseConfigured) {
      ch.track(payload).catch(() => {});
    } else {
      setMembers(payload.tableIndex >= 0 ? [payload] : []);
    }
  }, [buildPresence]);

  useEffect(() => {
    pushPresence();
  }, [deskStatus, mySubjectId, myTable, mySeat, isSeated, character, pushPresence]);

  // Grup üyeleri beni ve süremi görsün
  const [statusVersion, setStatusVersion] = useState(0);
  useEffect(() => {
    if (!userId) return;
    const push = () =>
      pushStatus({ id: userId, name: displayName, track: displayTrack, character, subject: mySubjectId })
        .then(() => setStatusVersion((v) => v + 1))
        .catch(() => {});
    push();
    const id = window.setInterval(push, 60_000);
    return () => window.clearInterval(id);
  }, [userId, displayName, displayTrack, character, mySubjectId, deskStatus]);

  // Connect to room / study group Realtime channel
  useEffect(() => {
    setAnnouncement('');
    if (deskStatus === 'idle') timer.changePomoMins(view === 'halls' ? hall.defaultMinutes : loadPrefs().pomoMins);

    if (!isSupabaseConfigured || !supabase) {
      setConnState('offline');
      setMembers([buildPresence()]);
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
            character: typeof m.character === 'string' ? m.character : 'kedi',
          });
        }
        setMembers(list);
      })
      .on('presence', { event: 'join' }, () => {
        // Sonradan gelen de sabit duyuruyu görsün
        const text = announcementRef.current;
        if (text) channel.send({ type: 'broadcast', event: 'room:announcement', payload: { text } });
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
          for (let t = 0; t < tableCount && !found; t++) {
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
        seatRef.current = { ...seatRef.current, tableIndex: tIdx, seatIndex: sIdx };
        await channel.track(buildPresence());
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

  // Odak Kalkanı: sekmeden ayrılınca mola
  const pauseRef = useRef(timer.pause);
  pauseRef.current = timer.pause;
  useEffect(() => {
    if (!focusShield) return;
    const onVis = () => {
      if (document.visibilityState === 'hidden' && statusRef.current.status === 'studying') {
        pauseRef.current();
        setShieldNotice('Sekmeden ayrıldığın için sayaç mola moduna alındı.');
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [focusShield]);

  const startStudying = () => {
    if (!isSeated) {
      setShieldNotice('Önce masalardan boş bir sandalyeye otur.');
      return;
    }
    setShieldNotice(null);
    timer.start();
    if (soundEnabled) playTone('ok');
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
  };

  const standUp = () => {
    timer.reset();
    setIsSeated(false);
  };

  const sendAnnouncement = () => {
    const clean = announcementInput.trim().slice(0, 140);
    if (!clean) return;
    setAnnouncement(clean);
    setAnnouncementInput('');
    channelRef.current?.send({ type: 'broadcast', event: 'room:announcement', payload: { text: clean } });
  };

  const studyingCount = members.filter((m) => m.status === 'studying').length;

  const rankedMembers = useMemo(() => {
    return [...members]
      .map((m) => {
        const live = m.status === 'studying' && m.sessionStartedAt ? Math.max(0, Math.floor((nowMs - m.sessionStartedAt) / 1000)) : 0;
        return { ...m, totalNow: m.todaySecs + live };
      })
      .sort((a, b) => b.totalNow - a.totalNow);
  }, [members, nowMs]);

  return (
    <div className="space-y-6 pb-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-stone-900 dark:text-white tracking-tight">
            Ortak Kütüphane
          </h1>
          <p className="mt-1 text-sm text-stone-600 dark:text-slate-300">
            Karakterini seç, masana otur, sayacı başlat. Grup kurup arkadaşlarının süresini gör.
          </p>
        </div>
        <div className="surface-card inline-flex rounded-full p-1">
          {(['halls', 'groups'] as const).map((v) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={`rounded-full px-5 py-2 text-sm font-bold ${view === v ? 'bg-[#c81e5b] text-white' : 'text-stone-700 dark:text-slate-300'}`}>
              {v === 'halls' ? 'Salonlar' : 'Gruplar'}
            </button>
          ))}
        </div>
      </header>

      <CharacterPicker
        value={character}
        onChange={(id) => {
          setCharacter(id);
          savePrefs({ character: id }, userId ? currentUser : null);
        }}
      />

      {view === 'halls' ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {DEFAULT_ROOMS.map((room) => {
            const active = room.id === hallId;
            return (
              <button key={room.id} onClick={() => setHallId(room.id)} aria-pressed={active} className={`rounded-2xl px-4 py-3 text-left border-2 ${active ? 'border-[#c81e5b] bg-[#c81e5b] text-white' : 'surface-card text-stone-800 dark:text-slate-200'}`}>
                <span className="block font-display text-sm font-bold">{room.title}</span>
                <span className={`mt-1 block text-xs ${active ? 'text-white/85' : 'text-stone-500 dark:text-slate-400'}`}>
                  {active ? `${members.length} kişi, ${studyingCount} çalışıyor` : `${room.defaultMinutes} dk odak`}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <Groups userId={userId} selected={group} onSelect={setGroup} initialCode={inviteCode()} refreshKey={String(statusVersion)} onRequireLogin={onRequireLogin} />
      )}

      <TimerPanel
        timer={timer}
        onStart={startStudying}
        goalMins={dailyGoalMins}
        onGoalChange={(m) => {
          setDailyGoalMinsState(m);
          setDailyGoalMinutes(m);
          savePrefs({}, userId ? currentUser : null);
        }}
        soundEnabled={soundEnabled}
        onToggleSound={() => {
          setSoundEnabled(!soundEnabled);
          savePrefs({ soundEnabled: !soundEnabled }, userId ? currentUser : null);
        }}
        focusShield={focusShield}
        onToggleShield={(value) => {
          setFocusShield(value);
          savePrefs({ focusShield: value }, userId ? currentUser : null);
        }}
      />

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
        <div className="rounded-xl border border-[#ff5c8d]/35 bg-[#ff5c8d]/10 px-4 py-2.5 text-xs text-stone-800 dark:text-[#ff8fb0] flex items-center gap-2">
          <Megaphone className="w-4 h-4 shrink-0" />
          <span className="font-medium">{announcement}</span>
        </div>
      )}

      {/* Main Split: Left 4-Seat Library Floor · Right YPT Timer & Group Board */}
      {showTables && (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 4-Seat Library Floor (16 real interactive seats) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-stone-900 dark:text-white flex items-center gap-2">
                {roomTitle}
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
                  className="px-3 py-1.5 rounded-lg border border-stone-300 dark:border-[#2b3166] text-xs font-semibold text-stone-700 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-[#1e2352]"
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
            {Array.from({ length: tableCount }).map((_, tIdx) => (
              <LibraryTable
                key={tIdx}
                index={tIdx}
                occupants={members.filter((m) => m.tableIndex === tIdx)}
                myId={clientIdRef.current}
                nowMs={nowMs}
                onSit={(seat) => sitAtSeat(tIdx, seat)}
              />
            ))}
          </div>

          {/* Room Announcement Broadcaster */}
          <div className="surface-card rounded-xl p-4 flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              maxLength={140}
              value={announcementInput}
              onChange={(e) => setAnnouncementInput(e.target.value)}
              placeholder="Masaya kısa duyuru veya hedef bırak (ör. 21:00'da 20 dk mola)..."
              className="flex-1 rounded-lg border border-stone-300 dark:border-[#2b3166] bg-white dark:bg-[#151940] px-3 py-2 text-xs text-stone-900 dark:text-white"
            />
            <button
              onClick={sendAnnouncement}
              className="px-4 py-2 rounded-lg border border-stone-300 dark:border-[#2b3166] text-xs font-semibold text-stone-800 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-[#1e2352] whitespace-nowrap"
            >
              Duyuru Sabitle
            </button>
          </div>
        </div>

        {/* Right Rail: YPT Controls + Subject Picker + Daily Stats + Live Group Ranking */}
        <div className="lg:col-span-4 space-y-4">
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

            <div className="divide-y divide-stone-200/70 dark:divide-[#2b3166]">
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
                    <span className="font-mono font-bold text-amber-700 dark:text-[#ff8fb0] tabular-nums shrink-0">
                      {formatShortDuration(m.totalNow)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </div>
      )}
    </div>
  );
};
