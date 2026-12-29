import React, { useEffect, useState } from 'react';
import { CATEGORIES, SUBJECTS, type Category } from '../../lib/community';

const DRAFT_KEY = 'yks_community_draft_v1';

export interface Draft {
  title: string;
  body: string;
  category: Category;
  subject: string;
}

const EMPTY: Draft = { title: '', body: '', category: 'Soru Paylaşımı', subject: 'Genel' };

function loadDraft(): Draft {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}') };
  } catch {
    return EMPTY;
  }
}

const TEMPLATES: Array<{ label: string } & Omit<Draft, 'subject'>> = [
  { label: 'Soru sor', category: 'Soru Paylaşımı', title: '', body: 'Soru:\n\nBen şöyle denedim:\n\nTakıldığım adım:' },
  { label: 'Deneme analizi', category: 'Çalışma Stratejisi', title: 'Deneme analizim', body: 'Netlerim:\nZaman kaybettiren konular:\nBu haftaki planım:' },
  { label: 'Kaynak iste', category: 'Kaynak Önerisi', title: 'Kaynak önerisi arıyorum', body: 'Seviyem:\nŞimdiye kadar çözdüklerim:\nAradığım özellik:' },
];

const field = 'w-full rounded-2xl border border-stone-300 dark:border-[#2b3166] bg-white dark:bg-[#111536] px-4 py-2.5 text-sm text-stone-900 dark:text-white';

/** Yazılan taslak cihazda saklanır; yanlışlıkla kapanınca kaybolmaz. */
export const Composer: React.FC<{ onSubmit: (draft: Draft) => Promise<boolean>; onClose: () => void }> = ({ onSubmit, onClose }) => {
  const [draft, setDraft] = useState<Draft>(loadDraft);
  const [sending, setSending] = useState(false);
  const patch = (p: Partial<Draft>) => setDraft((d) => ({ ...d, ...p }));

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // ignore storage errors
    }
  }, [draft]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = { ...draft, title: draft.title.trim(), body: draft.body.trim() };
    if (!clean.title || !clean.body || sending) return;
    setSending(true);
    if (await onSubmit(clean)) {
      setDraft(EMPTY);
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {
        // ignore
      }
      onClose();
    }
    setSending(false);
  };

  return (
    <form onSubmit={submit} className="surface-card rounded-3xl p-5 space-y-3">
      <div className="flex flex-wrap gap-2">
        {TEMPLATES.map((t) => (
          <button key={t.label} type="button" className="chip text-xs font-semibold" onClick={() => patch({ category: t.category, title: draft.title || t.title, body: draft.body || t.body })}>
            {t.label}
          </button>
        ))}
      </div>
      <input required maxLength={140} aria-label="Başlık" placeholder="Başlık: ne soruyorsun?" value={draft.title} onChange={(e) => patch({ title: e.target.value })} className={`${field} font-semibold`} />
      <textarea required rows={5} maxLength={1200} aria-label="İçerik" placeholder="Ayrıntıları ve denediğin adımları yaz" value={draft.body} onChange={(e) => patch({ body: e.target.value })} className={field} />
      <div className="flex flex-wrap items-center gap-2">
        <select aria-label="Kategori" value={draft.category} onChange={(e) => patch({ category: e.target.value as Category })} className={`${field} sm:w-auto`}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select aria-label="Ders" value={draft.subject} onChange={(e) => patch({ subject: e.target.value })} className={`${field} sm:w-auto`}>
          {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
        </select>
        <span className="text-xs tabular-nums text-stone-500 dark:text-slate-400">{draft.body.length}/1200</span>
        <div className="ml-auto flex gap-2">
          <button type="button" onClick={onClose} className="rounded-full px-4 py-2 text-sm font-semibold text-stone-600 dark:text-slate-300">Vazgeç</button>
          <button type="submit" disabled={sending} className="btn-primary rounded-full px-6 py-2 text-sm disabled:opacity-60">
            {sending ? 'Yayınlanıyor' : 'Yayınla'}
          </button>
        </div>
      </div>
    </form>
  );
};
