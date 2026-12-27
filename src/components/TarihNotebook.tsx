import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookMarked,
  Bot,
  CheckCircle2,
  Download,
  Eraser,
  PenTool,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { ExamResult, Question } from '../data/types';
import { HISTORY_UNITS } from '../data/tarihStudioData';

interface PersonalNote {
  id: string;
  title: string;
  unit: string;
  body: string;
  updatedAt: string;
}

interface MistakeEntry {
  key: string;
  examTitle: string;
  date: string;
  status: 'wrong' | 'blank';
  userPick?: number;
  question: Question;
}

interface TarihNotebookProps {
  savedResults: ExamResult[];
  onAskAIAboutQuestion?: (question: Question) => void;
  onMistakeCountChange?: (openCount: number) => void;
}

const RESOLVED_KEY = 'yks_hata_defteri_resolved_v1';
const NOTES_KEY = 'yks_tarih_personal_notes_v1';
const SKETCH_KEY = 'yks_tarih_sketch_data_v1';
const LETTERS = ['A', 'B', 'C', 'D', 'E'];

export const TarihNotebook: React.FC<TarihNotebookProps> = ({
  savedResults,
  onAskAIAboutQuestion,
  onMistakeCountChange,
}) => {
  const [subView, setSubView] = useState<'mistakes' | 'notes' | 'sketch'>('mistakes');
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const drawingRef = React.useRef(false);
  const [penColor, setPenColor] = useState('#f5b951');
  const [penSize, setPenSize] = useState(3);
  const [sketchSavedNotice, setSketchSavedNotice] = useState(false);
  const [subjectFilter, setSubjectFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'open' | 'resolved' | 'all'>('open');
  const [search, setSearch] = useState('');

  const [resolvedKeys, setResolvedKeys] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(RESOLVED_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [notes, setNotes] = useState<PersonalNote[]>(() => {
    try {
      const raw = localStorage.getItem(NOTES_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [noteTitle, setNoteTitle] = useState('');
  const [noteUnit, setNoteUnit] = useState(HISTORY_UNITS[0].title);
  const [noteBody, setNoteBody] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(RESOLVED_KEY, JSON.stringify(resolvedKeys));
    } catch {
      // ignore storage quota errors
    }
  }, [resolvedKeys]);

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    } catch {
      // ignore storage quota errors
    }
  }, [notes]);

  const allMistakes = useMemo<MistakeEntry[]>(() => {
    const entries: MistakeEntry[] = [];
    const seen = new Set<string>();
    for (const res of savedResults) {
      if (!res.questions) continue;
      for (const q of res.questions) {
        const userPick = res.userAnswers?.[q.id];
        if (userPick === q.correctAnswer) continue;
        const key = `${res.id}:${q.id}`;
        if (seen.has(key)) continue;
        seen.add(key);
        entries.push({
          key,
          examTitle: res.examTitle,
          date: res.date,
          status: userPick === undefined ? 'blank' : 'wrong',
          userPick,
          question: q,
        });
      }
    }
    return entries;
  }, [savedResults]);

  const openMistakeCount = useMemo(
    () => allMistakes.filter((m) => !resolvedKeys.includes(m.key)).length,
    [allMistakes, resolvedKeys]
  );

  useEffect(() => {
    onMistakeCountChange?.(openMistakeCount);
  }, [openMistakeCount, onMistakeCountChange]);

  const availableSubjects = useMemo(() => {
    const s = new Set<string>();
    allMistakes.forEach((m) => s.add(m.question.subject));
    return Array.from(s).sort((a, b) => a.localeCompare(b, 'tr'));
  }, [allMistakes]);

  const filteredMistakes = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('tr');
    return allMistakes.filter((m) => {
      const isResolved = resolvedKeys.includes(m.key);
      if (statusFilter === 'open' && isResolved) return false;
      if (statusFilter === 'resolved' && !isResolved) return false;
      if (subjectFilter === 'TARIH_ONLY') {
        if (!m.question.subject.toLocaleLowerCase('tr').includes('tarih')) return false;
      } else if (subjectFilter !== 'ALL' && m.question.subject !== subjectFilter) {
        return false;
      }
      if (term) {
        const hay = `${m.question.text} ${m.question.topic ?? ''} ${m.question.subject}`.toLocaleLowerCase('tr');
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }, [allMistakes, resolvedKeys, statusFilter, subjectFilter, search]);

  const toggleResolved = (key: string) => {
    setResolvedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteBody.trim()) return;
    const item: PersonalNote = {
      id: `note-${Date.now()}`,
      title: noteTitle.trim(),
      unit: noteUnit,
      body: noteBody.trim(),
      updatedAt: new Date().toLocaleDateString('tr-TR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };
    setNotes((prev) => [item, ...prev]);
    setNoteTitle('');
    setNoteBody('');
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  // Load saved sketch onto canvas when entering sketch tab
  useEffect(() => {
    if (subView !== 'sketch' || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#0c1018';
    ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    try {
      const dataUrl = localStorage.getItem(SKETCH_KEY);
      if (dataUrl) {
        const img = new Image();
        img.onload = () => ctx.drawImage(img, 0, 0);
        img.src = dataUrl;
      }
    } catch {
      // ignore
    }
  }, [subView]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = e.currentTarget.width / rect.width;
    const scaleY = e.currentTarget.height / rect.height;
    return { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    drawingRef.current = true;
    const { x, y } = getCanvasPoint(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCanvasPoint(e);
    ctx.strokeStyle = penColor;
    ctx.lineWidth = penSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    try {
      const url = canvasRef.current?.toDataURL('image/png');
      if (url) localStorage.setItem(SKETCH_KEY, url);
    } catch {
      // ignore quota errors
    }
  };

  const clearSketch = () => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || !canvasRef.current) return;
    ctx.fillStyle = '#0c1018';
    ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    try {
      localStorage.removeItem(SKETCH_KEY);
    } catch {
      // ignore
    }
  };

  const saveAndDownloadSketch = () => {
    const url = canvasRef.current?.toDataURL('image/png');
    if (!url) return;
    try {
      localStorage.setItem(SKETCH_KEY, url);
    } catch {
      // ignore
    }
    setSketchSavedNotice(true);
    window.setTimeout(() => setSketchSavedNotice(false), 1800);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tarih-cizim-notum.png';
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Hata Defteri ve Kişisel Notlarım
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Denemelerde yanlış yaptığın veya boş bıraktığın sorular burada otomatik toplanır.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-lg shrink-0">
          <button
            onClick={() => setSubView('mistakes')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              subView === 'mistakes'
                ? 'bg-white dark:bg-[#111622] text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Hata Defteri ({openMistakeCount})
          </button>
          <button
            onClick={() => setSubView('notes')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              subView === 'notes'
                ? 'bg-white dark:bg-[#111622] text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Not Defteri ({notes.length})
          </button>
          <button
            onClick={() => setSubView('sketch')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap inline-flex items-center gap-1 ${
              subView === 'sketch'
                ? 'bg-white dark:bg-[#111622] text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <PenTool className="w-3 h-3" /> Çizim Defteri
          </button>
        </div>
      </div>

      {subView === 'sketch' ? (
        <div className="surface-card rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {['#f5b951', '#f8fafc', '#38bdf8', '#34d399', '#fb7185'].map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setPenColor(color)}
                  aria-label={`Renk ${color}`}
                  className={`w-6 h-6 rounded-full border-2 ${penColor === color ? 'border-white scale-110' : 'border-transparent'}`}
                  style={{ backgroundColor: color }}
                />
              ))}
              <select
                value={penSize}
                onChange={(e) => setPenSize(Number(e.target.value))}
                className="ml-2 rounded-md border border-stone-300 dark:border-[#243044] bg-white dark:bg-[#0c1018] px-2 py-1 text-xs text-stone-900 dark:text-white"
              >
                <option value={2}>İnce (2 px)</option>
                <option value={4}>Orta (4 px)</option>
                <option value={8}>Kalın (8 px)</option>
              </select>
              <button
                type="button"
                onClick={() => setPenColor('#0c1018')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-stone-300 dark:border-[#243044] text-xs font-medium text-stone-700 dark:text-slate-300"
              >
                <Eraser className="w-3.5 h-3.5" /> Silgi
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={clearSketch}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-stone-300 dark:border-[#243044] text-xs font-semibold text-stone-700 dark:text-slate-300"
              >
                <Trash2 className="w-3.5 h-3.5" /> Temizle
              </button>
              <button
                type="button"
                onClick={saveAndDownloadSketch}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-900 dark:bg-[#d99b38] text-white dark:text-[#090c12] text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                {sketchSavedNotice ? 'Kaydedildi' : 'PNG İndir'}
              </button>
            </div>
          </div>

          <canvas
            ref={canvasRef}
            width={920}
            height={420}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className="w-full h-[320px] sm:h-[400px] rounded-xl border border-[#243044] bg-[#0c1018] cursor-crosshair touch-none"
          />
          <p className="text-[11px] text-stone-500 dark:text-slate-400">
            Zaman çizelgeleri, şemalar veya kısa tarih notları çizebilirsin. Çizimin otomatik olarak bu tarayıcıya kaydedilir.
          </p>
        </div>
      ) : subView === 'mistakes' ? (
        <div className="space-y-4">
          {/* Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Soru, konu veya ders ara..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111622] pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
              />
            </div>

            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111622] px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100"
            >
              <option value="ALL">Tüm Dersler</option>
              <option value="TARIH_ONLY">Yalnız Tarih Soruları</option>
              {availableSubjects.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-lg">
              {([
                { id: 'open', label: 'Bekleyen' },
                { id: 'resolved', label: 'Öğrenilen' },
                { id: 'all', label: 'Tümü' },
              ] as const).map((item) => (
                <button
                  key={item.id}
                  onClick={() => setStatusFilter(item.id)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    statusFilter === item.id
                      ? 'bg-white dark:bg-[#111622] text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Mistake List */}
          {allMistakes.length === 0 ? (
            <div className="surface-card rounded-xl p-10 text-center space-y-2">
              <AlertCircle className="w-7 h-7 text-slate-400 mx-auto" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Hata defterin şu an boş
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                Bir deneme sınavı veya soru bankası çözdüğünde yanlış yaptığın ve boş bıraktığın tüm sorular burada otomatik listelenir.
              </p>
            </div>
          ) : filteredMistakes.length === 0 ? (
            <div className="surface-card rounded-xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              Seçili filtreye uygun hata kaydı bulunamadı.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredMistakes.slice(0, 40).map((entry) => {
                const isResolved = resolvedKeys.includes(entry.key);
                return (
                  <article
                    key={entry.key}
                    className={`surface-card rounded-xl p-5 space-y-3 transition-opacity ${
                      isResolved ? 'opacity-75' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {entry.question.subject}
                        </span>
                        {entry.question.topic && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{entry.question.topic}</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>{entry.status === 'wrong' ? 'Yanlış' : 'Boş'}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{entry.date}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        {onAskAIAboutQuestion && (
                          <button
                            onClick={() => onAskAIAboutQuestion(entry.question)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium whitespace-nowrap"
                          >
                            <Bot className="w-3.5 h-3.5" />
                            AI Koç&apos;a Sor
                          </button>
                        )}
                        <button
                          onClick={() => toggleResolved(entry.key)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                            isResolved
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                              : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {isResolved ? 'Öğrenildi' : 'Öğrendim İşaretle'}
                        </button>
                      </div>
                    </div>

                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                      {entry.question.text}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-xs pt-1">
                      <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                        Doğru: {LETTERS[entry.question.correctAnswer]} ·{' '}
                        {entry.question.options[entry.question.correctAnswer]?.replace(/^[A-E]\)\s*/, '')}
                      </span>
                      {entry.userPick !== undefined && (
                        <span className="text-rose-700 dark:text-rose-400 font-medium">
                          Senin cevabın: {LETTERS[entry.userPick]}
                        </span>
                      )}
                    </div>

                    <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      <strong className="text-slate-800 dark:text-slate-200">Açıklama: </strong>
                      {entry.question.explanation}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Compose Note */}
          <form onSubmit={handleAddNote} className="lg:col-span-5 surface-card rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookMarked className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              Yeni Çalışma Notu
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Başlık
                </label>
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Örn. Karlofça ve Küçük Kaynarca farkları"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0d1422] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Ünite
                </label>
                <select
                  value={noteUnit}
                  onChange={(e) => setNoteUnit(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0d1422] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                >
                  {HISTORY_UNITS.map((u) => (
                    <option key={u.id} value={u.title}>
                      {u.order}. {u.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Notun
                </label>
                <textarea
                  rows={5}
                  value={noteBody}
                  onChange={(e) => setNoteBody(e.target.value)}
                  placeholder="Önemli tarihler, kodlamalar, karıştırdığın kavramlar..."
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0d1422] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 resize-y"
                />
              </div>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-2.5 text-sm font-semibold hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Notu Kaydet
              </button>
            </div>
          </form>

          {/* Saved Notes List */}
          <div className="lg:col-span-7 space-y-3">
            {notes.length === 0 ? (
              <div className="surface-card rounded-xl p-10 text-center space-y-1.5">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Henüz kişisel not eklemedin
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Soldaki formdan ünite bazlı özet ve hafıza kodlamalarını kaydedebilirsin; notların bu cihazda saklanır.
                </p>
              </div>
            ) : (
              notes.map((n) => (
                <article key={n.id} className="surface-card rounded-xl p-5 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {n.unit} · <span className="tabular-nums">{n.updatedAt}</span>
                      </p>
                      <h4 className="font-display text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {n.title}
                      </h4>
                    </div>
                    <button
                      onClick={() => handleDeleteNote(n.id)}
                      aria-label="Notu sil"
                      className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                    {n.body}
                  </p>
                </article>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
