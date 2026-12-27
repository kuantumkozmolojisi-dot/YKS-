import React, { Suspense, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { OfflineIndicator } from './components/OfflineIndicator';
import { Megaphone } from 'lucide-react';
import { getSavedAnnouncement } from './lib/progressStore';
import { DifficultyMode, Exam, ExamResult } from './data/yksData';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import { AuthUser, getInitialSessionUser, logoutDirect } from './lib/auth';

const ExamList = React.lazy(() => import('./components/ExamList').then((m) => ({ default: m.ExamList })));
const CommunityView = React.lazy(() => import('./components/CommunityView').then((m) => ({ default: m.CommunityView })));
const TestArea = React.lazy(() => import('./components/TestArea').then((m) => ({ default: m.TestArea })));
const ResultView = React.lazy(() => import('./components/ResultView').then((m) => ({ default: m.ResultView })));
const AICoach = React.lazy(() => import('./components/AICoach').then((m) => ({ default: m.AICoach })));
const SettingsView = React.lazy(() => import('./components/SettingsView').then((m) => ({ default: m.SettingsView })));
const TarihStudio = React.lazy(() => import('./components/TarihStudio').then((m) => ({ default: m.TarihStudio })));
const LiveArena = React.lazy(() => import('./components/LiveArena').then((m) => ({ default: m.LiveArena })));
const StudyRooms = React.lazy(() => import('./components/StudyRooms').then((m) => ({ default: m.StudyRooms })));
const AuthModal = React.lazy(() => import('./components/AuthModal').then((m) => ({ default: m.AuthModal })));
const AdminPanel = React.lazy(() => import('./components/AdminPanel').then((m) => ({ default: m.AdminPanel })));

export default function App() {
  const [activeTab, setActiveTab] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const duelCode = params.get('duel');
      if (duelCode && duelCode.trim().length >= 4) return 'duels';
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
    getInitialSessionUser().then((u) => {
      if (u) setCurrentUser(u);
    });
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
    <div className="min-h-screen bg-[#f8f6f1] text-stone-900 dark:bg-[#090c12] dark:text-[#f4f6fa] flex flex-col selection:bg-[#d99b38] selection:text-[#090c12]">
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
        <div className="bg-[#d99b38]/15 border-b border-[#d99b38]/30 px-4 py-2 text-center text-xs font-medium text-amber-900 dark:text-[#f5b951] flex items-center justify-center gap-2">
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
            {activeTab === 'rooms' && <StudyRooms currentUser={currentUser} />}
            {activeTab === 'community' && <CommunityView currentUser={currentUser} />}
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
                    className="px-6 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Denemelere Git
                  </button>
                </div>
              ))}
            {activeTab === 'ai-coach' && (
              <AICoach questionContext={aiQuestionContext} setActiveTab={setActiveTab} />
            )}
            {activeTab === 'settings' && <SettingsView />}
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
        <Suspense fallback={null}>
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
        </Suspense>
      )}

      {!activeExam && (
        <footer className="border-t border-stone-200/80 dark:border-[#1f293b] bg-[#f3f0e8]/60 dark:bg-[#0c1018]/80 mt-6">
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

      <OfflineIndicator />
    </div>
  );
}
