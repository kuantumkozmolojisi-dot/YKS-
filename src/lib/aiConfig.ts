export type AiProviderId = 'auto' | 'gemini' | 'deepseek' | 'openai' | 'groq' | 'openrouter';

export interface AiProviderPreset {
  id: AiProviderId;
  label: string;
  keyPlaceholder: string;
  defaultModel: string;
  models: Array<{ id: string; label: string }>;
  helpText: string;
}

export const AI_PROVIDER_PRESETS: AiProviderPreset[] = [
  {
    id: 'auto',
    label: 'Otomatik (Gemini / DeepSeek)',
    keyPlaceholder: 'Kayıtlı Gemini veya DeepSeek anahtarı',
    defaultModel: '',
    models: [],
    helpText: 'Kayıtlı anahtarlardan mevcut olanı otomatik seçer (öncelik: Gemini, ardından DeepSeek).',
  },
  {
    id: 'gemini',
    label: 'Google Gemini',
    keyPlaceholder: 'AIzaSy...',
    defaultModel: 'gemini-helium',
    models: [
      { id: 'gemini-helium', label: 'gemini-helium (Hızlı Varsayılan)' },
      { id: 'gemini-2.5-flash', label: 'gemini-2.5-flash (Dengeli)' },
      { id: 'gemini-2.5-pro', label: 'gemini-2.5-pro (Gelişmiş)' },
    ],
    helpText: 'Google AI Studio üzerinden aldığınız AIzaSy... anahtarı ile çalışır.',
  },
  {
    id: 'deepseek',
    label: 'DeepSeek',
    keyPlaceholder: 'sk-...',
    defaultModel: 'deepseek-chat',
    models: [
      { id: 'deepseek-chat', label: 'deepseek-chat (V3 — Hızlı & Ekonomik)' },
      { id: 'deepseek-reasoner', label: 'deepseek-reasoner (R1 — Derin Çözüm)' },
    ],
    helpText: 'DeepSeek Platform (platform.deepseek.com) üzerinden aldığınız sk-... anahtarı ile çalışır.',
  },
  {
    id: 'openai',
    label: 'OpenAI',
    keyPlaceholder: 'sk-proj-...',
    defaultModel: 'gpt-4o-mini',
    models: [
      { id: 'gpt-4o-mini', label: 'gpt-4o-mini (Hızlı)' },
      { id: 'gpt-4o', label: 'gpt-4o (Gelişmiş)' },
    ],
    helpText: 'OpenAI API anahtarınız (sk-proj-...) ile çalışır.',
  },
  {
    id: 'groq',
    label: 'Groq',
    keyPlaceholder: 'gsk_...',
    defaultModel: 'llama-3.3-70b-versatile',
    models: [
      { id: 'llama-3.3-70b-versatile', label: 'llama-3.3-70b-versatile' },
      { id: 'llama-3.1-8b-instant', label: 'llama-3.1-8b-instant' },
    ],
    helpText: 'Groq Console üzerinden aldığınız gsk_... anahtarı ile çalışır.',
  },
  {
    id: 'openrouter',
    label: 'OpenRouter',
    keyPlaceholder: 'sk-or-v1-...',
    defaultModel: 'deepseek/deepseek-chat',
    models: [
      { id: 'deepseek/deepseek-chat', label: 'deepseek/deepseek-chat' },
      { id: 'google/gemini-2.5-flash', label: 'google/gemini-2.5-flash' },
      { id: 'openai/gpt-4o-mini', label: 'openai/gpt-4o-mini' },
    ],
    helpText: 'OpenRouter tek anahtarla birden fazla modele erişmenizi sağlar.',
  },
];

export const AI_STORAGE_KEYS = {
  geminiKey: 'gemini_user_api_key',
  deepseekKey: 'deepseek_user_api_key',
  otherKey: 'ai_other_api_key',
  legacyApiKey: 'ai_user_api_key',
  provider: 'ai_user_provider',
  model: 'ai_user_model',
} as const;

export interface StoredAiSettings {
  geminiApiKey: string;
  deepseekApiKey: string;
  otherApiKey: string;
  provider: AiProviderId;
  model: string;
}

export function detectProviderFromKey(apiKey: string): Exclude<AiProviderId, 'auto'> {
  const k = apiKey.trim();
  if (k.startsWith('AIza')) return 'gemini';
  if (k.startsWith('gsk_')) return 'groq';
  if (k.startsWith('sk-or-')) return 'openrouter';
  if (k.startsWith('sk-proj-')) return 'openai';
  return 'deepseek';
}

export function resolveActiveAiCredentials(settings: StoredAiSettings): {
  provider: Exclude<AiProviderId, 'auto'>;
  apiKey: string;
  model: string;
} {
  const gem = settings.geminiApiKey.trim();
  const ds = settings.deepseekApiKey.trim();
  const other = settings.otherApiKey.trim();

  if (settings.provider === 'gemini') {
    return { provider: 'gemini', apiKey: gem, model: settings.model.trim() };
  }
  if (settings.provider === 'deepseek') {
    return { provider: 'deepseek', apiKey: ds, model: settings.model.trim() };
  }
  if (settings.provider === 'openai' || settings.provider === 'groq' || settings.provider === 'openrouter') {
    return { provider: settings.provider, apiKey: other, model: settings.model.trim() };
  }

  // auto priority: Gemini -> DeepSeek -> Other
  if (gem) return { provider: 'gemini', apiKey: gem, model: settings.model.trim() };
  if (ds) return { provider: 'deepseek', apiKey: ds, model: settings.model.trim() };
  if (other) {
    return { provider: detectProviderFromKey(other), apiKey: other, model: settings.model.trim() };
  }
  return { provider: 'gemini', apiKey: '', model: settings.model.trim() };
}

export function getProviderLabel(provider: AiProviderId, apiKey = ''): string {
  const resolved = provider === 'auto' && apiKey ? detectProviderFromKey(apiKey) : provider;
  return AI_PROVIDER_PRESETS.find((p) => p.id === resolved)?.label || 'Otomatik';
}

export function loadAiSettings(): StoredAiSettings {
  try {
    const legacy = (localStorage.getItem(AI_STORAGE_KEYS.legacyApiKey) || '').trim();
    let geminiApiKey = (localStorage.getItem(AI_STORAGE_KEYS.geminiKey) || '').trim();
    let deepseekApiKey = (localStorage.getItem(AI_STORAGE_KEYS.deepseekKey) || '').trim();
    let otherApiKey = (localStorage.getItem(AI_STORAGE_KEYS.otherKey) || '').trim();

    // Backwards-compatible migration from single ai_user_api_key
    if (legacy) {
      const detected = detectProviderFromKey(legacy);
      if (detected === 'gemini' && !geminiApiKey) geminiApiKey = legacy;
      else if (detected === 'deepseek' && !deepseekApiKey) deepseekApiKey = legacy;
      else if (!otherApiKey) otherApiKey = legacy;
    }

    const rawProvider = (localStorage.getItem(AI_STORAGE_KEYS.provider) || 'auto') as AiProviderId;
    const provider = AI_PROVIDER_PRESETS.some((p) => p.id === rawProvider) ? rawProvider : 'auto';
    const model = (localStorage.getItem(AI_STORAGE_KEYS.model) || '').trim();

    return { geminiApiKey, deepseekApiKey, otherApiKey, provider, model };
  } catch {
    return { geminiApiKey: '', deepseekApiKey: '', otherApiKey: '', provider: 'auto', model: '' };
  }
}

export function saveAiSettings(settings: StoredAiSettings): void {
  try {
    const gem = settings.geminiApiKey.trim();
    const ds = settings.deepseekApiKey.trim();
    const other = settings.otherApiKey.trim();

    if (gem) localStorage.setItem(AI_STORAGE_KEYS.geminiKey, gem);
    else localStorage.removeItem(AI_STORAGE_KEYS.geminiKey);

    if (ds) localStorage.setItem(AI_STORAGE_KEYS.deepseekKey, ds);
    else localStorage.removeItem(AI_STORAGE_KEYS.deepseekKey);

    if (other) localStorage.setItem(AI_STORAGE_KEYS.otherKey, other);
    else localStorage.removeItem(AI_STORAGE_KEYS.otherKey);

    localStorage.setItem(AI_STORAGE_KEYS.provider, settings.provider);
    if (settings.model.trim()) localStorage.setItem(AI_STORAGE_KEYS.model, settings.model.trim());
    else localStorage.removeItem(AI_STORAGE_KEYS.model);

    localStorage.removeItem(AI_STORAGE_KEYS.legacyApiKey);
  } catch {
    // ignore storage errors
  }
}
