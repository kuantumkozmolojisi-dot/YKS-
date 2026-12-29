import React, { useRef, useState } from 'react';
import { Download, LogOut, Moon, Sun, Upload } from 'lucide-react';
import { changePassword, updateProfile, type AuthUser, type TrackType } from '../lib/auth';
import { clearStudyData, exportBackup, importBackup } from '../lib/backup';
import { getDailyGoalMinutes, setDailyGoalMinutes } from '../lib/progressStore';
import { loadPrefs, savePrefs, type Preferences } from '../lib/preferences';
import { CharacterPicker } from './library/CharacterPicker';
import { Character } from './library/Character';
import { ConfirmButton } from './community/ConfirmButton';
import { AdvancedSettings } from './settings/AdvancedSettings';

interface Props {
  currentUser: AuthUser | null;
  onUserChange: (user: AuthUser) => void;
  onLogout: () => void;
  onRequireLogin: () => void;
  isDark: boolean;
  toggleDark: () => void;
}

const SECTIONS = [['profile', 'Profil'], ['study', 'Çalışma'], ['account', 'Hesap'], ['data', 'Verilerim'], ['advanced', 'Gelişmiş']] as const;
type Section = (typeof SECTIONS)[number][0];

const field = 'w-full rounded-2xl border border-stone-300 dark:border-[#2b3166] bg-white dark:bg-[#111536] px-4 py-2.5 text-sm text-stone-900 dark:text-white';
const label = 'block text-sm font-bold text-stone-800 dark:text-slate-200';
const hint = 'text-xs text-stone-500 dark:text-slate-400';
const card = 'surface-card rounded-3xl p-5 sm:p-7 space-y-5';
const ghost = 'inline-flex items-center gap-2 rounded-full border-2 border-stone-300 dark:border-[#2b3166] px-5 py-2.5 text-sm font-bold text-stone-800 dark:text-white';

const Toggle: React.FC<{ title: string; text: string; on: boolean; onChange: (on: boolean) => void }> = ({ title, text, on, onChange }) => (
  <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex w-full items-center justify-between gap-4 text-left">
    <span>
      <span className={label}>{title}</span>
      <span className={hint}>{text}</span>
    </span>
    <span className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${on ? 'bg-[#c81e5b]' : 'bg-stone-300 dark:bg-[#2b3166]'}`}>
      <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${on ? 'left-6' : 'left-1'}`} />
    </span>
  </button>
);

export const SettingsView: React.FC<Props> = ({ currentUser, onUserChange, onLogout, onRequireLogin, isDark, toggleDark }) => {
  const [section, setSection] = useState<Section>('profile');
  const [prefs, setPrefs] = useState<Preferences>(() => loadPrefs());
  const [goal, setGoal] = useState(() => getDailyGoalMinutes());
  const [name, setName] = useState(currentUser?.fullName ?? '');
  const [track, setTrack] = useState<TrackType>(currentUser?.track ?? 'SAY');
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const online = currentUser?.provider === 'supabase';

  // Oturum sonradan yüklenirse formu doldur
  const [seenUser, setSeenUser] = useState(currentUser?.id);
  if (currentUser?.id !== seenUser) {
    setSeenUser(currentUser?.id);
    setName(currentUser?.fullName ?? '');
    setTrack(currentUser?.track ?? 'SAY');
  }

  const say = (ok: boolean, text: string) => setMessage({ ok, text });

  const change = async (patch: Partial<Preferences>) => {
    setPrefs({ ...prefs, ...patch });
    const synced = await savePrefs(patch, online ? currentUser : null);
    say(synced, synced ? 'Kaydedildi.' : 'Bu cihaza kaydedildi, hesaba yazılamadı.');
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return onRequireLogin();
    const result = await updateProfile(currentUser, { fullName: name, track });
    if (result.user) onUserChange(result.user);
    say(!result.error, result.error ?? 'Profil kaydedildi.');
  };

  const savePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== repeat) return say(false, 'Şifreler aynı değil.');
    const { error } = await changePassword(password);
    if (!error) {
      setPassword('');
      setRepeat('');
    }
    say(!error, error ?? 'Şifren değiştirildi.');
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([exportBackup()], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'yks-yedek.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const restore = async (file?: File) => {
    if (!file) return;
    try {
      importBackup(await file.text());
      window.location.reload();
    } catch {
      say(false, 'Bu dosya geçerli bir YKS yedeği değil.');
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5 pb-12">
      <header className="flex items-center gap-4 rounded-[2rem] bg-[#171b42] p-5 text-white">
        <Character id={prefs.character} className="h-20 w-16 shrink-0" />
        <div className="min-w-0">
          <h1 className="font-display text-3xl font-extrabold">Ayarlar</h1>
          <p className="break-words text-sm text-white/75">{currentUser ? `${currentUser.fullName}, ${currentUser.email}` : 'Giriş yapmadın; ayarların bu cihazda kalır.'}</p>
        </div>
      </header>

      <nav className="flex gap-1.5 overflow-x-auto pb-1" aria-label="Ayar bölümleri">
        {SECTIONS.map(([id, title]) => (
          <button key={id} type="button" aria-pressed={section === id} onClick={() => { setSection(id); setMessage(null); }} className={`shrink-0 rounded-full px-5 py-2 text-sm font-bold ${section === id ? 'bg-[#c81e5b] text-white' : 'surface-card text-stone-700 dark:text-slate-300'}`}>
            {title}
          </button>
        ))}
      </nav>

      {message && (
        <p role="status" className={`rounded-2xl px-4 py-3 text-sm font-semibold ${message.ok ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200' : 'bg-rose-500/15 text-rose-800 dark:text-rose-200'}`}>{message.text}</p>
      )}

      {section === 'profile' && (
        <>
          <section className={card}>
            <div>
              <span className={label}>Karakterin</span>
              <span className={hint}>Kütüphanede ve grubunda bu karakterle görünürsün.</span>
            </div>
            <CharacterPicker value={prefs.character} onChange={(character) => change({ character })} />
          </section>
          {currentUser ? (
            <form onSubmit={saveProfile} className={card}>
              <label className={label}>Ad veya rumuz
                <input className={`${field} mt-1`} value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
              </label>
              <label className={label}>Alan
                <select className={`${field} mt-1`} value={track} onChange={(e) => setTrack(e.target.value as TrackType)}>
                  <option value="SAY">Sayısal</option>
                  <option value="EA">Eşit ağırlık</option>
                  <option value="SÖZ">Sözel</option>
                  <option value="DİL">Dil</option>
                </select>
              </label>
              <button type="submit" className="btn-primary rounded-full px-6 py-2.5 text-sm">Profili kaydet</button>
            </form>
          ) : (
            <section className={card}>
              <p className="text-sm text-stone-700 dark:text-slate-300">Adını ve alanını kaydetmek, ayarlarını cihazlar arasında taşımak için giriş yap.</p>
              <button type="button" onClick={onRequireLogin} className="btn-primary rounded-full px-6 py-2.5 text-sm">Giriş yap</button>
            </section>
          )}
        </>
      )}

      {section === 'study' && (
        <section className={card}>
          <label className={label}>Günlük çalışma hedefi
            <select
              className={`${field} mt-1`}
              value={goal}
              onChange={(e) => {
                const mins = Number(e.target.value);
                setGoal(mins);
                setDailyGoalMinutes(mins);
                change({});
              }}
            >
              {[120, 240, 360, 480, 600].map((m) => <option key={m} value={m}>{m / 60} saat</option>)}
            </select>
          </label>
          <label className={label}>Pomodoro süresi
            <select className={`${field} mt-1`} value={prefs.pomoMins} onChange={(e) => change({ pomoMins: Number(e.target.value) })}>
              {[25, 45, 50].map((m) => <option key={m} value={m}>{m} dakika</option>)}
            </select>
          </label>
          <Toggle title="Sayaç sesleri" text="Başlarken ve süre dolunca kısa ses çalar." on={prefs.soundEnabled} onChange={(soundEnabled) => change({ soundEnabled })} />
          <Toggle title="Odak kalkanı" text="Sekmeden ayrılınca sayaç molaya geçer." on={prefs.focusShield} onChange={(focusShield) => change({ focusShield })} />
          <Toggle title="Koyu tema" text="Gece çalışırken göz yormaz." on={isDark} onChange={toggleDark} />
          <span className={`inline-flex items-center gap-1.5 ${hint}`}>{isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />} {isDark ? 'Koyu tema açık' : 'Açık tema kullanılıyor'}</span>
        </section>
      )}

      {section === 'account' && (
        currentUser ? (
          <>
            {online && (
              <form onSubmit={savePassword} className={card}>
                <label className={label}>Yeni şifre
                  <input type="password" autoComplete="new-password" className={`${field} mt-1`} value={password} onChange={(e) => setPassword(e.target.value)} />
                </label>
                <label className={label}>Yeni şifre (tekrar)
                  <input type="password" autoComplete="new-password" className={`${field} mt-1`} value={repeat} onChange={(e) => setRepeat(e.target.value)} />
                </label>
                <button type="submit" className="btn-primary rounded-full px-6 py-2.5 text-sm">Şifreyi değiştir</button>
              </form>
            )}
            <section className={card}>
              <p className={hint}>Çıkış yapınca bu cihazdaki deneme sonuçları listesi temizlenir.</p>
              <button type="button" onClick={onLogout} className={ghost}><LogOut className="h-4 w-4" /> Çıkış yap</button>
            </section>
          </>
        ) : (
          <section className={card}>
            <p className="text-sm text-stone-700 dark:text-slate-300">Hesap ayarları için giriş yap.</p>
            <button type="button" onClick={onRequireLogin} className="btn-primary rounded-full px-6 py-2.5 text-sm">Giriş yap</button>
          </section>
        )
      )}

      {section === 'data' && (
        <section className={card}>
          <p className="text-sm text-stone-700 dark:text-slate-300">Sonuçların, çalışma sürelerin, akçe ve rozetlerin bu cihazda tutulur. Yedek dosyasıyla başka cihaza taşıyabilirsin. API anahtarların yedeğe girmez.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={download} className="btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm"><Download className="h-4 w-4" /> Yedek indir</button>
            <button type="button" onClick={() => fileRef.current?.click()} className={ghost}><Upload className="h-4 w-4" /> Yedekten yükle</button>
            <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={(e) => restore(e.target.files?.[0])} />
          </div>
          <div className="border-t border-stone-200 dark:border-[#2b3166] pt-4">
            <ConfirmButton
              label="Bu cihazdaki çalışma verilerini sil"
              confirmLabel="Evet, hepsini sil"
              className="!px-4 !py-2"
              onConfirm={() => {
                clearStudyData();
                window.location.reload();
              }}
            >
              <span>Bu cihazdaki çalışma verilerini sil </span>
            </ConfirmButton>
          </div>
        </section>
      )}

      {section === 'advanced' && <AdvancedSettings />}
    </div>
  );
};
