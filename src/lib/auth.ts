import { User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from './supabase';

export type TrackType = 'SAY' | 'EA' | 'SÖZ' | 'DİL';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  track: TrackType;
  provider: 'supabase' | 'local';
}

interface LocalAccountRecord {
  id: string;
  email: string;
  fullName: string;
  track: TrackType;
  saltHex: string;
  hashHex: string;
  createdAt: string;
}

const LOCAL_ACCOUNTS_KEY = 'yks_master_local_accounts_v1';
const LOCAL_ACTIVE_PROFILE_KEY = 'yks_master_active_profile_v1';
const AUTH_TIMEOUT_MS = 15000;

function bufToHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16);
  }
  return bytes;
}

async function hashPasswordWithSalt(password: string, saltBytes: Uint8Array): Promise<string> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derived = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes as unknown as BufferSource,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return bufToHex(derived);
}

function loadLocalAccounts(): LocalAccountRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalAccounts(accounts: LocalAccountRecord[]) {
  try {
    localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage errors
  }
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function normalizeTrack(raw: unknown): TrackType {
  return ['SAY', 'EA', 'SÖZ', 'DİL'].includes(String(raw)) ? (raw as TrackType) : 'SAY';
}

export function mapSupabaseUser(user: User): AuthUser {
  const meta = user.user_metadata || {};
  return {
    id: user.id,
    email: user.email || '',
    fullName: String(meta.full_name || meta.name || user.email?.split('@')[0] || 'Öğrenci'),
    track: normalizeTrack(meta.track),
    provider: 'supabase',
  };
}

function withTimeout<T>(promise: Promise<T>, ms = AUTH_TIMEOUT_MS): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      reject(new Error('AUTH_TIMEOUT'));
    }, ms);
    promise
      .then((val) => {
        window.clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        window.clearTimeout(timer);
        reject(err);
      });
  });
}

function translateAuthError(
  error: { message?: string; code?: string; status?: number } | null | undefined,
  mode: 'login' | 'register' | 'reset'
): { message: string; suggestLogin?: boolean; needsConfirmToggle?: boolean } {
  const code = String(error?.code || '').toLowerCase();
  const raw = String(error?.message || '').toLowerCase();
  const status = error?.status;

  if (code === 'email_not_confirmed' || raw.includes('email not confirmed')) {
    return {
      needsConfirmToggle: true,
      message:
        'Bu hesabın e-posta adresi henüz doğrulanmamış. Supabase panelinde Email sağlayıcısında "Confirm email" ayarını kapalı tutun; daha önce oluşturulmuş onaysız hesaplar tek seferlik onay gerektirebilir.',
    };
  }
  if (
    code === 'user_already_exists' ||
    code === 'email_exists' ||
    raw.includes('already registered') ||
    raw.includes('already exists')
  ) {
    return {
      suggestLogin: true,
      message: 'Bu e-posta adresiyle zaten bir hesap kayıtlı. "Giriş Yap" sekmesinden giriş yapabilirsiniz.',
    };
  }
  if (code === 'invalid_credentials' || raw.includes('invalid login credentials')) {
    return {
      message:
        'E-posta veya şifre hatalı. Hesabınız yoksa önce "Direkt Kayıt" sekmesinden yeni hesap oluşturabilirsiniz.',
    };
  }
  if (code === 'weak_password' || raw.includes('password should be at least')) {
    return {
      message: 'Şifreniz en az 6 karakter olmalı ve daha güçlü seçilmelidir.',
    };
  }
  if (code === 'validation_failed' || raw.includes('invalid format') || raw.includes('unable to validate email')) {
    return {
      message: 'Lütfen geçerli bir e-posta adresi girin.',
    };
  }
  if (code === 'over_email_send_rate_limit' || code === 'over_request_rate_limit' || status === 429 || raw.includes('rate limit')) {
    return {
      message: 'Çok fazla deneme yapıldı. Lütfen 1 dakika bekleyip tekrar deneyin.',
    };
  }
  if (code === 'signup_disabled' || raw.includes('signups not allowed')) {
    return {
      message: 'Supabase projesinde yeni üye kaydı devre dışı bırakılmış.',
    };
  }
  if (status === 401 || raw.includes('invalid api key') || raw.includes('apikey')) {
    return {
      message: 'Supabase bağlantı anahtarı doğrulanamadı. Lütfen Ayarlar → Supabase bölümünü kontrol edin.',
    };
  }
  if (raw.includes('failed to fetch') || raw.includes('network') || raw.includes('fetch')) {
    return {
      message: 'Sunucuya ulaşılamıyor. İnternet bağlantınızı kontrol edip tekrar deneyin.',
    };
  }
  if (raw.includes('auth_timeout')) {
    return {
      message: 'Giriş sunucusu zaman aşımına uğradı. Lütfen tekrar deneyin.',
    };
  }
  if (mode === 'register') {
    return { message: error?.message || 'Kayıt sırasında bir hata oluştu.' };
  }
  if (mode === 'reset') {
    return { message: error?.message || 'Şifre sıfırlama bağlantısı gönderilemedi.' };
  }
  return { message: error?.message || 'Giriş yapılamadı. Lütfen tekrar deneyin.' };
}

async function hydrateProfile(baseUser: AuthUser): Promise<AuthUser> {
  if (!isSupabaseConfigured || !supabase || baseUser.provider !== 'supabase') {
    return baseUser;
  }
  try {
    const { data } = await supabase
      .from('user_profiles')
      .select('full_name, track')
      .eq('id', baseUser.id)
      .maybeSingle();
    if (data) {
      return {
        ...baseUser,
        fullName: String(data.full_name || baseUser.fullName),
        track: normalizeTrack(data.track || baseUser.track),
      };
    }
  } catch {
    // Keep Auth metadata if profile table is unavailable.
  }
  return baseUser;
}

export async function getInitialSessionUser(): Promise<AuthUser | null> {
  if (isSupabaseConfigured && supabase) {
    try {
      // First check locally stored session so offline/slow networks don't drop signed-in users.
      const { data: sessionData } = await supabase.auth.getSession();
      const sessionUser = sessionData?.session?.user;
      if (sessionUser) {
        const mapped = mapSupabaseUser(sessionUser);
        return await hydrateProfile(mapped);
      }
    } catch {
      // fall through to getUser check
    }
    try {
      const { data, error } = await withTimeout(supabase.auth.getUser(), 8000);
      if (error || !data?.user) return null;
      return await hydrateProfile(mapSupabaseUser(data.user));
    } catch {
      return null;
    }
  }

  try {
    const raw = localStorage.getItem(LOCAL_ACTIVE_PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.id === 'string' && typeof parsed.email === 'string') {
        return {
          id: parsed.id,
          email: parsed.email,
          fullName: String(parsed.fullName || 'Öğrenci'),
          track: normalizeTrack(parsed.track),
          provider: 'local',
        };
      }
    }
  } catch {
    // ignore malformed storage
  }
  return null;
}

export function subscribeAuthChanges(onChange: (user: AuthUser | null) => void): () => void {
  if (!isSupabaseConfigured || !supabase) return () => {};
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_OUT' || !session?.user) {
      onChange(null);
      return;
    }
    if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
      const mapped = mapSupabaseUser(session.user);
      onChange(mapped);
    }
  });
  return () => {
    data.subscription.unsubscribe();
  };
}

export async function registerDirect(params: {
  fullName: string;
  email: string;
  password: string;
  track: TrackType;
}): Promise<{ user?: AuthUser; error?: string; needsConfirmToggle?: boolean; suggestLogin?: boolean }> {
  const fullName = params.fullName.trim().slice(0, 60);
  const email = params.email.trim().toLowerCase();
  const password = params.password;
  const track = params.track;

  if (fullName.length < 2) {
    return { error: 'Lütfen en az 2 karakterli bir ad veya rumuz girin.' };
  }
  if (!isValidEmail(email)) {
    return { error: 'Lütfen geçerli bir e-posta adresi girin.' };
  }
  if (password.length < 6) {
    return { error: 'Şifreniz en az 6 karakter olmalıdır.' };
  }

  if (isSupabaseConfigured && supabase) {
    let result;
    try {
      result = await withTimeout(
        supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName, track },
          },
        })
      );
    } catch (err) {
      const translated = translateAuthError(
        err instanceof Error ? { message: err.message } : undefined,
        'register'
      );
      return { error: translated.message };
    }

    const { data, error } = result;
    if (error) {
      const translated = translateAuthError(error, 'register');
      return {
        error: translated.message,
        suggestLogin: translated.suggestLogin,
        needsConfirmToggle: translated.needsConfirmToggle,
      };
    }

    if (!data.user) {
      return {
        error: 'Kayıt isteği tamamlandı ancak kullanıcı bilgisi dönmedi. Lütfen tekrar deneyin.',
      };
    }

    // Supabase returns empty identities when email already exists and confirmation is on.
    if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return {
        suggestLogin: true,
        error: 'Bu e-posta adresi zaten kayıtlı görünüyor. "Giriş Yap" sekmesinden giriş yapabilirsiniz.',
      };
    }

    if (!data.session) {
      return {
        needsConfirmToggle: true,
        error:
          'Hesabınız Supabase üzerinde oluşturuldu ancak oturum açılmadı. Supabase panelinde Authentication > Providers > Email bölümünden "Confirm email" ayarını kapatın.',
      };
    }

    try {
      await supabase.from('user_profiles').upsert(
        [
          {
            id: data.user.id,
            full_name: fullName,
            email,
            track,
          },
        ],
        { onConflict: 'id' }
      );
    } catch {
      // Optional profile row must never block sign-in.
    }

    try {
      localStorage.setItem('yks_student_nickname', fullName);
    } catch {
      // ignore storage errors
    }

    return {
      user: {
        id: data.user.id,
        email: data.user.email || email,
        fullName,
        track,
        provider: 'supabase',
      },
    };
  }

  const accounts = loadLocalAccounts();
  if (accounts.some((a) => a.email === email)) {
    return {
      suggestLogin: true,
      error: 'Bu e-posta adresiyle zaten bir hesap kayıtlı. Giriş yapabilirsiniz.',
    };
  }

  const saltBytes = crypto.getRandomValues(new Uint8Array(16));
  const hashHex = await hashPasswordWithSalt(password, saltBytes);
  const record: LocalAccountRecord = {
    id: `local-${Date.now()}`,
    email,
    fullName,
    track,
    saltHex: bufToHex(saltBytes.buffer),
    hashHex,
    createdAt: new Date().toISOString(),
  };

  saveLocalAccounts([record, ...accounts]);

  const user: AuthUser = {
    id: record.id,
    email: record.email,
    fullName: record.fullName,
    track: record.track,
    provider: 'local',
  };
  try {
    localStorage.setItem(LOCAL_ACTIVE_PROFILE_KEY, JSON.stringify(user));
    localStorage.setItem('yks_student_nickname', fullName);
  } catch {
    // ignore storage errors
  }
  return { user };
}

export async function loginDirect(params: {
  email: string;
  password: string;
}): Promise<{ user?: AuthUser; error?: string; needsConfirmToggle?: boolean }> {
  const email = params.email.trim().toLowerCase();
  const password = params.password;

  if (!isValidEmail(email)) {
    return { error: 'Lütfen geçerli bir e-posta adresi girin.' };
  }
  if (password.length < 1) {
    return { error: 'Lütfen şifrenizi girin.' };
  }

  if (isSupabaseConfigured && supabase) {
    let result;
    try {
      result = await withTimeout(supabase.auth.signInWithPassword({ email, password }));
    } catch (err) {
      const translated = translateAuthError(
        err instanceof Error ? { message: err.message } : undefined,
        'login'
      );
      return { error: translated.message };
    }

    const { data, error } = result;
    if (error) {
      const translated = translateAuthError(error, 'login');
      return {
        error: translated.message,
        needsConfirmToggle: translated.needsConfirmToggle,
      };
    }

    if (!data.user) {
      return { error: 'Oturum oluşturulamadı. Lütfen tekrar deneyin.' };
    }

    const hydrated = await hydrateProfile(mapSupabaseUser(data.user));
    try {
      localStorage.setItem('yks_student_nickname', hydrated.fullName);
    } catch {
      // ignore storage errors
    }
    return { user: hydrated };
  }

  const accounts = loadLocalAccounts();
  const found = accounts.find((a) => a.email === email);
  if (!found) {
    return { error: 'Bu e-posta adresiyle kayıtlı bir hesap bulunamadı.' };
  }

  const computedHash = await hashPasswordWithSalt(password, hexToBytes(found.saltHex));
  if (computedHash !== found.hashHex) {
    return { error: 'Şifre hatalı. Lütfen tekrar deneyin.' };
  }

  const user: AuthUser = {
    id: found.id,
    email: found.email,
    fullName: found.fullName,
    track: found.track,
    provider: 'local',
  };
  try {
    localStorage.setItem(LOCAL_ACTIVE_PROFILE_KEY, JSON.stringify(user));
    localStorage.setItem('yks_student_nickname', found.fullName);
  } catch {
    // ignore storage errors
  }
  return { user };
}

export async function requestPasswordReset(email: string): Promise<{ ok?: boolean; error?: string }> {
  const cleanEmail = email.trim().toLowerCase();
  if (!isValidEmail(cleanEmail)) {
    return { error: 'Şifre sıfırlama için önce geçerli e-posta adresinizi yazın.' };
  }
  if (!isSupabaseConfigured || !supabase) {
    return { error: 'Şifre sıfırlama yalnızca Supabase bağlantısı aktifken kullanılabilir.' };
  }
  try {
    const { error } = await withTimeout(
      supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
      })
    );
    if (error) {
      return { error: translateAuthError(error, 'reset').message };
    }
    return { ok: true };
  } catch (err) {
    return {
      error: translateAuthError(err instanceof Error ? { message: err.message } : undefined, 'reset')
        .message,
    };
  }
}

export async function logoutDirect(): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    try {
      await withTimeout(supabase.auth.signOut({ scope: 'local' }), 5000);
    } catch {
      // ignore network errors during signout
    }
  }
  try {
    localStorage.removeItem(LOCAL_ACTIVE_PROFILE_KEY);
  } catch {
    // ignore storage errors
  }
}

/** Ad ve alanı hesaba (veya yerel profile) kaydeder. */
export async function updateProfile(user: AuthUser, patch: { fullName: string; track: TrackType }): Promise<{ user?: AuthUser; error?: string }> {
  const fullName = patch.fullName.trim().slice(0, 60);
  if (fullName.length < 2) return { error: 'Ad en az 2 karakter olmalı.' };
  const next: AuthUser = { ...user, fullName, track: patch.track };
  try {
    if (user.provider === 'supabase') {
      if (!supabase) return { error: 'Bağlantı yok.' };
      const { error } = await supabase.from('user_profiles').upsert({ id: user.id, email: user.email, full_name: fullName, track: patch.track });
      if (error) return { error: 'Profil kaydedilemedi.' };
      await supabase.auth.updateUser({ data: { full_name: fullName, track: patch.track } });
    } else {
      saveLocalAccounts(loadLocalAccounts().map((a) => (a.id === user.id ? { ...a, fullName, track: patch.track } : a)));
      localStorage.setItem(LOCAL_ACTIVE_PROFILE_KEY, JSON.stringify(next));
    }
    localStorage.setItem('yks_student_nickname', fullName);
  } catch {
    return { error: 'Profil kaydedilemedi.' };
  }
  return { user: next };
}

export async function changePassword(password: string): Promise<{ error?: string }> {
  if (password.length < 6) return { error: 'Şifre en az 6 karakter olmalı.' };
  if (!isSupabaseConfigured || !supabase) return { error: 'Bağlantı yok.' };
  try {
    const { error } = await withTimeout(supabase.auth.updateUser({ password }));
    return error ? { error: translateAuthError(error, 'reset').message } : {};
  } catch {
    return { error: 'Sunucuya ulaşılamadı.' };
  }
}
