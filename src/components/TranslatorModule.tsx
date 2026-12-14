import { useState } from 'react';
import {
  ArrowRightLeft,
  BookMarked,
  Copy,
  GraduationCap,
  ListTree,
  Loader2,
  Trash2,
  Volume2,
} from 'lucide-react';
import type { TranslationResult } from '../types';
import { formatArabic, playArabicAudio } from '../utils/arabic';

interface TranslatorModuleProps {
  showHarakat: boolean;
  onNotify: (text: string, variant?: 'success' | 'error' | 'info') => void;
  onAwardPoints: (points: number, countExercise?: boolean) => void;
}

export default function TranslatorModule({
  showHarakat,
  onNotify,
  onAwardPoints,
}: TranslatorModuleProps) {
  const [direction, setDirection] = useState<'auto' | 'uz-ar' | 'ar-uz'>('auto');
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [speakingText, setSpeakingText] = useState<string | null>(null);
  const [result, setResult] = useState<TranslationResult | null>(null);

  const handleSample = (dir: 'uz-ar' | 'ar-uz', text: string) => {
    setDirection(dir);
    setInputText(text);
  };

  const handleTranslate = async () => {
    if (!inputText.trim()) {
      onNotify('Iltimos, tarjima qilish uchun matn kiriting.', 'info');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: inputText, direction }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Tarjima amalga oshmadi.');
      }

      setResult(data as TranslationResult);
      onAwardPoints(5, false);
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Tarjima qilishda xatolik yuz berdi.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSpeak = async (text: string) => {
    if (!text) return;
    setSpeakingText(text);
    await playArabicAudio(text, {
      onEnd: () => setSpeakingText(null),
      onError: (msg) => {
        setSpeakingText(null);
        onNotify(msg, 'error');
      },
    });
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onNotify('Arabcha matn nusxalandi.', 'success');
    } catch {
      onNotify("Nusxa olib bo'lmadi.", 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Main Translation Workspace */}
      <section className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-stone-100">
          <div>
            <h2 className="text-xl font-bold text-emerald-950 tracking-tight">
              Aqlli Arab-Oʻzbek Tarjimon
            </h2>
            <p className="text-sm text-stone-500 mt-1">
              Harakatlar, transkripsiya, soʻzma-soʻz lugʻat va nahv-sarf tahlili bilan.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                handleSample(
                  'uz-ar',
                  'Ilm olish har bir inson uchun farzdir va kelajak eshiklarini ochadi.'
                )
              }
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-stone-100 hover:bg-stone-200 text-stone-800 transition-colors whitespace-nowrap"
            >
              Namuna: Oʻzb → Arab
            </button>
            <button
              type="button"
              onClick={() =>
                handleSample(
                  'ar-uz',
                  'الْعِلْمُ نُورٌ وَالْجَهْلُ ظَلَامٌ، فَمَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ طَرِيقًا إِلَى الْجَنَّةِ.'
                )
              }
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-stone-100 hover:bg-stone-200 text-stone-800 transition-colors whitespace-nowrap"
            >
              Namuna: Arab → Oʻzb
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Input Column */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-3 mb-2.5">
                <select
                  aria-label="Tarjima yoʻnalishi"
                  value={direction}
                  onChange={(e) => setDirection(e.target.value as 'auto' | 'uz-ar' | 'ar-uz')}
                  className="bg-stone-50 border border-stone-200 text-stone-800 text-sm rounded-xl px-3.5 py-2 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-700"
                >
                  <option value="auto">Avtomatik aniqlash (Oʻzbek ↔ Arab)</option>
                  <option value="uz-ar">Oʻzbekcha → Arabcha</option>
                  <option value="ar-uz">Arabcha → Oʻzbekcha</option>
                </select>
                {inputText && (
                  <button
                    type="button"
                    onClick={() => setInputText('')}
                    className="text-xs text-stone-500 hover:text-rose-700 flex items-center gap-1.5 px-2 py-1 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Tozalash</span>
                  </button>
                )}
              </div>

              <textarea
                rows={5}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                    handleTranslate();
                  }
                }}
                placeholder="Tarjima qilish va chuqur tahlil qilish uchun oʻzbekcha yoki arabcha matn yozing..."
                className="w-full rounded-xl border border-stone-200 p-4 text-base text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-700 bg-stone-50/60 resize-none"
              />
            </div>

            <div className="mt-4 flex items-center justify-between gap-4">
              <span className="text-xs text-stone-500">
                Ctrl+Enter bilan tezkor tarjima
              </span>
              <button
                type="button"
                disabled={loading}
                onClick={handleTranslate}
                className="bg-emerald-900 hover:bg-emerald-800 disabled:opacity-60 text-white px-5 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ArrowRightLeft className="w-4 h-4" />
                )}
                <span>{loading ? 'Tahlil qilinmoqda...' : 'Tarjima va Tahlil Qilish'}</span>
              </button>
            </div>
          </div>

          {/* Output Column */}
          <div className="bg-stone-50 rounded-xl border border-stone-200 p-5 flex flex-col justify-between min-h-[240px]">
            {loading ? (
              <div className="flex-1 flex flex-col items-center justify-center py-10 text-emerald-900">
                <Loader2 className="w-7 h-7 animate-spin mb-3" />
                <p className="text-sm font-medium">
                  Tarjima va sarf-nahv tahlili tayyorlanmoqda...
                </p>
              </div>
            ) : !result ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-10 text-stone-400">
                <BookMarked className="w-9 h-9 mb-2.5 text-stone-300" />
                <p className="text-sm max-w-xs">
                  Tarjima natijasi, audio talaffuz va soʻzma-soʻz tahlil shu yerda koʻrinadi.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-200">
                  <span className="text-xs font-medium text-stone-500">
                    {result.detectedSource === 'ar'
                      ? 'Arabchadan oʻzbekchaga'
                      : 'Oʻzbekchadan arabchaga'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSpeak(result.arabicWithHarakat)}
                      className="flex items-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      {speakingText === result.arabicWithHarakat ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                      <span>Tinglash</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(formatArabic(result.arabicWithHarakat, showHarakat))
                      }
                      className="p-1.5 bg-white hover:bg-stone-100 text-stone-600 rounded-lg border border-stone-200 transition-colors"
                      aria-label="Arabcha matnni nusxalash"
                      title="Nusxa olish"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-stone-500 mb-1.5">Arab tilida</p>
                  <p
                    dir="rtl"
                    className="arabic-text text-2xl sm:text-3xl font-bold text-emerald-950 bg-white p-4 rounded-xl border border-stone-200 text-right"
                  >
                    {formatArabic(result.arabicWithHarakat, showHarakat)}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-stone-500 mb-1">
                    Oʻqilishi (Transkripsiya)
                  </p>
                  <p className="text-sm font-medium text-amber-900 bg-amber-50/80 px-3.5 py-2.5 rounded-lg border border-amber-200/70 italic">
                    {result.transliteration}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-stone-500 mb-1">
                    Oʻzbekcha maʼnosi
                  </p>
                  <p className="text-base font-medium text-stone-900 leading-relaxed">
                    {result.uzbekTranslation}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Word-by-word & Nahv-Sarf Analysis */}
      {result && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white rounded-2xl border border-stone-200 p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-emerald-950 flex items-center gap-2">
                <ListTree className="w-5 h-5 text-emerald-800" />
                <span>Soʻzma-soʻz Lugʻat va Sarf Tahlili</span>
              </h3>
              <span className="text-xs text-stone-500">
                Tinglash uchun soʻz ustiga bosing
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-stone-200 text-xs text-stone-500 font-semibold">
                    <th className="py-2.5 px-3">Arabcha soʻz</th>
                    <th className="py-2.5 px-3">Oʻqilishi</th>
                    <th className="py-2.5 px-3">Oʻzbekcha maʼnosi</th>
                    <th className="py-2.5 px-3">Turkum / Oʻzak</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-sm">
                  {result.words.map((word, idx) => (
                    <tr
                      key={`${word.arabic}-${idx}`}
                      onClick={() => handleSpeak(word.arabic)}
                      className="hover:bg-stone-50 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-3">
                        <span
                          dir="rtl"
                          className="arabic-text text-xl font-bold text-emerald-950 inline-flex items-center gap-2"
                        >
                          {formatArabic(word.arabic, showHarakat)}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-amber-800 font-medium">
                        {word.transliteration}
                      </td>
                      <td className="py-3 px-3 text-stone-800 font-medium">
                        {word.uzbek}
                      </td>
                      <td className="py-3 px-3 text-stone-600">
                        <span>{word.partOfSpeech}</span>
                        <span className="mx-1.5 text-stone-300">·</span>
                        <span className="font-arabic text-base text-emerald-900">
                          {word.root}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <aside className="lg:col-span-4 bg-emerald-950 text-emerald-50 rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-amber-400 mb-3 flex items-center gap-2">
                <GraduationCap className="w-5 h-5" />
                <span>Nahv va Sarf Qoidalari</span>
              </h3>
              <p className="text-sm text-emerald-100/95 leading-relaxed whitespace-pre-line">
                {result.grammarNotes}
              </p>
            </div>
            <p className="mt-5 pt-4 border-t border-emerald-800/80 text-xs text-emerald-300">
              Jadvaldagi istalgan arabcha soʻz qatorini bosib alohida talaffuzini tinglashingiz mumkin.
            </p>
          </aside>
        </section>
      )}
    </div>
  );
}
