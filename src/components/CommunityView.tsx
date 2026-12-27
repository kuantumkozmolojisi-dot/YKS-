import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Heart,
  MessageSquare,
  Plus,
  Search,
  Send,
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

const STORAGE_KEY = 'yks_master_community_posts_v1';
const LIKES_KEY = 'yks_master_community_likes_v1';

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

const SUBJECT_OPTIONS = [
  'Genel',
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

const STARTER_POSTS: CommunityPost[] = [
  {
    id: 'seed-1',
    authorName: 'Zeynep_2026',
    authorTrack: 'EA',
    category: 'AYT Tartışma',
    subject: 'AYT Edebiyat',
    title: 'Divan şiirinde Sebk-i Hindi ve Hikemi tarz ayrımını nasıl yapıyorsunuz?',
    body: 'Şeyh Galib ile Nabi sorularını bazen karıştırıyorum. İpucu olarak "soyut imge ve kapalılık" vs "öğüt ve atasözü" dışında dikkat ettiğiniz anahtar kelimeler var mı?',
    likes: 19,
    solved: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    comments: [
      {
        id: 'seed-c1',
        postId: 'seed-1',
        authorName: 'EmreK',
        authorTrack: 'SÖZ',
        body: 'Nabi görünce hemen Hayriyye ve "didaktik/hikmetli öğüt" gelsin aklına. Sebk-i Hindi ise ağır hayal dünyası, ıstırap ve derin mecazlar içerir (Naili, Neşati, Şeyh Galib).',
        createdAt: new Date(Date.now() - 1000 * 60 * 50).toISOString(),
      },
    ],
  },
  {
    id: 'seed-2',
    authorName: 'Mert_SAY',
    authorTrack: 'SAY',
    category: 'Çalışma Stratejisi',
    subject: 'TYT Matematik',
    title: 'TYT Matematik süresini 85 dakikadan 55 dakikaya indirme planım',
    body: 'Önce sadece Kolay ve Orta problemleri tarayıp Zor geometri sorularını ikinci tura bıraktığımda son 3 denemede +7 net arttı. Zorluk sıralaması modunu kullanmak çok işime yaradı.',
    likes: 34,
    solved: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    comments: [
      {
        id: 'seed-c2',
        postId: 'seed-2',
        authorName: 'ElifN',
        authorTrack: 'SAY',
        body: 'Ben de Türkçe sonrası direkt ilk 15 işlem sorusunu çözüp problemlere geçince zihin yorgunluğum azaldı.',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
      },
    ],
  },
  {
    id: 'seed-3',
    authorName: 'Kerem_T',
    authorTrack: 'SAY',
    category: 'Soru Paylaşımı',
    subject: 'AYT Fizik',
    title: 'Fotoelektrikte ışık şiddeti artarsa maksimum kinetik enerji neden artmaz?',
    body: 'Bir türlü mantığıma tam oturmuyordu. Foton sayısı artınca sadece kopan elektron sayısı (akım) artıyor, her bir fotonun enerjisi h·f değişmediği için E_k sabit kalıyor. Başka eklemek isteyen var mı?',
    likes: 27,
    solved: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 14).toISOString(),
    comments: [],
  },
  {
    id: 'seed-4',
    authorName: 'Deniz_EA',
    authorTrack: 'EA',
    category: 'Motivasyon',
    subject: 'Genel',
    title: 'Denemelerde net dalgalanması yaşayanlar için küçük hatırlatma',
    body: 'Bir hafta 75 yapıp ertesi hafta 64 gelmesi normal. Önemli olan yanlış defteri tutmak ve 2 hafta sonra aynı konuyu tekrar görmek. Hepimize kolay gelsin!',
    likes: 41,
    solved: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
    comments: [],
  },
];

function formatRelativeTime(iso: string): string {
  const diffMin = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (diffMin < 60) return `${diffMin} dk önce`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} sa önce`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} gün önce`;
}

export const CommunityView: React.FC<CommunityViewProps> = ({ currentUser }) => {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [category, setCategory] = useState<'Tümü' | CommunityPost['category']>('Tümü');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'likes' | 'comments' | 'solved'>('newest');
  const [showNewForm, setShowNewForm] = useState(false);
  const [expandedPostId, setExpandedPostId] = useState<string | null>('seed-1');
  const [loading, setLoading] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  // New post form state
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

  useEffect(() => {
    if (currentUser) {
      setAuthorName(currentUser.fullName);
      setAuthorTrack(currentUser.track);
    }
  }, [currentUser]);

  // Comment drafts keyed by postId
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    try {
      const savedLikes = localStorage.getItem(LIKES_KEY);
      if (savedLikes) setLikedIds(JSON.parse(savedLikes));
    } catch {
      // ignore corrupted storage
    }

    const loadPosts = async () => {
      let localPosts: CommunityPost[] = STARTER_POSTS;
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) localPosts = parsed;
        }
      } catch {
        localPosts = STARTER_POSTS;
      }

      if (isSupabaseConfigured && supabase) {
        setLoading(true);
        try {
          const { data: postRows, error } = await supabase
            .from('community_posts')
            .select('*, community_comments(*)')
            .order('created_at', { ascending: false })
            .limit(100);

          if (!error && postRows && postRows.length > 0) {
            const mapped: CommunityPost[] = postRows.map((row: any) => ({
              id: row.id,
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
                    authorName: c.author_name,
                    authorTrack: c.author_track || 'SAY',
                    body: c.body,
                    createdAt: c.created_at,
                  }))
                : [],
            }));
            setPosts(mapped);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(mapped));
            setSyncNotice('Supabase topluluk veritabanına bağlı.');
            setLoading(false);
            return;
          }
          if (error) {
            setSyncNotice('Supabase tablosu bulunamadı; yerel modda çalışıyor. Ayarlar\'dan SQL şemasını çalıştırın.');
          }
        } catch {
          setSyncNotice('Yerel topluluk verileri kullanılıyor.');
        } finally {
          setLoading(false);
        }
      }

      setPosts(localPosts);
    };

    loadPosts();
  }, []);

  const persistLocal = (next: CommunityPost[]) => {
    setPosts(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = authorName.trim() || 'Öğrenci';
    const cleanTitle = newTitle.trim();
    const cleanBody = newBody.trim();
    if (!cleanTitle || !cleanBody) return;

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

    if (isSupabaseConfigured && supabase) {
      const insertPayload: Record<string, any> = {
        author_name: newPost.authorName,
        author_track: newPost.authorTrack,
        category: newPost.category,
        subject: newPost.subject,
        title: newPost.title,
        body: newPost.body,
        likes: 0,
        solved: false,
      };
      if (currentUser?.provider === 'supabase') {
        insertPayload.user_id = currentUser.id;
      }
      const { data, error } = await supabase
        .from('community_posts')
        .insert([insertPayload])
        .select()
        .single();
      if (!error && data?.id) {
        newPost.id = data.id;
      }
    }

    persistLocal([newPost, ...posts]);
    setExpandedPostId(newPost.id);
    setNewTitle('');
    setNewBody('');
    setShowNewForm(false);
  };

  const handleToggleLike = async (post: CommunityPost) => {
    const alreadyLiked = !!likedIds[post.id];
    const nextLikes = Math.max(0, post.likes + (alreadyLiked ? -1 : 1));
    const nextLikedMap = { ...likedIds, [post.id]: !alreadyLiked };
    setLikedIds(nextLikedMap);
    localStorage.setItem(LIKES_KEY, JSON.stringify(nextLikedMap));

    const updated = posts.map((p) => (p.id === post.id ? { ...p, likes: nextLikes } : p));
    persistLocal(updated);

    if (isSupabaseConfigured && supabase && !post.id.startsWith('seed-')) {
      await supabase.from('community_posts').update({ likes: nextLikes }).eq('id', post.id);
    }
  };

  const handleToggleSolved = async (post: CommunityPost) => {
    const nextSolved = !post.solved;
    const updated = posts.map((p) => (p.id === post.id ? { ...p, solved: nextSolved } : p));
    persistLocal(updated);

    if (isSupabaseConfigured && supabase && !post.id.startsWith('seed-')) {
      await supabase.from('community_posts').update({ solved: nextSolved }).eq('id', post.id);
    }
  };

  const handleDeletePost = async (postId: string) => {
    persistLocal(posts.filter((p) => p.id !== postId));
    if (isSupabaseConfigured && supabase && !postId.startsWith('seed-')) {
      await supabase.from('community_posts').delete().eq('id', postId);
    }
  };

  const handleAddComment = async (post: CommunityPost) => {
    const text = (commentDrafts[post.id] || '').trim();
    if (!text) return;

    const cleanName = authorName.trim() || localStorage.getItem('yks_student_nickname') || 'Öğrenci';
    const newComment: CommunityComment = {
      id: `cmt-${Date.now()}`,
      postId: post.id,
      authorName: cleanName.slice(0, 40),
      authorTrack,
      body: text.slice(0, 600),
      createdAt: new Date().toISOString(),
    };

    if (isSupabaseConfigured && supabase && !post.id.startsWith('seed-')) {
      const commentPayload: Record<string, any> = {
        post_id: post.id,
        author_name: newComment.authorName,
        author_track: newComment.authorTrack,
        body: newComment.body,
      };
      if (currentUser?.provider === 'supabase') {
        commentPayload.user_id = currentUser.id;
      }
      const { data, error } = await supabase
        .from('community_comments')
        .insert([commentPayload])
        .select()
        .single();
      if (!error && data?.id) {
        newComment.id = data.id;
      }
    }

    const updated = posts.map((p) =>
      p.id === post.id ? { ...p, comments: [...p.comments, newComment] } : p
    );
    persistLocal(updated);
    setCommentDrafts({ ...commentDrafts, [post.id]: '' });
  };

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr');
    const list = posts.filter((p) => {
      const matchCat = category === 'Tümü' || p.category === category;
      const matchSearch =
        !q ||
        p.title.toLocaleLowerCase('tr').includes(q) ||
        p.body.toLocaleLowerCase('tr').includes(q) ||
        (p.subject || '').toLocaleLowerCase('tr').includes(q) ||
        p.authorName.toLocaleLowerCase('tr').includes(q);
      return matchCat && matchSearch;
    });

    if (sortBy === 'likes') return [...list].sort((a, b) => b.likes - a.likes);
    if (sortBy === 'comments') return [...list].sort((a, b) => b.comments.length - a.comments.length);
    if (sortBy === 'solved') return [...list].sort((a, b) => Number(b.solved) - Number(a.solved));
    return [...list].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [posts, category, search, sortBy]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Users className="w-3.5 h-3.5" />
            <span>Öğrenci Topluluğu</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{posts.length} paylaşım</span>
            <span aria-hidden="true">·</span>
            <span>{isSupabaseConfigured ? 'Supabase senkron' : 'Çevrimdışı hazır'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            YKS Öğrenci Topluluğu
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Takıldığın soruları paylaş, çalışma stratejilerini tartış ve diğer adaylarla birlikte hazırlan.
          </p>
          {syncNotice && (
            <p className="text-xs text-amber-700 dark:text-amber-300">{syncNotice}</p>
          )}
        </div>

        <button
          onClick={() => setShowNewForm(!showNewForm)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
        >
          {showNewForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showNewForm ? 'Formu Kapat' : 'Yeni Paylaşım'}
        </button>
      </div>

      {/* New Post Composer */}
      {showNewForm && (
        <form
          onSubmit={handleCreatePost}
          className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4"
        >
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Topluluğa Soru veya Deneyim Paylaş
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Rumuz
              </label>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Örn. Ayşe_2026"
                maxLength={40}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Alan
              </label>
              <select
                value={authorTrack}
                onChange={(e) => setAuthorTrack(e.target.value as CommunityPost['authorTrack'])}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                {TRACKS.map((t) => (
                  <option key={t} value={t}>
                    {t}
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
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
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
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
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
              Başlık
            </label>
            <input
              type="text"
              required
              maxLength={140}
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Örn. Türevde maksimum-minimum problemlerinde nelere dikkat etmeliyiz?"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              İçerik
            </label>
            <textarea
              required
              rows={3}
              maxLength={1200}
              value={newBody}
              onChange={(e) => setNewBody(e.target.value)}
              placeholder="Sorunu, denediğin yöntemi veya tavsiyeni net bir şekilde yaz..."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 resize-y"
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
            >
              Paylaş
            </button>
          </div>
        </form>
      )}

      {/* Filters & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Konu, ders veya yazar ara..."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 shrink-0"
          >
            <option value="newest">En Yeni</option>
            <option value="likes">En Çok Beğenilen</option>
            <option value="comments">En Çok Yorumlanan</option>
            <option value="solved">Çözülenler</option>
          </select>
        </div>
      </div>

      {/* Posts Feed */}
      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Topluluk paylaşımları yükleniyor...
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="py-12 text-center text-sm text-slate-500 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
          Bu filtrede henüz paylaşım yok. İlk soruyu veya öneriyi sen paylaşabilirsin.
        </div>
      ) : (
        <div className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
          {filteredPosts.map((post) => {
            const isExpanded = expandedPostId === post.id;
            const isLiked = !!likedIds[post.id];

            return (
              <article key={post.id} className="p-6 space-y-3">
                {/* Unboxed metadata row */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {post.authorName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{post.authorTrack}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.category}</span>
                    {post.subject && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{post.subject}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{formatRelativeTime(post.createdAt)}</span>
                  </div>

                  {post.solved && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Çözüldü
                    </span>
                  )}
                </div>

                <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-50">
                  {post.title}
                </h3>

                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                  {post.body}
                </p>

                {/* Actions Row */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => handleToggleLike(post)}
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ${
                        isLiked
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                      <span className="tabular-nums">{post.likes}</span>
                    </button>

                    <button
                      onClick={() => setExpandedPostId(isExpanded ? null : post.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span className="tabular-nums">{post.comments.length} yorum</span>
                    </button>

                    <button
                      onClick={() => handleToggleSolved(post)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-emerald-700 dark:text-slate-400 dark:hover:text-emerald-400 transition-colors"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {post.solved ? 'Çözülmedi Yap' : 'Çözüldü İşaretle'}
                    </button>
                  </div>

                  {!post.id.startsWith('seed-') && (
                    <button
                      onClick={() => handleDeletePost(post.id)}
                      className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-red-600 transition-colors"
                      title="Paylaşımı sil"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Sil
                    </button>
                  )}
                </div>

                {/* Expandable Comments */}
                {isExpanded && (
                  <div className="pt-4 mt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
                    {post.comments.length === 0 ? (
                      <p className="text-xs text-slate-400">
                        Henüz yorum yapılmamış. İlk cevabı sen yaz.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {post.comments.map((c) => (
                          <div key={c.id} className="pl-3 space-y-1">
                            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {c.authorName}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{c.authorTrack}</span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{formatRelativeTime(c.createdAt)}</span>
                            </div>
                            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                              {c.body}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center gap-2 pt-2">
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
                        className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                      <button
                        onClick={() => handleAddComment(post)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 px-3.5 py-2 text-xs font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white transition-colors shrink-0"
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
  );
};
