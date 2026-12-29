/** Kullanıcı tercihleri: cihazda saklanır, girişliyse hesaba da yazılır. */
import { isSupabaseConfigured, supabase } from './supabase';
import { getDailyGoalMinutes, setDailyGoalMinutes } from './progressStore';

export const CHARACTERS = [
  { id: 'kedi', name: 'Kedi' },
  { id: 'baykus', name: 'Baykuş' },
  { id: 'tilki', name: 'Tilki' },
  { id: 'panda', name: 'Panda' },
  { id: 'tavsan', name: 'Tavşan' },
  { id: 'kurbaga', name: 'Kurbağa' },
  { id: 'robot', name: 'Robot' },
  { id: 'ada', name: 'Ada' },
  { id: 'emre', name: 'Emre' },
] as const;

export type CharacterId = (typeof CHARACTERS)[number]['id'];

export interface Preferences {
  character: CharacterId;
  soundEnabled: boolean;
  pomoMins: number;
  focusShield: boolean;
}

const KEY = 'yks_prefs_v1';
export const DEFAULT_PREFS: Preferences = { character: 'kedi', soundEnabled: true, pomoMins: 25, focusShield: false };

export function normalizePrefs(raw: unknown): Preferences {
  const p = (raw && typeof raw === 'object' ? raw : {}) as Partial<Preferences>;
  return {
    character: CHARACTERS.some((c) => c.id === p.character) ? (p.character as CharacterId) : DEFAULT_PREFS.character,
    soundEnabled: typeof p.soundEnabled === 'boolean' ? p.soundEnabled : DEFAULT_PREFS.soundEnabled,
    pomoMins: [25, 45, 50].includes(Number(p.pomoMins)) ? Number(p.pomoMins) : DEFAULT_PREFS.pomoMins,
    focusShield: !!p.focusShield,
  };
}

export function loadPrefs(): Preferences {
  try {
    return normalizePrefs(JSON.parse(localStorage.getItem(KEY) || '{}'));
  } catch {
    return DEFAULT_PREFS;
  }
}

function store(prefs: Preferences) {
  try {
    localStorage.setItem(KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage errors
  }
}

export interface SyncUser {
  id: string;
  email: string;
  fullName: string;
  track: string;
}

/** Cihaza yazar; kullanıcı verilirse hesaba da kaydeder. */
export async function savePrefs(patch: Partial<Preferences>, user?: SyncUser | null): Promise<boolean> {
  const next = normalizePrefs({ ...loadPrefs(), ...patch });
  store(next);
  if (!user || !isSupabaseConfigured || !supabase) return true;
  const { error } = await supabase.from('user_profiles').upsert({
    id: user.id,
    email: user.email,
    full_name: user.fullName.slice(0, 60) || 'Öğrenci',
    track: user.track,
    preferences: { ...next, dailyGoalMins: getDailyGoalMinutes() },
  });
  return !error;
}

/** Girişte hesaptaki tercihleri cihaza indirir. */
export async function pullPrefs(userId: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  const { data } = await supabase.from('user_profiles').select('preferences').eq('id', userId).maybeSingle();
  const remote = data?.preferences as (Partial<Preferences> & { dailyGoalMins?: number }) | undefined;
  if (!remote || !remote.character) return;
  store(normalizePrefs(remote));
  if (remote.dailyGoalMins) setDailyGoalMinutes(remote.dailyGoalMins);
}
