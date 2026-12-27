import React, { useEffect, useState } from 'react';
import { Bot, Key, Loader2, Send, User } from 'lucide-react';
import {
  AiProviderId,
  getProviderLabel,
  loadAiSettings,
  resolveActiveAiCredentials,
  saveAiSettings,
} from '../lib/aiConfig';

interface AICoachProps {
  initialPrompt?: string;
  questionContext?: any;
  setActiveTab: (tab: string) => void;
}

const QUICK_PROMPTS = [
  'TYT Türkçe paragraf sorularında hız kazanmak için 3 uygulanabilir taktik ver.',
  'AYT Matematik türev ve integral için 2 haftalık dengeli tekrar planı çıkar.',
  'Denemelerde yanlış defteri nasıl tutulmalı ve ne sıklıkla tekrar edilmeli?',
];

export const AICoach: React.FC<AICoachProps> = ({
  initialPrompt,
  questionContext,
  setActiveTab,
}) => {
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([
    {
      role: 'assistant',
      content:
        'Merhaba. Ben YKS çalışma koçun. Takıldığın soruları adım adım açıklayabilir, çalışma programı hazırlayabilir veya deneme net analizine göre öneri sunabilirim. Ayarlar bölümünden DeepSeek, Gemini, OpenAI, Groq veya OpenRouter anahtarını bağladıktan sonra hemen başlayabiliriz.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiSettings, setAiSettings] = useState(() => loadAiSettings());

  useEffect(() => {
    setAiSettings(loadAiSettings());

    if (questionContext) {
      handleSendQuestionExplanation(questionContext);
    } else if (initialPrompt) {
      handleSendMessage(initialPrompt);
    }
  }, [initialPrompt, questionContext]);

  const activeCreds = resolveActiveAiCredentials(aiSettings);
  const hasApiKey = Boolean(activeCreds.apiKey);
  const activeProviderLabel = getProviderLabel(activeCreds.provider);

  const handleQuickSwitch = (nextProvider: AiProviderId) => {
    const next = { ...aiSettings, provider: nextProvider, model: '' };
    saveAiSettings(next);
    setAiSettings(next);
  };

  const handleSendMessage = async (textToSend?: string) => {
    const prompt = textToSend || input;
    if (!prompt.trim()) return;

    const historySnapshot = messages;
    const userMessage = { role: 'user' as const, content: prompt };
    setMessages((prev) => [...prev, userMessage]);
    if (!textToSend) setInput('');
    setLoading(true);

    const settings = loadAiSettings();
    setAiSettings(settings);
    const creds = resolveActiveAiCredentials(settings);

    try {
      const res = await fetch('/api/ai-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: prompt,
          history: historySnapshot,
          provider: settings.provider === 'auto' ? (creds.apiKey ? creds.provider : 'auto') : settings.provider,
          model: creds.model || undefined,
          userApiKey: creds.apiKey,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setMessages((prev) => [...prev, { role: 'assistant', content: data.response }]);
      } else {
        setMessages((prev) => [...prev, { role: 'assistant', content: 'Hata: ' + data.error }]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Bağlantı hatası oluştu. Lütfen tekrar deneyin.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSendQuestionExplanation = async (qData: any) => {
    const userMessage = {
      role: 'user' as const,
      content: `Lütfen şu soruyu açıklar mısın: #${qData.questionNumber} - ${qData.text}`,
    };
    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    const settings = loadAiSettings();
    setAiSettings(settings);
    const creds = resolveActiveAiCredentials(settings);

    try {
      const res = await fetch('/api/ai-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: 'Soru çözümü isteği',
          contextType: 'explain_question',
          questionData: qData,
          provider: settings.provider === 'auto' ? (creds.apiKey ? creds.provider : 'auto') : settings.provider,
          model: creds.model || undefined,
          userApiKey: creds.apiKey,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setMessages((prev) => [...prev, { role: 'assistant', content: data.response }]);
      } else {
        setMessages((prev) => [...prev, { role: 'assistant', content: 'Hata: ' + data.error }]);
      }
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Bağlantı hatası oluştu.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-6">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            AI Koç · {hasApiKey ? `${activeProviderLabel}${activeCreds.model ? ` (${activeCreds.model})` : ''}` : 'Gemini & DeepSeek hazır'}
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Soru Çözüm ve Çalışma Koçu
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Kayıtlı Gemini ve DeepSeek anahtarların arasında tek tıkla geçiş yapabilirsin.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden text-xs">
            <button
              type="button"
              onClick={() => handleQuickSwitch('gemini')}
              className={`px-3 py-2 font-semibold transition-colors ${
                activeCreds.provider === 'gemini'
                  ? 'bg-slate-900 text-white dark:bg-[#ff5c8d] dark:text-[#0e1130]'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Gemini
            </button>
            <button
              type="button"
              onClick={() => handleQuickSwitch('deepseek')}
              className={`px-3 py-2 font-semibold transition-colors ${
                activeCreds.provider === 'deepseek'
                  ? 'bg-slate-900 text-white dark:bg-[#ff5c8d] dark:text-[#0e1130]'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              DeepSeek
            </button>
          </div>

          <button
            onClick={() => setActiveTab('settings')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              hasApiKey
                ? 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100'
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            {hasApiKey ? 'Anahtarları Yönet' : 'API Anahtarı Bağla'}
          </button>
        </div>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            onClick={() => handleSendMessage(q)}
            disabled={loading}
            className="text-left text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-[#171c46] border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 rounded-lg px-3.5 py-2 transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Workspace */}
      <div className="surface-card rounded-2xl flex flex-col h-[560px] overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  msg.role === 'user'
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {msg.role === 'user' ? (
                  <User className="w-4 h-4" />
                ) : (
                  <Bot className="w-4 h-4" />
                )}
              </div>
              <div
                className={`max-w-[82%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'bg-slate-50 text-slate-800 border border-slate-200/70 dark:bg-slate-900/70 dark:border-slate-800 dark:text-slate-200'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200 flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 px-4 py-3 rounded-xl flex items-center gap-2 text-xs font-medium text-slate-500">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-700 dark:text-slate-300" />
                Yanıt hazırlanıyor...
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-[#171c46] flex items-center gap-2.5">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Bir soru sor veya çalışma programı iste..."
            className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/80 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 dark:bg-white px-5 py-2.5 text-xs font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 disabled:opacity-40 transition-colors shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            Gönder
          </button>
        </div>
      </div>
    </div>
  );
};
