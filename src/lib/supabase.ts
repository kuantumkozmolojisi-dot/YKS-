import { createClient, SupabaseClient } from '@supabase/supabase-js';

const DEFAULT_SUPABASE_URL = 'https://nvvlpbfawteqnooilszu.supabase.co';
const DEFAULT_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_KFxUQCuuM1dTbHVat15hlw_ndDuCXNV';
const CUSTOM_SUPABASE_CONFIG_KEY = 'yks_use_custom_supabase_config';
const AUTH_STORAGE_KEY = 'yks-master-supabase-auth';

function isValidSupabaseUrl(raw: string): boolean {
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.hostname === 'localhost';
  } catch {
    return false;
  }
}

const memoryStorage = new Map<string, string>();
const safeBrowserStorage = {
  getItem: (key: string): string | null => {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return memoryStorage.get(key) ?? null;
    }
  },
  setItem: (key: string, value: string): void => {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      memoryStorage.set(key, value);
    }
  },
  removeItem: (key: string): void => {
    try {
      window.localStorage.removeItem(key);
    } catch {
      memoryStorage.delete(key);
    }
  },
};

export function getSupabaseCredentials() {
  let useCustomConfig = false;
  let storedUrl = '';
  let storedKey = '';
  try {
    useCustomConfig = window.localStorage.getItem(CUSTOM_SUPABASE_CONFIG_KEY) === 'true';
    if (useCustomConfig) {
      const candidateUrl = (window.localStorage.getItem('supabase_url') || '').trim();
      const candidateKey = (window.localStorage.getItem('supabase_anon_key') || '').trim();
      if (isValidSupabaseUrl(candidateUrl) && candidateKey.length > 20) {
        storedUrl = candidateUrl;
        storedKey = candidateKey;
      }
    }
  } catch {
    // ignore storage access issues
  }

  // Vercel environment variables take precedence. Otherwise the dedicated YKS project
  // is the safe default; stale or broken browser settings are ignored.
  const metaEnv = (typeof import.meta !== 'undefined' ? (import.meta as { env?: Record<string, string | undefined> }).env : undefined) || {};
  const url = (
    metaEnv.VITE_SUPABASE_URL ||
    storedUrl ||
    DEFAULT_SUPABASE_URL
  ).trim();
  const anonKey = (
    metaEnv.VITE_SUPABASE_PUBLISHABLE_KEY ||
    metaEnv.VITE_SUPABASE_ANON_KEY ||
    storedKey ||
    DEFAULT_SUPABASE_PUBLISHABLE_KEY
  ).trim();

  return { url, anonKey };
}

const { url, anonKey } = getSupabaseCredentials();
export const isSupabaseConfigured = isValidSupabaseUrl(url) && anonKey.length > 20;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
        storageKey: AUTH_STORAGE_KEY,
        storage: typeof window !== 'undefined' ? safeBrowserStorage : undefined,
      },
    })
  : null;

export function saveSupabaseConfig(newUrl: string, newKey: string): boolean {
  const trimmedUrl = newUrl.trim();
  const trimmedKey = newKey.trim();

  if (!trimmedUrl && !trimmedKey) {
    safeBrowserStorage.removeItem('supabase_url');
    safeBrowserStorage.removeItem('supabase_anon_key');
    safeBrowserStorage.removeItem(CUSTOM_SUPABASE_CONFIG_KEY);
    return true;
  }

  if (!isValidSupabaseUrl(trimmedUrl) || trimmedKey.length < 20) {
    return false;
  }

  safeBrowserStorage.setItem('supabase_url', trimmedUrl);
  safeBrowserStorage.setItem('supabase_anon_key', trimmedKey);
  safeBrowserStorage.setItem(CUSTOM_SUPABASE_CONFIG_KEY, 'true');
  return true;
}

export function clearSupabaseConfig() {
  safeBrowserStorage.removeItem('supabase_url');
  safeBrowserStorage.removeItem('supabase_anon_key');
  safeBrowserStorage.removeItem(CUSTOM_SUPABASE_CONFIG_KEY);
}
