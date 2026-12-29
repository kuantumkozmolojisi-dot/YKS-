import React, { Suspense, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { OfflineIndicator } from './components/OfflineIndicator';
import { Megaphone } from 'lucide-react';
import { getSavedAnnouncement } from './lib/progressStore';
import { DifficultyMode, Exam, ExamResult } from './data/yksData';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import { NewPasswordDialog } from './components/NewPasswordDialog';
import { takeRecoveryTokens } from './lib/recovery';
import { AuthModal } from './components/AuthModal';
import { pullPrefs } from './lib/preferences';
import { AuthUser, getInitialSessionUser, logoutDirect, subscribeAuthChanges } from './lib/auth';

const ExamList = React.lazy(() => import('./components/ExamList').then((m) => ({ default: m.ExamList })));
const CommunityView = React.lazy(() => import('./components/CommunityView').then((m) => ({ default: m.CommunityView })));
const TestArea = React.lazy(() => import('./components/TestArea').then((m) => ({ default: m.TestArea })));
const ResultView = React.lazy(() => import('./components/ResultView').then((m) => ({ default: m.ResultView })));
const AICoach = React.lazy(() => import('./components/AICoach').then((m) => ({ default: m.AICoach })));
const SettingsView = React.lazy(() => import('./components/SettingsView').then((m) => ({ default: m.SettingsView })));
const TarihStudio = React.lazy(() => import('./components/TarihStudio').then((m) => ({ default: m.TarihStudio })));
const YazarEserStudio = React.lazy(() => import('./components/YazarEserStudio').then((m) => ({ default: m.YazarEserStudio })));
const LiveArena = React.lazy(() => import('./components/LiveArena').then((m) => ({ default: m.LiveArena })));
const StudyRooms = React.lazy(() => import('./components/StudyRooms').then((m) => ({ default: m.StudyRooms })));
const AdminPanel = React.lazy(() => import('./components/AdminPanel').then((m) => ({ default: m.AdminPanel })));

const initialRecovery = takeRecoveryTokens();

export default function App() {
  const [recovery, setRecovery] = useState(initialRecovery);
  const [activeTab, setActiveTab] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const duelCode = params.get('duel');
      if (duelCode && duelCode.trim().length >= 4) return 'duels';
      if (params.get('post')) return 'community';
      const roomCode = params.get('room');
      if (roomCode && roomCode.trim().length >= 4) return 'rooms';
      return 'dashboard';
    } catch {
      return 'dashboard';
    }
  });
  const [announcement, setAnnouncement] = useState<string>(() => getSavedAnnouncement());
  const [activeExam, setActiveExam] = useState<Exam | null>(null);
  const [examMode, setExamMode] = useState<DifficultyMode>('standard');
  const [currentResult, setCurrentResult] = useState<ExamResult | null>(null);
  const [savedResults, setSavedResults] = useState<ExamResult[]>([]);
  const [aiQuestionContext, setAiQuestionContext] = useState<any | undefined>(undefined);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('yks_theme') !== 'light';
    } catch {
      return true;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('yks_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('yks_theme', 'light');
    }
  }, [isDark]);

  useEffect(() => {
    let mounted = true;
    getInitialSessionUser().then((u) => {
      if (mounted && u) setCurrentUser(u);
    });
    const unsubscribe = subscribeAuthChanges((u) => {
      if (!mounted) return;
      setCurrentUser(u);
    });
    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    const loadResults = async () => {
      const local = localStorage.getItem('yks_master_results');
      if (local) {
        try {
          const parsed = JSON.parse(local);
          if (Array.isArray(parsed)) setSavedResults(parsed);
        } catch {
          // ignore malformed storage
        }
      }

      if (isSupabaseConfigured && supabase) {
        try {
          const { data, error } = await supabase
            .from('yks_results')
            .select('result_data, created_at')
            .order('created_at', { ascending: false })
            .limit(20);
          if (!error && data && data.length > 0) {
            const remoteResults = data
              .map((r: any) => r.result_data)
              .filter(Boolean) as ExamResult[];
            if (remoteResults.length > 0) {
              setSavedResults(remoteResults);
              localStorage.setItem('yks_master_results', JSON.stringify(remoteResults));
            }
          }
        } catch {
          // gracefully stay on local storage
        }
      }
    };
    loadResults();
  }, [currentUser]);

  const handleStartExam = (exam: Exam, mode: DifficultyMode = 'standard') => {
    setExamMode(mode);
    setActiveExam(exam);
  };

  const handleFinishExam = async (result: ExamResult) => {
    const displayName =
      currentUser?.fullName ||
      localStorage.getItem('yks_student_nickname')?.trim() ||
      'Kayıtsız Öğrenci';
    const displayTrack = currentUser?.track || 'SAY';
    const enrichedResult: ExamResult = {
      ...result,
      userName: result.userName || displayName,
      userTrack: result.userTrack || displayTrack,
    };

    const updated = [enrichedResult, ...savedResults];
    setSavedResults(updated);
    localStorage.setItem('yks_master_results', JSON.stringify(updated));

    if (isSupabaseConfigured && supabase) {
      try {
        const payload: Record<string, any> = {
          exam_id: enrichedResult.examId,
          exam_title: enrichedResult.examTitle,
          exam_type: enrichedResult.examType,
          total_net: enrichedResult.totalNet,
          total_correct: enrichedResult.totalCorrect,
          total_wrong: enrichedResult.totalWrong,
          total_blank: enrichedResult.totalBlank,
          duration_used_seconds: enrichedResult.durationUsedSeconds ?? null,
          result_data: enrichedResult,
        };
        if (currentUser?.provider === 'supabase') {
          payload.user_id = currentUser.id;
        }
        await supabase.from('yks_results').insert([payload]);
      } catch {
        // already persisted locally
      }
    }

    setActiveExam(null);
    setCurrentResult(enrichedResult);
    setActiveTab('results');
  };

  // Hesaptaki karakter ve çalışma tercihlerini cihaza indir
  const supabaseUserId = currentUser?.provider === 'supabase' ? currentUser.id : undefined;
  useEffect(() => {
    if (supabaseUserId) pullPrefs(supabaseUserId).catch(() => {});
  }, [supabaseUserId]);

  const handleLogout = async () => {
    await logoutDirect();
    setCurrentUser(null);
    setCurrentResult(null);
    setSavedResults([]);
    try {
      localStorage.removeItem('yks_master_results');
      localStorage.removeItem('yks_master_community_likes_v1');
      localStorage.removeItem('yks_master_owned_posts_v1');
    } catch {
      // ignore storage errors
    }
  };

  return (
    <div className="min-h-screen app-bg text-stone-900 dark:bg-[#0e1130] dark:text-[#f4f6fa] flex flex-col selection:bg-[#ff5c8d] selection:text-[#0e1130] lg:pl-[15.5rem] pb-20 lg:pb-0">
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveExam(null);
          setCurrentResult(null);
          setActiveTab(tab);
        }}
        examInProgress={activeExam !== null}
        isDark={isDark}
        toggleDark={() => setIsDark((d) => !d)}
        currentUser={currentUser}
        onOpenAuth={() => setShowAuthModal(true)}
      />

      {!activeExam && announcement && (
        <div className="bg-[#ff5c8d]/15 border-b border-[#ff5c8d]/30 px-4 py-2 text-center text-xs font-medium text-amber-900 dark:text-[#ff8fb0] flex items-center justify-center gap-2">
          <Megaphone className="w-3.5 h-3.5 shrink-0" />
          <span>{announcement}</span>
        </div>
      )}

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9">
        <Suspense
          fallback={
            <div className="py-24 text-center text-sm text-stone-500 dark:text-slate-400">
              Modül yükleniyor...
            </div>
          }
        >
        {activeExam ? (
          <TestArea
            exam={activeExam}
            initialMode={examMode}
            onFinishExam={handleFinishExam}
            onCancel={() => setActiveExam(null)}
          />
        ) : currentResult && activeTab === 'results' ? (
          <ResultView
            result={currentResult}
            onBackToDashboard={() => {
              setCurrentResult(null);
              setActiveTab('dashboard');
            }}
            onAskAIAboutQuestion={(q) => {
              setAiQuestionContext(q);
              setActiveTab('ai-coach');
            }}
          />
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <Dashboard
                setActiveTab={setActiveTab}
                startExam={handleStartExam}
                savedResults={savedResults}
              />
            )}
            {activeTab === 'exams' && (
              <ExamList startExam={handleStartExam} savedResults={savedResults} />
            )}
            {activeTab === 'yazar-eser' && <YazarEserStudio />}
            {activeTab === 'tarih-studio' && (
              <TarihStudio
                savedResults={savedResults}
                onAskAIAboutQuestion={(q) => {
                  setAiQuestionContext(q);
                  setActiveTab('ai-coach');
                }}
                onGoToHistoryExams={() => setActiveTab('exams')}
              />
            )}
            {activeTab === 'duels' && <LiveArena currentUser={currentUser} />}
            {activeTab === 'rooms' && <StudyRooms currentUser={currentUser} onRequireLogin={() => setShowAuthModal(true)} />}
            {activeTab === 'community' && <CommunityView currentUser={currentUser} onRequireLogin={() => setShowAuthModal(true)} />}
            {activeTab === 'results' &&
              (savedResults.length > 0 ? (
                <ResultView
                  result={savedResults[0]}
                  onBackToDashboard={() => setActiveTab('dashboard')}
                  onAskAIAboutQuestion={(q) => {
                    setAiQuestionContext(q);
                    setActiveTab('ai-coach');
                  }}
                />
              ) : (
                <div className="text-center py-16 space-y-4">
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
                    Henüz kaydedilmiş deneme sonucun bulunmuyor.
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Denemeler sekmesinden TYT veya AYT sınavlarına hemen başlayabilirsin.
                  </p>
                  <button
                    onClick={() => setActiveTab('exams')}
                    className="btn-primary px-6 py-2.5 text-sm"
                  >
                    Denemelere Git
                  </button>
                </div>
              ))}
            {activeTab === 'ai-coach' && (
              <AICoach questionContext={aiQuestionContext} setActiveTab={setActiveTab} />
            )}
            {activeTab === 'settings' && (
              <SettingsView
                currentUser={currentUser}
                onUserChange={setCurrentUser}
                onLogout={handleLogout}
                onRequireLogin={() => setShowAuthModal(true)}
                isDark={isDark}
                toggleDark={() => setIsDark((d) => !d)}
              />
            )}
            {activeTab === 'admin' && (
              <AdminPanel
                currentUser={currentUser}
                onAnnouncementChange={setAnnouncement}
              />
            )}
          </>
        )}
        </Suspense>
      </main>

      {showAuthModal && (
        <AuthModal
          currentUser={currentUser}
          onClose={() => setShowAuthModal(false)}
          onAuthSuccess={(user) => {
            if (currentUser && currentUser.id !== user.id) {
              setSavedResults([]);
              setCurrentResult(null);
              try {
                localStorage.removeItem('yks_master_results');
              } catch {
                // ignore storage errors
              }
            }
            setCurrentUser(user);
          }}
          onLogout={handleLogout}
        />
      )}

      {!activeExam && (
        <footer className="border-t border-stone-200/80 dark:border-[#2b3166] bg-[#eceef7]/60 dark:bg-[#151940]/80 mt-6">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-stone-900 dark:text-slate-100">
                YKS Master
              </span>
              <span aria-hidden="true">·</span>
              <span>TYT &amp; AYT Deneme, Tarih Atölyesi ve Canlı Çalışma Platformu</span>
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <button onClick={() => setActiveTab('exams')} className="hover:text-stone-900 dark:hover:text-white transition-colors">
                Denemeler
              </button>
              <button onClick={() => setActiveTab('tarih-studio')} className="hover:text-stone-900 dark:hover:text-white transition-colors">
                Tarih
              </button>
              <button onClick={() => setActiveTab('duels')} className="hover:text-stone-900 dark:hover:text-white transition-colors">
                Düello
              </button>
              <button onClick={() => setActiveTab('rooms')} className="hover:text-stone-900 dark:hover:text-white transition-colors">
                Odalar
              </button>
              <button onClick={() => setActiveTab('community')} className="hover:text-stone-900 dark:hover:text-white transition-colors">
                Topluluk
              </button>
              <button onClick={() => setActiveTab('settings')} className="hover:text-stone-900 dark:hover:text-white transition-colors">
                Ayarlar
              </button>
              <button onClick={() => setActiveTab('admin')} className="hover:text-stone-900 dark:hover:text-white transition-colors">
                Yönetim
              </button>
            </div>
          </div>
        </footer>
      )}

      {recovery && <NewPasswordDialog tokens={recovery} onClose={() => setRecovery(null)} />}

      <OfflineIndicator />
    </div>
  );
}
