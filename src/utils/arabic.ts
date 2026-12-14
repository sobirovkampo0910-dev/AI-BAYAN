const HARAKAT_REGEX = /[\u064B-\u065F\u0670\u06D6-\u06ED]/g;

export function formatArabic(text: string, showHarakat: boolean): string {
  if (!text) return '';
  return showHarakat ? text : text.replace(HARAKAT_REGEX, '');
}

export function countArabicWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

const audioCache = new Map<string, string>();
let activeAudioElement: HTMLAudioElement | null = null;

export function stopArabicAudio() {
  if (activeAudioElement) {
    activeAudioElement.pause();
    activeAudioElement.currentTime = 0;
    activeAudioElement = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export async function playArabicAudio(
  text: string,
  options?: {
    rate?: number;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: (msg: string) => void;
  }
): Promise<void> {
  const cleanText = text.trim();
  if (!cleanText) return;

  stopArabicAudio();
  const rate = options?.rate ?? 1.0;

  try {
    let dataUrl = audioCache.get(cleanText);
    if (!dataUrl) {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: cleanText }),
      });

      if (!res.ok) {
        throw new Error('TTS API failed');
      }

      const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
      if (!data.audioBase64) {
        throw new Error('No audio returned');
      }

      dataUrl = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
      audioCache.set(cleanText, dataUrl);
    }

    const audio = new Audio(dataUrl);
    audio.playbackRate = rate;
    activeAudioElement = audio;

    audio.onplay = () => {
      options?.onStart?.();
    };
    audio.onended = () => {
      if (activeAudioElement === audio) {
        activeAudioElement = null;
      }
      options?.onEnd?.();
    };
    audio.onerror = () => {
      if (activeAudioElement === audio) {
        activeAudioElement = null;
      }
      options?.onEnd?.();
      options?.onError?.("Audioni ijro etishda xatolik yuz berdi.");
    };

    await audio.play();
  } catch {
    // Fallback to browser Web Speech API if available
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = 'ar-SA';
      utterance.rate = rate;
      utterance.onstart = () => options?.onStart?.();
      utterance.onend = () => options?.onEnd?.();
      utterance.onerror = () => {
        options?.onEnd?.();
        options?.onError?.("Audio ijro etib bo'lmadi.");
      };
      window.speechSynthesis.speak(utterance);
    } else {
      options?.onEnd?.();
      options?.onError?.("Brauzer audio ijrosini qo'llab-quvvatlamaydi.");
    }
  }
}
