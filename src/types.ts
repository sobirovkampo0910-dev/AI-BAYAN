export type TabId = 'translator' | 'reading' | 'listening' | 'speaking' | 'writing';

export type ReadingLevel = 'beginner' | 'intermediate' | 'advanced';

export interface WordAnalysis {
  arabic: string;
  transliteration: string;
  uzbek: string;
  partOfSpeech: string;
  root: string;
}

export interface TranslationResult {
  detectedSource: string;
  arabicWithHarakat: string;
  transliteration: string;
  uzbekTranslation: string;
  words: WordAnalysis[];
  grammarNotes: string;
}

export interface WordExplanation {
  wordWithHarakat: string;
  transliteration: string;
  uzbekMeaning: string;
  root: string;
  partOfSpeech: string;
  grammarNote: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ReadingPassage {
  titleUz: string;
  titleAr: string;
  levelLabel: string;
  arabic: string;
  uzbek: string;
  vocabulary: Array<{
    ar: string;
    translit: string;
    uz: string;
  }>;
  questions: QuizQuestion[];
}

export interface ListeningExercise {
  title: string;
  levelLabel: string;
  arabic: string;
  uzbek: string;
  questions: QuizQuestion[];
}

export interface SpeakingTopic {
  title: string;
  promptAr: string;
  promptUz: string;
  hints: Array<{
    ar: string;
    uz: string;
  }>;
  sampleAr: string;
}

export interface SpeakingEvaluation {
  score: number;
  cefrLevel: string;
  fluencyNote: string;
  grammarNote: string;
  vocabularyNote: string;
  correctedArabic: string;
  tips: string[];
}

export interface WritingTask {
  id: string;
  taskType: 'task1' | 'task2';
  taskLabel: string;
  title: string;
  promptAr: string;
  promptUz: string;
  minWords: number;
  guideUz: string;
}

export interface WritingEvaluation {
  score: number;
  cefrLevel: string;
  rubric: {
    grammar: number;
    vocabulary: number;
    coherence: number;
    taskResponse: number;
  };
  summaryUz: string;
  corrections: Array<{
    original: string;
    corrected: string;
    explanationUz: string;
  }>;
  improvedArabic: string;
}

export interface ToastMessage {
  id: string;
  text: string;
  variant: 'success' | 'error' | 'info';
}
