/** Topluluk veri katmanı. Sayaçlar, sıralama puanı ve gizleme sunucuda hesaplanır (supabase/community_v2.sql). */
import type { CommunityComment, CommunityPost } from '../data/types';
import { supabase } from './supabase';

export type Track = CommunityPost['authorTrack'];
export type Category = CommunityPost['category'];
export type FeedTab = 'all' | 'unanswered' | 'solved' | 'saved' | 'mine';
export type FeedSort = 'hot' | 'new' | 'top';

export interface Post extends Omit<CommunityPost, 'comments'> {
  commentCount: number;
  solutionCommentId: string | null;
  edited: boolean;
  hidden: boolean;
}

export interface FeedQuery {
  tab: FeedTab;
  sort: FeedSort;
  track: Track | '';
  category: Category | '';
  subject: string;
  search: string;
  userId?: string;
}

export const PAGE_SIZE = 20;
export const CACHE_KEY = 'yks_master_community_posts_v2_real';

export const CATEGORIES: Category[] = [
  'Soru Paylaşımı',
  'Çalışma Stratejisi',
  'TYT Tartışma',
  'AYT Tartışma',
  'Kaynak Önerisi',
  'Motivasyon',
];

export const SUBJECTS = [
  'Genel', 'Paragraf', 'TYT Türkçe', 'TYT Matematik', 'TYT Sosyal', 'TYT Fen', 'AYT Edebiyat',
  'AYT Tarih', 'AYT Coğrafya', 'AYT Felsefe Grubu', 'AYT Matematik', 'AYT Fizik', 'AYT Kimya', 'AYT Biyoloji',
];

/** PostgREST filtre sözdizimini bozabilecek karakterleri atar. */
export function cleanSearch(value: string): string {
  return value.replace(/[,()%*\\"]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
}

export function relativeTime(iso: string, now = Date.now()): string {
  const min = Math.floor((now - new Date(iso).getTime()) / 60000);
  if (min < 1) return 'az önce';
  if (min < 60) return `${min} dk önce`;
  if (min < 1440) return `${Math.floor(min / 60)} sa önce`;
  return `${Math.floor(min / 1440)} gün önce`;
}

export function errorMessage(error: { message?: string; code?: string } | null): string {
  if (error?.message?.includes('rate_limit')) return 'Çok hızlı gönderiyorsun. Birkaç dakika sonra tekrar dene.';
  if (error?.code === '23505') return 'Bunu zaten bildirdin.';
  return 'İşlem kaydedilemedi. Bağlantını ve oturumunu kontrol et.';
}

function db() {
  if (!supabase) throw new Error('Supabase yapılandırılmamış');
  return supabase;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function toPost(row: any): Post {
  return {
    id: row.id,
    userId: row.user_id || undefined,
    authorName: row.author_name,
    authorTrack: row.author_track || 'SAY',
    category: row.category,
    subject: row.subject || 'Genel',
    title: row.title,
    body: row.body,
    likes: row.likes ?? 0,
    solved: !!row.solved,
    createdAt: row.created_at,
    commentCount: row.comment_count ?? 0,
    solutionCommentId: row.solution_comment_id ?? null,
    edited: !!row.edited_at,
    hidden: !!row.hidden,
  };
}

function toComment(row: any): CommunityComment {
  return {
    id: row.id,
    postId: row.post_id,
    userId: row.user_id || undefined,
    authorName: row.author_name,
    authorTrack: row.author_track || 'SAY',
    body: row.body,
    createdAt: row.created_at,
  };
}

export async function fetchPosts(q: FeedQuery, page: number): Promise<Post[]> {
  let query = db()
    .from('community_posts')
    .select(q.tab === 'saved' ? '*, community_bookmarks!inner(user_id)' : '*');
  if (q.tab === 'unanswered') query = query.eq('comment_count', 0).eq('solved', false);
  if (q.tab === 'solved') query = query.eq('solved', true);
  if (q.tab === 'mine' && q.userId) query = query.eq('user_id', q.userId);
  if (q.track) query = query.eq('author_track', q.track);
  if (q.category) query = query.eq('category', q.category);
  if (q.subject) query = query.eq('subject', q.subject);
  const term = cleanSearch(q.search);
  if (term) query = query.or(`title.ilike.%${term}%,body.ilike.%${term}%,author_name.ilike.%${term}%`);
  const column = q.sort === 'hot' ? 'hot_score' : q.sort === 'top' ? 'likes' : 'created_at';
  const { data, error } = await query
    .order(column, { ascending: false })
    .order('id')
    .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);
  if (error) throw error;
  return (data as any[]).map(toPost);
}

export async function fetchPost(id: string): Promise<Post | null> {
  const { data, error } = await db().from('community_posts').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data ? toPost(data) : null;
}

export async function fetchComments(postId: string): Promise<CommunityComment[]> {
  const { data, error } = await db()
    .from('community_comments')
    .select('*')
    .eq('post_id', postId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data as any[]).map(toComment);
}

/** Verilen paylaşımlardan bu kullanıcının beğendikleri ve kaydettikleri. */
export async function fetchMarks(userId: string, ids: string[]) {
  const pick = async (table: 'community_post_likes' | 'community_bookmarks') => {
    const { data } = await db().from(table).select('post_id').eq('user_id', userId).in('post_id', ids);
    return (data ?? []).map((r: any) => r.post_id as string);
  };
  const [liked, saved] = await Promise.all([pick('community_post_likes'), pick('community_bookmarks')]);
  return { liked, saved };
}

export async function setMark(table: 'community_post_likes' | 'community_bookmarks', userId: string, postId: string, on: boolean) {
  const t = db().from(table);
  const { error } = on
    ? await t.insert({ user_id: userId, post_id: postId })
    : await t.delete().eq('user_id', userId).eq('post_id', postId);
  if (error) throw error;
}

export interface Author {
  id: string;
  name: string;
  track: Track;
}

export async function createPost(author: Author, post: { title: string; body: string; category: Category; subject: string }) {
  const { data, error } = await db()
    .from('community_posts')
    .insert({ user_id: author.id, author_name: author.name.slice(0, 40), author_track: author.track, ...post })
    .select()
    .single();
  if (error) throw error;
  return toPost(data);
}

export async function updatePost(id: string, patch: Partial<{ title: string; body: string; solved: boolean; solution_comment_id: string | null }>) {
  const { data, error } = await db().from('community_posts').update(patch).eq('id', id).select().single();
  if (error) throw error;
  return toPost(data);
}

export async function addComment(author: Author, postId: string, body: string) {
  const { data, error } = await db()
    .from('community_comments')
    .insert({ post_id: postId, user_id: author.id, author_name: author.name.slice(0, 40), author_track: author.track, body: body.slice(0, 600) })
    .select()
    .single();
  if (error) throw error;
  return toComment(data);
}

export async function removeRow(table: 'community_posts' | 'community_comments', id: string) {
  const { error } = await db().from(table).delete().eq('id', id);
  if (error) throw error;
}

export async function report(reporterId: string, postId: string, commentId: string | null) {
  const { error } = await db().from('community_reports').insert({ reporter_id: reporterId, post_id: postId, comment_id: commentId });
  if (error) throw error;
}

/** Yeni paylaşım ve sayaç değişikliklerini dinler; temizleme fonksiyonu döner. */
export function watchPosts(onInsert: () => void, onUpdate: (post: Post) => void): () => void {
  const client = db();
  const channel = client
    .channel('community-feed')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'community_posts' }, onInsert)
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'community_posts' }, (p) => onUpdate(toPost(p.new)))
    .subscribe();
  return () => {
    client.removeChannel(channel).catch(() => {});
  };
}
