import { useRef, useState } from 'react';
import {
  Loader2,
  Mic,
  RefreshCw,
  Sparkles,
  Square,
  Volume2,
  Wand2,
} from 'lucide-react';
import { CURATED_SPEAKING_TOPICS } from '../data/curatedContent';
import type { SpeakingEvaluation, SpeakingTopic } from '../types';
import { formatArabic, playArabicAudio } from '../utils/arabic';

interface SpeakingModuleProps {
  showHarakat: boolean;
  onNotify: (text: string, variant?: 'success' | 'error' | 'info') => void;
  onAwardPoints: (points: number, countExercise?: boolean) => void;
}

export default function SpeakingModule({
  showHarakat,
  onNotify,
  onAwardPoints,
}: SpeakingModuleProps) {
  const [topicIdx, setTopicIdx] = useState(0);
  const [customTopic, setCustomTopic] = useState<SpeakingTopic | null>(null);
  const [userText, setUserText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [generatingTopic, setGeneratingTopic] = useState(false);
  const [evaluation, setEvaluation] = useState<SpeakingEvaluation | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  const topic = customTopic ?? CURATED_SPEAKING_TOPICS[topicIdx];

  const handleNextTopic = () => {
    setCustomTopic(null);
    setTopicIdx((prev) => (prev + 1) % CURATED_SPEAKING_TOPICS.length);
    setEvaluation(null);
    setUserText('');
  };

  const handleGenerateTopic = async () => {
    setGeneratingTopic(true);
    try {
      const res = await fetch('/api/speaking/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Mavzu yaratib boʻlmadi.');
      }
      setCustomTopic(data as SpeakingTopic);
      setEvaluation(null);
      setUserText('');
      onNotify('Yangi Speaking mavzusi yaratildi.', 'success');
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Mavzu yaratishda xatolik.',
        'error'
      );
    } finally {
      setGeneratingTopic(false);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const startRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      onNotify(
        'Brauzeringiz mikrofon yozuvini qoʻllab-quvvatlamaydi. Javobni matn shaklida yozishingiz mumkin.',
        'error'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : 'audio/mp4';
      const recorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(chunksRef.current, { type: mimeType });
        if (blob.size < 400) {
          onNotify('Ovoz juda qisqa boʻldi, qayta urinib koʻring.', 'info');
          return;
        }

        setTranscribing(true);
        try {
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const res = typeof reader.result === 'string' ? reader.result : '';
              const b64 = res.split(',')[1] || '';
              resolve(b64);
            };
            reader.onerror = () => reject(new Error('Audio oʻqilmadi.'));
            reader.readAsDataURL(blob);
          });

          const res = await fetch('/api/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ audioBase64: base64, mimeType }),
          });
          const data = await res.json();
          if (!res.ok) {
            throw new Error(data.error || 'Ovozni matnga oʻgirib boʻlmadi.');
          }
          if (data.text) {
            setUserText((prev) => (prev ? `${prev} ${data.text}` : data.text));
            onNotify('Ovoz muvaffaqiyatli matnga oʻgirildi.', 'success');
          } else {
            onNotify('Nutq aniqlanmadi. Matnni qoʻlda kiritishingiz mumkin.', 'info');
          }
        } catch (err) {
          onNotify(
            err instanceof Error ? err.message : 'Transkripsiya xatoligi.',
            'error'
          );
        } finally {
          setTranscribing(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      onNotify(
        'Mikrofonga ruxsat berilmadi. Brauzer sozlamasini tekshiring yoki javobni yozing.',
        'error'
      );
    }
  };

  const handleEvaluate = async () => {
    if (!userText.trim()) {
      onNotify('Iltimos, avval arabcha gapiring yoki javob yozing.', 'info');
      return;
    }

    setEvaluating(true);
    try {
      const res = await fetch('/api/speaking/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topic.title,
          promptAr: topic.promptAr,
          userText,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Baholash amalga oshmadi.');
      }

      setEvaluation(data as SpeakingEvaluation);
      onAwardPoints(15, true);
      onNotify('Nutqingiz AI ustoz tomonidan baholandi (+15 ball).', 'success');
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Baholashda xatolik yuz berdi.',
        'error'
      );
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Prompt Card */}
      <section className="lg:col-span-5 bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-stone-100">
          <span className="text-xs font-semibold text-amber-900">
            IELTS Speaking Card
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={generatingTopic}
              onClick={handleGenerateTopic}
              className="text-xs text-amber-800 hover:text-amber-950 font-semibold flex items-center gap-1 whitespace-nowrap"
            >
              {generatingTopic ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Wand2 className="w-3.5 h-3.5" />
              )}
              <span>AI Mavzu</span>
            </button>
            <button
              type="button"
              onClick={handleNextTopic}
              className="text-xs text-emerald-800 hover:text-emerald-950 font-semibold flex items-center gap-1 whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Boshqa mavzu</span>
            </button>
          </div>
        </div>

        <div>
          <h2 className="text-lg font-bold text-stone-900">{topic.title}</h2>
          <p
            dir="rtl"
            className="arabic-text text-xl font-bold text-emerald-950 bg-stone-50 p-4 rounded-xl border border-stone-200 mt-3 text-right"
          >
            {formatArabic(topic.promptAr, showHarakat)}
          </p>
          <p className="text-sm text-stone-600 mt-2.5">{topic.promptUz}</p>
        </div>

        <div className="bg-stone-50 rounded-xl p-4 border border-stone-200">
          <h3 className="text-xs font-semibold text-stone-500 mb-3">
            Foydali tayanch iboralar (tinglash uchun bosing)
          </h3>
          <ul className="space-y-2.5">
            {topic.hints.map((hint, idx) => (
              <li key={idx}>
                <button
                  type="button"
                  onClick={() => playArabicAudio(hint.ar)}
                  className="w-full text-left flex flex-col gap-0.5 hover:bg-white p-2 rounded-lg transition-colors"
                >
                  <span
                    dir="rtl"
                    className="arabic-text text-base font-semibold text-emerald-950 text-right w-full"
                  >
                    {formatArabic(hint.ar, showHarakat)}
                  </span>
                  <span className="text-xs text-stone-600">{hint.uz}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={() => playArabicAudio(topic.sampleAr)}
          className="w-full py-2.5 px-4 bg-stone-100 hover:bg-stone-200 text-emerald-950 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
        >
          <Volume2 className="w-4 h-4 text-amber-700" />
          <span>Namuna javobni arab tilida tinglash</span>
        </button>
      </section>

      {/* Right: Recorder & Evaluation */}
      <section className="lg:col-span-7 bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="text-lg font-bold text-emerald-950">Javobingizni Yozib Oling</h2>
          <p className="text-sm text-stone-500 mt-0.5">
            Mikrofonni bosib arab tilida gapiring yoki matn shaklida kiriting.
          </p>
        </div>

        <div className="flex flex-col items-center justify-center bg-stone-50 border border-stone-200 rounded-2xl p-6">
          <button
            type="button"
            disabled={transcribing}
            onClick={isRecording ? stopRecording : startRecording}
            className={`w-16 h-16 rounded-full flex items-center justify-center transition-colors shadow-sm ${
              isRecording
                ? 'bg-rose-600 hover:bg-rose-700 text-white'
                : 'bg-emerald-900 hover:bg-emerald-800 text-white'
            }`}
            aria-label={isRecording ? 'Yozuvni toʻxtatish' : 'Mikrofonni yoqish'}
          >
            {transcribing ? (
              <Loader2 className="w-6 h-6 animate-spin" />
            ) : isRecording ? (
              <Square className="w-6 h-6 fill-current" />
            ) : (
              <Mic className="w-7 h-7" />
            )}
          </button>

          <p className="text-xs font-medium text-stone-600 mt-3 flex items-center gap-2">
            {isRecording && (
              <span className="w-2 h-2 rounded-full bg-rose-600 animate-pulse" />
            )}
            <span>
              {transcribing
                ? 'Nutq arabcha matnga oʻgirilmoqda...'
                : isRecording
                  ? 'Yozib olinmoqda... Toʻxtatish uchun bosing'
                  : 'Gapirish uchun mikrofonni bosing'}
            </span>
          </p>
        </div>

        <div>
          <label
            htmlFor="speaking-response-input"
            className="block text-xs font-semibold text-stone-500 mb-1.5"
          >
            Sizning nutqingiz matni (tahrirlash mumkin)
          </label>
          <textarea
            id="speaking-response-input"
            rows={4}
            dir="rtl"
            value={userText}
            onChange={(e) => setUserText(e.target.value)}
            placeholder="...تَحَدَّثْ بِالْعَرَبِيَّةِ أَوِ اكْتُبْ إِجَابَتَكَ هُنَا"
            className="arabic-text w-full rounded-xl border border-stone-200 p-4 text-xl text-right focus:outline-none focus:ring-2 focus:ring-emerald-700 bg-white"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            disabled={evaluating}
            onClick={handleEvaluate}
            className="bg-emerald-900 hover:bg-emerald-800 disabled:opacity-60 text-white px-6 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            {evaluating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4 text-amber-400" />
            )}
            <span>{evaluating ? 'Baholanmoqda...' : 'AI Orqali Baholash'}</span>
          </button>
        </div>

        {/* AI Evaluation Output */}
        {evaluation && (
          <div className="pt-5 border-t border-stone-200 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-bold text-emerald-950">AI Ustoz Xulosasi</h3>
              <div className="text-sm font-bold text-emerald-900 tabular-nums">
                Baho: {evaluation.score} / 10 · {evaluation.cefrLevel}
              </div>
            </div>

            <div className="bg-stone-50 rounded-xl p-4 border border-stone-200 space-y-3 text-sm text-stone-800">
              <p>
                <span className="font-semibold text-stone-900">Ravonlik: </span>
                {evaluation.fluencyNote}
              </p>
              <p>
                <span className="font-semibold text-stone-900">Grammatika: </span>
                {evaluation.grammarNote}
              </p>
              <p>
                <span className="font-semibold text-stone-900">Lugʻat boyligi: </span>
                {evaluation.vocabularyNote}
              </p>
            </div>

            <div className="bg-emerald-50/70 rounded-xl p-4 border border-emerald-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-emerald-900">
                  Mukammallashtirilgan arabcha variant
                </span>
                <button
                  type="button"
                  onClick={() => playArabicAudio(evaluation.correctedArabic)}
                  className="text-xs font-semibold text-emerald-900 hover:text-emerald-700 flex items-center gap-1"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Tinglash</span>
                </button>
              </div>
              <p
                dir="rtl"
                className="arabic-text text-xl font-semibold text-emerald-950 text-right"
              >
                {formatArabic(evaluation.correctedArabic, showHarakat)}
              </p>
            </div>

            {evaluation.tips.length > 0 && (
              <ul className="list-disc list-inside text-xs text-stone-600 space-y-1">
                {evaluation.tips.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
