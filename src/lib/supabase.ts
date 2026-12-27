import { createClient, SupabaseClient } from '@supabase/supabase-js';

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
  const url = (
    localStorage.getItem('supabase_url') ||
    import.meta.env.VITE_SUPABASE_URL ||
    ''
  ).trim();
  const anonKey = (
    localStorage.getItem('supabase_anon_key') ||
    import.meta.env.VITE_SUPABASE_ANON_KEY ||
    ''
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
    return true;
  }

  if (!isValidSupabaseUrl(trimmedUrl)) {
    return false;
  }

  localStorage.setItem('supabase_url', trimmedUrl);
  localStorage.setItem('supabase_anon_key', trimmedKey);
  return true;
}

export function clearSupabaseConfig() {
  localStorage.removeItem('supabase_url');
  localStorage.removeItem('supabase_anon_key');
}
