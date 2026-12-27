import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  Heart,
  Link2,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  Send,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { CommunityComment, CommunityPost } from '../data/types';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { AuthUser } from '../lib/auth';

interface CommunityViewProps {
  currentUser?: AuthUser | null;
}

const STORAGE_KEY = 'yks_master_community_posts_v2_real';
const LEGACY_KEYS = ['yks_master_community_posts_v1'];
const LIKES_KEY = 'yks_master_community_likes_v1';
const OWNED_POSTS_KEY = 'yks_master_owned_posts_v1';

const CATEGORIES: Array<'Tümü' | CommunityPost['category']> = [
  'Tümü',
  'Soru Paylaşımı',
  'Çalışma Stratejisi',
  'TYT Tartışma',
  'AYT Tartışma',
  'Kaynak Önerisi',
  'Motivasyon',
];

const TRACKS: Array<CommunityPost['authorTrack']> = ['SAY', 'EA', 'SÖZ', 'DİL'];

const TRACK_LABELS: Record<'Tümü' | CommunityPost['authorTrack'], string> = {
  Tümü: 'Tüm Odalar',
  SAY: 'Sayısal',
  EA: 'Eşit Ağırlık',
  SÖZ: 'Sözel',
  DİL: 'Dil',
};

const SUBJECT_OPTIONS = [
  'Genel',
  'Paragraf',
  'TYT Türkçe',
  'TYT Matematik',
  'TYT Sosyal',
  'TYT Fen',
  'AYT Edebiyat',
  'AYT Tarih',
  'AYT Coğrafya',
  'AYT Felsefe Grubu',
  'AYT Matematik',
  'AYT Fizik',
  'AYT Kimya',
  'AYT Biyoloji',
];

const POST_TEMPLATES: Array<{
  label: string;
  category: CommunityPost['category'];
  title: string;
  body: string;
}> = [
  {
    label: 'Soru Çözüm',
    category: 'Soru Paylaşımı',
    title: 'Bu konuda takıldığım nokta: ',
    body: 'Kendi çözüm yaklaşımım:\n\nTakıldığım adım:\n\nAlternatif çözüm veya ipucu paylaşabilir misiniz?',
  },
  {
    label: 'Deneme Analizi',
    category: 'Çalışma Stratejisi',
    title: 'Son deneme net analizim ve sonraki adımım',
    body: 'Doğru / yanlış dağılımım:\n- Güçlü dersler:\n- Zaman kaybettiren konular:\n\nÖnümüzdeki hafta odaklanacağım plan:',
  },
  {
    label: 'Kaynak Önerisi',
    category: 'Kaynak Önerisi',
    title: 'Bu ders için seviye bazlı kaynak tavsiyesi',
    body: 'Hedef seviyem (Başlangıç / Orta / İleri):\nŞu ana kadar çözdüklerim:\nAradığım özellikler:',
  },
];

function isRealPost(p: any): p is CommunityPost {
  return p && typeof p.id === 'string' && !p.id.startsWith('seed-');
}

function formatRelativeTime(iso: string): string {
  const diffMin = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (diffMin < 60) return `${diffMin} dk önce`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} sa önce`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} gün önce`;
}

function getInitials(name: string): string {
  const parts = name.trim().replace(/[_-]+/g, ' ').split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'Ö';
  if (parts.length === 1) return parts[0].slice(0, 2).toLocaleUpperCase('tr');
  return (parts[0][0] + parts[1][0]).toLocaleUpperCase('tr');
}

export const CommunityView: React.FC<CommunityViewProps> = ({ currentUser }) => {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [ownedIds, setOwnedIds] = useState<Record<string, boolean>>({});
  const [selectedTrack, setSelectedTrack] = useState<'Tümü' | CommunityPost['authorTrack']>('Tümü');
  const [category, setCategory] = useState<'Tümü' | CommunityPost['category']>('Tümü');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'likes' | 'comments' | 'solved'>('newest');
  const [showNewForm, setShowNewForm] = useState(false);
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editBody, setEditBody] = useState('');

  const [authorName, setAuthorName] = useState(
    () => currentUser?.fullName || localStorage.getItem('yks_student_nickname') || ''
  );
  const [authorTrack, setAuthorTrack] = useState<CommunityPost['authorTrack']>(
    () => currentUser?.track || 'SAY'
  );
  const [newCategory, setNewCategory] = useState<CommunityPost['category']>('Soru Paylaşımı');
  const [newSubject, setNewSubject] = useState('AYT Edebiyat');
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');

  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    if (currentUser) {
      setAuthorName(currentUser.fullName);
      setAuthorTrack(currentUser.track);
    }
  }, [currentUser]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  useEffect(() => {
    // Purge legacy cached bot/seed posts completely
    LEGACY_KEYS.forEach((k) => {
      try {
        localStorage.removeItem(k);
      } catch {
        // ignore
      }
    });

    try {
      const savedLikes = localStorage.getItem(LIKES_KEY);
      if (savedLikes) setLikedIds(JSON.parse(savedLikes));
      const savedOwned = localStorage.getItem(OWNED_POSTS_KEY);
      if (savedOwned) setOwnedIds(JSON.parse(savedOwned));
    } catch {
      // ignore corrupted storage
    }

    const loadPosts = async () => {
      let realLocalPosts: CommunityPost[] = [];
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            realLocalPosts = parsed.filter(isRealPost).map((p) => ({
              ...p,
              comments: Array.isArray(p.comments)
                ? p.comments.filter((c) => c && !String(c.id).startsWith('seed-'))
                : [],
            }));
          }
        }
      } catch {
        realLocalPosts = [];
      }

      if (isSupabaseConfigured && supabase) {
        setLoading(true);
        try {
          const { data: postRows, error } = await supabase
            .from('community_posts')
            .select('*, community_comments(*)')
            .order('created_at', { ascending: false })
            .limit(100);

          if (!error && Array.isArray(postRows)) {
            const mapped: CommunityPost[] = postRows.map((row: any) => ({
              id: row.id,
              userId: row.user_id || undefined,
              authorName: row.author_name,
              authorTrack: row.author_track || 'SAY',
              category: row.category || 'Soru Paylaşımı',
              subject: row.subject || 'Genel',
              title: row.title,
              body: row.body,
              likes: row.likes ?? 0,
              solved: !!row.solved,
              createdAt: row.created_at,
              comments: Array.isArray(row.community_comments)
                ? row.community_comments.map((c: any) => ({
                    id: c.id,
                    postId: c.post_id,
                    userId: c.user_id || undefined,
                    authorName: c.author_name,
                    authorTrack: c.author_track || 'SAY',
                    body: c.body,
                    createdAt: c.created_at,
                  }))
                : [],
            }));
            // Load authoritative per-user likes if community_post_likes table exists
            try {
              const { data: likeRows, error: likeErr } = await supabase
                .from('community_post_likes')
                .select('post_id, user_id');
              if (!likeErr && Array.isArray(likeRows)) {
                const counts: Record<string, number> = {};
                const mine: Record<string, boolean> = {};
                likeRows.forEach((lr: any) => {
                  counts[lr.post_id] = (counts[lr.post_id] || 0) + 1;
                  if (currentUser?.provider === 'supabase' && lr.user_id === currentUser.id) {
                    mine[lr.post_id] = true;
                  }
                });
                mapped.forEach((p) => {
                  p.likes = counts[p.id] ?? p.likes;
                });
                if (currentUser?.provider === 'supabase') {
                  setLikedIds(mine);
                  localStorage.setItem(LIKES_KEY, JSON.stringify(mine));
                }
              }
            } catch {
              // fallback to post.likes when likes table is not applied yet
            }
            setPosts(mapped);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(mapped));
            setSyncNotice(null);
            setLoading(false);
            return;
          }
          if (error) {
            setSyncNotice(
              "Supabase topluluk tabloları henüz oluşturulmamış; yalnızca bu cihazdaki gerçek paylaşımlar gösteriliyor. Ayarlar'dan SQL şemasını çalıştırabilirsiniz."
            );
          }
        } catch {
          setSyncNotice('Bağlantı kurulamadı; yalnızca bu cihazdaki gerçek paylaşımlar gösteriliyor.');
        } finally {
          setLoading(false);
        }
      }

      setPosts(realLocalPosts);
    };

    loadPosts();
  }, [currentUser?.id]);

  const persistLocal = (next: CommunityPost[]) => {
    const clean = next.filter(isRealPost);
    setPosts(clean);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
  };

  const canManagePost = (post: CommunityPost) => {
    if (post.userId) {
      return currentUser?.provider === 'supabase' && currentUser.id === post.userId;
    }
    return Boolean(ownedIds[post.id]);
  };

  const canDeleteComment = (comment: CommunityComment) => {
    if (comment.userId) {
      return currentUser?.provider === 'supabase' && currentUser.id === comment.userId;
    }
    return Boolean(ownedIds[comment.id]);
  };

  const markOwned = (id: string) => {
    const next = { ...ownedIds, [id]: true };
    setOwnedIds(next);
    localStorage.setItem(OWNED_POSTS_KEY, JSON.stringify(next));
  };

  const handleApplyTemplate = (tpl: (typeof POST_TEMPLATES)[number]) => {
    setNewCategory(tpl.category);
    setNewTitle(tpl.title);
    setNewBody(tpl.body);
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = authorName.trim();
    const cleanTitle = newTitle.trim();
    const cleanBody = newBody.trim();
    if (!cleanName || !cleanTitle || !cleanBody) {
      showToast('Lütfen ad/rumuz, başlık ve içerik alanlarını doldurun.');
      return;
    }

    localStorage.setItem('yks_student_nickname', cleanName);

    const tempId = `post-${Date.now()}`;
    const newPost: CommunityPost = {
      id: tempId,
      authorName: cleanName.slice(0, 40),
      authorTrack,
      category: newCategory,
      subject: newSubject,
      title: cleanTitle.slice(0, 140),
      body: cleanBody.slice(0, 1200),
      likes: 0,
      solved: false,
      createdAt: new Date().toISOString(),
      comments: [],
    };

    let cloudSaved = false;
    if (isSupabaseConfigured && supabase) {
      if (currentUser?.provider !== 'supabase') {
        showToast('Bulut paylaşımı için önce hesabınızla giriş yapmalısınız.');
        return;
      }
      const insertPayload: Record<string, any> = {
        user_id: currentUser.id,
        author_name: newPost.authorName,
        author_track: newPost.authorTrack,
        category: newPost.category,
        subject: newPost.subject,
        title: newPost.title,
        body: newPost.body,
        likes: 0,
        solved: false,
      };
      const { data, error } = await supabase
        .from('community_posts')
        .insert([insertPayload])
        .select()
        .single();
      if (error || !data?.id) {
        showToast('Paylaşım buluta kaydedilemedi. Lütfen bağlantıyı ve giriş durumunu kontrol edin.');
        return;
      }
      newPost.id = data.id;
      newPost.userId = currentUser.id;
      cloudSaved = true;
    }

    markOwned(newPost.id);
    persistLocal([newPost, ...posts]);
    setExpandedPostId(newPost.id);
    setNewTitle('');
    setNewBody('');
    setShowNewForm(false);
    showToast(
      cloudSaved
        ? 'Paylaşımın topluluğa eklendi.'
        : 'Paylaşımın yerel olarak bu cihaza kaydedildi.'
    );
  };

  const handleStartEdit = (post: CommunityPost) => {
    setEditingPostId(post.id);
    setEditTitle(post.title);
    setEditBody(post.body);
  };

  const handleSaveEdit = async (post: CommunityPost) => {
    const cleanTitle = editTitle.trim();
    const cleanBody = editBody.trim();
    if (!cleanTitle || !cleanBody) return;

    const prevPosts = posts;
    const updated = posts.map((p) =>
      p.id === post.id
        ? { ...p, title: cleanTitle.slice(0, 140), body: cleanBody.slice(0, 1200) }
        : p
    );
    persistLocal(updated);
    setEditingPostId(null);

    if (isSupabaseConfigured && supabase && !post.id.startsWith('post-')) {
      const { error } = await supabase
        .from('community_posts')
        .update({ title: cleanTitle.slice(0, 140), body: cleanBody.slice(0, 1200) })
        .eq('id', post.id);
      if (error) {
        persistLocal(prevPosts);
        showToast('Güncelleme kaydedilemedi; bu paylaşımı yalnızca sahibi düzenleyebilir.');
        return;
      }
    }
    showToast('Paylaşım güncellendi.');
  };

  const handleToggleLike = async (post: CommunityPost) => {
    const alreadyLiked = !!likedIds[post.id];
    const nextLikes = Math.max(0, post.likes + (alreadyLiked ? -1 : 1));
    const nextLikedMap = { ...likedIds, [post.id]: !alreadyLiked };

    if (isSupabaseConfigured && supabase && !post.id.startsWith('post-')) {
      if (currentUser?.provider !== 'supabase') {
        showToast('Beğeniyi kaydetmek için hesabınızla giriş yapın.');
        return;
      }
      if (alreadyLiked) {
        const { error } = await supabase
          .from('community_post_likes')
          .delete()
          .eq('post_id', post.id)
          .eq('user_id', currentUser.id);
        if (error) {
          showToast('Beğeni güncellenemedi (Supabase şemasında beğeni tablosu eksik olabilir).');
          return;
        }
      } else {
        const { error } = await supabase
          .from('community_post_likes')
          .insert([{ post_id: post.id, user_id: currentUser.id }]);
        if (error) {
          showToast('Beğeni güncellenemedi (Supabase şemasında beğeni tablosu eksik olabilir).');
          return;
        }
      }
    }

    setLikedIds(nextLikedMap);
    localStorage.setItem(LIKES_KEY, JSON.stringify(nextLikedMap));
    persistLocal(posts.map((p) => (p.id === post.id ? { ...p, likes: nextLikes } : p)));
  };

  const handleToggleSolved = async (post: CommunityPost) => {
    if (!canManagePost(post)) {
      showToast('Yalnızca paylaşım sahibi çözüldü durumunu değiştirebilir.');
      return;
    }
    const prevPosts = posts;
    const nextSolved = !post.solved;
    persistLocal(posts.map((p) => (p.id === post.id ? { ...p, solved: nextSolved } : p)));

    if (isSupabaseConfigured && supabase && !post.id.startsWith('post-')) {
      const { error } = await supabase
        .from('community_posts')
        .update({ solved: nextSolved })
        .eq('id', post.id);
      if (error) {
        persistLocal(prevPosts);
        showToast('Durum buluta kaydedilemedi.');
      }
    }
  };

  const handleDeletePost = async (postId: string) => {
    const prevPosts = posts;
    persistLocal(posts.filter((p) => p.id !== postId));
    if (isSupabaseConfigured && supabase && !postId.startsWith('post-')) {
      const { error } = await supabase.from('community_posts').delete().eq('id', postId);
      if (error) {
        persistLocal(prevPosts);
        showToast('Paylaşım buluttan silinemedi.');
        return;
      }
    }
    showToast('Paylaşım kaldırıldı.');
  };

  const handleAddComment = async (post: CommunityPost) => {
    const text = (commentDrafts[post.id] || '').trim();
    if (!text) return;

    const cleanName =
      authorName.trim() ||
      currentUser?.fullName ||
      localStorage.getItem('yks_student_nickname') ||
      'Öğrenci';
    const newComment: CommunityComment = {
      id: `cmt-${Date.now()}`,
      postId: post.id,
      authorName: cleanName.slice(0, 40),
      authorTrack,
      body: text.slice(0, 600),
      createdAt: new Date().toISOString(),
    };

    if (isSupabaseConfigured && supabase && !post.id.startsWith('post-')) {
      if (currentUser?.provider !== 'supabase') {
        showToast('Yorum göndermek için hesabınızla giriş yapmalısınız.');
        return;
      }
      const { data, error } = await supabase
        .from('community_comments')
        .insert([
          {
            post_id: post.id,
            user_id: currentUser.id,
            author_name: newComment.authorName,
            author_track: newComment.authorTrack,
            body: newComment.body,
          },
        ])
        .select()
        .single();
      if (error || !data?.id) {
        showToast('Yorum buluta kaydedilemedi. Lütfen tekrar deneyin.');
        return;
      }
      newComment.id = data.id;
      newComment.userId = currentUser.id;
    }

    markOwned(newComment.id);
    persistLocal(
      posts.map((p) => (p.id === post.id ? { ...p, comments: [...p.comments, newComment] } : p))
    );
    setCommentDrafts({ ...commentDrafts, [post.id]: '' });
  };

  const handleDeleteComment = async (postId: string, commentId: string) => {
    const prevPosts = posts;
    persistLocal(
      posts.map((p) =>
        p.id === postId ? { ...p, comments: p.comments.filter((c) => c.id !== commentId) } : p
      )
    );
    if (isSupabaseConfigured && supabase && !commentId.startsWith('cmt-')) {
      const { error } = await supabase.from('community_comments').delete().eq('id', commentId);
      if (error) {
        persistLocal(prevPosts);
        showToast('Yorum buluttan silinemedi (silme politikası için schema.sql güncellenmeli).');
        return;
      }
    }
    showToast('Yorum silindi.');
  };

  const handleCopyLink = async (post: CommunityPost) => {
    try {
      await navigator.clipboard.writeText(
        `${post.title} — YKS Master\n${window.location.origin}/?post=${encodeURIComponent(post.id)}`
      );
      showToast('Paylaşım bağlantısı kopyalandı.');
    } catch {
      showToast('Bağlantı kopyalanamadı.');
    }
  };

  const trackCounts = useMemo(() => {
    const map: Record<string, number> = { Tümü: posts.length, SAY: 0, EA: 0, SÖZ: 0, DİL: 0 };
    posts.forEach((p) => {
      map[p.authorTrack] = (map[p.authorTrack] || 0) + 1;
    });
    return map;
  }, [posts]);

  const topContributors = useMemo(() => {
    const scores: Record<string, { name: string; track: string; posts: number; comments: number }> = {};
    posts.forEach((p) => {
      if (!scores[p.authorName]) {
        scores[p.authorName] = { name: p.authorName, track: p.authorTrack, posts: 0, comments: 0 };
      }
      scores[p.authorName].posts += 1;
      p.comments.forEach((c) => {
        if (!scores[c.authorName]) {
          scores[c.authorName] = { name: c.authorName, track: c.authorTrack, posts: 0, comments: 0 };
        }
        scores[c.authorName].comments += 1;
      });
    });
    return Object.values(scores)
      .sort((a, b) => b.posts * 2 + b.comments - (a.posts * 2 + a.comments))
      .slice(0, 5);
  }, [posts]);

  const popularHighlights = useMemo(() => {
    return [...posts]
      .sort((a, b) => b.likes + b.comments.length * 2 - (a.likes + a.comments.length * 2))
      .slice(0, 4);
  }, [posts]);

  const totalComments = useMemo(
    () => posts.reduce((acc, p) => acc + p.comments.length, 0),
    [posts]
  );

  const solvedCount = useMemo(() => posts.filter((p) => p.solved).length, [posts]);

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr');
    const list = posts.filter((p) => {
      const matchTrack = selectedTrack === 'Tümü' || p.authorTrack === selectedTrack;
      const matchCat = category === 'Tümü' || p.category === category;
      const matchSearch =
        !q ||
        p.title.toLocaleLowerCase('tr').includes(q) ||
        p.body.toLocaleLowerCase('tr').includes(q) ||
        (p.subject || '').toLocaleLowerCase('tr').includes(q) ||
        p.authorName.toLocaleLowerCase('tr').includes(q);
      return matchTrack && matchCat && matchSearch;
    });

    if (sortBy === 'likes') return [...list].sort((a, b) => b.likes - a.likes);
    if (sortBy === 'comments') return [...list].sort((a, b) => b.comments.length - a.comments.length);
    if (sortBy === 'solved') return [...list].sort((a, b) => Number(b.solved) - Number(a.solved));
    return [...list].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [posts, selectedTrack, category, search, sortBy]);

  return (
    <div className="space-y-6 pb-12">
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-lg bg-slate-900 dark:bg-white px-4 py-2.5 text-xs font-semibold text-white dark:text-slate-900 shadow-lg"
        >
          <Check className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600" />
          {toastMsg}
        </div>
      )}

      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <Users className="w-3.5 h-3.5" />
            <span>Gerçek Öğrenci Topluluğu</span>
            <span aria-hidden="true">·</span>
            <span>{posts.length} paylaşım</span>
            <span aria-hidden="true">·</span>
            <span>{totalComments} yorum</span>
            <span aria-hidden="true">·</span>
            <span>{solvedCount} çözüldü</span>
            <span aria-hidden="true">·</span>
            <span>{isSupabaseConfigured ? 'Supabase senkron' : 'Yerel depolama'}</span>
          </div>
          <h1 className="font-display text-3xl sm:text-[38px] font-bold tracking-[-0.025em] text-slate-900 dark:text-white leading-tight">
            YKS Öğrenci Topluluğu ve Çalışma Odaları
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Burada yalnızca gerçek kullanıcıların oluşturduğu paylaşımlar ve yorumlar gösterilir. Hiçbir hazır/bot içerik bulunmaz.
          </p>
          {syncNotice && (
            <p className="text-xs text-amber-700 dark:text-amber-300">{syncNotice}</p>
          )}
        </div>

        <button
          onClick={() => setShowNewForm((prev) => !prev)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 dark:bg-white px-5 py-2.5 text-xs font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
        >
          {showNewForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showNewForm ? 'Formu Kapat' : 'İlk Paylaşımı Yaz'}
        </button>
      </div>

      {/* Study Track Rooms Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(['Tümü', ...TRACKS] as const).map((tr) => {
          const active = selectedTrack === tr;
          return (
            <button
              key={tr}
              onClick={() => setSelectedTrack(tr)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-slate-900 dark:bg-white border-slate-900 dark:border-white text-white dark:text-slate-900'
                  : 'bg-white dark:bg-[#171c46] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-600'
              }`}
            >
              <span>{TRACK_LABELS[tr]}</span>
              <span
                className={`font-mono tabular-nums text-[11px] ${
                  active ? 'text-slate-300 dark:text-slate-600' : 'text-slate-400'
                }`}
              >
                {trackCounts[tr] || 0}
              </span>
            </button>
          );
        })}
      </div>

      {/* New Post Composer */}
      {showNewForm && (
        <form
          onSubmit={handleCreatePost}
          className="surface-card rounded-2xl p-6 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Gerçek Paylaşım Oluştur
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-400">Şablon:</span>
              {POST_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  onClick={() => handleApplyTemplate(tpl)}
                  className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 font-semibold hover:underline"
                >
                  <Sparkles className="w-3 h-3" />
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Ad / Rumuz *
              </label>
              <input
                type="text"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Örn. Emre Kaya"
                maxLength={40}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Alan
              </label>
              <select
                value={authorTrack}
                onChange={(e) => setAuthorTrack(e.target.value as CommunityPost['authorTrack'])}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                {TRACKS.map((t) => (
                  <option key={t} value={t}>
                    {t} ({TRACK_LABELS[t]})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Kategori
              </label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as CommunityPost['category'])}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                {CATEGORIES.filter((c) => c !== 'Tümü').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Ders
              </label>
              <select
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                {SUBJECT_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Başlık *
            </label>
            <input
              type="text"
              required
              maxLength={140}
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Sorunu veya tartışmak istediğin konuyu özetle..."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              İçerik *
            </label>
            <textarea
              required
              rows={4}
              maxLength={1200}
              value={newBody}
              onChange={(e) => setNewBody(e.target.value)}
              placeholder="Detayları ve denediğin adımları yaz..."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 resize-y"
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold text-white dark:text-slate-900 bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-100 rounded-lg transition-colors"
            >
              Yayınla
            </button>
          </div>
        </form>
      )}

      {/* Two-Column Real Community Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-lg overflow-x-auto">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    category === cat
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Konu, ders veya yazar ara..."
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#171c46] pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#171c46] px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 shrink-0"
              >
                <option value="newest">En Yeni</option>
                <option value="likes">En Çok Beğenilen</option>
                <option value="comments">En Çok Yorumlanan</option>
                <option value="solved">Çözülenler</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="py-16 text-center text-sm text-slate-500 surface-card rounded-2xl">
              Gerçek topluluk paylaşımları yükleniyor...
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="surface-card rounded-2xl py-16 px-8 text-center space-y-4">
              <div className="mx-auto w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400">
                <Users className="w-5 h-5" />
              </div>
              <div className="space-y-1.5 max-w-md mx-auto">
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {posts.length === 0
                    ? 'Henüz gerçek bir paylaşım yapılmadı'
                    : 'Bu filtreye uygun paylaşım yok'}
                </h3>
                <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {posts.length === 0
                    ? 'Toplulukta sahte veya bot mesajlar kullanılmaz. İlk soruyu, deneme analizini veya kaynak önerisini sen paylaşarak tartışmayı başlatabilirsin.'
                    : 'Farklı bir oda veya arama terimi deneyebilir ya da yeni bir başlık açabilirsin.'}
                </p>
              </div>
              <button
                onClick={() => {
                  setShowNewForm(true);
                  if (selectedTrack !== 'Tümü') setAuthorTrack(selectedTrack);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-white px-5 py-2.5 text-xs font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Yeni Paylaşım Oluştur
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200/80 dark:divide-slate-800 surface-card rounded-2xl overflow-hidden">
              {filteredPosts.map((post) => {
                const isExpanded = expandedPostId === post.id;
                const isLiked = !!likedIds[post.id];
                const isEditing = editingPostId === post.id;
                const canEdit = canManagePost(post);

                return (
                  <article key={post.id} className="p-6 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center text-[11px] font-bold shrink-0">
                          {getInitials(post.authorName)}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {post.authorName}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{post.authorTrack}</span>
                          <span aria-hidden="true">·</span>
                          <span>{post.category}</span>
                          {post.subject && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-medium text-blue-700 dark:text-blue-400">
                                {post.subject}
                              </span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{formatRelativeTime(post.createdAt)}</span>
                        </div>
                      </div>

                      {post.solved && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Çözüldü
                        </span>
                      )}
                    </div>

                    {isEditing ? (
                      <div className="space-y-3 pt-1">
                        <input
                          type="text"
                          value={editTitle}
                          maxLength={140}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-slate-100"
                        />
                        <textarea
                          rows={3}
                          value={editBody}
                          maxLength={1200}
                          onChange={(e) => setEditBody(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => setEditingPostId(null)}
                            className="px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
                          >
                            İptal
                          </button>
                          <button
                            onClick={() => handleSaveEdit(post)}
                            className="px-3.5 py-1.5 text-xs font-semibold text-white dark:text-slate-900 bg-slate-900 dark:bg-white rounded-md"
                          >
                            Kaydet
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white leading-snug">
                          {post.title}
                        </h3>
                        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                          {post.body}
                        </p>
                      </>
                    )}

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-4">
                        <button
                          onClick={() => handleToggleLike(post)}
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ${
                            isLiked
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                          <span className="tabular-nums">{post.likes}</span>
                        </button>

                        <button
                          onClick={() => setExpandedPostId(isExpanded ? null : post.id)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
                        >
                          <MessageSquare className="w-4 h-4" />
                          <span className="tabular-nums">{post.comments.length} yorum</span>
                        </button>

                        {canEdit && (
                          <button
                            onClick={() => handleToggleSolved(post)}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-emerald-700 dark:text-slate-400 dark:hover:text-emerald-400 transition-colors"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            {post.solved ? 'Çözülmedi Yap' : 'Çözüldü'}
                          </button>
                        )}

                        <button
                          onClick={() => handleCopyLink(post)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-blue-700 dark:text-slate-400 dark:hover:text-blue-400 transition-colors"
                        >
                          <Link2 className="w-3.5 h-3.5" />
                          Paylaş
                        </button>
                      </div>

                      {canEdit && !isEditing && (
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleStartEdit(post)}
                            className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-blue-600 transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Düzenle
                          </button>
                          <button
                            onClick={() => handleDeletePost(post.id)}
                            className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-rose-600 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Sil
                          </button>
                        </div>
                      )}
                    </div>

                    {isExpanded && (
                      <div className="pt-4 mt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
                        {post.comments.length === 0 ? (
                          <p className="text-xs text-slate-400">
                            Henüz yorum yapılmamış. İlk gerçek yanıtı sen yaz.
                          </p>
                        ) : (
                          <div className="space-y-2.5">
                            {post.comments.map((c) => (
                              <div
                                key={c.id}
                                className="rounded-lg bg-slate-50 dark:bg-slate-800/60 px-3.5 py-2.5 space-y-1"
                              >
                                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                                      {c.authorName}
                                    </span>
                                    <span aria-hidden="true">·</span>
                                    <span>{c.authorTrack}</span>
                                    <span aria-hidden="true">·</span>
                                    <span className="tabular-nums">{formatRelativeTime(c.createdAt)}</span>
                                  </div>
                                  {canDeleteComment(c) && (
                                    <button
                                      onClick={() => handleDeleteComment(post.id, c.id)}
                                      className="text-slate-400 hover:text-rose-600 transition-colors"
                                      aria-label="Yorumu sil"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                                  {c.body}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="flex items-center gap-2 pt-1">
                          <input
                            type="text"
                            maxLength={600}
                            value={commentDrafts[post.id] || ''}
                            onChange={(e) =>
                              setCommentDrafts({ ...commentDrafts, [post.id]: e.target.value })
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleAddComment(post);
                            }}
                            placeholder="Yanıt yaz veya çözüm ipucu paylaş..."
                            className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                          />
                          <button
                            onClick={() => handleAddComment(post)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-white px-3.5 py-2 text-xs font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors shrink-0"
                          >
                            <Send className="w-3.5 h-3.5" />
                            Yanıtla
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Real-Data Sidebar */}
        <aside className="lg:col-span-4 space-y-5">
          {popularHighlights.length > 0 && (
            <div className="surface-card rounded-2xl p-5 space-y-4">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Öne Çıkan Tartışmalar
              </h2>
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {popularHighlights.map((item) => (
                  <li key={item.id} className="py-2.5 first:pt-0 last:pb-0">
                    <button
                      onClick={() => {
                        setSelectedTrack('Tümü');
                        setCategory('Tümü');
                        setSearch('');
                        setExpandedPostId(item.id);
                      }}
                      className="w-full text-left group space-y-1"
                    >
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-blue-700 dark:group-hover:text-blue-400 line-clamp-2 transition-colors">
                        {item.title}
                      </p>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400 tabular-nums">
                        <span>{item.subject || item.authorTrack}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.likes} beğeni</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.comments.length} yorum</span>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {topContributors.length > 0 && (
            <div className="surface-card rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Gerçek Katkıcılar
                </h2>
                <Award className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              </div>
              <ul className="space-y-3">
                {topContributors.map((u, idx) => (
                  <li key={u.name} className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xs font-mono text-slate-400 w-4 tabular-nums">
                        {idx + 1}.
                      </span>
                      <div className="w-7 h-7 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center text-[11px] font-bold shrink-0">
                        {getInitials(u.name)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {u.name}
                        </p>
                        <p className="text-[11px] text-slate-400">{u.track}</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                      {u.posts}p · {u.comments}y
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="surface-card rounded-2xl p-5 space-y-2.5">
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Gerçek Topluluk İlkesi
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Hiçbir sahte profil, örnek bot yorumu veya yapay beğeni sayısı bulunmaz. Supabase bağlantısı aktif olduğunda tüm gerçek öğrenci paylaşımları anında ortak akışta görünür.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
