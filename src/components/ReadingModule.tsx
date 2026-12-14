import { useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  MousePointerClick,
  Volume2,
  Wand2,
  XCircle,
} from 'lucide-react';
import { CURATED_READINGS } from '../data/curatedContent';
import type { ReadingLevel, ReadingPassage, WordExplanation } from '../types';
import { formatArabic, playArabicAudio } from '../utils/arabic';

interface ReadingModuleProps {
  showHarakat: boolean;
  onNotify: (text: string, variant?: 'success' | 'error' | 'info') => void;
  onAwardPoints: (points: number, countExercise?: boolean) => void;
}

export default function ReadingModule({
  showHarakat,
  onNotify,
  onAwardPoints,
}: ReadingModuleProps) {
  const [level, setLevel] = useState<ReadingLevel>('beginner');
  const [passage, setPassage] = useState<ReadingPassage>(CURATED_READINGS.beginner);
  const [showTranslation, setShowTranslation] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [checkedQuiz, setCheckedQuiz] = useState(false);

  const [wordLoading, setWordLoading] = useState(false);
  const [wordDetail, setWordDetail] = useState<WordExplanation | null>(null);

  const handleSelectLevel = (nextLevel: ReadingLevel) => {
    setLevel(nextLevel);
    setPassage(CURATED_READINGS[nextLevel]);
    setSelectedAnswers({});
    setCheckedQuiz(false);
    setWordDetail(null);
    setShowTranslation(false);
  };

  const handleGenerateReading = async () => {
    setGenerating(true);
    try {
      const res = await fetch('/api/reading/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ level }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Matn yaratib boʻlmadi.');
      }
      setPassage(data as ReadingPassage);
      setSelectedAnswers({});
      setCheckedQuiz(false);
      setWordDetail(null);
      setShowTranslation(false);
      onNotify('Yangi arabcha oʻqish matni tayyor.', 'success');
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Yangi matn yaratishda xatolik.',
        'error'
      );
    } finally {
      setGenerating(false);
    }
  };

  const explainWord = async (rawWord: string) => {
    const cleaned = rawWord.replace(/[،.؟!؛:«»"()]/g, '').trim();
    if (!cleaned) return;
    setWordLoading(true);
    try {
      const res = await fetch('/api/word/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ word: cleaned, context: passage.arabic }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Soʻzni tahlil qilib boʻlmadi.');
      }
      setWordDetail(data as WordExplanation);
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Soʻz tahlilida xatolik.',
        'error'
      );
    } finally {
      setWordLoading(false);
    }
  };

  const handleExplainSelection = () => {
    const selected = window.getSelection()?.toString().trim();
    if (!selected) {
      onNotify('Matndagi biror arabcha soʻz ustiga bosing yoki belgilang.', 'info');
      return;
    }
    explainWord(selected);
  };

  const handleCheckAnswers = () => {
    if (Object.keys(selectedAnswers).length < passage.questions.length) {
      onNotify('Iltimos, barcha savollarga javob tanlang.', 'info');
      return;
    }
    if (!checkedQuiz) {
      const correctCount = passage.questions.reduce(
        (acc, q, idx) => (selectedAnswers[idx] === q.correctIndex ? acc + 1 : acc),
        0
      );
      onAwardPoints(correctCount * 10, true);
      onNotify(
        `Natija: ${correctCount} / ${passage.questions.length} toʻgʻri javob (+${correctCount * 10} ball).`,
        'success'
      );
    }
    setCheckedQuiz(true);
  };

  const correctTotal = checkedQuiz
    ? passage.questions.filter((q, idx) => selectedAnswers[idx] === q.correctIndex).length
    : 0;

  const words = passage.arabic.split(/\s+/).filter(Boolean);

  return (
    <div className="space-y-6">
      {/* Level & AI Generator Toolbar */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-stone-600 mr-1">Daraja:</span>
          {(
            [
              ['beginner', 'Boshlangʻich (A1-A2)'],
              ['intermediate', 'Oʻrta (B1-B2)'],
              ['advanced', 'IELTS Akademik (C1)'],
            ] as Array<[ReadingLevel, string]>
          ).map(([lvl, label]) => (
            <button
              key={lvl}
              type="button"
              onClick={() => handleSelectLevel(lvl)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                level === lvl
                  ? 'bg-emerald-900 text-white'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={generating}
          onClick={handleGenerateReading}
          className="bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
        >
          {generating ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Wand2 className="w-4 h-4" />
          )}
          <span>{generating ? 'Yaratilmoqda...' : 'AI Yangi Matn Yaratish'}</span>
        </button>
      </div>

      {/* Main Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Passage Column */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-stone-100">
            <div>
              <p className="text-xs font-medium text-emerald-800">{passage.levelLabel}</p>
              <h2 className="text-lg sm:text-xl font-bold text-stone-900 mt-0.5">
                {passage.titleUz}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  setSpeaking(true);
                  await playArabicAudio(passage.arabic, {
                    onEnd: () => setSpeaking(false),
                    onError: (msg) => {
                      setSpeaking(false);
                      onNotify(msg, 'error');
                    },
                  });
                }}
                className="p-2.5 bg-amber-50 hover:bg-amber-100 text-amber-900 rounded-xl border border-amber-200 transition-colors"
                aria-label="Matnni oʻqib berish"
                title="Matnni tinglash"
              >
                {speaking ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowTranslation((prev) => !prev)}
                className="px-3.5 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap"
              >
                {showTranslation ? 'Tarjimani yashirish' : 'Oʻzbekcha tarjima'}
              </button>
            </div>
          </div>

          <div>
            <h3
              dir="rtl"
              className="arabic-text text-2xl font-bold text-emerald-950 mb-3 text-right"
            >
              {formatArabic(passage.titleAr, showHarakat)}
            </h3>

            <div
              dir="rtl"
              className="arabic-text text-xl sm:text-2xl text-stone-900 bg-stone-50 p-5 rounded-xl border border-stone-200 text-right flex flex-wrap gap-x-2 gap-y-1"
            >
              {words.map((word, idx) => (
                <button
                  key={`${word}-${idx}`}
                  type="button"
                  onClick={() => explainWord(word)}
                  className="hover:bg-amber-100 hover:text-emerald-950 rounded px-1 transition-colors cursor-pointer"
                  title="Maʼnosini koʻrish uchun bosing"
                >
                  {formatArabic(word, showHarakat)}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Word Helper */}
          <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-emerald-950">
                <MousePointerClick className="w-4 h-4 text-emerald-800 shrink-0" />
                <span>
                  Matndagi istalgan arabcha soʻz ustiga bosing — maʼnosi va oʻzagi koʻrsatiladi.
                </span>
              </div>
              <button
                type="button"
                onClick={handleExplainSelection}
                className="text-xs font-semibold bg-emerald-900 hover:bg-emerald-800 text-white px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
              >
                Belgilangan soʻzni tahlil qilish
              </button>
            </div>

            {wordLoading && (
              <div className="mt-3 pt-3 border-t border-emerald-200 flex items-center gap-2 text-xs text-emerald-900">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Soʻz tahlil qilinmoqda...</span>
              </div>
            )}

            {wordDetail && !wordLoading && (
              <div className="mt-3 pt-3 border-t border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span dir="rtl" className="arabic-text text-xl font-bold text-emerald-950">
                      {formatArabic(wordDetail.wordWithHarakat, showHarakat)}
                    </span>
                    <span className="text-xs font-medium text-amber-900 italic">
                      {wordDetail.transliteration}
                    </span>
                    <button
                      type="button"
                      onClick={() => playArabicAudio(wordDetail.wordWithHarakat)}
                      className="p-1 text-emerald-800 hover:text-emerald-950"
                      aria-label="Soʻzni tinglash"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-sm font-semibold text-stone-900">
                    {wordDetail.uzbekMeaning}
                  </p>
                  <p className="text-xs text-stone-600">
                    {wordDetail.partOfSpeech} · Oʻzak:{' '}
                    <span className="font-arabic text-sm">{wordDetail.root}</span> ·{' '}
                    {wordDetail.grammarNote}
                  </p>
                </div>
              </div>
            )}
          </div>

          {showTranslation && (
            <div className="p-4 bg-stone-50 rounded-xl border border-stone-200">
              <p className="text-xs font-semibold text-stone-500 mb-1.5">
                Oʻzbekcha tarjimasi
              </p>
              <p className="text-sm text-stone-800 leading-relaxed">{passage.uzbek}</p>
            </div>
          )}

          {/* Key Vocabulary */}
          <div className="pt-4 border-t border-stone-100">
            <h4 className="text-xs font-semibold text-stone-500 mb-3">
              Matndagi muhim lugʻatlar
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {passage.vocabulary.map((item, idx) => (
                <button
                  key={`${item.ar}-${idx}`}
                  type="button"
                  onClick={() => playArabicAudio(item.ar)}
                  className="text-left p-3 rounded-xl border border-stone-200 hover:border-emerald-700/50 hover:bg-stone-50 transition-colors flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-stone-900">{item.uz}</p>
                    <p className="text-xs text-stone-500 italic">{item.translit}</p>
                  </div>
                  <span dir="rtl" className="arabic-text text-lg font-bold text-emerald-950">
                    {formatArabic(item.ar, showHarakat)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Quiz Column */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-stone-200 p-5 sm:p-6">
          <div className="flex items-center justify-between pb-4 border-b border-stone-100">
            <h3 className="font-bold text-emerald-950">Tushunish Testi (IELTS)</h3>
            <span className="tabular-nums text-xs font-semibold text-amber-900 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
              {correctTotal} / {passage.questions.length}
            </span>
          </div>

          <div className="mt-5 space-y-6">
            {passage.questions.map((q, qIdx) => (
              <div key={qIdx} className="space-y-2.5">
                <p className="text-sm font-semibold text-stone-900">
                  {qIdx + 1}. {q.question}
                </p>
                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = selectedAnswers[qIdx] === optIdx;
                    const isCorrect = q.correctIndex === optIdx;
                    let optionStyle =
                      'border-stone-200 bg-white text-stone-800 hover:bg-stone-50';
                    if (checkedQuiz) {
                      if (isCorrect) {
                        optionStyle =
                          'border-emerald-600 bg-emerald-50 text-emerald-950 font-medium';
                      } else if (isSelected && !isCorrect) {
                        optionStyle = 'border-rose-400 bg-rose-50 text-rose-900';
                      }
                    } else if (isSelected) {
                      optionStyle =
                        'border-emerald-800 bg-emerald-50/70 text-emerald-950 font-medium';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => {
                          if (!checkedQuiz) {
                            setSelectedAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
                          }
                        }}
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-sm transition-colors flex items-center justify-between gap-2 ${optionStyle}`}
                      >
                        <span>{opt}</span>
                        {checkedQuiz && isCorrect && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 shrink-0">
                            <CheckCircle2 className="w-4 h-4" /> Toʻgʻri
                          </span>
                        )}
                        {checkedQuiz && isSelected && !isCorrect && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 shrink-0">
                            <XCircle className="w-4 h-4" /> Xato
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {checkedQuiz && (
                  <p className="text-xs text-stone-600 bg-stone-50 p-3 rounded-lg border border-stone-200">
                    {q.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-stone-100">
            <button
              type="button"
              onClick={handleCheckAnswers}
              className="w-full bg-emerald-900 hover:bg-emerald-800 text-white py-2.5 rounded-xl font-semibold text-sm transition-colors"
            >
              Javoblarni Tekshirish va Izoh Olish
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
