import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import type { RecoveryTokens } from '../lib/recovery';

export const NewPasswordDialog: React.FC<{ tokens: RecoveryTokens; onClose: () => void }> = ({ tokens, onClose }) => {
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    if (password.length < 6) {
      setMessage('Şifre en az 6 karakter olmalı.');
      return;
    }
    setBusy(true);
    setMessage('');
    const session = await supabase.auth.setSession(tokens);
    const result = session.error ? session : await supabase.auth.updateUser({ password });
    setBusy(false);
    if (result.error) {
      setMessage('Şifre kaydedilemedi. Bağlantının süresi dolmuş olabilir; yeni bir sıfırlama e-postası iste.');
      return;
    }
    setDone(true);
  };

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-[#0e1130]/80 p-4" role="dialog" aria-modal="true" aria-labelledby="new-password-title">
      <form onSubmit={save} className="optik-sheet w-full max-w-sm space-y-4">
        <h2 id="new-password-title" className="text-xl font-bold">Yeni şifre belirle</h2>
        {done ? (
          <p className="text-sm">Şifren güncellendi. Artık yeni şifrenle giriş yapabilirsin.</p>
        ) : (
          <label className="block text-sm font-semibold">
            Yeni şifre
            <input
              type="password"
              autoFocus
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 font-normal"
            />
          </label>
        )}
        {message && <p role="alert" className="text-sm text-amber-700 dark:text-amber-300">{message}</p>}
        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold">
            {done ? 'Kapat' : 'Vazgeç'}
          </button>
          {!done && (
            <button type="submit" disabled={busy} className="btn-primary px-5 py-2 text-sm disabled:opacity-60">
              {busy ? 'Kaydediliyor' : 'Şifreyi kaydet'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
