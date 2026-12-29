/** Çalışma verilerinin yedeği. Yalnızca izinli anahtarlar taşınır; API anahtarı ve oturum bilgisi asla. */
export const BACKUP_KEYS = [
  'yks_master_results',
  'yks_ypt_daily_logs_v1',
  'yks_ypt_daily_goal_mins_v1',
  'yks_akce_points_v1',
  'yks_unlocked_badges_v1',
  'yks_prefs_v1',
  'yks_daily_question_v1',
  'yks_community_draft_v1',
  'yks_hata_defteri_resolved_v1',
  'yks_tarih_units_done_v1',
  'yks_tarih_personal_notes_v1',
  'yks_tarih_sketch_data_v1',
  'yks_tarih_seyyah_cleared_v1',
  'yks_tarih_written_done_v1',
  'yks_tarih_fav_terms_v1',
  'yks_tarih_mastered_cards_v1',
  'yks_tarih_chrono_best_v1',
  'yks_theme',
];

/** JSON olmayan, düz metin tutulan kayıtlar */
const PLAIN_KEYS = ['yks_theme', 'yks_tarih_sketch_data_v1'];

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export function exportBackup(store: Store = localStorage): string {
  const data: Record<string, string> = {};
  for (const key of BACKUP_KEYS) {
    const value = store.getItem(key);
    if (value !== null) data[key] = value;
  }
  return JSON.stringify({ app: 'yks-master', version: 1, data }, null, 2);
}

/** Geri yüklenen kayıt sayısını döner; dosya geçersizse hata fırlatır. */
export function importBackup(text: string, store: Store = localStorage): number {
  const parsed = JSON.parse(text);
  if (parsed?.app !== 'yks-master' || typeof parsed.data !== 'object' || !parsed.data) throw new Error('invalid_backup');
  const entries = BACKUP_KEYS.filter((k) => typeof parsed.data[k] === 'string').map((k) => [k, parsed.data[k] as string]);
  // Bozuk kayıt uygulamayı düşürmesin: JSON bekleyen anahtarlar doğrulanır
  for (const [key, value] of entries) if (!PLAIN_KEYS.includes(key)) JSON.parse(value);
  for (const [key, value] of entries) store.setItem(key, value);
  return entries.length;
}

export function clearStudyData(store: Store = localStorage): void {
  for (const key of BACKUP_KEYS) {
    if (key !== 'yks_theme' && key !== 'yks_prefs_v1') store.removeItem(key);
  }
}
