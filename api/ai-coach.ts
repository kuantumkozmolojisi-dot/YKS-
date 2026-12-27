import { GoogleGenAI } from '@google/genai';

interface VercelReq {
  method?: string;
  body?: {
    message?: unknown;
    history?: unknown;
    contextType?: unknown;
    provider?: unknown;
    model?: unknown;
    questionData?: {
      subject?: unknown;
      text?: unknown;
      options?: unknown;
      correctAnswer?: unknown;
    };
    userApiKey?: unknown;
  };
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (data: unknown) => void;
}

type ResolvedProvider = 'deepseek' | 'gemini' | 'openai' | 'groq' | 'openrouter';

const MAX_PROMPT_LENGTH = 4000;
const MODEL_PATTERN = /^[a-zA-Z0-9._:/-]{2,80}$/;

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

export default async function handler(req: VercelReq, res: VercelRes) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Yalnızca POST isteği desteklenir.' });
  }

  try {
    const body = req.body || {};
    const suppliedKey = typeof body.userApiKey === 'string' ? body.userApiKey.trim() : '';
    const requestedProvider = typeof body.provider === 'string' ? body.provider.trim().toLowerCase() : 'auto';
    const requestedModel = typeof body.model === 'string' ? body.model.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const contextType = typeof body.contextType === 'string' ? body.contextType : '';
    const questionData = body.questionData;

    // Resolve API key: user BYOK key first, then optional server-side DEEPSEEK_API_KEY / GEMINI_API_KEY
    let apiKey = suppliedKey;
    let provider: ResolvedProvider = detectProvider(requestedProvider, apiKey);

    // Sunucu anahtarı yalnızca açıkça izin verilirse paylaşılır; aksi halde herkes sahibin kotasını harcayabilirdi.
    if (!apiKey && process.env.ALLOW_SHARED_AI_KEY === 'true') {
      if ((requestedProvider === 'deepseek' || requestedProvider === 'auto') && process.env.DEEPSEEK_API_KEY) {
        apiKey = process.env.DEEPSEEK_API_KEY.trim();
        provider = 'deepseek';
      } else if ((requestedProvider === 'gemini' || requestedProvider === 'auto') && process.env.GEMINI_API_KEY) {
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
      'Sen uzman bir YKS (TYT ve AYT) koçu ve eğitmenisin. Türkçe, Edebiyat, Tarih, Coğrafya, Felsefe Grubu, Din Kültürü, Matematik, Fizik, Kimya ve Biyoloji derslerinde net artırma stratejileri sunar, soruları adım adım pedagojik biçimde açıklarsın.';

    const history = sanitizeHistory(body.history);
    let userPrompt = message.slice(0, MAX_PROMPT_LENGTH);

    if (contextType === 'explain_question' && questionData) {
      const subject = typeof questionData.subject === 'string' ? questionData.subject : 'YKS';
      const qText = typeof questionData.text === 'string' ? questionData.text : '';
      const qOptions = Array.isArray(questionData.options)
        ? questionData.options.filter((o): o is string => typeof o === 'string').join('\n')
        : '';
      const letter =
        typeof questionData.correctAnswer === 'number' &&
        questionData.correctAnswer >= 0 &&
        questionData.correctAnswer <= 4
          ? ['A', 'B', 'C', 'D', 'E'][questionData.correctAnswer]
          : String(questionData.correctAnswer ?? '');

      userPrompt = `Şu YKS sorusunu adım adım çözüp açıklar mısın?\n\nDers: ${subject}\nSoru: ${qText}\nSeçenekler:\n${qOptions}\nDoğru Cevap: ${letter}\n\nNeden doğru olduğunu ve diğer seçeneklerin neden elendiğini belirt.`.slice(
        0,
        MAX_PROMPT_LENGTH
      );
    } else if (contextType === 'study_plan') {
      userPrompt = `Öğrencinin durumu: ${message.slice(0, 1500)}. Bu duruma uygun haftalık bir YKS çalışma planı ve net artırma önerisi hazırla.`;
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
        input: `${historyPrefix.slice(-6000)}${userPrompt}`,
        system_instruction: systemInstruction,
        store: false,
      });

      return res.status(200).json({
        success: true,
        provider,
        model,
        response: interaction.output_text || 'Yanıt oluşturulamadı.',
      });
    }

    // Strict allowlisted OpenAI-compatible provider call (DeepSeek, OpenAI, Groq, OpenRouter)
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

    return res.status(200).json({
      success: true,
      provider,
      model,
      response: reply || 'Yanıt oluşturulamadı.',
    });
  } catch (error: any) {
    const status = error?.status;
    const errMsg =
      status === 400 || status === 401 || status === 403
        ? 'API anahtarınız doğrulanamadı veya yetkisiz. Lütfen Ayarlar bölümünden anahtarınızı ve seçili modeli kontrol edin.'
        : status === 429
        ? 'API kota sınırına ulaşıldı. Lütfen daha sonra tekrar deneyin.'
        : 'Yapay zeka koçu şu an yanıt veremiyor. Lütfen tekrar deneyin.';
    return res.status(500).json({ success: false, error: errMsg });
  }
}
