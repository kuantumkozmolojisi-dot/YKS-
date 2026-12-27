import { createClient, SupabaseClient } from '@supabase/supabase-js';

const DEFAULT_SUPABASE_URL = 'https://nvvlpbfawteqnooilszu.supabase.co';
const DEFAULT_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_KFxUQCuuM1dTbHVat15hlw_ndDuCXNV';
const CUSTOM_SUPABASE_CONFIG_KEY = 'yks_use_custom_supabase_config';

function isValidSupabaseUrl(raw: string): boolean {
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.hostname === 'localhost';
  } catch {
    return false;
  }
}

export function getSupabaseCredentials() {
  const useCustomConfig = localStorage.getItem(CUSTOM_SUPABASE_CONFIG_KEY) === 'true';
  const storedUrl = useCustomConfig ? localStorage.getItem('supabase_url') || '' : '';
  const storedKey = useCustomConfig ? localStorage.getItem('supabase_anon_key') || '' : '';

  // Vercel environment variables take precedence. Otherwise the dedicated YKS project
  // is the safe default; stale browser settings from another project are ignored.
  const url = (
    import.meta.env.VITE_SUPABASE_URL ||
    storedUrl ||
    DEFAULT_SUPABASE_URL
  ).trim();
  const anonKey = (
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    import.meta.env.VITE_SUPABASE_ANON_KEY ||
    storedKey ||
    DEFAULT_SUPABASE_PUBLISHABLE_KEY
  ).trim();

  return { url, anonKey };
}

const { url, anonKey } = getSupabaseCredentials();
export const isSupabaseConfigured = isValidSupabaseUrl(url) && anonKey.length > 20;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url, anonKey)
  : null;

export function saveSupabaseConfig(newUrl: string, newKey: string): boolean {
  const trimmedUrl = newUrl.trim();
  const trimmedKey = newKey.trim();

  if (!trimmedUrl && !trimmedKey) {
    localStorage.removeItem('supabase_url');
    localStorage.removeItem('supabase_anon_key');
    localStorage.removeItem(CUSTOM_SUPABASE_CONFIG_KEY);
    return true;
  }

  if (!isValidSupabaseUrl(trimmedUrl) || trimmedKey.length < 20) {
    return false;
  }

  localStorage.setItem('supabase_url', trimmedUrl);
  localStorage.setItem('supabase_anon_key', trimmedKey);
  localStorage.setItem(CUSTOM_SUPABASE_CONFIG_KEY, 'true');
  return true;
}

export function clearSupabaseConfig() {
  localStorage.removeItem('supabase_url');
  localStorage.removeItem('supabase_anon_key');
  localStorage.removeItem(CUSTOM_SUPABASE_CONFIG_KEY);
}
