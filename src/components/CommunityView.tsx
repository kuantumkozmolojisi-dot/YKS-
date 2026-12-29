import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import {
  CACHE_KEY, CATEGORIES, PAGE_SIZE, SUBJECTS, createPost, errorMessage, fetchMarks, fetchPost, fetchPosts, setMark, watchPosts,
  type Author, type Category, type FeedQuery, type FeedSort, type FeedTab, type Post, type Track,
} from '../lib/community';
import { isSupabaseConfigured } from '../lib/supabase';
import type { AuthUser } from '../lib/auth';
import { Composer, type Draft } from './community/Composer';
import { PostCard } from './community/PostCard';

interface Props {
  currentUser?: AuthUser | null;
  onRequireLogin: () => void;
}

const TABS: Array<[FeedTab, string]> = [['all', 'Akış'], ['unanswered', 'Yanıt bekleyenler'], ['solved', 'Çözülenler'], ['saved', 'Kaydettiklerim'], ['mine', 'Paylaşımlarım']];
const SORTS: Array<[FeedSort, string]> = [['hot', 'Yükselen'], ['new', 'En yeni'], ['top', 'En beğenilen']];
const select = 'rounded-full border border-stone-300 dark:border-[#2b3166] bg-white dark:bg-[#171c46] px-3 py-2 text-xs font-semibold text-stone-800 dark:text-white';

const readLinkedId = () => new URLSearchParams(window.location.search).get('post');

export const CommunityView: React.FC<Props> = ({ currentUser, onRequireLogin }) => {
  const userId = currentUser?.provider === 'supabase' ? currentUser.id : undefined;
  const me: Author | null = userId && currentUser ? { id: userId, name: currentUser.fullName || 'Öğrenci', track: currentUser.track } : null;

  const [filters, setFilters] = useState<Omit<FeedQuery, 'userId'>>({ tab: 'all', sort: 'hot', track: '', category: '', subject: '', search: '' });
  const [searchInput, setSearchInput] = useState('');
  const [linkedId, setLinkedId] = useState<string | null>(readLinkedId);
  const [posts, setPosts] = useState<Post[]>([]);
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [hasMore, setHasMore] = useState(false);
  const [fresh, setFresh] = useState(false);
  const [composing, setComposing] = useState(false);
  const [toast, setToast] = useState('');
  const requestRef = useRef(0);
  const pageRef = useRef(0);

  const notify = useCallback((message: string) => setToast(message), []);
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(''), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    const id = window.setTimeout(() => setFilters((f) => (f.search === searchInput ? f : { ...f, search: searchInput })), 350);
    return () => window.clearTimeout(id);
  }, [searchInput]);

  const load = useCallback(
    async (page: number) => {
      const request = ++requestRef.current;
      if (page === 0) {
        setState('loading');
        setFresh(false);
      }
      try {
        let rows: Post[];
        if (linkedId) {
          const one = await fetchPost(linkedId);
          rows = one ? [one] : [];
        } else {
          rows = await fetchPosts({ ...filters, userId }, page);
        }
        const marks = userId && rows.length ? await fetchMarks(userId, rows.map((r) => r.id)) : { liked: [], saved: [] };
        if (request !== requestRef.current) return; // eski yanıt
        pageRef.current = page;
        setPosts((prev) => (page === 0 ? rows : [...prev, ...rows.filter((r) => !prev.some((p) => p.id === r.id))]));
        setLiked((prev) => new Set([...(page === 0 ? [] : prev), ...marks.liked]));
        setSaved((prev) => new Set([...(page === 0 ? [] : prev), ...marks.saved]));
        setHasMore(!linkedId && rows.length === PAGE_SIZE);
        setState('ready');
        if (page === 0 && filters.tab === 'all') localStorage.setItem(CACHE_KEY, JSON.stringify(rows.map((r) => ({ ...r, comments: [] }))));
      } catch {
        if (request === requestRef.current) setState('error');
      }
    },
    [filters, userId, linkedId]
  );

  useEffect(() => {
    if (isSupabaseConfigured) load(0);
    else setState('error');
  }, [load]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    return watchPosts(
      () => setFresh(true),
      (next) => setPosts((list) => list.map((p) => (p.id === next.id ? next : p)))
    );
  }, []);

  const toggleMark = async (post: Post, kind: 'like' | 'save') => {
    if (!userId) return onRequireLogin();
    const [set, update] = kind === 'like' ? [liked, setLiked] as const : [saved, setSaved] as const;
    const on = !set.has(post.id);
    const apply = (value: boolean) => {
      update((prev) => {
        const next = new Set(prev);
        if (value) next.add(post.id);
        else next.delete(post.id);
        return next;
      });
      if (kind === 'like') setPosts((list) => list.map((p) => (p.id === post.id ? { ...p, likes: Math.max(0, p.likes + (value ? 1 : -1)) } : p)));
    };
    apply(on);
    try {
      await setMark(kind === 'like' ? 'community_post_likes' : 'community_bookmarks', userId, post.id, on);
    } catch (e) {
      apply(!on);
      notify(errorMessage(e as { message?: string }));
    }
  };

  const publish = async (draft: Draft) => {
    if (!me) return false;
    try {
      const created = await createPost(me, draft);
      setPosts((list) => [created, ...list]);
      notify('Paylaşımın yayında.');
      return true;
    } catch (e) {
      notify(errorMessage(e as { message?: string }));
      return false;
    }
  };

  const set = (patch: Partial<FeedQuery>) => setFilters((f) => ({ ...f, ...patch }));
  const leaveLinked = () => {
    window.history.replaceState(null, '', window.location.pathname);
    setLinkedId(null);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4 pb-12">
      <header>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-stone-900 dark:text-white">Topluluk</h1>
        <p className="mt-1 text-sm text-stone-600 dark:text-slate-300">Takıldığın soruyu sor, bildiğini yanıtla, en iyi yanıtı seç.</p>
      </header>

      {toast && <div role="status" className="fixed left-1/2 bottom-24 lg:bottom-6 z-50 -translate-x-1/2 rounded-full bg-[#171b42] px-5 py-2.5 text-sm font-semibold text-white shadow-lg">{toast}</div>}

      {linkedId ? (
        <button type="button" onClick={leaveLinked} className="chip text-xs font-bold">Tüm paylaşımlara dön</button>
      ) : (
        <>
          {composing && me ? (
            <Composer onSubmit={publish} onClose={() => setComposing(false)} />
          ) : (
            <button type="button" onClick={() => (me ? setComposing(true) : onRequireLogin())} className="surface-card flex w-full items-center justify-between gap-3 rounded-full py-2 pl-5 pr-2 text-left">
              <span className="text-sm text-stone-500 dark:text-slate-400">{me ? 'Bugün neye takıldın?' : 'Paylaşım yazmak için giriş yap'}</span>
              <span className="btn-primary rounded-full px-5 py-2 text-sm">{me ? 'Soru sor' : 'Giriş yap'}</span>
            </button>
          )}

          <nav className="flex gap-1.5 overflow-x-auto pb-1" aria-label="Akış türü">
            {TABS.filter(([id]) => userId || (id !== 'saved' && id !== 'mine')).map(([id, label]) => (
              <button key={id} type="button" aria-pressed={filters.tab === id} onClick={() => set({ tab: id })} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${filters.tab === id ? 'bg-[#c81e5b] text-white' : 'surface-card text-stone-700 dark:text-slate-300'}`}>
                {label}
              </button>
            ))}
          </nav>

          <label className="surface-card flex items-center gap-2 rounded-full px-4">
            <Search className="h-4 w-4 text-stone-400" />
            <input aria-label="Ara" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Başlık, içerik veya yazar ara" className="w-full bg-transparent py-2.5 text-sm text-stone-900 dark:text-white outline-none" />
          </label>

          <div className="flex flex-wrap gap-2">
            <select aria-label="Sıralama" className={select} value={filters.sort} onChange={(e) => set({ sort: e.target.value as FeedSort })}>
              {SORTS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
            <select aria-label="Alan" className={select} value={filters.track} onChange={(e) => set({ track: e.target.value as Track | '' })}>
              <option value="">Tüm alanlar</option>
              <option value="SAY">Sayısal</option>
              <option value="EA">Eşit ağırlık</option>
              <option value="SÖZ">Sözel</option>
              <option value="DİL">Dil</option>
            </select>
            <select aria-label="Kategori" className={select} value={filters.category} onChange={(e) => set({ category: e.target.value as Category | '' })}>
              <option value="">Tüm kategoriler</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select aria-label="Ders" className={select} value={filters.subject} onChange={(e) => set({ subject: e.target.value })}>
              <option value="">Tüm dersler</option>
              {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        </>
      )}

      {fresh && !linkedId && (
        <button type="button" onClick={() => load(0)} className="w-full rounded-full bg-[#c9f24d] py-2 text-sm font-bold text-[#171b42]">Yeni paylaşım var, göster</button>
      )}

      {state === 'loading' ? (
        <p className="surface-card rounded-3xl py-12 text-center text-sm text-stone-500">Yükleniyor…</p>
      ) : state === 'error' ? (
        <div className="surface-card rounded-3xl p-8 text-center space-y-3">
          <p className="text-sm text-stone-700 dark:text-slate-300">Topluluğa ulaşılamadı. İnternet bağlantını kontrol et.</p>
          {isSupabaseConfigured && <button type="button" onClick={() => load(0)} className="btn-primary rounded-full px-5 py-2 text-sm">Tekrar dene</button>}
        </div>
      ) : posts.length === 0 ? (
        <p className="surface-card rounded-3xl px-6 py-12 text-center text-sm text-stone-600 dark:text-slate-300">
          {linkedId ? 'Bu paylaşım silinmiş veya gizlenmiş.' : filters.search || filters.track || filters.category || filters.subject || filters.tab !== 'all' ? 'Bu süzgece uyan paylaşım yok.' : 'Henüz paylaşım yok. İlk soruyu sen sor.'}
        </p>
      ) : (
        posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            me={me}
            liked={liked.has(post.id)}
            saved={saved.has(post.id)}
            defaultOpen={post.id === linkedId}
            onMark={(kind) => toggleMark(post, kind)}
            onChange={(next) => setPosts((list) => list.map((p) => (p.id === next.id ? next : p)))}
            onDeleted={(id) => setPosts((list) => list.filter((p) => p.id !== id))}
            notify={notify}
            requireLogin={onRequireLogin}
          />
        ))
      )}

      {hasMore && state === 'ready' && (
        <button type="button" onClick={() => load(pageRef.current + 1)} className="surface-card w-full rounded-full py-3 text-sm font-bold text-stone-800 dark:text-white">Daha fazla göster</button>
      )}
    </div>
  );
};
