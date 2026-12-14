import { useState } from 'react';
import {
  CheckCircle2,
  FileText,
  Headphones,
  Loader2,
  Pause,
  Play,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { CURATED_LISTENINGS } from '../data/curatedContent';
import type { ListeningExercise } from '../types';
import { formatArabic, playArabicAudio, stopArabicAudio } from '../utils/arabic';

interface ListeningModuleProps {
  showHarakat: boolean;
  onNotify: (text: string, variant?: 'success' | 'error' | 'info') => void;
  onAwardPoints: (points: number, countExercise?: boolean) => void;
}

export default function ListeningModule({
  showHarakat,
  onNotify,
  onAwardPoints,
}: ListeningModuleProps) {
  const [exercises, setExercises] = useState<ListeningExercise[]>(CURATED_LISTENINGS);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [speed, setSpeed] = useState<number>(1.0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [generating, setGenerating] = useState(false);

  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);

  const current = exercises[selectedIndex];

  const handleSelectExercise = (idx: number) => {
    stopArabicAudio();
    setIsPlaying(false);
    setAudioLoading(false);
    setSelectedIndex(idx);
    setAnswers({});
    setChecked(false);
    setShowTranscript(false);
  };

  const handleTogglePlay = async () => {
    if (isPlaying) {
      stopArabicAudio();
      setIsPlaying(false);
      return;
    }

    setAudioLoading(true);
    await playArabicAudio(current.arabic, {
      rate: speed,
      onStart: () => {
        setAudioLoading(false);
        setIsPlaying(true);
      },
      onEnd: () => {
        setAudioLoading(false);
        setIsPlaying(false);
      },
      onError: (msg) => {
        setAudioLoading(false);
        setIsPlaying(false);
        onNotify(msg, 'error');
      },
    });
  };

  const handleGenerateExercise = async () => {
    stopArabicAudio();
    setIsPlaying(false);
    setGenerating(true);
    try {
      const res = await fetch('/api/listening/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ level: 'B1-B2' }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Yangi tinglash mashqi yaratilmadi.');
      }
      const next = [...exercises, data as ListeningExercise];
      setExercises(next);
      setSelectedIndex(next.length - 1);
      setAnswers({});
      setChecked(false);
      setShowTranscript(false);
      onNotify('Yangi audio mashq qoʻshildi.', 'success');
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Audio mashq yaratishda xatolik.',
        'error'
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleCheck = () => {
    if (Object.keys(answers).length < current.questions.length) {
      onNotify('Iltimos, barcha savollarga javob belgilang.', 'info');
      return;
    }
    if (!checked) {
      const correctCount = current.questions.reduce(
        (acc, q, idx) => (answers[idx] === q.correctIndex ? acc + 1 : acc),
        0
      );
      onAwardPoints(correctCount * 10, true);
      onNotify(
        `Tinglash natijasi: ${correctCount} / ${current.questions.length} (+${correctCount * 10} ball).`,
        'success'
      );
    }
    setChecked(true);
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-7 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-stone-100">
        <div>
          <h2 className="text-xl font-bold text-emerald-950 flex items-center gap-2">
            <Headphones className="w-5 h-5 text-amber-600" />
            <span>Listening — Tinglab Tushunish</span>
          </h2>
          <p className="text-sm text-stone-500 mt-1">
            Audioni tinglang, tezlikni moslang va savollarga javob bering.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Tinglash mashqini tanlash"
            value={selectedIndex}
            onChange={(e) => handleSelectExercise(Number(e.target.value))}
            className="bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2 text-sm font-medium text-stone-800 focus:outline-none focus:ring-2 focus:ring-emerald-700"
          >
            {exercises.map((ex, idx) => (
              <option key={`${ex.title}-${idx}`} value={idx}>
                {idx + 1}-mashq: {ex.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={generating}
            onClick={handleGenerateExercise}
            className="bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            {generating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>{generating ? 'Yaratilmoqda...' : 'Yangi Audio Mashq'}</span>
          </button>
        </div>
      </div>

      {/* Audio Player Card */}
      <div className="bg-emerald-950 text-white rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <button
              type="button"
              disabled={audioLoading}
              onClick={handleTogglePlay}
              className="w-14 h-14 rounded-full bg-amber-500 hover:bg-amber-400 text-emerald-950 flex items-center justify-center transition-colors shrink-0"
              aria-label={isPlaying ? 'Audioni toʻxtatish' : 'Audioni ijro etish'}
            >
              {audioLoading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : isPlaying ? (
                <Pause className="w-6 h-6 fill-current" />
              ) : (
                <Play className="w-6 h-6 fill-current ml-0.5" />
              )}
            </button>

            <div>
              <p className="text-xs font-medium text-amber-300">{current.levelLabel}</p>
              <h3 className="text-lg font-bold mt-0.5">{current.title}</h3>
              <p className="text-xs text-emerald-200 mt-0.5">
                {audioLoading
                  ? 'Audio tayyorlanmoqda...'
                  : isPlaying
                    ? `Ijro etilmoqda (${speed}x)`
                    : 'Tinglash uchun Play tugmasini bosing'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center bg-emerald-900 rounded-xl p-1 border border-emerald-800">
              {[0.75, 1.0, 1.25].map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setSpeed(rate)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                    speed === rate
                      ? 'bg-amber-500 text-emerald-950'
                      : 'text-emerald-200 hover:text-white'
                  }`}
                >
                  {rate.toFixed(2).replace(/\.00$/, '.0')}x
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowTranscript((prev) => !prev)}
              className="bg-emerald-900 hover:bg-emerald-800 text-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 border border-emerald-700 transition-colors whitespace-nowrap"
            >
              <FileText className="w-4 h-4" />
              <span>{showTranscript ? 'Matnni yashirish' : 'Matnni koʻrsatish'}</span>
            </button>
          </div>
        </div>

        {showTranscript && (
          <div className="mt-5 pt-5 border-t border-emerald-800 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-emerald-900/60 p-4 rounded-xl border border-emerald-800">
              <p className="text-xs text-amber-300 font-semibold mb-2">
                Arabcha matn (Transcript)
              </p>
              <p dir="rtl" className="arabic-text text-xl text-white text-right">
                {formatArabic(current.arabic, showHarakat)}
              </p>
            </div>
            <div className="bg-emerald-900/60 p-4 rounded-xl border border-emerald-800">
              <p className="text-xs text-amber-300 font-semibold mb-2">
                Oʻzbekcha tarjimasi
              </p>
              <p className="text-sm text-emerald-100 leading-relaxed">{current.uzbek}</p>
            </div>
          </div>
        )}
      </div>

      {/* Comprehension Questions */}
      <div>
        <h4 className="font-bold text-stone-900 mb-4">
          Eshitganlaringiz asosida savollarga javob bering
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {current.questions.map((q, qIdx) => (
            <div
              key={qIdx}
              className="p-4 rounded-xl border border-stone-200 bg-stone-50/70 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2.5">
                <p className="text-sm font-semibold text-stone-900">
                  {qIdx + 1}. {q.question}
                </p>
                <div className="space-y-1.5">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = answers[qIdx] === optIdx;
                    const isCorrect = q.correctIndex === optIdx;
                    let cls =
                      'border-stone-200 bg-white text-stone-800 hover:bg-stone-100';
                    if (checked) {
                      if (isCorrect) {
                        cls = 'border-emerald-600 bg-emerald-50 text-emerald-950 font-medium';
                      } else if (isSelected && !isCorrect) {
                        cls = 'border-rose-400 bg-rose-50 text-rose-900';
                      }
                    } else if (isSelected) {
                      cls = 'border-emerald-800 bg-emerald-50 text-emerald-950 font-medium';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => {
                          if (!checked) {
                            setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
                          }
                        }}
                        className={`w-full text-left px-3 py-2 rounded-lg border text-xs sm:text-sm transition-colors flex items-center justify-between gap-2 ${cls}`}
                      >
                        <span>{opt}</span>
                        {checked && isCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                        )}
                        {checked && isSelected && !isCorrect && (
                          <XCircle className="w-4 h-4 text-rose-700 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {checked && (
                <p className="text-xs text-stone-600 pt-2 border-t border-stone-200">
                  {q.explanation}
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={handleCheck}
            className="bg-emerald-900 hover:bg-emerald-800 text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-colors"
          >
            Natijani Tekshirish
          </button>
        </div>
      </div>
    </div>
  );
}
