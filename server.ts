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

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // API Route: AI Study Coach & Question Explainer (strictly BYOK — user supplies their own Gemini API key)
  app.post('/api/ai-coach', async (req, res) => {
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
            'Bu platform paylaşımlı API anahtarı kullanmaz. Lütfen Ayarlar bölümünden kendi Gemini API anahtarınızı girin.',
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
        'Sen uzman bir YKS (TYT ve AYT) koçu ve eğitmenisin. Öğrencilere Türkçe, Edebiyat, Tarih, Coğrafya, Felsefe Grubu, Din Kültürü, Matematik, Fizik, Kimya ve Biyoloji derslerinde rehberlik ediyor, net artırma stratejileri sunuyor ve soruları adım adım açıklıyorsun. Türkçe, net ve pedagogik bir üslup kullan.';

      let prompt = message.slice(0, MAX_PROMPT_LENGTH);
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

        prompt = `Şu YKS sorusunu ÖSYM formatında adım adım çözüp açıklar mısın?\n\nDers: ${subject}\nSoru: ${qText}\nSeçenekler:\n${qOptions}\nDoğru Cevap: ${letter}\n\nLütfen neden bu cevabın doğru olduğunu ve çelendiricilerin neden yanlış olduğunu açıkla.`.slice(
          0,
          MAX_PROMPT_LENGTH
        );
      } else if (contextType === 'study_plan') {
        prompt = `Öğrencinin durumu: ${message.slice(0, 1500)}. Lütfen bu duruma özel haftalık bir YKS çalışma planı ve net koçluğu tavsiyesi ver.`;
      }

      // Önceki konuşmayı ekle; aksi halde koç takip sorularını anlayamaz.
      if (!contextType && prompt && Array.isArray(body.history)) {
        const history = body.history
          .slice(-6)
          .filter((m: any) => m && typeof m.content === 'string')
          .map((m: any) => `${m.role === 'assistant' ? 'Koç' : 'Öğrenci'}: ${m.content.slice(0, 1000)}`)
          .join('\n');
        if (history) {
          prompt = `Önceki konuşma:\n${history.slice(-6000)}\n\nÖğrencinin yeni mesajı: ${prompt}`;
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

      res.json({ success: true, response: interaction.output_text || 'Yanıt oluşturulamadı.' });
    } catch (error: any) {
      const status = error?.status;
      const errMsg =
        status === 400 || status === 403
          ? 'Gemini API anahtarınız doğrulanamadı. Lütfen Ayarlar bölümünden anahtarınızı kontrol edin.'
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
