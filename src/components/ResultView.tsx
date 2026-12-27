import React, { useState } from 'react';
import { Trophy, CheckCircle2, XCircle, AlertCircle, ArrowLeft, Bot, BookOpen, Sparkles } from 'lucide-react';

interface ResultViewProps {
  result: any;
  onBackToDashboard: () => void;
  onAskAIAboutQuestion: (question: any) => void;
}

export const ResultView: React.FC<ResultViewProps> = ({ result, onBackToDashboard, onAskAIAboutQuestion }) => {
  const [selectedSection, setSelectedSection] = useState<string>(Object.keys(result.sectionResults)[0]);

  const { totalCorrect, totalWrong, totalBlank, totalNet, sectionResults, questions, userAnswers } = result;

  return (
    <div className="space-y-8 pb-12">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-emerald-600 to-teal-700 p-8 text-white shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-bold mb-3">
            <Trophy className="w-4 h-4 text-amber-300" /> Sınav Tamamlandı & Net Hesaplandı
          </div>
          <h1 className="text-3xl font-black">{result.examTitle}</h1>
          <p className="text-emerald-100 text-sm mt-1">ÖSYM 4 yanlış 1 doğru kuralına göre netlerin hesaplandı.</p>
        </div>

        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 text-center min-w-[200px]">
          <span className="text-xs uppercase font-bold text-emerald-200">Toplam Net</span>
          <span className="block text-4xl font-black mt-1">{totalNet.toFixed(2)}</span>
        </div>
      </div>

      {/* Summary Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white p-5 shadow-xl border border-gray-100 dark:bg-gray-900 dark:border-gray-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase">Doğru</span>
            <h4 className="text-2xl font-black text-gray-900 dark:text-white">{totalCorrect}</h4>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-xl border border-gray-100 dark:bg-gray-900 dark:border-gray-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-bold">
            <XCircle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase">Yanlış</span>
            <h4 className="text-2xl font-black text-gray-900 dark:text-white">{totalWrong}</h4>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-xl border border-gray-100 dark:bg-gray-900 dark:border-gray-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase">Boş</span>
            <h4 className="text-2xl font-black text-gray-900 dark:text-white">{totalBlank}</h4>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-xl border border-gray-100 dark:bg-gray-900 dark:border-gray-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase">Net Puan</span>
            <h4 className="text-2xl font-black text-gray-900 dark:text-white">{totalNet.toFixed(2)}</h4>
          </div>
        </div>
      </div>

      {/* Section Breakdown */}
      <div className="rounded-3xl bg-white p-6 shadow-xl border border-gray-100 dark:bg-gray-900 dark:border-gray-800">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Bölüm Bazlı Net Analizi</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(sectionResults).map(([secName, stats]: [string, any]) => (
            <div key={secName} className="bg-gray-50 p-5 rounded-2xl dark:bg-gray-800/50">
              <h4 className="font-extrabold text-gray-900 dark:text-white mb-2">{secName}</h4>
              <div className="space-y-1 text-xs font-semibold text-gray-600 dark:text-gray-300">
                <p>Doğru: {stats.correct}</p>
                <p>Yanlış: {stats.wrong}</p>
                <p>Boş: {stats.blank}</p>
                <p className="text-blue-600 dark:text-blue-400 font-bold pt-1 border-t border-gray-200 dark:border-gray-700">
                  Net: {stats.net.toFixed(2)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detailed Question Solutions & Review */}
      <div className="rounded-3xl bg-white p-6 shadow-xl border border-gray-100 dark:bg-gray-900 dark:border-gray-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Soru Çözümleri & İnceleme</h3>
          <div className="flex items-center gap-2 overflow-x-auto">
            {Object.keys(sectionResults).map((sec) => (
              <button
                key={sec}
                onClick={() => setSelectedSection(sec)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  selectedSection === sec
                    ? 'bg-blue-600 text-white shadow'
                    : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
                }`}
              >
                {sec}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          {questions.filter((q: any) => q.subject === selectedSection).map((q: any) => {
            const userAns = userAnswers[q.id];
            const isCorrect = userAns === q.correctAnswer;
            const isBlank = userAns === undefined;

            return (
              <div key={q.id} className="bg-gray-50 p-6 rounded-2xl dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-gray-900 dark:text-white">
                    Soru #{q.questionNumber}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      isBlank
                        ? 'bg-amber-100 text-amber-700'
                        : isCorrect
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {isBlank ? 'Boş Bırakıldı' : isCorrect ? 'Doğru' : 'Yanlış'}
                    </span>
                    <button
                      onClick={() => onAskAIAboutQuestion(q)}
                      className="flex items-center gap-1 px-3 py-1 bg-blue-600 text-white rounded-lg text-xs font-bold shadow hover:bg-blue-700 transition"
                    >
                      <Bot className="w-3.5 h-3.5" /> AI'a Sor
                    </button>
                  </div>
                </div>

                <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{q.text}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt: string, idx: number) => {
                    const isUserChoice = userAns === idx;
                    const isRightChoice = q.correctAnswer === idx;

                    return (
                      <div
                        key={idx}
                        className={`p-3 rounded-xl text-xs font-semibold border ${
                          isRightChoice
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-900 dark:bg-emerald-950/40 dark:border-emerald-700 dark:text-emerald-200'
                            : isUserChoice && !isRightChoice
                            ? 'bg-red-50 border-red-300 text-red-900 dark:bg-red-950/40 dark:border-red-700 dark:text-red-200'
                            : 'bg-white border-gray-200 dark:bg-gray-900 dark:border-gray-700 dark:text-gray-300'
                        }`}
                      >
                        {opt} {isRightChoice && '✓ (Doğru)'} {isUserChoice && !isRightChoice && '✗ (Senin Cevabın)'}
                      </div>
                    );
                  })}
                </div>

                <div className="bg-blue-50/60 p-4 rounded-xl dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50">
                  <span className="text-xs font-bold text-blue-700 dark:text-blue-300 block mb-1">Detaylı Çözüm:</span>
                  <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">{q.explanation}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex justify-start">
        <button
          onClick={onBackToDashboard}
          className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gray-900 text-white text-sm font-bold shadow hover:bg-gray-800 dark:bg-white dark:text-gray-900 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Ana Sayfaya Dön
        </button>
      </div>
    </div>
  );
};
