export type Difficulty = 'easy' | 'medium' | 'hard';

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
}

export interface ActivityData {
  title: string;
  bibleReference: string;
  storySummary: string;
  memoryVerse: string;
  questions: QuizQuestion[];
  drawingPrompt: string;
  wordSearchWords: string[];
  difficulty: Difficulty;
  coloringPageBase64?: string; // Base64 string of the generated coloring page
}