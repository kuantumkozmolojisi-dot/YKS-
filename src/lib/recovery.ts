/**
 * Şifre sıfırlama bağlantısından dönen jetonları yakalar.
 * Supabase istemcisi `detectSessionInUrl: false` ile çalıştığı için adres
 * çubuğundaki parça (#...) burada elle okunur ve hemen temizlenir.
 */
export interface RecoveryTokens {
  access_token: string;
  refresh_token: string;
}

export function parseRecoveryHash(hash: string): RecoveryTokens | null {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const access_token = params.get('access_token');
  const refresh_token = params.get('refresh_token');
  if (params.get('type') !== 'recovery' || !access_token || !refresh_token) return null;
  return { access_token, refresh_token };
}

export function takeRecoveryTokens(): RecoveryTokens | null {
  if (typeof window === 'undefined') return null;
  const tokens = parseRecoveryHash(window.location.hash);
  if (tokens) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  return tokens;
}
