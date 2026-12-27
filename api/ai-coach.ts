import { GoogleGenAI } from '@google/genai';

interface VercelReq {
  method?: string;
  body?: {
    message?: unknown;
    history?: unknown;
    contextType?: unknown;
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

const MAX_PROMPT_LENGTH = 4000;

export default async function handler(req: VercelReq, res: VercelRes) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Yalnızca POST isteği desteklenir.' });
  }

  try {
    const body = req.body || {};
    const userApiKey = typeof body.userApiKey === 'string' ? body.userApiKey.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const contextType = typeof body.contextType === 'string' ? body.contextType : '';
    const questionData = body.questionData;

    if (!userApiKey) {
      return res.status(400).json({
        success: false,
        error:
          'Bu platform paylaşımlı API anahtarı kullanmaz. Lütfen Ayarlar bölümünden kendi Gemini API anahtarınızı bağlayın.',
      });
    }

    if (userApiKey.length < 20 || userApiKey.length > 200) {
      return res.status(400).json({
        success: false,
        error: 'Girilen API anahtarı biçimi geçersiz görünüyor. Lütfen kontrol edin.',
      });
    }

    const ai = new GoogleGenAI({
      apiKey: userApiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const systemInstruction =
      'Sen uzman bir YKS (TYT ve AYT) koçu ve eğitmenisin. Türkçe, Edebiyat, Tarih, Coğrafya, Felsefe Grubu, Din Kültürü, Matematik, Fizik, Kimya ve Biyoloji derslerinde net artırma stratejileri sunar, soruları adım adım pedagojik biçimde açıklarsın.';

    let prompt = message.slice(0, MAX_PROMPT_LENGTH);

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

      prompt = `Şu YKS sorusunu adım adım çözüp açıklar mısın?\n\nDers: ${subject}\nSoru: ${qText}\nSeçenekler:\n${qOptions}\nDoğru Cevap: ${letter}\n\nNeden doğru olduğunu ve diğer seçeneklerin neden elendiğini belirt.`.slice(
        0,
        MAX_PROMPT_LENGTH
      );
    } else if (contextType === 'study_plan') {
      prompt = `Öğrencinin durumu: ${message.slice(0, 1500)}. Bu duruma uygun haftalık bir YKS çalışma planı ve net artırma önerisi hazırla.`;
    } else if (Array.isArray(body.history) && body.history.length > 0 && message) {
      const recentTurns = body.history
        .filter(
          (item): item is { role: string; content: string } =>
            Boolean(item) &&
            typeof item === 'object' &&
            typeof (item as { role?: unknown }).role === 'string' &&
            typeof (item as { content?: unknown }).content === 'string' &&
            ((item as { role: string }).role === 'user' ||
              (item as { role: string }).role === 'assistant')
        )
        .slice(-10)
        .map((t) => `${t.role === 'user' ? 'Öğrenci' : 'Koç'}: ${t.content.trim().slice(0, 800)}`)
        .join('\n\n');
      if (recentTurns) {
        prompt = `Önceki sohbet bağlamı:\n${recentTurns}\n\nÖğrencinin yeni mesajı:\n${message.slice(0, 1200)}`.slice(
          0,
          MAX_PROMPT_LENGTH
        );
      }
    }

    if (!prompt) {
      return res.status(400).json({
        success: false,
        error: 'Lütfen bir soru veya mesaj yazın.',
      });
    }

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction: systemInstruction,
      store: false,
    });

    return res.status(200).json({
      success: true,
      response: interaction.output_text || 'Yanıt oluşturulamadı.',
    });
  } catch (error: any) {
    const errMsg =
      error?.status === 400 || error?.status === 403
        ? 'Gemini API anahtarınız doğrulanamadı veya yetkisiz. Lütfen Ayarlar bölümünden anahtarınızı kontrol edin.'
        : error?.status === 429
        ? 'Gemini API kota sınırına ulaşıldı. Lütfen daha sonra tekrar deneyin.'
        : 'Yapay zeka koçu şu an yanıt veremiyor. Lütfen tekrar deneyin.';
    return res.status(500).json({ success: false, error: errMsg });
  }
}
