import { useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  PenTool,
  Sparkles,
  Trash2,
  Volume2,
  Wand2,
} from 'lucide-react';
import { CURATED_WRITING_TASKS, WRITING_CONNECTORS } from '../data/curatedContent';
import type { WritingEvaluation, WritingTask } from '../types';
import { countArabicWords, formatArabic, playArabicAudio } from '../utils/arabic';

interface WritingModuleProps {
  showHarakat: boolean;
  onNotify: (text: string, variant?: 'success' | 'error' | 'info') => void;
  onAwardPoints: (points: number, countExercise?: boolean) => void;
}

export default function WritingModule({
  showHarakat,
  onNotify,
  onAwardPoints,
}: WritingModuleProps) {
  const [taskType, setTaskType] = useState<'task1' | 'task2'>('task1');
  const [customTask, setCustomTask] = useState<WritingTask | null>(null);
  const [essayText, setEssayText] = useState('');
  const [generating, setGenerating] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<WritingEvaluation | null>(null);

  const currentTask =
    customTask ??
    CURATED_WRITING_TASKS.find((t) => t.taskType === taskType) ??
    CURATED_WRITING_TASKS[0];

  const wordCount = countArabicWords(essayText);

  const handleSwitchTask = (nextType: 'task1' | 'task2') => {
    setTaskType(nextType);
    setCustomTask(null);
    setEvaluation(null);
  };

  const handleGenerateTask = async () => {
    setGenerating(true);
    try {
      const res = await fetch('/api/writing/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskType }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Yangi mavzu yaratib boʻlmadi.');
      }
      setCustomTask({
        id: `ai-${Date.now()}`,
        taskType,
        ...(data as Omit<WritingTask, 'id' | 'taskType'>),
      });
      setEvaluation(null);
      setEssayText('');
      onNotify('Yangi Writing topshirigʻi tayyor.', 'success');
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Topshiriq yaratishda xatolik.',
        'error'
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleInsertConnector = (connector: string) => {
    const clean = formatArabic(connector, showHarakat);
    setEssayText((prev) => (prev.trim() ? `${prev.trim()} ${clean} ` : `${clean} `));
    playArabicAudio(connector);
  };

  const handleEvaluateEssay = async () => {
    if (wordCount < 5) {
      onNotify('Iltimos, tekshirish uchun kamida bir nechta arabcha gap yozing.', 'info');
      return;
    }

    setEvaluating(true);
    try {
      const res = await fetch('/api/writing/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskTitle: currentTask.title,
          promptUz: currentTask.promptUz,
          essayText,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Inshoni tekshirib boʻlmadi.');
      }

      setEvaluation(data as WritingEvaluation);
      onAwardPoints(20, true);
      onNotify('Inshoingiz AI ustoz tomonidan tekshirildi (+20 ball).', 'success');
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Tekshirishda xatolik yuz berdi.',
        'error'
      );
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-stone-600 mr-1">Topshiriq turi:</span>
          <button
            type="button"
            onClick={() => handleSwitchTask('task1')}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
              taskType === 'task1'
                ? 'bg-emerald-900 text-white'
                : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
            }`}
          >
            Task 1 · Xat yozish (A2-B1)
          </button>
          <button
            type="button"
            onClick={() => handleSwitchTask('task2')}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
              taskType === 'task2'
                ? 'bg-emerald-900 text-white'
                : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
            }`}
          >
            Task 2 · IELTS Insho (B2-C1)
          </button>
        </div>

        <button
          type="button"
          disabled={generating}
          onClick={handleGenerateTask}
          className="bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
        >
          {generating ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Wand2 className="w-4 h-4" />
          )}
          <span>{generating ? 'Yaratilmoqda...' : 'AI Yangi Mavzu'}</span>
        </button>
      </div>

      {/* Main Writing Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Prompt & Connectors */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 space-y-5">
          <div>
            <p className="text-xs font-medium text-emerald-800">{currentTask.taskLabel}</p>
            <h2 className="text-lg font-bold text-stone-900 mt-1">{currentTask.title}</h2>
          </div>

          <div className="bg-stone-50 rounded-xl border border-stone-200 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-stone-500">Topshiriq sharti</span>
              <button
                type="button"
                onClick={() => playArabicAudio(currentTask.promptAr)}
                className="text-xs text-emerald-900 hover:text-emerald-700 font-semibold flex items-center gap-1"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Tinglash</span>
              </button>
            </div>
            <p
              dir="rtl"
              className="arabic-text text-xl font-bold text-emerald-950 text-right"
            >
              {formatArabic(currentTask.promptAr, showHarakat)}
            </p>
            <p className="text-sm text-stone-700 pt-1">{currentTask.promptUz}</p>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-stone-500 mb-2">
              Tavsiya etilgan reja
            </h3>
            <p className="text-xs text-stone-700 leading-relaxed whitespace-pre-line bg-stone-50 p-3.5 rounded-xl border border-stone-200">
              {currentTask.guideUz}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-stone-500 mb-2.5">
              Insho bogʻlovchilari (matnga qoʻshish uchun bosing)
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {WRITING_CONNECTORS.map((item) => (
                <button
                  key={item.ar}
                  type="button"
                  onClick={() => handleInsertConnector(item.ar)}
                  className="p-2.5 rounded-xl border border-stone-200 hover:border-emerald-700 hover:bg-stone-50 text-left transition-colors"
                >
                  <p
                    dir="rtl"
                    className="arabic-text text-base font-bold text-emerald-950 text-right"
                  >
                    {formatArabic(item.ar, showHarakat)}
                  </p>
                  <p className="text-[11px] text-stone-500 mt-0.5">{item.uz}</p>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Right: Arabic Essay Editor */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-100">
            <h3 className="font-bold text-emerald-950 flex items-center gap-2">
              <PenTool className="w-4 h-4 text-amber-600" />
              <span>Arabcha Yozuv Maydoni</span>
            </h3>
            <div className="flex items-center gap-4 text-xs">
              <span className="tabular-nums font-semibold text-stone-600">
                Soʻzlar: {wordCount} / {currentTask.minWords}+
              </span>
              {essayText && (
                <button
                  type="button"
                  onClick={() => setEssayText('')}
                  className="text-stone-500 hover:text-rose-700 flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Tozalash</span>
                </button>
              )}
            </div>
          </div>

          <textarea
            rows={10}
            dir="rtl"
            value={essayText}
            onChange={(e) => setEssayText(e.target.value)}
            placeholder="...اُكْتُبْ مَقَالَكَ أَوْ رِسَالَتَكَ بِاللُّغَةِ الْعَرَبِيَّةِ هُنَا"
            className="arabic-text w-full rounded-xl border border-stone-200 p-4 text-xl text-right focus:outline-none focus:ring-2 focus:ring-emerald-700 bg-stone-50/50 resize-y"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-stone-500">
              Xatolar, imlo, uslub va grammatik tuzatishlar AI ustoz tomonidan tekshiriladi.
            </p>
            <button
              type="button"
              disabled={evaluating}
              onClick={handleEvaluateEssay}
              className="bg-emerald-900 hover:bg-emerald-800 disabled:opacity-60 text-white px-6 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              {evaluating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4 text-amber-400" />
              )}
              <span>
                {evaluating ? 'Tekshirilmoqda...' : 'AI Orqali Tekshirish va Baholash'}
              </span>
            </button>
          </div>
        </section>
      </div>

      {/* Detailed Evaluation Output */}
      {evaluation && (
        <section className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-7 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-100">
            <div>
              <h3 className="text-lg font-bold text-emerald-950 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                <span>Insho Tahlili va IELTS Bahosi</span>
              </h3>
              <p className="text-sm text-stone-600 mt-1">{evaluation.summaryUz}</p>
            </div>
            <div className="text-right shrink-0">
              <div className="tabular-nums text-2xl font-bold text-emerald-950">
                {evaluation.score} / 10
              </div>
              <div className="text-xs font-semibold text-amber-800">
                CEFR: {evaluation.cefrLevel}
              </div>
            </div>
          </div>

          {/* 4 Rubric Scores */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              ['Grammatika va Imlo', evaluation.rubric.grammar],
              ['Lugʻat boyligi', evaluation.rubric.vocabulary],
              ['Mantiqiy izchillik', evaluation.rubric.coherence],
              ['Mavzuga moslik', evaluation.rubric.taskResponse],
            ].map(([label, score]) => (
              <div
                key={String(label)}
                className="p-4 rounded-xl bg-stone-50 border border-stone-200"
              >
                <p className="text-xs text-stone-500">{label}</p>
                <p className="tabular-nums text-xl font-bold text-emerald-950 mt-1">
                  {score} / 10
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Corrections List */}
            <div className="space-y-3">
              <h4 className="font-bold text-stone-900 text-sm">
                Aniqlangan xatolar va tuzatishlar
              </h4>
              {evaluation.corrections.length === 0 ? (
                <p className="text-sm text-emerald-800 bg-emerald-50 p-4 rounded-xl border border-emerald-200">
                  Jiddiy grammatik xato topilmadi. Ajoyib natija!
                </p>
              ) : (
                <div className="space-y-2.5">
                  {evaluation.corrections.map((c, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl border border-stone-200 bg-stone-50 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-end gap-2 text-right">
                        <span
                          dir="rtl"
                          className="arabic-text text-base text-rose-700 line-through"
                        >
                          {c.original}
                        </span>
                        <span className="text-stone-400">→</span>
                        <span
                          dir="rtl"
                          className="arabic-text text-lg font-bold text-emerald-900"
                        >
                          {formatArabic(c.corrected, showHarakat)}
                        </span>
                      </div>
                      <p className="text-xs text-stone-600">{c.explanationUz}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Improved Version */}
            <div className="bg-emerald-50/60 rounded-xl border border-emerald-200 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-emerald-950 text-sm">
                  Mukammallashtirilgan adabiy variant
                </h4>
                <button
                  type="button"
                  onClick={() => playArabicAudio(evaluation.improvedArabic)}
                  className="text-xs font-semibold text-emerald-900 hover:text-emerald-700 flex items-center gap-1"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Tinglash</span>
                </button>
              </div>
              <p
                dir="rtl"
                className="arabic-text text-xl text-emerald-950 leading-loose text-right"
              >
                {formatArabic(evaluation.improvedArabic, showHarakat)}
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
