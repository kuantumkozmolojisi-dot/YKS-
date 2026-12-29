import React, { useCallback, useEffect, useState } from 'react';
import { Copy, Lock, Plus, Trash2, Users } from 'lucide-react';
import { formatShortDuration, YPT_SUBJECTS } from '../../lib/progressStore';
import {
  GROUP_CATEGORIES, createGroup, deleteGroup, fetchGroups, fetchMembers, groupError, joinGroup, leaveGroup,
  type GroupMember, type StudyGroup,
} from '../../lib/studyGroups';
import { ConfirmButton } from '../community/ConfirmButton';
import { Character } from './Character';

interface Props {
  userId?: string;
  selected: StudyGroup | null;
  onSelect: (group: StudyGroup | null) => void;
  initialCode: string;
  /** Kendi durumum değişince üye listesi tazelenir. */
  refreshKey: string;
  onRequireLogin: () => void;
}

const field = 'w-full rounded-2xl border border-stone-300 dark:border-[#2b3166] bg-white dark:bg-[#111536] px-4 py-2.5 text-sm text-stone-900 dark:text-white';
const muted = 'text-xs text-stone-500 dark:text-slate-400';

const GroupCard: React.FC<{ group: StudyGroup; action: string; active?: boolean; onClick: () => void }> = ({ group, action, active, onClick }) => (
  <button type="button" onClick={onClick} aria-pressed={active} className={`surface-card rounded-3xl p-4 text-left ${active ? '!border-[#e8356f]' : ''}`}>
    <span className="flex items-center justify-between gap-2">
      <span className="truncate font-display font-bold text-stone-900 dark:text-white">{group.name}</span>
      {!group.is_public && <Lock className="h-3.5 w-3.5 shrink-0 text-stone-400" aria-label="Gizli grup" />}
    </span>
    <span className={`mt-1 block truncate ${muted}`}>{group.description || `${group.category} çalışma grubu`}</span>
    <span className="mt-3 flex items-center justify-between gap-2">
      <span className={`inline-flex items-center gap-1.5 tabular-nums ${muted}`}>
        <Users className="h-3.5 w-3.5" /> {group.member_count}/{group.max_members}, günde {group.goal_minutes / 60} saat
      </span>
      <span className="text-xs font-bold text-[#c81e5b] dark:text-[#ff8fb0]">{action}</span>
    </span>
  </button>
);

export const Groups: React.FC<Props> = ({ userId, selected, onSelect, initialCode, refreshKey, onRequireLogin }) => {
  const [joined, setJoined] = useState<StudyGroup[]>([]);
  const [discover, setDiscover] = useState<StudyGroup[]>([]);
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [period, setPeriod] = useState<'today' | 'week'>('today');
  const [code, setCode] = useState(initialCode);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', category: 'Genel', goal: 240, max: 20, isPublic: true });
  const [notice, setNotice] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const reload = useCallback(async () => {
    if (!userId) return null;
    try {
      const data = await fetchGroups(userId);
      setJoined(data.joined);
      setDiscover(data.discover);
      setLoaded(true);
      setFailed(false);
      return data;
    } catch (e) {
      setNotice(groupError(e));
      setFailed(true);
      return null;
    }
  }, [userId]);

  useEffect(() => {
    reload();
  }, [reload]);

  const selectedId = selected?.id;
  useEffect(() => {
    setMembers([]);
    if (!selectedId) return;
    const load = () => fetchMembers(selectedId).then(setMembers).catch((e) => setNotice(groupError(e)));
    load();
    const id = window.setInterval(load, 20_000);
    return () => window.clearInterval(id);
  }, [selectedId, refreshKey]);

  if (!userId) {
    return (
      <div className="surface-card rounded-3xl p-8 text-center space-y-3">
        <p className="text-sm text-stone-700 dark:text-slate-300">Grup kurmak ve arkadaşlarının süresini görmek için giriş yap.</p>
        <button type="button" onClick={onRequireLogin} className="btn-primary rounded-full px-6 py-2.5 text-sm">Giriş yap</button>
      </div>
    );
  }

  const enter = async (work: () => Promise<string>) => {
    setNotice('');
    try {
      const id = await work();
      const data = await reload();
      onSelect(data?.joined.find((g) => g.id === id) ?? null);
      setCreating(false);
      setCode('');
    } catch (e) {
      setNotice(groupError(e));
    }
  };

  const remove = async (work: () => Promise<void>, close: boolean) => {
    try {
      await work();
      if (close) onSelect(null);
      else if (selectedId) setMembers(await fetchMembers(selectedId));
      await reload();
    } catch (e) {
      setNotice(groupError(e));
    }
  };

  const owner = selected?.owner_id === userId;
  const ranked = [...members].sort((a, b) => (period === 'today' ? b.todaySecs - a.todaySecs : b.weekSecs - a.weekSecs));
  const studying = members.filter((m) => m.studying).length;

  return (
    <div className="space-y-5">
      {notice && <p role="alert" className="rounded-2xl bg-amber-500/15 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">{notice}</p>}

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setCreating(!creating)} className="btn-primary inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm">
          <Plus className="h-4 w-4" /> Grup kur
        </button>
        <form
          className="flex min-w-0 flex-1 gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (code.trim()) enter(() => joinGroup(code));
          }}
        >
          <input aria-label="Grup kodu" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Grup kodu" className={`${field} min-w-0 max-w-44 uppercase tracking-widest`} />
          <button type="submit" className="surface-card rounded-full px-5 text-sm font-bold text-stone-800 dark:text-white">Katıl</button>
        </form>
      </div>

      {creating && (
        <form
          className="surface-card rounded-3xl p-5 grid gap-3 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            enter(() => createGroup(form));
          }}
        >
          <input required minLength={2} maxLength={30} aria-label="Grup adı" placeholder="Grup adı" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={`${field} sm:col-span-2`} />
          <textarea maxLength={200} rows={2} aria-label="Açıklama ve kurallar" placeholder="Açıklama ve grup kuralları" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={`${field} sm:col-span-2`} />
          <label className={muted}>Alan
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={field}>
              {GROUP_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label className={muted}>Günlük hedef
            <select value={form.goal} onChange={(e) => setForm({ ...form, goal: Number(e.target.value) })} className={field}>
              {[120, 240, 360, 480, 600, 720].map((m) => <option key={m} value={m}>{m / 60} saat</option>)}
            </select>
          </label>
          <label className={muted}>Kontenjan
            <select value={form.max} onChange={(e) => setForm({ ...form, max: Number(e.target.value) })} className={field}>
              {[4, 8, 12, 20, 32, 50].map((m) => <option key={m} value={m}>{m} kişi</option>)}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm text-stone-700 dark:text-slate-300">
            <input type="checkbox" checked={!form.isPublic} onChange={(e) => setForm({ ...form, isPublic: !e.target.checked })} className="accent-[#e8356f]" />
            Gizli grup (yalnızca kodla katılınır)
          </label>
          <button type="submit" className="btn-primary rounded-full py-2.5 text-sm sm:col-span-2">Grubu kur</button>
        </form>
      )}

      {joined.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-stone-900 dark:text-white">Gruplarım</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {joined.map((g) => <GroupCard key={g.id} group={g} active={g.id === selectedId} action={g.id === selectedId ? 'Açık' : 'Aç'} onClick={() => onSelect(g)} />)}
          </div>
        </section>
      )}

      {selected && (
        <section className="rounded-[2rem] bg-[#171b42] p-5 sm:p-6 space-y-4 text-white">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-display text-2xl font-extrabold">{selected.name}</h2>
              {selected.description && <p className="mt-1 whitespace-pre-wrap text-sm text-white/75">{selected.description}</p>}
              <p className="mt-2 text-sm font-semibold text-[#c9f24d] tabular-nums">{studying} kişi şu an çalışıyor</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => navigator.clipboard?.writeText(`${window.location.origin}/?room=${selected.code}`).then(() => setNotice('Davet linki kopyalandı.')).catch(() => {})} className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-xs font-bold">
                <Copy className="h-3.5 w-3.5" /> Davet: {selected.code}
              </button>
              <ConfirmButton
                label={owner ? 'Grubu sil' : 'Gruptan ayrıl'}
                confirmLabel="Onayla"
                className="!text-white/80 bg-white/10 !px-4 !py-2"
                onConfirm={() => remove(() => (owner ? deleteGroup(selected.id) : leaveGroup(selected.id, userId)), true)}
              >
                {owner ? 'Grubu sil' : 'Ayrıl'}
              </ConfirmButton>
            </div>
          </div>

          <div className="inline-flex rounded-full bg-white/10 p-1">
            {(['today', 'week'] as const).map((p) => (
              <button key={p} type="button" aria-pressed={period === p} onClick={() => setPeriod(p)} className={`rounded-full px-4 py-1.5 text-xs font-bold ${period === p ? 'bg-white text-[#171b42]' : 'text-white/80'}`}>
                {p === 'today' ? 'Bugün' : 'Son 7 gün'}
              </button>
            ))}
          </div>

          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {ranked.map((m, i) => {
              const secs = period === 'today' ? m.todaySecs : m.weekSecs;
              const goal = selected.goal_minutes * 60 * (period === 'today' ? 1 : 7);
              const color = YPT_SUBJECTS.find((s) => s.id === m.subject)?.color;
              return (
                <li key={m.userId} className={`relative flex flex-col items-center rounded-3xl px-2 pt-3 pb-3 text-center ${m.studying ? 'bg-[#454ac9]' : 'bg-white/5'}`}>
                  <span className="absolute left-3 top-2 text-xs font-bold tabular-nums text-white/60">{i + 1}</span>
                  <Character id={m.character} mood={m.studying ? 'studying' : 'idle'} color={m.studying ? color : '#5b5f8c'} />
                  <span className="mt-1 w-full truncate text-sm font-bold">{m.userId === userId ? `${m.name} (sen)` : m.name}</span>
                  <span className="text-sm font-semibold tabular-nums">{formatShortDuration(secs)}</span>
                  <span className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/15" title={`Hedefin %${Math.round((secs / goal) * 100)}`}>
                    <span className="block h-full bg-[#c9f24d]" style={{ width: `${Math.min(100, (secs / goal) * 100)}%` }} />
                  </span>
                  {owner && m.userId !== userId && (
                    <ConfirmButton label={`${m.name} adlı üyeyi çıkar`} confirmLabel="Çıkar" className="mt-1 !text-white/60" onConfirm={() => remove(() => leaveGroup(selected.id, m.userId), false)}>
                      <Trash2 className="h-3 w-3" />
                    </ConfirmButton>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {!selected && (
        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-stone-900 dark:text-white">Açık gruplar</h2>
          {discover.length === 0 ? (
            <p className={muted}>{failed ? 'Gruplar yüklenemedi. Sayfayı yenileyip tekrar dene.' : loaded ? 'Katılabileceğin açık grup yok. İlk grubu sen kur.' : 'Gruplar yükleniyor…'}</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {discover.map((g) => <GroupCard key={g.id} group={g} action={g.member_count >= g.max_members ? 'Dolu' : 'Katıl'} onClick={() => enter(() => joinGroup(g.code))} />)}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
