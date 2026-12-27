import React, { useState } from 'react';
import { Check, CheckCircle2, Copy, Database, Key, ShieldCheck, Trash2 } from 'lucide-react';
import {
  clearSupabaseConfig,
  getSupabaseCredentials,
  isSupabaseConfigured,
  saveSupabaseConfig,
} from '../lib/supabase';
import {
  AI_PROVIDER_PRESETS,
  AiProviderId,
  getProviderLabel,
  loadAiSettings,
  resolveActiveAiCredentials,
  saveAiSettings,
} from '../lib/aiConfig';

const SUPABASE_SCHEMA_PREVIEW = `-- YKS Master PWA - Supabase SQL Editor'a yapıştırın
-- Doğrulama olmadan direkt kayıt için:
-- Authentication > Providers > Email > "Confirm email" = OFF

create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  track text not null default 'SAY',
  created_at timestamptz not null default now()
);

create table if not exists public.yks_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  exam_id text not null,
  exam_title text not null,
  exam_type text not null check (exam_type in ('TYT', 'AYT')),
  total_net numeric(6, 2) not null default 0,
  total_correct integer not null default 0,
  total_wrong integer not null default 0,
  total_blank integer not null default 0,
  duration_used_seconds integer,
  result_data jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  author_name text not null,
  author_track text not null default 'SAY',
  category text not null,
  subject text,
  title text not null,
  body text not null,
  likes integer not null default 0,
  solved boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.community_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.community_posts(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  author_name text not null,
  author_track text not null default 'SAY',
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.study_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  title text not null,
  subject text not null default 'Genel',
  target_questions integer,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.user_profiles enable row level security;
alter table public.yks_results enable row level security;
alter table public.community_posts enable row level security;
alter table public.community_comments enable row level security;
alter table public.study_goals enable row level security;`;

export const SettingsView: React.FC = () => {
  const currentCreds = getSupabaseCredentials();
  const initialAi = loadAiSettings();
  const [url, setUrl] = useState(currentCreds.url);
  const [anonKey, setAnonKey] = useState(currentCreds.anonKey);
  const [aiProvider, setAiProvider] = useState<AiProviderId>(initialAi.provider);
  const [geminiApiKey, setGeminiApiKey] = useState(initialAi.geminiApiKey);
  const [deepseekApiKey, setDeepseekApiKey] = useState(initialAi.deepseekApiKey);
  const [otherApiKey, setOtherApiKey] = useState(initialAi.otherApiKey);
  const [aiModel, setAiModel] = useState(initialAi.model);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);

  const activeCreds = resolveActiveAiCredentials({
    geminiApiKey,
    deepseekApiKey,
    otherApiKey,
    provider: aiProvider,
    model: aiModel,
  });
  const activePreset =
    AI_PROVIDER_PRESETS.find((p) => p.id === activeCreds.provider) || AI_PROVIDER_PRESETS[1];
  const activeCount = [geminiApiKey, deepseekApiKey, otherApiKey].filter((k) => k.trim()).length;

  const handleSaveAiOnly = () => {
    saveAiSettings({
      geminiApiKey,
      deepseekApiKey,
      otherApiKey,
      provider: aiProvider,
      model: aiModel,
    });
    if (activeCreds.apiKey) {
      setStatusMessage({
        type: 'success',
        text: `${getProviderLabel(activeCreds.provider)} aktif olacak şekilde API anahtarlarınız kaydedildi.`,
      });
    } else {
      setStatusMessage({
        type: 'success',
        text: 'AI API ayarları güncellendi (kayıtlı anahtar yok).',
      });
    }
  };

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    saveAiSettings({
      geminiApiKey,
      deepseekApiKey,
      otherApiKey,
      provider: aiProvider,
      model: aiModel,
    });

    const supabaseChanged =
      url.trim() !== currentCreds.url || anonKey.trim() !== currentCreds.anonKey;

    const ok = saveSupabaseConfig(url, anonKey);
    if (!ok) {
      setStatusMessage({
        type: 'error',
        text: 'Supabase URL geçerli bir https:// adresi olmalıdır.',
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

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SCHEMA_PREVIEW);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2000);
    } catch {
      setCopiedSql(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-12">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-6 space-y-1.5">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Ayarlar · Çoklu AI (DeepSeek, Gemini, OpenAI, Groq, OpenRouter) · Supabase & Vercel
        </p>
        <h1 className="font-display text-3xl sm:text-[36px] font-bold tracking-[-0.025em] text-slate-900 dark:text-white leading-tight">
          API ve Veritabanı Bağlantıları
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Hem Google Gemini hem DeepSeek (ayrıca isteğe bağlı OpenAI, Groq veya OpenRouter) anahtarlarınızı aynı anda saklayıp aralarında tek tıkla geçiş yapabilirsiniz.
        </p>
      </div>

      <form
        onSubmit={handleSaveAll}
        className="surface-card rounded-2xl p-6 sm:p-8 space-y-8"
      >
        {/* Multi-provider AI BYOK */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Key className="w-5 h-5 text-amber-600 dark:text-[#f2bd63]" />
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                Gemini, DeepSeek ve Diğer AI Anahtarları
              </h2>
            </div>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {activeCount > 0 ? `${activeCount} anahtar kayıtlı · Aktif: ${activePreset.label}` : 'Bağlı değil'}
            </span>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Anahtarlarınız yalnızca kendi tarayıcınızda saklanır ve yalnızca soru çözümü veya koçluk isteğinde ilgili resmi HTTPS API’ye iletilir. Güvenliğiniz için anahtarlarınızı sohbet mesajına yazmayın.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Varsayılan AI Sağlayıcı
              </label>
              <select
                value={aiProvider}
                onChange={(e) => {
                  const next = e.target.value as AiProviderId;
                  setAiProvider(next);
                  const preset = AI_PROVIDER_PRESETS.find((p) => p.id === next);
                  setAiModel(preset?.defaultModel || '');
                }}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#d99b38]"
              >
                {AI_PROVIDER_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Model Adı (İsteğe bağlı)
              </label>
              <input
                type="text"
                list="ai-model-options"
                value={aiModel}
                onChange={(e) => setAiModel(e.target.value)}
                placeholder={activePreset.defaultModel || 'Örn. gemini-2.5-flash'}
                autoComplete="off"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#d99b38]"
              />
              <datalist id="ai-model-options">
                {activePreset.models.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </datalist>
            </div>
          </div>

          <div className="space-y-3 pt-1">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Google Gemini API Key <span className="font-normal text-slate-400">(AIzaSy...)</span>
              </label>
              <input
                type="password"
                value={geminiApiKey}
                onChange={(e) => setGeminiApiKey(e.target.value)}
                placeholder="AIzaSy..."
                autoComplete="off"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#d99b38]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                DeepSeek API Key <span className="font-normal text-slate-400">(sk-...)</span>
              </label>
              <input
                type="password"
                value={deepseekApiKey}
                onChange={(e) => setDeepseekApiKey(e.target.value)}
                placeholder="sk-..."
                autoComplete="off"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#d99b38]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Diğer Sağlayıcı Anahtarı <span className="font-normal text-slate-400">(OpenAI / Groq / OpenRouter — isteğe bağlı)</span>
              </label>
              <input
                type="password"
                value={otherApiKey}
                onChange={(e) => setOtherApiKey(e.target.value)}
                placeholder="sk-proj-... / gsk_... / sk-or-v1-..."
                autoComplete="off"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#d99b38]"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSaveAiOnly}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              AI Anahtarlarını Kaydet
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
              {isSupabaseConfigured ? 'Bağlantı hazır' : 'Yerel mod aktif'}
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
                Supabase Anon Public Key (VITE_SUPABASE_ANON_KEY)
              </label>
              <input
                type="password"
                value={anonKey}
                onChange={(e) => setAnonKey(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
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
                  <Trash2 className="w-3.5 h-3.5" />
                  Bağlantıyı Kaldır
                </button>
              )}
              <button
                type="submit"
                className="rounded-lg bg-slate-900 dark:bg-white px-5 py-2.5 text-xs font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors"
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

      {/* Copyable SQL Schema */}
      <div className="surface-card rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Supabase SQL Şeması
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Deneme sonuçları, topluluk gönderileri, yorumlar ve hedefler için tabloları oluşturun. Tam dosya: <code className="font-mono">supabase/schema.sql</code>
            </p>
          </div>
          <button
            onClick={handleCopySql}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0"
          >
            {copiedSql ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedSql ? 'Kopyalandı' : 'SQL Kopyala'}
          </button>
        </div>

        <pre className="rounded-lg bg-[#0d1422] text-slate-200 p-4 text-xs font-mono overflow-x-auto max-h-64 leading-relaxed">
          {SUPABASE_SCHEMA_PREVIEW}
        </pre>
      </div>

      {/* Vercel & Auth Deploy Guide */}
      <div className="surface-card rounded-2xl p-6 sm:p-8 space-y-3">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
          Vercel Yayınlama &amp; Doğrulamasız Direkt Kayıt
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          Depo kökündeki <code className="font-mono text-xs">vercel.json</code> dosyası SPA yönlendirmelerini ve PWA başlıklarını otomatik ayarlar; <code className="font-mono text-xs">api/ai-coach.ts</code> dosyası Vercel Serverless Function olarak çalışır. Vercel Environment Variables bölümüne <code className="font-mono text-xs">VITE_SUPABASE_URL</code> ve <code className="font-mono text-xs">VITE_SUPABASE_ANON_KEY</code> ekleyip yayınlayabilirsiniz.
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          Öğrencilerin e-posta doğrulaması beklemeden anında kayıt olabilmesi için Supabase Dashboard &gt; <strong>Authentication</strong> &gt; <strong>Providers</strong> &gt; <strong>Email</strong> bölümünde <strong>Confirm email</strong> ayarını kapalı (OFF) konuma getirmeniz yeterlidir.
        </p>
      </div>
    </div>
  );
};
