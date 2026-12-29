/** Yeolpumta tarzı çalışma grupları (supabase/study_groups.sql). Süreler istemciden bildirilir. */
import { supabase } from './supabase';
import { getTodayDateKey, getTodayTotalSeconds } from './progressStore';
import { loadSession, sessionEndMs } from './studySession';

export const GROUP_CATEGORIES = ['Genel', 'TYT', 'SAY', 'EA', 'SÖZ', 'DİL'] as const;

export interface StudyGroup {
  id: string;
  owner_id: string;
  code: string;
  name: string;
  description: string;
  category: string;
  goal_minutes: number;
  max_members: number;
  member_count: number;
  is_public: boolean;
}

export interface StatusRow {
  user_id: string;
  display_name: string;
  character: string;
  day: string;
  seconds: number;
  subject: string;
  studying_since: string | null;
  studying_until: string | null;
}

export interface GroupMember {
  userId: string;
  name: string;
  character: string;
  subject: string;
  studying: boolean;
  todaySecs: number;
  weekSecs: number;
}

/** Bir üyenin şu anki durumu: canlı oturum süresi, oturumun bitiş sınırına kadar eklenir. */
export function toMember(userId: string, status: StatusRow | undefined, days: Array<{ day: string; seconds: number }>, now: number): GroupMember {
  const today = getTodayDateKey(new Date(now));
  const since = status?.studying_since ? Date.parse(status.studying_since) : 0;
  const until = status?.studying_until ? Date.parse(status.studying_until) : 0;
  const isToday = status?.day === today;
  const studying = isToday && since > 0 && now < until;
  const live = isToday && since > 0 ? Math.max(0, Math.floor((Math.min(now, until) - since) / 1000)) : 0;
  const todaySecs = isToday ? status!.seconds + live : 0;
  const earlier = days.filter((d) => d.day !== today).reduce((a, d) => a + d.seconds, 0);
  return {
    userId,
    name: status?.display_name || 'Yeni üye',
    character: status?.character || 'kedi',
    subject: status?.subject || 'tarih',
    studying,
    todaySecs,
    weekSecs: earlier + todaySecs,
  };
}

function db() {
  if (!supabase) throw new Error('Supabase yapılandırılmamış');
  return supabase;
}

export function groupError(error: unknown): string {
  const message = (error as { message?: string })?.message || '';
  if (message.includes('group_not_found')) return 'Bu kodla bir grup bulunamadı.';
  if (message.includes('group_full')) return 'Grup dolu.';
  if (message.includes('too_many_groups')) return 'Grup sınırına ulaştın (en fazla 5 kurabilir, 10 gruba katılabilirsin).';
  return 'İşlem tamamlanamadı. Bağlantını ve oturumunu kontrol et.';
}

export async function fetchGroups(userId: string) {
  const [mine, open] = await Promise.all([
    db().from('study_group_members').select('study_groups(*)').eq('user_id', userId),
    db().from('study_groups').select('*').eq('is_public', true).order('member_count', { ascending: false }).limit(30),
  ]);
  if (mine.error) throw mine.error;
  if (open.error) throw open.error;
  const joined = (mine.data as unknown as Array<{ study_groups: StudyGroup }>).map((r) => r.study_groups);
  return { joined, discover: (open.data as StudyGroup[]).filter((g) => !joined.some((j) => j.id === g.id)) };
}

export async function createGroup(g: { name: string; description: string; category: string; goal: number; max: number; isPublic: boolean }) {
  const { data, error } = await db().rpc('create_study_group', {
    p_name: g.name, p_description: g.description, p_category: g.category, p_goal: g.goal, p_max: g.max, p_public: g.isPublic,
  });
  if (error) throw error;
  return data as string;
}

export async function joinGroup(code: string) {
  const { data, error } = await db().rpc('join_study_group', { p_code: code });
  if (error) throw error;
  return data as string;
}

export async function leaveGroup(groupId: string, userId: string) {
  const { error } = await db().from('study_group_members').delete().eq('group_id', groupId).eq('user_id', userId);
  if (error) throw error;
}

export async function deleteGroup(groupId: string) {
  const { error } = await db().from('study_groups').delete().eq('id', groupId);
  if (error) throw error;
}

export async function fetchMembers(groupId: string, now = Date.now()): Promise<GroupMember[]> {
  const { data: rows, error } = await db().from('study_group_members').select('user_id').eq('group_id', groupId);
  if (error) throw error;
  const ids = (rows as Array<{ user_id: string }>).map((r) => r.user_id);
  const from = new Date(now);
  from.setDate(from.getDate() - 6);
  const [status, days] = await Promise.all([
    db().from('study_status').select('*').in('user_id', ids),
    db().from('study_days').select('user_id, day, seconds').in('user_id', ids).gte('day', getTodayDateKey(from)),
  ]);
  if (status.error) throw status.error;
  if (days.error) throw days.error;
  const statusRows = status.data as StatusRow[];
  const dayRows = days.data as Array<{ user_id: string; day: string; seconds: number }>;
  return ids.map((id) => toMember(id, statusRows.find((s) => s.user_id === id), dayRows.filter((d) => d.user_id === id), now));
}

/** Kendi durumumu ve bugünkü süremi gruba bildirir. */
export async function pushStatus(me: { id: string; name: string; track: string; character: string; subject: string }) {
  const session = loadSession();
  const day = getTodayDateKey();
  const seconds = Math.min(86400, getTodayTotalSeconds(day));
  await db().from('study_status').upsert({
    user_id: me.id,
    display_name: me.name.slice(0, 40) || 'Öğrenci',
    track: me.track,
    character: me.character,
    day,
    seconds,
    subject: me.subject,
    studying_since: session ? new Date(session.flushedAt).toISOString() : null,
    studying_until: session ? new Date(sessionEndMs(session)).toISOString() : null,
    updated_at: new Date().toISOString(),
  });
  await db().from('study_days').upsert({ user_id: me.id, day, seconds });
}
