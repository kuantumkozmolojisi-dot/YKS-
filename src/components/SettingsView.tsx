import React, { useState } from 'react';
import { CheckCircle2, Database, Key, RefreshCw, ShieldCheck } from 'lucide-react';
import {
  clearSupabaseConfig,
  getSupabaseCredentials,
  isSupabaseConfigured,
  saveSupabaseConfig,
} from '../lib/supabase';

export const SettingsView: React.FC = () => {
  const currentCreds = getSupabaseCredentials();
  const [url, setUrl] = useState(currentCreds.url);
  const [anonKey, setAnonKey] = useState(currentCreds.anonKey);
  const [geminiKey, setGeminiKey] = useState(
    () => localStorage.getItem('gemini_user_api_key') || ''
  );
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleSaveGeminiOnly = () => {
    const trimmed = geminiKey.trim();
    if (trimmed) {
      localStorage.setItem('gemini_user_api_key', trimmed);
      setStatusMessage({
        type: 'success',
        text: 'Gemini API anahtarınız kaydedildi. Artık AI Koç sekmesinde kullanabilirsiniz.',
      });
    } else {
      localStorage.removeItem('gemini_user_api_key');
      setStatusMessage({
        type: 'success',
        text: 'Kayıtlı Gemini API anahtarı kaldırıldı.',
      });
    }
  };

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedGemini = geminiKey.trim();
    if (trimmedGemini) localStorage.setItem('gemini_user_api_key', trimmedGemini);
    else localStorage.removeItem('gemini_user_api_key');

    const supabaseChanged =
      url.trim() !== currentCreds.url || anonKey.trim() !== currentCreds.anonKey;

    const ok = saveSupabaseConfig(url, anonKey);
    if (!ok) {
      setStatusMessage({
        type: 'error',
        text: 'Supabase HTTPS proje adresi ve geçerli Publishable Key girilmelidir.',
      });
      return;
    }

    setStatusMessage({
      type: 'success',
      text: supabaseChanged
        ? 'Ayarlar kaydedildi. Supabase bağlantısı yenileniyor...'
        : 'Tüm ayarlar başarıyla kaydedildi.',
    });

    if (supabaseChanged) {
      setTimeout(() => window.location.reload(), 600);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-12">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-6 space-y-1.5">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Ayarlar · BYOK Gemini API · Supabase & Vercel
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          API ve Veritabanı Bağlantıları
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Uygulama varsayılan olarak YKS adlı Supabase projesine bağlıdır. Gemini için kendi API anahtarınızı ekleyebilir, bağlantı ayarlarını gerektiğinde değiştirebilirsiniz.
        </p>
      </div>

      <form
        onSubmit={handleSaveAll}
        className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-8"
      >
        {/* Gemini BYOK */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Key className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                Gemini API Anahtarı (Kendi Anahtarını Getir)
              </h2>
            </div>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {geminiKey.trim() ? 'Anahtar girildi' : 'Bağlı değil'}
            </span>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Anahtarınız yalnızca kendi tarayıcınızda saklanır ve yalnızca soru çözümü veya koçluk isteği gönderdiğinizde güvenli proxy üzerinden kullanılır.
          </p>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="password"
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              placeholder="AIzaSy..."
              autoComplete="off"
              className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <button
              type="button"
              onClick={handleSaveGeminiOnly}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              Anahtarı Kaydet
            </button>
          </div>
        </section>

        <hr className="border-slate-200 dark:border-slate-800" />

        {/* Supabase */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Database className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                Supabase Veritabanı
              </h2>
            </div>
            <span
              className={`text-xs font-semibold ${
                isSupabaseConfigured
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {isSupabaseConfigured ? 'YKS projesi yapılandırıldı' : 'Yerel mod aktif'}
            </span>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Supabase Project URL (VITE_SUPABASE_URL)
              </label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://proje-id.supabase.co"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Supabase Publishable Key (VITE_SUPABASE_PUBLISHABLE_KEY)
              </label>
              <input
                type="password"
                value={anonKey}
                onChange={(e) => setAnonKey(e.target.value)}
                placeholder="sb_publishable_..."
                autoComplete="off"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Service Role anahtarını asla tarayıcıya girmeyin.
            </span>

            <div className="flex items-center gap-2">
              {isSupabaseConfigured && (
                <button
                  type="button"
                  onClick={() => {
                    clearSupabaseConfig();
                    window.location.reload();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-red-600"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  YKS varsayılanına dön
                </button>
              )}
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors"
              >
                Tüm Ayarları Kaydet
              </button>
            </div>
          </div>
        </section>

        {statusMessage && (
          <div
            className={`flex items-center gap-2 rounded-lg px-4 py-3 text-xs font-semibold ${
              statusMessage.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'bg-red-50 text-red-800 dark:bg-red-950/40 dark:text-red-300'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {statusMessage.text}
          </div>
        )}
      </form>

      {/* YKS Supabase schema status */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-3">
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
            YKS Veritabanı
          </h2>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Bu uygulama <code className="font-mono text-xs">nvvlpbfawteqnooilszu</code> kimlikli YKS Supabase projesini kullanır.
          Kullanıcı profilleri, deneme sonuçları, topluluk gönderileri, yorumlar ve çalışma hedefleri veritabanına kuruldu.
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Beş tablonun tamamında RLS etkindir. Şema kaynağı GitHub deposundaki <code className="font-mono">supabase/schema.sql</code> dosyasıdır; eski, izinleri geniş SQL önizlemesini tekrar çalıştırmayın.
        </p>
      </div>

      {/* Vercel & Auth Deploy Guide */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
          Vercel Yayınlama &amp; Doğrulamasız Direkt Kayıt
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          Depo kökündeki <code className="font-mono text-xs">vercel.json</code> dosyası SPA yönlendirmelerini ve PWA başlıklarını otomatik ayarlar; <code className="font-mono text-xs">api/ai-coach.ts</code> dosyası Vercel Serverless Function olarak çalışır. Vercel Environment Variables bölümünde <code className="font-mono text-xs">VITE_SUPABASE_URL</code> ve <code className="font-mono text-xs">VITE_SUPABASE_PUBLISHABLE_KEY</code> kullanın. Uygulamada YKS proje adresi ve Publishable Key varsayılan olarak tanımlıdır.
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          Öğrencilerin e-posta doğrulaması beklemeden anında kayıt olabilmesi için YKS projesinin <a href="https://supabase.com/dashboard/project/nvvlpbfawteqnooilszu/auth/providers" target="_blank" rel="noreferrer" className="text-blue-600 underline">Authentication → Sign In / Providers → Email</a> ayarında <strong>Confirm email</strong> kapalı (OFF) olmalıdır. Depodaki <code className="font-mono text-xs">supabase/config.toml</code> dosyası da bu hedef ayarı kaydeder; hosted proje ayarının uygulanması Dashboard veya yetkili Management API üzerinden ayrıca yapılmalıdır.
        </p>
      </div>
    </div>
  );
};
