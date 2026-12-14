import { useEffect, useState } from 'react';
import { Award, CheckCircle2, Info, XCircle } from 'lucide-react';
import ListeningModule from './components/ListeningModule';
import ReadingModule from './components/ReadingModule';
import SpeakingModule from './components/SpeakingModule';
import TranslatorModule from './components/TranslatorModule';
import WritingModule from './components/WritingModule';
import type { TabId, ToastMessage } from './types';
import { stopArabicAudio } from './utils/arabic';

const STORAGE_KEY = 'albayan_progress_v1';

const NAV_ITEMS: Array<{ id: TabId; label: string }> = [
  { id: 'translator', label: 'Tarjimon' },
  { id: 'reading', label: "O'qish" },
  { id: 'listening', label: 'Tinglash' },
  { id: 'speaking', label: 'Gapirish' },
  { id: 'writing', label: 'Yozish' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('translator');
  const [showHarakat, setShowHarakat] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [progress, setProgress] = useState<{ score: number; completed: number }>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { score?: number; completed?: number };
        return {
          score: typeof parsed.score === 'number' ? parsed.score : 0,
          completed: typeof parsed.completed === 'number' ? parsed.completed : 0,
        };
      }
    } catch {
      // Ignore storage errors
    }
    return { score: 0, completed: 0 };
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage errors
    }
  }, [progress]);

  const handleNotify = (
    text: string,
    variant: 'success' | 'error' | 'info' = 'info'
  ) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  };

  const handleAwardPoints = (points: number, countExercise = false) => {
    setProgress((prev) => ({
      score: prev.score + points,
      completed: prev.completed + (countExercise ? 1 : 0),
    }));
  };

  const handleSwitchTab = (tab: TabId) => {
    stopArabicAudio();
    setActiveTab(tab);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f4] text-stone-900">
      {/* Three-Zone Single-Row Top Header */}
      <header className="bg-emerald-950 text-white sticky top-0 z-40 border-b border-emerald-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleSwitchTab('translator');
            }}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
          >
            <span className="w-8 h-8 rounded-lg bg-amber-500 text-emerald-950 font-arabic font-bold text-xl flex items-center justify-center">
              ع
            </span>
            <span className="font-bold text-lg tracking-tight">Al-Bayan</span>
          </a>

          {/* Zone 2: Clean Typography Nav Links */}
          <nav
            aria-label="Asosiy boʻlimlar"
            className="flex items-center gap-4 sm:gap-7 overflow-x-auto no-scrollbar"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSwitchTab(item.id)}
                  className={`py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                    isActive
                      ? 'text-amber-400 border-amber-400'
                      : 'text-emerald-100/80 border-transparent hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Toggle Action */}
          <button
            type="button"
            onClick={() => setShowHarakat((prev) => !prev)}
            className="px-3.5 py-1.5 rounded-lg bg-emerald-900 hover:bg-emerald-800 border border-emerald-800 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 flex items-center gap-2"
            title="Arabcha harakatlarni (tashkeel) koʻrsatish yoki yashirish"
          >
            <span className="font-arabic text-base text-amber-400 leading-none">
              حَرَكَات
            </span>
            <span>{showHarakat ? 'Yoqilgan' : 'Oʻchirilgan'}</span>
          </button>
        </div>
      </header>

      {/* Compact Workspace Toolbar */}
      <div className="border-b border-stone-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-600">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-emerald-950">
              Arab-Oʻzbek Aqlli Til Studiyasi
            </span>
            <span aria-hidden="true" className="text-stone-300">
              ·
            </span>
            <span>IELTS va CEFR (A1–C1) tayyorlov</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-stone-800 font-medium">
              <Award className="w-4 h-4 text-amber-600" />
              <span className="tabular-nums">Ball: {progress.score}</span>
              <span aria-hidden="true" className="text-stone-300">
                ·
              </span>
              <span className="tabular-nums">{progress.completed} mashq</span>
            </div>
            {(progress.score > 0 || progress.completed > 0) && (
              <button
                type="button"
                onClick={() => {
                  setProgress({ score: 0, completed: 0 });
                  handleNotify('Ball va mashqlar hisobi yangilandi.', 'info');
                }}
                className="text-stone-400 hover:text-stone-700 underline transition-colors"
              >
                Nolga tushirish
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main id="top" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'translator' && (
          <TranslatorModule
            showHarakat={showHarakat}
            onNotify={handleNotify}
            onAwardPoints={handleAwardPoints}
          />
        )}
        {activeTab === 'reading' && (
          <ReadingModule
            showHarakat={showHarakat}
            onNotify={handleNotify}
            onAwardPoints={handleAwardPoints}
          />
        )}
        {activeTab === 'listening' && (
          <ListeningModule
            showHarakat={showHarakat}
            onNotify={handleNotify}
            onAwardPoints={handleAwardPoints}
          />
        )}
        {activeTab === 'speaking' && (
          <SpeakingModule
            showHarakat={showHarakat}
            onNotify={handleNotify}
            onAwardPoints={handleAwardPoints}
          />
        )}
        {activeTab === 'writing' && (
          <WritingModule
            showHarakat={showHarakat}
            onNotify={handleNotify}
            onAwardPoints={handleAwardPoints}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-stone-200 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
          <span>Al-Bayan AI · Arab-Oʻzbek Til Oʻrganish Platformasi</span>
          <span>Fusha adabiy arab tili va Oʻzbek tili studiyasi</span>
        </div>
      </footer>

      {/* Toast Notifications */}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto rounded-xl border px-4 py-3 shadow-lg text-sm font-medium flex items-center gap-2.5 ${
              toast.variant === 'error'
                ? 'bg-rose-50 border-rose-200 text-rose-900'
                : toast.variant === 'success'
                  ? 'bg-emerald-950 border-emerald-800 text-white'
                  : 'bg-white border-stone-200 text-stone-900'
            }`}
          >
            {toast.variant === 'error' ? (
              <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
            ) : toast.variant === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
            ) : (
              <Info className="w-4 h-4 text-emerald-700 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
