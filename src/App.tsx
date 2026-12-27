import React, { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { ExamList } from './components/ExamList';
import { CommunityView } from './components/CommunityView';
import { TestArea } from './components/TestArea';
import { ResultView } from './components/ResultView';
import { AICoach } from './components/AICoach';
import { SettingsView } from './components/SettingsView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { DifficultyMode, Exam, ExamResult } from './data/yksData';
import { isSupabaseConfigured, supabase } from './lib/supabase';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeExam, setActiveExam] = useState<Exam | null>(null);
  const [examMode, setExamMode] = useState<DifficultyMode>('standard');
  const [currentResult, setCurrentResult] = useState<ExamResult | null>(null);
  const [savedResults, setSavedResults] = useState<ExamResult[]>([]);
  const [aiQuestionContext, setAiQuestionContext] = useState<any | undefined>(undefined);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('yks_theme') === 'dark';
    } catch {
      return false;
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
  }, []);

  const handleStartExam = (exam: Exam, mode: DifficultyMode = 'standard') => {
    setExamMode(mode);
    setActiveExam(exam);
  };

  const handleFinishExam = async (result: ExamResult) => {
    const updated = [result, ...savedResults];
    setSavedResults(updated);
    localStorage.setItem('yks_master_results', JSON.stringify(updated));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('yks_results').insert([
          {
            exam_id: result.examId,
            exam_title: result.examTitle,
            exam_type: result.examType,
            total_net: result.totalNet,
            total_correct: result.totalCorrect,
            total_wrong: result.totalWrong,
            total_blank: result.totalBlank,
            duration_used_seconds: result.durationUsedSeconds ?? null,
            result_data: result,
          },
        ]);
      } catch {
        // already persisted locally
      }
    }

    setActiveExam(null);
    setCurrentResult(result);
    setActiveTab('results');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col selection:bg-blue-600 selection:text-white">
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
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
            {activeTab === 'community' && <CommunityView />}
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
          </>
        )}
      </main>

      <OfflineIndicator />
    </div>
  );
}
