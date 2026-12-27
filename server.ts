import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MAX_PROMPT_LENGTH = 4000;
const MODEL_PATTERN = /^[a-zA-Z0-9._:/-]{2,80}$/;

type ResolvedProvider = 'deepseek' | 'gemini' | 'openai' | 'groq' | 'openrouter';

const OPENAI_COMPAT_ENDPOINTS: Record<Exclude<ResolvedProvider, 'gemini'>, string> = {
  deepseek: 'https://api.deepseek.com/chat/completions',
  openai: 'https://api.openai.com/v1/chat/completions',
  groq: 'https://api.groq.com/openai/v1/chat/completions',
  openrouter: 'https://openrouter.ai/api/v1/chat/completions',
};

const DEFAULT_MODELS: Record<ResolvedProvider, string> = {
  deepseek: 'deepseek-chat',
  gemini: 'gemini-helium',
  openai: 'gpt-4o-mini',
  groq: 'llama-3.3-70b-versatile',
  openrouter: 'deepseek/deepseek-chat',
};

function detectProvider(rawProvider: string, apiKey: string): ResolvedProvider {
  if (
    rawProvider === 'deepseek' ||
    rawProvider === 'gemini' ||
    rawProvider === 'openai' ||
    rawProvider === 'groq' ||
    rawProvider === 'openrouter'
  ) {
    return rawProvider;
  }
  if (apiKey.startsWith('AIza')) return 'gemini';
  if (apiKey.startsWith('gsk_')) return 'groq';
  if (apiKey.startsWith('sk-or-')) return 'openrouter';
  if (apiKey.startsWith('sk-proj-')) return 'openai';
  return 'deepseek';
}

function sanitizeHistory(raw: unknown): Array<{ role: 'user' | 'assistant'; content: string }> {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is { role: 'user' | 'assistant'; content: string } =>
        Boolean(item) &&
        typeof item === 'object' &&
        ((item as { role?: unknown }).role === 'user' ||
          (item as { role?: unknown }).role === 'assistant') &&
        typeof (item as { content?: unknown }).content === 'string'
    )
    .slice(-10)
    .map((t) => ({ role: t.role, content: t.content.trim().slice(0, 1000) }))
    .filter((t) => t.content.length > 0);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Multi-provider AI Study Coach (DeepSeek, Gemini, OpenAI, Groq, OpenRouter)
  app.post('/api/ai-coach', async (req, res) => {
    try {
      const body = req.body || {};
      const suppliedKey = typeof body.userApiKey === 'string' ? body.userApiKey.trim() : '';
      const requestedProvider =
        typeof body.provider === 'string' ? body.provider.trim().toLowerCase() : 'auto';
      const requestedModel = typeof body.model === 'string' ? body.model.trim() : '';
      const message = typeof body.message === 'string' ? body.message.trim() : '';
      const contextType = typeof body.contextType === 'string' ? body.contextType : '';
      const questionData = body.questionData;

      let apiKey = suppliedKey;
      let provider: ResolvedProvider = detectProvider(requestedProvider, apiKey);

      if (!apiKey) {
        if (
          (requestedProvider === 'deepseek' || requestedProvider === 'auto') &&
          process.env.DEEPSEEK_API_KEY
        ) {
          apiKey = process.env.DEEPSEEK_API_KEY.trim();
          provider = 'deepseek';
        } else if (
          (requestedProvider === 'gemini' || requestedProvider === 'auto') &&
          process.env.GEMINI_API_KEY
        ) {
          apiKey = process.env.GEMINI_API_KEY.trim();
          provider = 'gemini';
        }
      }

      if (!apiKey) {
        return res.status(400).json({
          success: false,
          error:
            'API anahtarı bulunamadı. Lütfen Ayarlar bölümünden DeepSeek, Gemini, OpenAI, Groq veya OpenRouter anahtarınızı girin.',
        });
      }

      if (apiKey.length < 16 || apiKey.length > 260) {
        return res.status(400).json({
          success: false,
          error: 'Girilen API anahtarı biçimi geçersiz görünüyor. Lütfen kontrol edin.',
        });
      }

      const model =
        requestedModel && MODEL_PATTERN.test(requestedModel)
          ? requestedModel
          : DEFAULT_MODELS[provider];

      const systemInstruction =
        'Sen uzman bir YKS (TYT ve AYT) koçu ve eğitmenisin. Öğrencilere Türkçe, Edebiyat, Tarih, Coğrafya, Felsefe Grubu, Din Kültürü, Matematik, Fizik, Kimya ve Biyoloji derslerinde rehberlik ediyor, net artırma stratejileri sunuyor ve soruları adım adım açıklıyorsun. Türkçe, net ve pedagojik bir üslup kullan.';

      const history = sanitizeHistory(body.history);
      let userPrompt = message.slice(0, MAX_PROMPT_LENGTH);

      if (contextType === 'explain_question' && questionData && typeof questionData === 'object') {
        const subject = typeof questionData.subject === 'string' ? questionData.subject : 'YKS';
        const qText = typeof questionData.text === 'string' ? questionData.text : '';
        const qOptions = Array.isArray(questionData.options)
          ? questionData.options.filter((o: unknown): o is string => typeof o === 'string').join('\n')
          : '';
        const letter =
          typeof questionData.correctAnswer === 'number' &&
          questionData.correctAnswer >= 0 &&
          questionData.correctAnswer <= 4
            ? ['A', 'B', 'C', 'D', 'E'][questionData.correctAnswer]
            : String(questionData.correctAnswer ?? '');

        userPrompt = `Şu YKS sorusunu ÖSYM formatında adım adım çözüp açıklar mısın?\n\nDers: ${subject}\nSoru: ${qText}\nSeçenekler:\n${qOptions}\nDoğru Cevap: ${letter}\n\nLütfen neden bu cevabın doğru olduğunu ve çelendiricilerin neden yanlış olduğunu açıkla.`.slice(
          0,
          MAX_PROMPT_LENGTH
        );
      } else if (contextType === 'study_plan') {
        userPrompt = `Öğrencinin durumu: ${message.slice(0, 1500)}. Lütfen bu duruma özel haftalık bir YKS çalışma planı ve net koçluğu tavsiyesi ver.`;
      }

      if (!userPrompt) {
        return res.status(400).json({
          success: false,
          error: 'Lütfen bir soru veya mesaj yazın.',
        });
      }

      if (provider === 'gemini') {
        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
        });

        const historyPrefix =
          history.length > 0 && contextType !== 'explain_question'
            ? `Önceki sohbet bağlamı:\n${history
                .map((t) => `${t.role === 'user' ? 'Öğrenci' : 'Koç'}: ${t.content}`)
                .join('\n\n')}\n\nÖğrencinin yeni mesajı:\n`
            : '';

        const interaction = await ai.interactions.create({
          model,
          input: `${historyPrefix}${userPrompt}`.slice(0, MAX_PROMPT_LENGTH),
          system_instruction: systemInstruction,
          store: false,
        });

        return res.json({
          success: true,
          provider,
          model,
          response: interaction.output_text || 'Yanıt oluşturulamadı.',
        });
      }

      const endpoint = OPENAI_COMPAT_ENDPOINTS[provider];
      const messagesPayload: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
        { role: 'system', content: systemInstruction },
        ...(contextType === 'explain_question' ? [] : history),
        { role: 'user', content: userPrompt },
      ];

      const requestBody: Record<string, unknown> = {
        model,
        messages: messagesPayload,
        stream: false,
      };
      if (!(provider === 'deepseek' && model === 'deepseek-reasoner')) {
        requestBody.temperature = 0.5;
      }

      const upstream = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(requestBody),
        signal: AbortSignal.timeout(45000),
      });

      if (!upstream.ok) {
        const status = upstream.status;
        const errMsg =
          status === 401 || status === 403
            ? `${provider.toUpperCase()} API anahtarınız doğrulanamadı veya yetkisiz.`
            : status === 402
            ? `${provider.toUpperCase()} hesabınızda yeterli kredi/bakiye bulunmuyor.`
            : status === 429
            ? `${provider.toUpperCase()} API kota/hız sınırına ulaşıldı. Lütfen biraz sonra tekrar deneyin.`
            : `${provider.toUpperCase()} modeline erişilemedi (HTTP ${status}). Model adını ve anahtarınızı kontrol edin.`;
        return res.status(status >= 400 && status < 500 ? status : 502).json({
          success: false,
          error: errMsg,
        });
      }

      const data = (await upstream.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const reply = data?.choices?.[0]?.message?.content?.trim();

      return res.json({
        success: true,
        provider,
        model,
        response: reply || 'Yanıt oluşturulamadı.',
      });
    } catch (error: any) {
      const status = error?.status;
      const errMsg =
        status === 400 || status === 401 || status === 403
          ? 'API anahtarınız doğrulanamadı. Lütfen Ayarlar bölümünden anahtarınızı ve seçili modeli kontrol edin.'
          : status === 429
          ? 'API kota sınırına ulaşıldı. Lütfen daha sonra tekrar deneyin.'
          : 'Yapay zeka koçu şu an yanıt veremiyor. Lütfen API anahtarınızı kontrol edin.';
      res.status(500).json({
        success: false,
        error: errMsg,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = process.env.PORT || 3000;
  app.listen(Number(port), '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${port}`);
  });
}

startServer();
