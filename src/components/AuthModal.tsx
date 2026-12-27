import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  LogOut,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import {
  AuthUser,
  loginDirect,
  registerDirect,
  requestPasswordReset,
  TrackType,
} from '../lib/auth';
import { isSupabaseConfigured } from '../lib/supabase';

interface AuthModalProps {
  currentUser: AuthUser | null;
  onClose: () => void;
  onAuthSuccess: (user: AuthUser) => void;
  onLogout: () => void;
}

const TRACKS: TrackType[] = ['SAY', 'EA', 'SÖZ', 'DİL'];

export const AuthModal: React.FC<AuthModalProps> = ({
  currentUser,
  onClose,
  onAuthSuccess,
  onLogout,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [track, setTrack] = useState<TrackType>('SAY');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [suggestLogin, setSuggestLogin] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setSuggestLogin(false);
    setSubmitting(true);

    try {
      if (mode === 'register') {
        const res = await registerDirect({ fullName, email, password, track });
        if (res.user) {
          onAuthSuccess(res.user);
          onClose();
        } else if (res.needsConfirmToggle) {
          setInfo(res.error || 'Hesap oluşturuldu.');
        } else {
          setError(res.error || 'Kayıt başarısız oldu.');
          if (res.suggestLogin) setSuggestLogin(true);
        }
      } else {
        const res = await loginDirect({ email, password });
        if (res.user) {
          onAuthSuccess(res.user);
          onClose();
        } else if (res.needsConfirmToggle) {
          setInfo(res.error || 'E-posta doğrulaması gerekiyor.');
        } else {
          setError(res.error || 'Giriş yapılamadı.');
        }
      }
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : 'Beklenmeyen bir kimlik doğrulama hatası oluştu.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    setError(null);
    setInfo(null);
    setSubmitting(true);
    try {
      const res = await requestPasswordReset(email);
      if (res.ok) {
        setInfo('Şifre sıfırlama bağlantısı e-posta adresinize gönderildi.');
      } else {
        setError(res.error || 'Şifre sıfırlama isteği gönderilemedi.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#151940] border border-stone-200 dark:border-[#2b3166] p-6 sm:p-7 space-y-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-stone-500 dark:text-slate-400">
              {isSupabaseConfigured
                ? 'Supabase hesabı · Doğrudan ve güvenli oturum'
                : 'Yerel hesap · Yalnızca bu cihazda saklanır'}
            </p>
            <h2 className="font-display text-xl font-bold tracking-tight text-stone-900 dark:text-slate-50 mt-0.5">
              {currentUser
                ? 'Öğrenci Profilin'
                : mode === 'register'
                ? 'Hızlı Kayıt Ol'
                : 'Giriş Yap'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-slate-200 hover:bg-stone-100 dark:hover:bg-[#1e2352]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {currentUser ? (
          <div className="space-y-5">
            <div className="rounded-xl bg-stone-50 dark:bg-[#0e1130] border border-stone-200 dark:border-[#2b3166] p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-stone-900 dark:bg-[#ff5c8d] text-white dark:text-[#0e1130] flex items-center justify-center font-bold text-lg shrink-0">
                {currentUser.fullName.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="font-bold text-stone-900 dark:text-slate-50 truncate">
                  {currentUser.fullName}
                </p>
                <p className="text-xs text-stone-500 dark:text-slate-400 truncate">
                  {currentUser.email}
                </p>
                <p className="text-xs text-[#b8184c] dark:text-[#ff8fb0] font-medium mt-0.5">
                  Alan: {currentUser.track} ·{' '}
                  {currentUser.provider === 'supabase' ? 'Bulut senkron' : 'Yerel kayıtlı'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-slate-400">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>
                Deneme sonuçların, hedeflerin ve topluluk paylaşımların profilinle eşleştirilir.
              </span>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-lg border border-stone-200 dark:border-[#2b3166] py-2.5 text-sm font-semibold text-stone-700 dark:text-slate-200 hover:bg-stone-50 dark:hover:bg-[#1e2352]"
              >
                Kapat
              </button>
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  onClose();
                }}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Çıkış Yap
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-1 p-1 bg-stone-100 dark:bg-[#0e1130] rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                  setInfo(null);
                  setSuggestLogin(false);
                }}
                className={`py-2 text-xs font-semibold rounded-md transition-colors ${
                  mode === 'login'
                    ? 'bg-white dark:bg-[#1e2352] text-stone-900 dark:text-white shadow-sm'
                    : 'text-stone-600 dark:text-slate-400'
                }`}
              >
                Giriş Yap
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                  setInfo(null);
                  setSuggestLogin(false);
                }}
                className={`py-2 text-xs font-semibold rounded-md transition-colors ${
                  mode === 'register'
                    ? 'bg-white dark:bg-[#1e2352] text-stone-900 dark:text-white shadow-sm'
                    : 'text-stone-600 dark:text-slate-400'
                }`}
              >
                Direkt Kayıt
              </button>
            </div>

            {mode === 'register' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-stone-600 dark:text-slate-300 mb-1">
                    Ad Soyad / Rumuz
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Örn. Ayşe Yılmaz"
                    className="w-full rounded-lg border border-stone-200 dark:border-[#2b3166] bg-stone-50 dark:bg-[#0e1130] px-3 py-2.5 text-sm text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#ff5c8d]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 dark:text-slate-300 mb-1">
                    Alan
                  </label>
                  <select
                    value={track}
                    onChange={(e) => setTrack(e.target.value as TrackType)}
                    className="w-full rounded-lg border border-stone-200 dark:border-[#2b3166] bg-stone-50 dark:bg-[#0e1130] px-3 py-2.5 text-sm text-stone-900 dark:text-slate-100"
                  >
                    {TRACKS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-stone-600 dark:text-slate-300 mb-1">
                E-posta
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ogrenci@ornek.com"
                autoComplete="email"
                className="w-full rounded-lg border border-stone-200 dark:border-[#2b3166] bg-stone-50 dark:bg-[#0e1130] px-3.5 py-2.5 text-sm text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#ff5c8d]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-stone-600 dark:text-slate-300">
                  Şifre
                </label>
                {mode === 'login' && isSupabaseConfigured && (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleForgotPassword}
                    className="text-[11px] font-medium text-[#b8184c] dark:text-[#ff8fb0] hover:underline disabled:opacity-50"
                  >
                    Şifremi unuttum
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={mode === 'register' ? 6 : undefined}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'En az 6 karakter' : 'Şifrenizi girin'}
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  className="w-full rounded-lg border border-stone-200 dark:border-[#2b3166] bg-stone-50 dark:bg-[#0e1130] px-3.5 py-2.5 pr-10 text-sm text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#ff5c8d]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 dark:hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-lg bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300 space-y-1.5">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
                {suggestLogin && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError(null);
                      setSuggestLogin(false);
                    }}
                    className="ml-6 underline font-semibold hover:text-rose-900 dark:hover:text-rose-100"
                  >
                    Giriş Yap sekmesine geç
                  </button>
                )}
              </div>
            )}

            {info && (
              <div className="flex items-start gap-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 px-3.5 py-2.5 text-xs font-medium text-amber-800 dark:text-amber-300">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{info}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-stone-900 dark:bg-[#ff5c8d] py-2.5 text-sm font-semibold text-white dark:text-[#0e1130] hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              <User className="w-4 h-4" />
              {submitting
                ? 'İşleniyor...'
                : mode === 'register'
                ? 'Hesap Oluştur'
                : 'Giriş Yap'}
            </button>

            <div className="flex items-center gap-1.5 text-[11px] text-stone-500 dark:text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>
                {isSupabaseConfigured
                  ? 'Kimlik doğrulama şifreli olarak Supabase Auth üzerinden yapılır.'
                  : 'Bu hesap yalnızca mevcut tarayıcıda PBKDF2 özetiyle saklanır.'}
              </span>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
