import React, { useCallback, useEffect, useState } from 'react';
import { Bookmark, CheckCircle2, Flag, Heart, Link2, MessageSquare, Pencil, Trash2 } from 'lucide-react';
import type { CommunityComment } from '../../data/types';
import { addComment, errorMessage, fetchComments, relativeTime, removeRow, report, updatePost, type Author, type Post } from '../../lib/community';
import { ConfirmButton } from './ConfirmButton';

interface Props {
  post: Post;
  me: Author | null;
  liked: boolean;
  saved: boolean;
  defaultOpen?: boolean;
  onMark: (kind: 'like' | 'save') => void;
  onChange: (post: Post) => void;
  onDeleted: (id: string) => void;
  notify: (message: string) => void;
  requireLogin: () => void;
}

const action = 'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-stone-600 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-white/10';
const field = 'w-full rounded-2xl border border-stone-300 dark:border-[#2b3166] bg-white dark:bg-[#111536] px-4 py-2 text-sm text-stone-900 dark:text-white';

const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toLocaleUpperCase('tr') || 'Ö';

export const PostCard: React.FC<Props> = ({ post, me, liked, saved, defaultOpen, onMark, onChange, onDeleted, notify, requireLogin }) => {
  const [open, setOpen] = useState(!!defaultOpen);
  const [comments, setComments] = useState<CommunityComment[] | null>(null);
  const [draft, setDraft] = useState('');
  const [editing, setEditing] = useState<{ title: string; body: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const mine = !!me && me.id === post.userId;

  const load = useCallback(() => {
    fetchComments(post.id).then(setComments).catch(() => notify('Yanıtlar yüklenemedi.'));
  }, [post.id, notify]);

  // Yanıt sayısı değişince (başkası yazdığında) açık konuyu tazele
  useEffect(() => {
    if (open) load();
  }, [open, post.commentCount, load]);

  const run = async (work: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    try {
      await work();
    } catch (e) {
      notify(errorMessage(e as { message?: string; code?: string }));
    }
    setBusy(false);
  };

  const sendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!me) return requireLogin();
    const body = draft.trim();
    if (!body) return;
    run(async () => {
      const created = await addComment(me, post.id, body);
      setComments((list) => [...(list ?? []), created]);
      setDraft('');
      onChange({ ...post, commentCount: post.commentCount + 1 });
    });
  };

  const flag = (commentId: string | null) => {
    if (!me) return requireLogin();
    run(async () => {
      await report(me.id, post.id, commentId);
      notify('Bildirildi. Üç farklı kişi bildirirse içerik gizlenir.');
    });
  };

  const toggleSolution = (commentId: string) =>
    run(async () => {
      const clear = post.solutionCommentId === commentId;
      onChange(await updatePost(post.id, clear ? { solution_comment_id: null, solved: false } : { solution_comment_id: commentId }));
    });

  // Çözüm seçilen yanıt en üstte
  const ordered = [...(comments ?? [])].sort((a, b) => Number(b.id === post.solutionCommentId) - Number(a.id === post.solutionCommentId));

  return (
    <article className={`surface-card rounded-3xl p-4 sm:p-6 space-y-3 ${post.solved ? '!border-emerald-500/60' : ''}`}>
      <header className="flex items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#454ac9] text-xs font-bold text-white">{initials(post.authorName)}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-stone-900 dark:text-white">{post.authorName}</p>
          <p className="truncate text-xs text-stone-500 dark:text-slate-400">
            {post.authorTrack}, {relativeTime(post.createdAt)}{post.edited ? ', düzenlendi' : ''}
          </p>
        </div>
        {post.solved ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300"><CheckCircle2 className="h-3.5 w-3.5" /> Çözüldü</span>
        ) : post.commentCount === 0 ? (
          <span className="rounded-full bg-[#c9f24d] px-3 py-1 text-xs font-bold text-[#171b42]">Yanıt bekliyor</span>
        ) : null}
      </header>

      {post.hidden && <p className="rounded-2xl bg-amber-500/10 px-4 py-2 text-xs text-amber-800 dark:text-amber-200">Bu paylaşım şikayetler nedeniyle yalnızca sana görünüyor.</p>}

      {editing ? (
        <form
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            run(async () => {
              onChange(await updatePost(post.id, { title: editing.title.trim(), body: editing.body.trim() }));
              setEditing(null);
            });
          }}
        >
          <input required aria-label="Başlık" maxLength={140} value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className={field} />
          <textarea required aria-label="İçerik" rows={4} maxLength={1200} value={editing.body} onChange={(e) => setEditing({ ...editing, body: e.target.value })} className={field} />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className={action}>Vazgeç</button>
            <button type="submit" className="btn-primary rounded-full px-5 py-1.5 text-xs">Kaydet</button>
          </div>
        </form>
      ) : (
        <>
          <h2 className="font-display text-lg font-bold leading-snug text-stone-900 dark:text-white">{post.title}</h2>
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-stone-700 dark:text-slate-300">{post.body}</p>
        </>
      )}

      <div className="flex flex-wrap gap-2 text-xs">
        <span className="chip">{post.category}</span>
        <span className="chip">{post.subject}</span>
      </div>

      <footer className="-mx-2 flex flex-wrap items-center gap-1">
        <button type="button" aria-pressed={liked} aria-label="Beğen" onClick={() => onMark('like')} className={`${action} ${liked ? '!text-[#e8356f]' : ''}`}>
          <Heart className={`h-4 w-4 ${liked ? 'fill-current' : ''}`} /> <span className="tabular-nums">{post.likes}</span>
        </button>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={action}>
          <MessageSquare className="h-4 w-4" /> <span className="tabular-nums">{post.commentCount} yanıt</span>
        </button>
        <button type="button" aria-pressed={saved} onClick={() => onMark('save')} className={action}>
          <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} /> {saved ? 'Kaydedildi' : 'Kaydet'}
        </button>
        <button
          type="button"
          className={action}
          onClick={() =>
            navigator.clipboard
              ?.writeText(`${window.location.origin}/?post=${post.id}`)
              .then(() => notify('Bağlantı kopyalandı.'))
              .catch(() => notify('Bağlantı kopyalanamadı.'))
          }
        >
          <Link2 className="h-4 w-4" /> Paylaş
        </button>
        <div className="ml-auto flex items-center">
          {mine ? (
            <>
              <button type="button" className={action} onClick={() => run(async () => onChange(await updatePost(post.id, post.solved ? { solved: false, solution_comment_id: null } : { solved: true })))}>
                <CheckCircle2 className="h-4 w-4" /> {post.solved ? 'Yeniden aç' : 'Çözüldü yap'}
              </button>
              <button type="button" aria-label="Düzenle" title="Düzenle" className={action} onClick={() => setEditing({ title: post.title, body: post.body })}><Pencil className="h-4 w-4" /></button>
              <ConfirmButton label="Paylaşımı sil" confirmLabel="Sil" onConfirm={() => run(async () => { await removeRow('community_posts', post.id); onDeleted(post.id); })}>
                <Trash2 className="h-4 w-4" />
              </ConfirmButton>
            </>
          ) : (
            <ConfirmButton label="Paylaşımı bildir" confirmLabel="Bildir" onConfirm={() => flag(null)}><Flag className="h-4 w-4" /></ConfirmButton>
          )}
        </div>
      </footer>

      {open && (
        <div className="space-y-3 border-t border-stone-200 dark:border-[#2b3166] pt-3">
          {comments === null ? (
            <p className="text-xs text-stone-500">Yanıtlar yükleniyor…</p>
          ) : comments.length === 0 ? (
            <p className="text-xs text-stone-500 dark:text-slate-400">Henüz yanıt yok. İlk yanıtı sen yaz.</p>
          ) : (
            ordered.map((c) => {
              const solution = c.id === post.solutionCommentId;
              const own = me?.id === c.userId;
              return (
                <div key={c.id} className={`rounded-2xl px-4 py-3 ${solution ? 'border-2 border-emerald-500/60 bg-emerald-500/10' : 'bg-stone-100 dark:bg-white/5'}`}>
                  <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-slate-400">
                    <span className="font-bold text-stone-900 dark:text-white">{c.authorName}</span>
                    <span>{relativeTime(c.createdAt)}</span>
                    {solution && <span className="font-bold text-emerald-700 dark:text-emerald-300">En iyi yanıt</span>}
                    <span className="ml-auto flex items-center">
                      {mine && (
                        <button type="button" className={action} onClick={() => toggleSolution(c.id)}>
                          <CheckCircle2 className="h-3.5 w-3.5" /> {solution ? 'Seçimi kaldır' : 'En iyi yanıt seç'}
                        </button>
                      )}
                      {own ? (
                        <ConfirmButton label="Yanıtı sil" confirmLabel="Sil" onConfirm={() => run(async () => {
                          await removeRow('community_comments', c.id);
                          setComments((list) => (list ?? []).filter((x) => x.id !== c.id));
                          onChange({ ...post, commentCount: Math.max(0, post.commentCount - 1), ...(solution ? { solved: false, solutionCommentId: null } : {}) });
                        })}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </ConfirmButton>
                      ) : (
                        <ConfirmButton label="Yanıtı bildir" confirmLabel="Bildir" onConfirm={() => flag(c.id)}><Flag className="h-3.5 w-3.5" /></ConfirmButton>
                      )}
                    </span>
                  </div>
                  <p className="mt-1 whitespace-pre-wrap break-words text-sm text-stone-800 dark:text-slate-200">{c.body}</p>
                </div>
              );
            })
          )}
          {me ? (
            <form onSubmit={sendComment} className="flex gap-2">
              <input aria-label="Yanıtın" maxLength={600} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Yanıtını yaz" className={field} />
              <button type="submit" disabled={busy || !draft.trim()} className="btn-primary rounded-full px-5 text-xs disabled:opacity-50">Gönder</button>
            </form>
          ) : (
            <button type="button" onClick={requireLogin} className="text-xs font-bold text-[#c81e5b] dark:text-[#ff8fb0]">Yanıtlamak için giriş yap</button>
          )}
        </div>
      )}
    </article>
  );
};
