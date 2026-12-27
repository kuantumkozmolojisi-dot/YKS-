import React, { useState, useEffect } from 'react';
import { Bot, Send, Sparkles, User, Loader2, BookOpen, Key } from 'lucide-react';

interface AICoachProps {
  initialPrompt?: string;
  questionContext?: any;
  setActiveTab: (tab: string) => void;
}

export const AICoach: React.FC<AICoachProps> = ({ initialPrompt, questionContext, setActiveTab }) => {
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([
    {
      role: 'assistant',
      content: 'Merhaba! Ben YKS Master Gemini AI Koçun. TYT ve AYT netlerini artırmak, anlamadığın soruları çözmek veya çalışma programı hazırlamak için buradayım. Kendi Gemini API anahtarını Ayarlar bölümünden girdiğinden emin olabilirsin. Sana nasıl yardımcı olabilirim?',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(false);

  useEffect(() => {
    const key = localStorage.getItem('gemini_user_api_key');
    setHasApiKey(!!key);

    if (initialPrompt || questionContext) {
      if (questionContext) {
        handleSendQuestionExplanation(questionContext);
      } else if (initialPrompt) {
        handleSendMessage(initialPrompt);
      }
    }
  }, [initialPrompt, questionContext]);

  const getUserApiKey = () => localStorage.getItem('gemini_user_api_key') || '';

  const handleSendMessage = async (textToSend?: string) => {
    const prompt = textToSend || input;
    if (!prompt.trim()) return;

    const userMessage = { role: 'user' as const, content: prompt };
    setMessages(prev => [...prev, userMessage]);
    if (!textToSend) setInput('');
    setLoading(true);

    const userApiKey = getUserApiKey();

    try {
      const res = await fetch('/api/ai-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: prompt, history: messages, userApiKey }),
      });
      const data = await res.json();
      if (data.success) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: 'Hata: ' + data.error }]);
      }
    } catch (err: any) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Bağlantı hatası oluştu. Lütfen tekrar deneyin.' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSendQuestionExplanation = async (qData: any) => {
    const userMessage = { role: 'user' as const, content: `Lütfen şu soruyu açıklar mısın: #${qData.questionNumber} - ${qData.text}` };
    setMessages(prev => [...prev, userMessage]);
    setLoading(true);

    const userApiKey = getUserApiKey();

    try {
      const res = await fetch('/api/ai-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: 'Soru çözümü isteği',
          contextType: 'explain_question',
          questionData: qData,
          userApiKey,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: 'Hata: ' + data.error }]);
      }
    } catch (err: any) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Bağlantı hatası oluştu.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <div className="rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
            <Bot className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-xl font-black">Gemini AI YKS Koçu & Soru Çözücüsü</h1>
            <p className="text-xs text-blue-100 mt-1">
              Kendi Gemini API anahtarınla sınırsız ve özgün yapay zeka desteği.
            </p>
          </div>
        </div>

        {!hasApiKey && (
          <button
            onClick={() => setActiveTab('settings')}
            className="flex items-center gap-2 bg-amber-400 text-gray-900 px-4 py-2.5 rounded-xl text-xs font-black shadow-lg hover:bg-amber-300 transition whitespace-nowrap"
          >
            <Key className="w-4 h-4" /> Kendi API Anahtarını Gir
          </button>
        )}
      </div>

      <div className="rounded-3xl bg-white shadow-2xl border border-gray-100 dark:bg-gray-900 dark:border-gray-800 flex flex-col h-[600px] overflow-hidden">
        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
                msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
              }`}>
                {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
              </div>
              <div className={`max-w-[80%] rounded-2xl p-4 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white rounded-tr-none'
                  : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200 rounded-tl-none whitespace-pre-wrap'
              }`}>
                {msg.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-2xl bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 flex items-center justify-center">
                <Bot className="w-5 h-5" />
              </div>
              <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-2xl rounded-tl-none flex items-center gap-2 text-sm text-gray-500">
                <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                Gemini yanıt hazırlıyor...
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 flex items-center gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Koçuna bir soru sor veya net artırma taktiği iste..."
            className="flex-1 rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={loading || !input.trim()}
            className="rounded-2xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow hover:bg-blue-700 disabled:opacity-40 transition flex items-center gap-2"
          >
            <Send className="w-4 h-4" /> Gönder
          </button>
        </div>
      </div>
    </div>
  );
};
