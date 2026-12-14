import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '15mb' }));

const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY muhit oʻzgaruvchisi sozlanmagan.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

const getTtsClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY muhit oʻzgaruvchisi sozlanmagan.');
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

function sendApiError(res: Response, err: unknown, fallbackMessage: string) {
  console.error('[Al-Bayan API Error]:', err);
  const message = err instanceof Error ? err.message : fallbackMessage;
  const status = message.includes('GEMINI_API_KEY') ? 503 : 500;
  res.status(status).json({ error: message || fallbackMessage });
}

// 1. Smart Translator & Nahv-Sarf Analyzer
app.post('/api/translate', async (req: Request, res: Response) => {
  try {
    const { text, direction } = req.body as { text?: string; direction?: string };
    if (!text || !text.trim()) {
      res.status(400).json({ error: 'Matn kiritilmadi.' });
      return;
    }

    const ai = getAiClient();
    const dirInstruction =
      direction === 'uz-ar'
        ? "Manba tili o'zbekcha. Uni mukammal adabiy arab tiliga (Fusha) to'liq harakatlari (tashkeel) bilan tarjima qiling."
        : direction === 'ar-uz'
          ? "Manba tili arabcha. Uni tabiiy va ravon o'zbek tiliga tarjima qiling, arabcha matnni esa to'liq harakatlari bilan qaytaring."
          : "Tilni avtomatik aniqlang (o'zbekcha yoki arabcha). Agar o'zbekcha bo'lsa adabiy arab tiliga, arabcha bo'lsa o'zbek tiliga tarjima qiling. Arabcha qismda albatta to'liq harakatlar (fatha, kasra, damma, sukun, shadda) bo'lsin.";

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Quyidagi matnni tarjima qiling va har bir so'z uchun sarf-nahv tahlilini bering:\n\n"${text.trim()}"`,
      config: {
        systemInstruction: `Siz arab va o'zbek tillari bo'yicha yetuk tilshunos ustozsiz (Al-Bayan AI). ${dirInstruction}
Barcha izohlar, so'z turkumlari va grammatik qoidalar sof o'zbek tilida (lotin alifbosida) bo'lsin.
Transliteratsiya (o'qilishi) o'zbek foydalanuvchisi oson o'qiy oladigan lotin harflarida yozilsin (masalan: al-ʻilmu nūrun).
Har bir so'z uchun 3 harfli arabcha o'zak (ildiz) va so'z turkumini (Masalan: Ism (ot), Fe'l (moziy/muzore'), Harf (predlog)) ko'rsating.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            detectedSource: { type: Type.STRING, description: "'uz' or 'ar'" },
            arabicWithHarakat: { type: Type.STRING },
            transliteration: { type: Type.STRING },
            uzbekTranslation: { type: Type.STRING },
            words: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  arabic: { type: Type.STRING },
                  transliteration: { type: Type.STRING },
                  uzbek: { type: Type.STRING },
                  partOfSpeech: { type: Type.STRING },
                  root: { type: Type.STRING },
                },
                required: ['arabic', 'transliteration', 'uzbek', 'partOfSpeech', 'root'],
              },
            },
            grammarNotes: { type: Type.STRING },
          },
          required: [
            'detectedSource',
            'arabicWithHarakat',
            'transliteration',
            'uzbekTranslation',
            'words',
            'grammarNotes',
          ],
        },
      },
    });

    const json = JSON.parse((response.text ?? '{}').trim());
    res.json(json);
  } catch (err) {
    sendApiError(res, err, 'Tarjima jarayonida xatolik yuz berdi.');
  }
});

// 2. Single Word Explanation (Reading Interactive Word Helper)
app.post('/api/word/explain', async (req: Request, res: Response) => {
  try {
    const { word, context } = req.body as { word?: string; context?: string };
    if (!word || !word.trim()) {
      res.status(400).json({ error: 'Soʻz tanlanmadi.' });
      return;
    }

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Arabcha so'z: "${word.trim()}"${context ? `\nKontekst: "${context}"` : ''}`,
      config: {
        systemInstruction:
          "Siz arab tili muallimisiz. Berilgan arabcha so'zni o'zbek tilida qisqa va aniq tahlil qiling: to'liq harakatli shakli, o'qilishi, kontekstdagi o'zbekcha ma'nosi, ildizi (3 harf), so'z turkumi va qisqa grammatik izohi.",
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            wordWithHarakat: { type: Type.STRING },
            transliteration: { type: Type.STRING },
            uzbekMeaning: { type: Type.STRING },
            root: { type: Type.STRING },
            partOfSpeech: { type: Type.STRING },
            grammarNote: { type: Type.STRING },
          },
          required: ['wordWithHarakat', 'transliteration', 'uzbekMeaning', 'root', 'partOfSpeech', 'grammarNote'],
        },
      },
    });

    res.json(JSON.parse((response.text ?? '{}').trim()));
  } catch (err) {
    sendApiError(res, err, 'Soʻzni tahlil qilishda xatolik yuz berdi.');
  }
});

// 3. Generate AI Reading Passage + IELTS Questions
app.post('/api/reading/generate', async (req: Request, res: Response) => {
  try {
    const { level, topic } = req.body as { level?: string; topic?: string };
    const levelDesc =
      level === 'advanced'
        ? "C1 / IELTS Akademik daraja (murakkab ilmiy, madaniy yoki ijtimoiy mavzu, boy lug'at, 5-6 ta uzunroq gap)"
        : level === 'intermediate'
          ? "B1-B2 O'rta daraja (kundalik va ta'limiy mavzu, 5 ta gap)"
          : "A1-A2 Boshlang'ich daraja (sodda, tushunarli gaplar, 4-5 ta qisqa gap)";

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Daraja: ${levelDesc}.${topic ? ` Mavzu: ${topic}.` : ' Qiziqarli va foydali mavzu tanlang.'}
Yangi arabcha o'qish matni, o'zbekcha tarjimasi, 5 ta muhim lug'at va 3 ta IELTS uslubidagi tushunish testini yarating.`,
      config: {
        systemInstruction:
          "Siz Arab tili CEFR va IELTS o'quv materiallari tuzuvchisiz. Arabcha matn va sarlavhada albatta to'liq harakatlar (tashkeel) qo'yilgan bo'lsin. Savollar va javob variantlari hamda izohlar o'zbek tilida (lotin yozuvida) bo'lsin. Har bir savolda aniq 3 ta variant bo'lsin.",
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            titleUz: { type: Type.STRING },
            titleAr: { type: Type.STRING },
            levelLabel: { type: Type.STRING },
            arabic: { type: Type.STRING },
            uzbek: { type: Type.STRING },
            vocabulary: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  ar: { type: Type.STRING },
                  translit: { type: Type.STRING },
                  uz: { type: Type.STRING },
                },
                required: ['ar', 'translit', 'uz'],
              },
            },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                },
                required: ['question', 'options', 'correctIndex', 'explanation'],
              },
            },
          },
          required: ['titleUz', 'titleAr', 'levelLabel', 'arabic', 'uzbek', 'vocabulary', 'questions'],
        },
      },
    });

    res.json(JSON.parse((response.text ?? '{}').trim()));
  } catch (err) {
    sendApiError(res, err, 'Yangi oʻqish matni yaratishda xatolik yuz berdi.');
  }
});

// 4. Generate AI Listening Exercise
app.post('/api/listening/generate', async (req: Request, res: Response) => {
  try {
    const { level } = req.body as { level?: string };
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Tinglab tushunish (Listening) mashqi uchun ${level || 'B1-B2'} darajasida tabiiy arabcha matn (dialog yoki qisqa audio-reportaj, 4-5 ta gap) va 3 ta test savolini yarating.`,
      config: {
        systemInstruction:
          "Arabcha matn to'liq harakatlar bilan, ravon va eshitishga qulay adabiy arab tilida bo'lsin. Sarlavha, tarjima, savollar, 3 tadan variant va izohlar sof o'zbek tilida bo'lsin.",
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            levelLabel: { type: Type.STRING },
            arabic: { type: Type.STRING },
            uzbek: { type: Type.STRING },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                },
                required: ['question', 'options', 'correctIndex', 'explanation'],
              },
            },
          },
          required: ['title', 'levelLabel', 'arabic', 'uzbek', 'questions'],
        },
      },
    });

    res.json(JSON.parse((response.text ?? '{}').trim()));
  } catch (err) {
    sendApiError(res, err, 'Yangi tinglash mashqini yaratishda xatolik yuz berdi.');
  }
});

// 5. Generate Speaking Topic
app.post('/api/speaking/generate', async (_req: Request, res: Response) => {
  try {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: 'IELTS / CEFR arabcha gapirish (Speaking) uchun yangi, hayotiy va qiziqarli mavzu yarating.',
      config: {
        systemInstruction:
          "Mavzu sarlavhasi va izohi o'zbek tilida, savol va namuna javob esa to'liq harakatli adabiy arab tilida bo'lsin. 4 ta foydali tayanch ibora (arabcha va o'zbekcha) qo'shing.",
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            promptAr: { type: Type.STRING },
            promptUz: { type: Type.STRING },
            hints: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  ar: { type: Type.STRING },
                  uz: { type: Type.STRING },
                },
                required: ['ar', 'uz'],
              },
            },
            sampleAr: { type: Type.STRING },
          },
          required: ['title', 'promptAr', 'promptUz', 'hints', 'sampleAr'],
        },
      },
    });

    res.json(JSON.parse((response.text ?? '{}').trim()));
  } catch (err) {
    sendApiError(res, err, 'Speaking mavzusi yaratishda xatolik yuz berdi.');
  }
});

// 6. Evaluate Speaking Response
app.post('/api/speaking/evaluate', async (req: Request, res: Response) => {
  try {
    const { topic, promptAr, userText } = req.body as {
      topic?: string;
      promptAr?: string;
      userText?: string;
    };
    if (!userText || !userText.trim()) {
      res.status(400).json({ error: 'Baholash uchun nutq matni boʻsh.' });
      return;
    }

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Mavzu: ${topic}\nSavol: ${promptAr}\nTalaba javobi: "${userText.trim()}"`,
      config: {
        systemInstruction:
          "Siz IELTS arab tili imtihonchisisiz. Talabaning arabcha javobini ravonlik, grammatika (nahv-sarf) va lug'at boyligi bo'yicha 10 ballik tizimda baholang. Barcha tahlil va maslahatlar o'zbek tilida, tuzatilgan (mukammal) arabcha javob esa to'liq harakatlar bilan bo'lsin.",
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            cefrLevel: { type: Type.STRING },
            fluencyNote: { type: Type.STRING },
            grammarNote: { type: Type.STRING },
            vocabularyNote: { type: Type.STRING },
            correctedArabic: { type: Type.STRING },
            tips: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['score', 'cefrLevel', 'fluencyNote', 'grammarNote', 'vocabularyNote', 'correctedArabic', 'tips'],
        },
      },
    });

    res.json(JSON.parse((response.text ?? '{}').trim()));
  } catch (err) {
    sendApiError(res, err, 'Nutqni baholashda xatolik yuz berdi.');
  }
});

// 7. Generate Writing Task
app.post('/api/writing/generate', async (req: Request, res: Response) => {
  try {
    const { taskType } = req.body as { taskType?: 'task1' | 'task2' };
    const ai = getAiClient();
    const typeDesc =
      taskType === 'task1'
        ? "Task 1 (A2-B1): Kundalik hayot, xat yozish yoki qisqa rasmiy murojaat (kamida 40 so'z)."
        : "Task 2 (B2-C1): IELTS Akademik uslubidagi mulohaza inshosi (kamida 70 so'z).";

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `${typeDesc} Yangi yozish topshirig'i yarating.`,
      config: {
        systemInstruction:
          "Topshiriq sarlavhasi, o'zbekcha izohi va 3 qadamli yozish rejasi o'zbek tilida, topshiriqning arabcha savoli to'liq harakatlar bilan bo'lsin.",
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            taskLabel: { type: Type.STRING },
            promptAr: { type: Type.STRING },
            promptUz: { type: Type.STRING },
            minWords: { type: Type.INTEGER },
            guideUz: { type: Type.STRING },
          },
          required: ['title', 'taskLabel', 'promptAr', 'promptUz', 'minWords', 'guideUz'],
        },
      },
    });

    res.json(JSON.parse((response.text ?? '{}').trim()));
  } catch (err) {
    sendApiError(res, err, 'Writing topshirigʻi yaratishda xatolik yuz berdi.');
  }
});

// 8. Evaluate Writing Essay
app.post('/api/writing/evaluate', async (req: Request, res: Response) => {
  try {
    const { taskTitle, promptUz, essayText } = req.body as {
      taskTitle?: string;
      promptUz?: string;
      essayText?: string;
    };
    if (!essayText || !essayText.trim()) {
      res.status(400).json({ error: 'Tekshirish uchun insho matnini kiriting.' });
      return;
    }

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Topshiriq: ${taskTitle} (${promptUz})\nTalaba yozgan matn:\n"${essayText.trim()}"`,
      config: {
        systemInstruction:
          "Siz IELTS arab tili yozish (Writing) ekspertisiz. Talabaning arabcha inshosini 4 mezon (grammar, vocabulary, coherence, taskResponse) bo'yicha 0-10 ball oralig'ida baholang. Xatolarni birma-bir ko'rsating (original -> corrected va o'zbekcha izoh). Yakunda barcha harakatlari qo'yilgan mukammal tahrirlangan variantni (improvedArabic) bering. Barcha tushuntirishlar o'zbek tilida bo'lsin.",
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            cefrLevel: { type: Type.STRING },
            rubric: {
              type: Type.OBJECT,
              properties: {
                grammar: { type: Type.NUMBER },
                vocabulary: { type: Type.NUMBER },
                coherence: { type: Type.NUMBER },
                taskResponse: { type: Type.NUMBER },
              },
              required: ['grammar', 'vocabulary', 'coherence', 'taskResponse'],
            },
            summaryUz: { type: Type.STRING },
            corrections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  original: { type: Type.STRING },
                  corrected: { type: Type.STRING },
                  explanationUz: { type: Type.STRING },
                },
                required: ['original', 'corrected', 'explanationUz'],
              },
            },
            improvedArabic: { type: Type.STRING },
          },
          required: ['score', 'cefrLevel', 'rubric', 'summaryUz', 'corrections', 'improvedArabic'],
        },
      },
    });

    res.json(JSON.parse((response.text ?? '{}').trim()));
  } catch (err) {
    sendApiError(res, err, 'Inshoni tekshirishda xatolik yuz berdi.');
  }
});

// 9. Text-to-Speech (Arabic Narration via Gemini TTS)
app.post('/api/tts', async (req: Request, res: Response) => {
  try {
    const { text, voiceName } = req.body as { text?: string; voiceName?: string };
    if (!text || !text.trim()) {
      res.status(400).json({ error: 'Oʻqish uchun matn berilmadi.' });
      return;
    }

    const ttsAi = getTtsClient();
    const response = await ttsAi.models.generateContent({
      model: 'gemini-3.8-flash-lite-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: text.trim(),
              speechMetadata: {
                style: 'Clear, articulate Modern Standard Arabic pronunciation with natural classroom pacing',
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voiceName || 'Charon' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      res.status(502).json({ error: 'Audio generatsiya qilinmadi.' });
      return;
    }

    res.json({ audioBase64: base64Audio, mimeType: 'audio/wav' });
  } catch (err) {
    sendApiError(res, err, 'Audio yaratishda xatolik yuz berdi.');
  }
});

// 10. Audio Transcription (Arabic Speech-to-Text via Gemini Transcribe)
app.post('/api/transcribe', async (req: Request, res: Response) => {
  try {
    const { audioBase64, mimeType } = req.body as { audioBase64?: string; mimeType?: string };
    if (!audioBase64) {
      res.status(400).json({ error: 'Audio maʼlumot yuborilmadi.' });
      return;
    }

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-transcribe',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType || 'audio/webm',
              data: audioBase64,
            },
          },
          {
            text: 'Transcribe the spoken Arabic accurately in Arabic script (Modern Standard Arabic with harakat where clear). Return only the Arabic transcript text.',
          },
        ],
      },
    });

    res.json({ text: (response.text ?? '').trim() });
  } catch (err) {
    sendApiError(res, err, 'Ovozni matnga oʻgirishda xatolik yuz berdi.');
  }
});

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Al-Bayan AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
