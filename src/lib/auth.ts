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
  localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function getInitialSessionUser(): Promise<AuthUser | null> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data?.user) return null;

      const meta = data.user.user_metadata || {};
      return {
        id: data.user.id,
        email: data.user.email || '',
        fullName: String(meta.full_name || data.user.email?.split('@')[0] || 'Öğrenci'),
        track: (['SAY', 'EA', 'SÖZ', 'DİL'].includes(meta.track) ? meta.track : 'SAY') as TrackType,
        provider: 'supabase',
      };
    } catch {
      return null;
    }
  }

  // The local-only account store is used only when no Supabase project is configured.
  try {
    const raw = localStorage.getItem(LOCAL_ACTIVE_PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.id === 'string' && typeof parsed.email === 'string') {
        return {
          id: parsed.id,
          email: parsed.email,
          fullName: String(parsed.fullName || 'Öğrenci'),
          track: (['SAY', 'EA', 'SÖZ', 'DİL'].includes(parsed.track) ? parsed.track : 'SAY') as TrackType,
          provider: 'local',
        };
      }
    }
  } catch {
    // ignore malformed storage
  }
  return null;
}

export async function registerDirect(params: {
  fullName: string;
  email: string;
  password: string;
  track: TrackType;
}): Promise<{ user?: AuthUser; error?: string; needsConfirmToggle?: boolean }> {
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
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, track },
      },
    });

    if (error) {
      return { error: error.message || 'Kayıt sırasında bir hata oluştu.' };
    }

    if (!data.user) {
      return {
        error: 'Supabase kayıt isteğini tamamladı ancak kullanıcı bilgisi döndürmedi. Lütfen tekrar deneyin.',
      };
    }

    // Supabase must return a session for immediate sign-in. Never create a separate local account
    // when the Supabase project is configured, because that would split the user's identity.
    if (!data.session) {
      return {
        needsConfirmToggle: true,
        error:
          'Hesabın Supabase üzerinde oluşturuldu ancak oturum açılmadı. Supabase Dashboard > Authentication > Sign In / Providers > Email bölümünde "Confirm email" ayarını kapatın. Bu ayar kapalı olduğunda yeni kayıt doğrudan oturum açar.',
      };
    }

    // Profile metadata is also stored in Auth; this row is a best-effort convenience.
    try {
      const { error: profileError } = await supabase.from('user_profiles').upsert([
        {
          id: data.user.id,
          full_name: fullName,
          email,
          track,
        },
      ]);
      if (profileError) {
        // The account is already authenticated; a missing profile table must not block sign-in.
      }
    } catch {
      // Keep the successful Auth session even if optional profile persistence fails.
    }

    localStorage.setItem('yks_student_nickname', fullName);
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

  // Local instant registration (zero email verification, salted PBKDF2 hash)
  const accounts = loadLocalAccounts();
  if (accounts.some((a) => a.email === email)) {
    return { error: 'Bu e-posta adresiyle zaten bir hesap kayıtlı. Giriş yapabilirsiniz.' };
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
  localStorage.setItem(LOCAL_ACTIVE_PROFILE_KEY, JSON.stringify(user));
  localStorage.setItem('yks_student_nickname', fullName);
  return { user };
}

export async function loginDirect(params: {
  email: string;
  password: string;
}): Promise<{ user?: AuthUser; error?: string }> {
  const email = params.email.trim().toLowerCase();
  const password = params.password;

  if (!isValidEmail(email) || password.length < 1) {
    return { error: 'Lütfen geçerli bir e-posta ve şifre girin.' };
  }

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      const errorCode = String((error as { code?: string }).code || '');
      const errorMessage = String(error.message || '').toLowerCase();
      if (errorCode === 'email_not_confirmed' || errorMessage.includes('email not confirmed')) {
        return {
          error:
            'Bu hesabın e-posta adresi henüz doğrulanmamış. Supabase projesinde Email sağlayıcısının "Confirm email" ayarını kapatın. Daha önce doğrulanmamış oluşturulmuş hesaplar ayrıca onay gerektirebilir.',
        };
      }
      return { error: 'E-posta veya şifre hatalı. Bilgilerinizi kontrol edip tekrar deneyin.' };
    }

    if (!data.user) {
      return { error: 'Supabase oturum oluşturamadı. Lütfen tekrar deneyin.' };
    }

    const meta = data.user.user_metadata || {};
    const fullName = String(meta.full_name || data.user.email?.split('@')[0] || 'Öğrenci');
    const track = (['SAY', 'EA', 'SÖZ', 'DİL'].includes(meta.track) ? meta.track : 'SAY') as TrackType;
    localStorage.setItem('yks_student_nickname', fullName);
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
  localStorage.setItem(LOCAL_ACTIVE_PROFILE_KEY, JSON.stringify(user));
  localStorage.setItem('yks_student_nickname', found.fullName);
  return { user };
}

export async function logoutDirect(): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.auth.signOut();
    } catch {
      // ignore network errors during signout
    }
  }
  localStorage.removeItem(LOCAL_ACTIVE_PROFILE_KEY);
}
