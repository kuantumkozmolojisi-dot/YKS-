import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Users, Volume2, VolumeX, Wifi, WifiOff } from 'lucide-react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { AuthUser } from '../lib/auth';
import { playTone } from '../lib/audio';

interface StudyRoomsProps {
  currentUser: AuthUser | null;
}

interface RoomDef {
  id: string;
  title: string;
  subtitle: string;
  defaultMinutes: number;
}

interface RoomMember {
  id: string;
  name: string;
  track: string;
  status: string;
}

const ROOMS: RoomDef[] = [
  { id: 'sayisal-odak', title: 'Sayısal Odak', subtitle: 'Matematik, Fizik, Kimya, Biyoloji bloğu', defaultMinutes: 25 },
  { id: 'ea-edeb-tarih', title: 'EA Edebiyat-Tarih', subtitle: 'Paragraf, Edebiyat ve Tarih tekrar masası', defaultMinutes: 25 },
  { id: 'sozel-kamp', title: 'Sözel Kamp', subtitle: 'Uzun okuma ve sözel deneme seansı', defaultMinutes: 45 },
  { id: 'gece-kutuphanesi', title: 'Gece Kütüphanesi', subtitle: 'Sessiz 50/10 derin odak maratonu', defaultMinutes: 50 },
];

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

  const [roomId, setRoomId] = useState<string>(ROOMS[0].id);
  const [members, setMembers] = useState<RoomMember[]>([]);
  const [connState, setConnState] = useState<'connecting' | 'connected' | 'offline'>('connecting');
  const [statusNote, setStatusNote] = useState('Tarih konu tekrarı');
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Synchronized shared wall-clock Pomodoro
  const [phase, setPhase] = useState<'odak' | 'mola'>('odak');
  const [durationMins, setDurationMins] = useState(25);
  const [isRunning, setIsRunning] = useState(false);
  const [deadlineMs, setDeadlineMs] = useState<number>(0);
  const [remainingSecs, setRemainingSecs] = useState(25 * 60);

  const channelRef = useRef<RealtimeChannel | null>(null);
  const activeRoom = useMemo(() => ROOMS.find((r) => r.id === roomId) ?? ROOMS[0], [roomId]);

  useEffect(() => {
    setDurationMins(activeRoom.defaultMinutes);
    setRemainingSecs(activeRoom.defaultMinutes * 60);
    setIsRunning(false);
    setPhase('odak');

    if (!isSupabaseConfigured || !supabase) {
      setConnState('offline');
      setMembers([{ id: clientIdRef.current, name: displayName, track: displayTrack, status: statusNote }]);
      return;
    }

    setConnState('connecting');
    const channel = supabase.channel(`yks-pomodoro-${roomId}`, {
      config: { presence: { key: clientIdRef.current } },
    });

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState<{ name: string; track: string; status: string }>();
        const list: RoomMember[] = Object.entries(state).map(([id, metas]) => ({
          id,
          name: metas[0]?.name || 'Öğrenci',
          track: metas[0]?.track || 'SAY',
          status: metas[0]?.status || 'Odaklanıyor',
        }));
        setMembers(list);
      })
      .on('broadcast', { event: 'timer:sync' }, ({ payload }) => {
        if (!payload) return;
        const nextPhase = payload.phase === 'mola' ? 'mola' : 'odak';
        setPhase(nextPhase);
        setDurationMins(Number(payload.durationMins) || activeRoom.defaultMinutes);
        if (payload.isRunning && payload.deadlineMs) {
          setDeadlineMs(Number(payload.deadlineMs));
          setIsRunning(true);
        } else {
          setIsRunning(false);
          setRemainingSecs(Number(payload.remainingSecs) || activeRoom.defaultMinutes * 60);
        }
      });

    channel.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        setConnState('connected');
        await channel.track({ name: displayName, track: displayTrack, status: statusNote });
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

  // Update live status message in presence
  const pushStatus = async () => {
    const clean = statusNote.trim() || 'Odaklanıyor';
    if (channelRef.current) {
      await channelRef.current.track({ name: displayName, track: displayTrack, status: clean });
    } else {
      setMembers([{ id: clientIdRef.current, name: displayName, track: displayTrack, status: clean }]);
    }
  };

  // Wall-clock timer tick
  useEffect(() => {
    if (!isRunning || !deadlineMs) return;
    const tick = () => {
      const rem = Math.max(0, Math.ceil((deadlineMs - Date.now()) / 1000));
      setRemainingSecs(rem);
      if (rem === 0) {
        setIsRunning(false);
        if (soundEnabled) playTone('complete');
      }
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [isRunning, deadlineMs, soundEnabled]);

  const broadcastTimer = (payload: {
    phase: 'odak' | 'mola';
    durationMins: number;
    isRunning: boolean;
    deadlineMs?: number;
    remainingSecs: number;
  }) => {
    if (channelRef.current) {
      channelRef.current.send({ type: 'broadcast', event: 'timer:sync', payload });
    }
  };

  const toggleRun = () => {
    if (!isRunning) {
      const nextDeadline = Date.now() + remainingSecs * 1000;
      setDeadlineMs(nextDeadline);
      setIsRunning(true);
      broadcastTimer({ phase, durationMins, isRunning: true, deadlineMs: nextDeadline, remainingSecs });
    } else {
      const rem = Math.max(0, Math.ceil((deadlineMs - Date.now()) / 1000));
      setRemainingSecs(rem);
      setIsRunning(false);
      broadcastTimer({ phase, durationMins, isRunning: false, remainingSecs: rem });
    }
  };

  const switchPhase = (nextPhase: 'odak' | 'mola', mins: number) => {
    setPhase(nextPhase);
    setDurationMins(mins);
    setRemainingSecs(mins * 60);
    setIsRunning(false);
    broadcastTimer({ phase: nextPhase, durationMins: mins, isRunning: false, remainingSecs: mins * 60 });
  };

  const fmt = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const totalSecs = Math.max(60, durationMins * 60);
  const progress = Math.max(0, Math.min(1, remainingSecs / totalSecs));
  const radius = 84;
  const circ = 2 * Math.PI * radius;

  return (
    <div className="space-y-8 pb-12">
      {/* Moody Library Hero */}
      <section className="relative rounded-2xl overflow-hidden bg-[#090c12] min-h-[210px] flex items-end border border-[#1f293b]">
        <img
          src="/src/assets/images/study_room_library_1798369642331.jpg"
          alt="Sessiz gece kütüphanesi çalışma odası"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090c12] via-[#090c12]/65 to-[#090c12]/25" />
        <div className="relative z-10 w-full p-6 sm:p-9 space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#f5b951]">
            Ortak Pomodoro · Canlı Katılımcı Varlığı · Sıfır Sahte Sayaç
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Sessiz Çalışma Odaları
          </h1>
          <p className="text-sm text-slate-200/90 leading-relaxed">
            Aynı odadaki gerçek öğrencilerle eşzamanlı odak bloğu başlat, tek satırlık hedefini paylaş ve birlikte ritim tut.
          </p>
        </div>
      </section>

      {/* Room Switcher */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {ROOMS.map((room) => {
          const active = room.id === roomId;
          return (
            <button
              key={room.id}
              onClick={() => setRoomId(room.id)}
              className={`rounded-xl p-4 text-left border transition-colors ${
                active
                  ? 'border-[#d99b38] bg-[#d99b38]/10 text-stone-900 dark:text-white'
                  : 'surface-card text-stone-700 dark:text-slate-300 hover:border-stone-400 dark:hover:border-slate-600'
              }`}
            >
              <p className="font-display text-base font-bold">{room.title}</p>
              <p className="text-xs text-stone-500 dark:text-slate-400 mt-1">{room.subtitle}</p>
              <p className="text-[11px] font-mono text-amber-700 dark:text-[#f5b951] mt-2 tabular-nums">
                {room.defaultMinutes} dk odak
              </p>
            </button>
          );
        })}
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Shared Timer */}
        <div className="lg:col-span-7 surface-card rounded-2xl p-6 sm:p-8 flex flex-col items-center text-center space-y-6">
          <div className="w-full flex items-center justify-between text-xs text-stone-500 dark:text-slate-400">
            <span className="font-semibold text-stone-800 dark:text-slate-200">
              {activeRoom.title} · {phase === 'odak' ? 'Odak Bloğu' : 'Kısa Mola'}
            </span>
            <button
              onClick={() => setSoundEnabled((s) => !s)}
              className="inline-flex items-center gap-1 hover:text-stone-900 dark:hover:text-white"
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{soundEnabled ? 'Ses Açık' : 'Sessiz'}</span>
            </button>
          </div>

          <div className="relative w-52 h-52 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
              <circle
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                strokeWidth="7"
                className="stroke-stone-200 dark:stroke-[#1f293b]"
              />
              <circle
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circ}
                strokeDashoffset={circ * (1 - progress)}
                className={phase === 'odak' ? 'stroke-[#d99b38]' : 'stroke-emerald-500'}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-4xl font-bold tabular-nums text-stone-900 dark:text-white">
                {fmt(remainingSecs)}
              </span>
              <span className="text-xs text-stone-500 dark:text-slate-400 mt-1">
                {isRunning ? 'Senkron çalışıyor' : 'Hazır'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              onClick={toggleRun}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-stone-900 dark:bg-[#d99b38] text-white dark:text-[#090c12] text-sm font-semibold"
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isRunning ? 'Duraklat' : 'Odak Başlat'}
            </button>
            <button
              onClick={() => switchPhase('odak', activeRoom.defaultMinutes)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-stone-300 dark:border-[#243044] text-xs font-semibold text-stone-700 dark:text-slate-200"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Sıfırla ({activeRoom.defaultMinutes} dk)
            </button>
            <button
              onClick={() => switchPhase('mola', 5)}
              className="px-4 py-2.5 rounded-lg border border-stone-300 dark:border-[#243044] text-xs font-semibold text-stone-700 dark:text-slate-200"
            >
              5 dk Mola
            </button>
          </div>
        </div>

        {/* Live Presence & Goal Status */}
        <div className="lg:col-span-5 surface-card rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-stone-900 dark:text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-[#d99b38]" />
              Aktif Öğrenciler ({members.length})
            </h3>
            <span className="inline-flex items-center gap-1 text-[11px] text-stone-500 dark:text-slate-400">
              {connState === 'connected' ? (
                <>
                  <Wifi className="w-3 h-3 text-emerald-500" /> Canlı
                </>
              ) : (
                <>
                  <WifiOff className="w-3 h-3 text-amber-500" /> Yerel
                </>
              )}
            </span>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              maxLength={80}
              value={statusNote}
              onChange={(e) => setStatusNote(e.target.value)}
              placeholder="Şu an ne çalışıyorsun?"
              className="flex-1 rounded-lg border border-stone-300 dark:border-[#243044] bg-white dark:bg-[#0c1018] px-3 py-2 text-xs text-stone-900 dark:text-white"
            />
            <button
              onClick={pushStatus}
              className="px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-600 text-white text-xs font-semibold whitespace-nowrap"
            >
              Güncelle
            </button>
          </div>

          <div className="divide-y divide-stone-200/80 dark:divide-[#1f293b]">
            {members.map((m) => (
              <div key={m.id} className="py-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-stone-900 dark:text-white truncate">
                    {m.id === clientIdRef.current ? `${m.name} (Sen)` : m.name}
                  </p>
                  <p className="text-xs text-stone-500 dark:text-slate-400 mt-0.5 truncate">
                    {m.status}
                  </p>
                </div>
                <span className="text-[11px] font-mono text-stone-500 dark:text-slate-400 shrink-0">
                  {m.track}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
