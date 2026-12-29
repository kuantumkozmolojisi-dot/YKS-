import { useCallback, useEffect, useRef, useState } from 'react';
import { loadPrefs } from '../../lib/preferences';
import { playTone } from '../../lib/audio';
import { awardAkce, getTodaySubjectSeconds } from '../../lib/progressStore';
import {
  createSession,
  loadSession,
  pendingSeconds,
  saveSession,
  sessionEndMs,
  settleSession,
  type StudySession,
} from '../../lib/studySession';
import type { DeskMemberStatus } from '../StudyDeskFigure';

export type TimerMode = 'stopwatch' | 'pomodoro';

export function useStudyTimer(soundEnabled: boolean) {
  const [session, setSessionState] = useState<StudySession | null>(() => loadSession());
  const [status, setStatus] = useState<DeskMemberStatus>(() => (loadSession() ? 'studying' : 'idle'));
  const [mode, setMode] = useState<TimerMode>(() => (loadSession()?.deadlineMs ? 'pomodoro' : 'stopwatch'));
  const [subjectId, setSubjectId] = useState<string>(() => loadSession()?.subjectId || 'tarih');
  const [pomoMins, setPomoMins] = useState(() => loadPrefs().pomoMins);
  const [pausedSecs, setPausedSecs] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const sessionRef = useRef(session);

  const setSession = useCallback((next: StudySession | null) => {
    sessionRef.current = next;
    saveSession(next);
    setSessionState(next);
  }, []);

  /** Süren oturumun süresini yazar ve oturumu kapatır. */
  const stop = useCallback(
    (nextStatus: DeskMemberStatus) => {
      const current = sessionRef.current;
      const now = Date.now();
      if (current) {
        settleSession(current, now);
        if (current.deadlineMs) setPausedSecs(Math.max(0, Math.ceil((current.deadlineMs - now) / 1000)) || null);
        setSession(null);
      }
      setStatus(nextStatus);
      setNowMs(now);
    },
    [setSession]
  );

  const start = () => {
    const now = Date.now();
    setSession(createSession(subjectId, now, mode === 'pomodoro' ? pausedSecs ?? pomoMins * 60 : 0));
    setStatus('studying');
    setNowMs(now);
  };

  const reset = () => {
    stop('idle');
    setPausedSecs(null);
  };

  const changeMode = (next: TimerMode) => {
    reset();
    setMode(next);
  };

  const changePomoMins = (mins: number) => {
    setPomoMins(mins);
    setPausedSecs(null);
  };

  const changeSubject = (id: string) => {
    const current = sessionRef.current;
    if (current) setSession({ ...settleSession(current, Date.now()), subjectId: id });
    setSubjectId(id);
  };

  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      setNowMs(now);
      const current = sessionRef.current;
      if (!current) return;
      if (now >= sessionEndMs(current)) {
        const wasPomodoro = current.deadlineMs > 0;
        stop('break');
        if (wasPomodoro) awardAkce(5);
        if (soundEnabled) playTone('complete');
      } else if (now - current.flushedAt >= 15_000) {
        setSession(settleSession(current, now));
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [soundEnabled, stop, setSession]);

  // Günlük toplam = yazılmış süre + henüz yazılmamış süre (çift sayım yok)
  const pending = session ? pendingSeconds(session, nowMs) : 0;
  const bySubject = { ...getTodaySubjectSeconds() };
  if (session && pending) bySubject[session.subjectId] = (bySubject[session.subjectId] || 0) + pending;
  const todaySecs = Object.values(bySubject).reduce((a, v) => a + v, 0);

  const pomoLeft = session?.deadlineMs
    ? Math.max(0, Math.ceil((session.deadlineMs - nowMs) / 1000))
    : pausedSecs ?? pomoMins * 60;

  return {
    status,
    mode,
    subjectId,
    pomoMins,
    pomoLeft,
    nowMs,
    todaySecs,
    bySubject,
    sessionSecs: session ? Math.max(0, Math.floor((nowMs - session.startedAt) / 1000)) : 0,
    start,
    pause: () => stop('break'),
    reset,
    changeMode,
    changePomoMins,
    changeSubject,
  };
}

export type StudyTimer = ReturnType<typeof useStudyTimer>;
