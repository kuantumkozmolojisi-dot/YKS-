import React, { useEffect, useState } from 'react';
import {
  Download,
  Megaphone,
  ShieldCheck,
  Trash2,
  Database,
  MessageSquare,
  Swords,
  Lock,
} from 'lucide-react';
import { AuthUser } from '../lib/auth';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  formatShortDuration,
  getAkce,
  getSavedAnnouncement,
  getTodayTotalSeconds,
  getUnlockedBadges,
  setSavedAnnouncement,
} from '../lib/progressStore';

interface AdminPanelProps {
  currentUser: AuthUser | null;
  onAnnouncementChange?: (text: string) => void;
}

const COMMUNITY_KEY = 'yks_master_community_posts_v2_real';
const DUEL_KEY = 'yks_duel_leaderboard_v1';

interface SimplePost {
  id: string;
  author?: string;
  title?: string;
  content?: string;
  createdAt?: string;
}

interface SimpleDuelRow {
  id: string;
  name?: string;
  mode?: string;
  score?: number;
  date?: string;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  currentUser,
  onAnnouncementChange,
}) => {
  const configuredAdminEmail = String(import.meta.env.VITE_ADMIN_EMAIL || '').trim().toLowerCase();
  const hasRemoteAdminGate = configuredAdminEmail.length > 0;
  const isAuthorizedRemoteAdmin =
    hasRemoteAdminGate &&
    currentUser?.provider === 'supabase' &&
    Boolean(currentUser?.email) &&
    currentUser.email.toLowerCase() === configuredAdminEmail;

  const [announcementInput, setAnnouncementInput] = useState(() => getSavedAnnouncement());
  const [notice, setNotice] = useState<string | null>(null);
  const [posts, setPosts] = useState<SimplePost[]>([]);
  const [duels, setDuels] = useState<SimpleDuelRow[]>([]);
  const [examCount, setExamCount] = useState(0);

  const reloadLocal = () => {
    try {
      const pRaw = localStorage.getItem(COMMUNITY_KEY);
      setPosts(pRaw ? (JSON.parse(pRaw) as SimplePost[]) : []);
    } catch {
      setPosts([]);
    }
    try {
      const dRaw = localStorage.getItem(DUEL_KEY);
      setDuels(dRaw ? (JSON.parse(dRaw) as SimpleDuelRow[]) : []);
    } catch {
      setDuels([]);
    }
    try {
      const rRaw = localStorage.getItem('yks_master_results');
      const parsed = rRaw ? JSON.parse(rRaw) : [];
      setExamCount(Array.isArray(parsed) ? parsed.length : 0);
    } catch {
      setExamCount(0);
    }
  };

  useEffect(() => {
    reloadLocal();
  }, []);

  const flash = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 2600);
  };

  const handleSaveAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedAnnouncement(announcementInput);
    onAnnouncementChange?.(announcementInput.trim());
    flash(announcementInput.trim() ? 'Genel duyuru yayınlandı.' : 'Genel duyuru kaldırıldı.');
  };

  const deletePost = (id: string) => {
    const next = posts.filter((p) => p.id !== id);
    setPosts(next);
    try {
      localStorage.setItem(COMMUNITY_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    flash('Gönderi yerel önbellekten silindi.');
  };

  const deleteDuel = (id: string) => {
    const next = duels.filter((d) => d.id !== id);
    setDuels(next);
    try {
      localStorage.setItem(DUEL_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    flash('Düello skor kaydı silindi.');
  };

  const exportBackup = () => {
    const keys = [
      'yks_master_results',
      COMMUNITY_KEY,
      DUEL_KEY,
      'yks_akce_points_v1',
      'yks_unlocked_badges_v1',
      'yks_ypt_daily_logs_v1',
      'yks_ypt_custom_groups_v1',
      'yks_tarih_units_done_v1',
      'yks_tarih_personal_notes_v1',
      'yks_tarih_seyyah_cleared_v1',
      'yks_tarih_written_done_v1',
      'yks_tarih_fav_terms_v1',
      'yks_tarih_mastered_cards_v1',
      'yks_admin_announcement_v1',
    ];
    const data: Record<string, unknown> = { exportedAt: new Date().toISOString() };
    for (const k of keys) {
      const raw = localStorage.getItem(k);
      if (raw !== null) {
        try {
          data[k] = JSON.parse(raw);
        } catch {
          data[k] = raw;
        }
      }
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `yks-master-yedek-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flash('JSON yedek dosyası indirildi.');
  };

  if (!isAuthorizedRemoteAdmin) {
    return (
      <div className="surface-card rounded-2xl p-8 max-w-xl mx-auto text-center space-y-3">
        <Lock className="w-8 h-8 text-amber-500 mx-auto" />
        <h2 className="font-display text-xl font-bold text-stone-900 dark:text-white">
          Yönetim Erişimi Kısıtlı
        </h2>
        <p className="text-sm text-stone-600 dark:text-slate-400 leading-relaxed">
          {hasRemoteAdminGate
            ? 'Bu panele yalnızca yetkili yönetici hesabıyla giriş yapan kullanıcılar erişebilir.'
            : 'Yönetici doğrulaması henüz yapılandırılmamış. Güvenlik nedeniyle panel kapalıdır; ortam değişkenlerinde VITE_ADMIN_EMAIL tanımlanmalıdır.'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 max-w-5xl mx-auto">
      <div className="surface-card rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-amber-700 dark:text-[#f5b951] inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            {hasRemoteAdminGate ? 'Yetkili Yönetici Paneli' : 'Yerel Çalışma Alanı Yönetimi'}
          </p>
          <h1 className="font-display text-2xl font-bold text-stone-900 dark:text-white">
            Admin &amp; Moderasyon Merkezi
          </h1>
          <p className="text-xs text-stone-500 dark:text-slate-400">
            Duyuruları, topluluk gönderilerini, düello skorlarını ve yerel yedeklerini tek yerden yönet.
          </p>
        </div>

        <button
          onClick={exportBackup}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-stone-900 dark:bg-[#d99b38] text-white dark:text-[#090c12] text-xs font-semibold"
        >
          <Download className="w-4 h-4" /> Tam Yedek Al (JSON)
        </button>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
          {notice}
        </div>
      )}

      {/* System Summary */}
      <div className="surface-card rounded-xl grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-stone-200/80 dark:divide-[#1f293b]">
        <div className="p-4">
          <p className="text-xs text-stone-500 dark:text-slate-400">Kayıtlı Deneme</p>
          <p className="font-display text-2xl font-bold text-stone-900 dark:text-white tabular-nums mt-0.5">
            {examCount}
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs text-stone-500 dark:text-slate-400">Topluluk Gönderisi</p>
          <p className="font-display text-2xl font-bold text-stone-900 dark:text-white tabular-nums mt-0.5">
            {posts.length}
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs text-stone-500 dark:text-slate-400">Düello Skor Kaydı</p>
          <p className="font-display text-2xl font-bold text-stone-900 dark:text-white tabular-nums mt-0.5">
            {duels.length}
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs text-stone-500 dark:text-slate-400">BP / Rozet / Bugün</p>
          <p className="font-mono text-sm font-bold text-amber-700 dark:text-[#f5b951] tabular-nums mt-2">
            {getAkce()} · {getUnlockedBadges().length} · {formatShortDuration(getTodayTotalSeconds())}
          </p>
        </div>
      </div>

      {/* Global Announcement */}
      <form onSubmit={handleSaveAnnouncement} className="surface-card rounded-2xl p-6 space-y-3">
        <h2 className="font-display text-base font-bold text-stone-900 dark:text-white flex items-center gap-2">
          <Megaphone className="w-4 h-4 text-[#d99b38]" /> Üst Duyuru Bandı
        </h2>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            maxLength={200}
            value={announcementInput}
            onChange={(e) => setAnnouncementInput(e.target.value)}
            placeholder="Örn. Pazar akşamı 21:00'da 3v3 Tarih Düellosu başlıyor!"
            className="flex-1 rounded-lg border border-stone-300 dark:border-[#243044] bg-white dark:bg-[#0c1018] px-3 py-2 text-xs text-stone-900 dark:text-white"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-stone-900 dark:bg-[#d99b38] text-white dark:text-[#090c12] text-xs font-semibold whitespace-nowrap"
          >
            Yayınla / Güncelle
          </button>
          {announcementInput && (
            <button
              type="button"
              onClick={() => {
                setAnnouncementInput('');
                setSavedAnnouncement('');
                onAnnouncementChange?.('');
                flash('Duyuru temizlendi.');
              }}
              className="px-3 py-2 rounded-lg border border-stone-300 dark:border-[#243044] text-xs font-semibold text-stone-600 dark:text-slate-300"
            >
              Kaldır
            </button>
          )}
        </div>
      </form>

      {/* Moderation Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="surface-card rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-stone-900 dark:text-white flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-[#d99b38]" /> Topluluk Moderasyonu ({posts.length})
          </h3>
          {posts.length === 0 ? (
            <p className="text-xs text-stone-500 dark:text-slate-400 py-4">Yerel önbellekte gönderi yok.</p>
          ) : (
            <div className="divide-y divide-stone-200/70 dark:divide-[#1f293b] max-h-72 overflow-y-auto">
              {posts.map((p) => (
                <div key={p.id} className="py-2.5 flex items-start justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="font-semibold text-stone-900 dark:text-white truncate">
                      {p.title || p.author || 'Gönderi'}
                    </p>
                    <p className="text-[11px] text-stone-500 dark:text-slate-400 truncate">
                      {p.content || ''}
                    </p>
                  </div>
                  <button
                    onClick={() => deletePost(p.id)}
                    aria-label="Gönderiyi sil"
                    className="p-1.5 text-stone-400 hover:text-rose-500 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="surface-card rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-stone-900 dark:text-white flex items-center gap-2">
            <Swords className="w-4 h-4 text-[#d99b38]" /> Düello Skorları ({duels.length})
          </h3>
          {duels.length === 0 ? (
            <p className="text-xs text-stone-500 dark:text-slate-400 py-4">Düello kaydı yok.</p>
          ) : (
            <div className="divide-y divide-stone-200/70 dark:divide-[#1f293b] max-h-72 overflow-y-auto">
              {duels.map((d) => (
                <div key={d.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="font-semibold text-stone-900 dark:text-white truncate">
                      {d.name || 'Oyuncu'} · {d.score ?? 0} p
                    </p>
                    <p className="text-[11px] text-stone-500 dark:text-slate-400 truncate">
                      {d.mode || 'Düello'}
                    </p>
                  </div>
                  <button
                    onClick={() => deleteDuel(d.id)}
                    aria-label="Skoru sil"
                    className="p-1.5 text-stone-400 hover:text-rose-500 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Config Status */}
      <div className="surface-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-600 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <Database className="w-4 h-4 text-emerald-500" />
          Supabase: {isSupabaseConfigured ? 'Bağlantı yapılandırıldı' : 'Yerel modda'}
        </span>
        <span>
          Yönetici koruması: VITE_ADMIN_EMAIL ve Supabase oturumu ile kısıtlandı
        </span>
      </div>
    </div>
  );
};
