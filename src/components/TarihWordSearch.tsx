import React, { useMemo, useState } from 'react';
import { Eye, HelpCircle, RotateCcw, Trophy } from 'lucide-react';
import { playTone } from '../lib/audio';

interface WordClue {
  word: string; // Uppercase Turkish letters without spaces
  clue: string;
}

const WORD_POOL: WordClue[] = [
  { word: 'KURULTAY', clue: 'İlk Türklerde danışma meclisi' },
  { word: 'MALAZGIRT', clue: '1071 Anadolu kapılarını açan savaş' },
  { word: 'LOZAN', clue: 'Kapitülasyonların kalktığı 1923 barış antlaşması' },
  { word: 'TIMAR', clue: 'Osmanlı’da toprak gelirine dayalı askerî sistem' },
  { word: 'IKTA', clue: 'Selçuklularda asker yetiştiren toprak sistemi' },
  { word: 'ENDERUN', clue: 'Topkapı Sarayı’ndaki yönetici yetiştirme okulu' },
  { word: 'AHILIK', clue: 'Anadolu’daki esnaf dayanışma ve ahlak teşkilatı' },
  { word: 'BALBAL', clue: 'İlk Türk mezarlarının başına dikilen taşlar' },
  { word: 'MEŞRUTIYET', clue: 'Anayasa ve meclisli hükümdarlık yönetimi' },
  { word: 'TANZIMAT', clue: '1839’da ilan edilen hukuk üstünlüğü fermanı' },
  { word: 'KADEŞ', clue: 'Tarihin bilinen ilk yazılı barış antlaşması' },
  { word: 'TALAS', clue: '751’de Türklerin İslamiyet’e geçişini başlatan savaş' },
  { word: 'ERZURUM', clue: 'Toplanışı bölgesel, kararları ulusal kongre' },
  { word: 'MONTRO', clue: '1936’da Boğazlarda tam egemenlik sağlayan sözleşme' },
  { word: 'NARH', clue: 'Osmanlı’da devletin belirlediği tavan fiyat sistemi' },
  { word: 'ILTERIŞ', clue: 'Kutluk Kağan’a verilen derleyen unvanı' },
];

const GRID_SIZE = 10;
const FILL_LETTERS = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ';

interface PlacedWord {
  word: string;
  clue: string;
  cells: { r: number; c: number }[];
  directionLabel: 'Yatay' | 'Dikey' | 'Çapraz';
}

function generatePuzzle(roundSeed: number): { grid: string[][]; placed: PlacedWord[] } {
  // Deterministic PRNG per round
  let s = (roundSeed * 9301 + 49297) % 233280;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };

  // Pick 6 words that fit within 10x10 comfortably
  const candidates = [...WORD_POOL]
    .filter((w) => w.word.length <= GRID_SIZE)
    .sort(() => rand() - 0.5);

  const grid: string[][] = Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => '')
  );
  const placed: PlacedWord[] = [];

  const directions: { dr: number; dc: number; label: PlacedWord['directionLabel'] }[] = [
    { dr: 0, dc: 1, label: 'Yatay' },
    { dr: 1, dc: 0, label: 'Dikey' },
    { dr: 1, dc: 1, label: 'Çapraz' },
  ];

  for (const item of candidates) {
    if (placed.length >= 6) break;
    let ok = false;
    for (let attempt = 0; attempt < 80 && !ok; attempt++) {
      const dir = directions[Math.floor(rand() * directions.length)];
      const maxR = GRID_SIZE - dir.dr * (item.word.length - 1) - 1;
      const maxC = GRID_SIZE - dir.dc * (item.word.length - 1) - 1;
      if (maxR < 0 || maxC < 0) continue;
      const r0 = Math.floor(rand() * (maxR + 1));
      const c0 = Math.floor(rand() * (maxC + 1));

      let fits = true;
      const cells: { r: number; c: number }[] = [];
      for (let i = 0; i < item.word.length; i++) {
        const r = r0 + dir.dr * i;
        const c = c0 + dir.dc * i;
        const existing = grid[r][c];
        if (existing && existing !== item.word[i]) {
          fits = false;
          break;
        }
        cells.push({ r, c });
      }
      if (fits) {
        cells.forEach(({ r, c }, idx) => {
          grid[r][c] = item.word[idx];
        });
        placed.push({ word: item.word, clue: item.clue, cells, directionLabel: dir.label });
        ok = true;
      }
    }
  }

  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (!grid[r][c]) {
        grid[r][c] = FILL_LETTERS[Math.floor(rand() * FILL_LETTERS.length)];
      }
    }
  }

  return { grid, placed };
}

function getLineCells(
  a: { r: number; c: number },
  b: { r: number; c: number }
): { r: number; c: number }[] | null {
  const dr = b.r - a.r;
  const dc = b.c - a.c;
  const steps = Math.max(Math.abs(dr), Math.abs(dc));
  if (steps === 0) return [a];
  if (dr !== 0 && dc !== 0 && Math.abs(dr) !== Math.abs(dc)) return null;
  const stepR = dr === 0 ? 0 : dr / Math.abs(dr);
  const stepC = dc === 0 ? 0 : dc / Math.abs(dc);
  const cells: { r: number; c: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    cells.push({ r: a.r + stepR * i, c: a.c + stepC * i });
  }
  return cells;
}

export const TarihWordSearch: React.FC = () => {
  const [round, setRound] = useState(1);
  const [startCell, setStartCell] = useState<{ r: number; c: number } | null>(null);
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [hintTier, setHintTier] = useState<Record<string, number>>({});
  const [message, setMessage] = useState('Bir kelimenin ilk harfine, ardından son harfine tıkla.');

  const { grid, placed } = useMemo(() => generatePuzzle(round * 37 + 11), [round]);

  const foundCellSet = useMemo(() => {
    const s = new Set<string>();
    placed
      .filter((p) => foundWords.includes(p.word))
      .forEach((p) => p.cells.forEach(({ r, c }) => s.add(`${r}:${c}`)));
    return s;
  }, [placed, foundWords]);

  const hintCellSet = useMemo(() => {
    const s = new Set<string>();
    placed.forEach((p) => {
      if (foundWords.includes(p.word)) return;
      const tier = hintTier[p.word] || 0;
      if (tier >= 2 && p.cells[0]) s.add(`${p.cells[0].r}:${p.cells[0].c}`);
      if (tier >= 3) p.cells.forEach(({ r, c }) => s.add(`${r}:${c}`));
    });
    return s;
  }, [placed, foundWords, hintTier]);

  const handleCellClick = (r: number, c: number) => {
    if (!startCell) {
      setStartCell({ r, c });
      setMessage('Şimdi aynı kelimenin son harfine tıkla.');
      playTone('tick');
      return;
    }

    if (startCell.r === r && startCell.c === c) {
      setStartCell(null);
      setMessage('Seçim temizlendi.');
      return;
    }

    const line = getLineCells(startCell, { r, c });
    if (!line) {
      setStartCell({ r, c });
      setMessage('Seçim yatay, dikey veya çapraz olmalı. Yeni başlangıç seçildi.');
      return;
    }

    const text = line.map(({ r: rr, c: cc }) => grid[rr][cc]).join('');
    const rev = [...text].reverse().join('');
    const hit = placed.find(
      (p) => !foundWords.includes(p.word) && (p.word === text || p.word === rev)
    );

    if (hit) {
      const next = [...foundWords, hit.word];
      setFoundWords(next);
      setStartCell(null);
      if (next.length === placed.length) {
        setMessage('Tebrikler! Tüm tarih kavramlarını buldun.');
        playTone('complete');
      } else {
        setMessage(`Bulundu: ${hit.word}`);
        playTone('ok');
      }
    } else {
      setStartCell(null);
      setMessage(`"${text}" aranan kavramlar arasında değil.`);
      playTone('wrong');
    }
  };

  const revealHint = (word: string) => {
    setHintTier((prev) => {
      const cur = prev[word] || 0;
      return { ...prev, [word]: Math.min(3, cur + 1) };
    });
    playTone('tick');
  };

  const restartGame = () => {
    setRound((r) => r + 1);
    setStartCell(null);
    setFoundWords([]);
    setHintTier({});
    setMessage('Yeni bulmaca hazır. İlk ve son harfi seçerek kelimeleri bul.');
  };

  const allDone = placed.length > 0 && foundWords.length === placed.length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: High-contrast Accessible Word Grid */}
      <div className="lg:col-span-7 surface-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200/80 dark:border-[#2b3166]">
          <div>
            <h3 className="font-display text-lg font-bold text-stone-900 dark:text-white">
              Tarih Kelime Avı
            </h3>
            <p className="text-xs text-stone-500 dark:text-slate-400 mt-0.5">{message}</p>
          </div>
          <div className="flex items-center gap-3 text-xs tabular-nums">
            <span className="font-mono font-semibold text-stone-700 dark:text-slate-300">
              {foundWords.length} / {placed.length}
            </span>
            <button
              onClick={restartGame}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 dark:border-[#2b3166] px-3 py-1.5 font-semibold text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-[#1e2352]"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Yeni Bulmaca
            </button>
          </div>
        </div>

        <div
          className="grid gap-1 sm:gap-1.5 max-w-[520px] mx-auto select-none"
          style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}
        >
          {grid.map((row, r) =>
            row.map((letter, c) => {
              const key = `${r}:${c}`;
              const isStart = startCell?.r === r && startCell?.c === c;
              const isFound = foundCellSet.has(key);
              const isHint = hintCellSet.has(key);
              let cls =
                'bg-stone-100 dark:bg-[#1e2352] text-stone-900 dark:text-slate-100 border-stone-200 dark:border-[#2b3166] hover:border-amber-500/70';
              if (isFound) {
                cls =
                  'bg-emerald-600/20 dark:bg-emerald-500/25 text-emerald-900 dark:text-emerald-200 border-emerald-500/60';
              } else if (isStart) {
                cls =
                  'bg-[#ff5c8d] text-[#0e1130] border-[#ff5c8d] font-bold scale-[1.03]';
              } else if (isHint) {
                cls =
                  'bg-blue-500/20 text-blue-900 dark:text-blue-200 border-blue-500/60';
              }
              return (
                <button
                  key={key}
                  onClick={() => handleCellClick(r, c)}
                  aria-label={`Satır ${r + 1} sütun ${c + 1} harf ${letter}`}
                  className={`aspect-square min-h-[32px] sm:min-h-[42px] rounded-md border font-mono text-sm sm:text-base font-bold transition-transform ${cls}`}
                >
                  {letter}
                </button>
              );
            })
          )}
        </div>

        {allDone && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-emerald-800 dark:text-emerald-200">
              <Trophy className="w-5 h-5" />
              Harika! Bu turdaki {placed.length} tarih kavramının tamamını çözdün.
            </div>
            <button
              onClick={restartGame}
              className="rounded-lg bg-stone-900 dark:bg-[#ff5c8d] text-white dark:text-[#0e1130] px-4 py-2 text-xs font-semibold"
            >
              Yeni Tur Başlat
            </button>
          </div>
        )}
      </div>

      {/* Right: Clues & Multi-tier Hint Controls */}
      <div className="lg:col-span-5 surface-card rounded-2xl p-5 sm:p-6 space-y-4">
        <h4 className="font-display text-base font-bold text-stone-900 dark:text-white">
          İpuçları ve Aranan Kavramlar
        </h4>
        <div className="divide-y divide-stone-200/80 dark:divide-[#2b3166]">
          {placed.map((item) => {
            const done = foundWords.includes(item.word);
            const tier = hintTier[item.word] || 0;
            return (
              <div key={item.word} className="py-3 space-y-1.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-0.5 min-w-0">
                    <p
                      className={`text-sm font-semibold ${
                        done
                          ? 'line-through text-emerald-700 dark:text-emerald-400'
                          : 'text-stone-900 dark:text-slate-100'
                      }`}
                    >
                      {done ? item.word : `${item.word.length} harf`}
                      {!done && tier >= 1 && (
                        <span className="ml-2 text-xs font-normal text-amber-700 dark:text-[#ff8fb0]">
                          ({item.directionLabel})
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-stone-600 dark:text-slate-400 leading-relaxed">
                      {item.clue}
                    </p>
                  </div>

                  {!done && (
                    <button
                      onClick={() => revealHint(item.word)}
                      className="inline-flex items-center gap-1 rounded-md border border-stone-200 dark:border-[#2b3166] px-2.5 py-1 text-[11px] font-semibold text-stone-600 dark:text-slate-300 hover:border-amber-500/60 shrink-0 whitespace-nowrap"
                    >
                      {tier >= 2 ? <Eye className="w-3 h-3" /> : <HelpCircle className="w-3 h-3" />}
                      {tier === 0 ? 'Yön İpucu' : tier === 1 ? 'İlk Harf' : tier === 2 ? 'Göster' : 'Açık'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
