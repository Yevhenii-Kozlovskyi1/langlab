export interface Lesson {
  id: string;
  date: string;
  title: string;
  description: string;
  categories: LessonCategory[];
  exercises: Exercise[];
  motivationalQuote?: Quote;
}

export type LessonCategory =
  | 'vocabulary'
  | 'grammar'
  | 'phrases'
  | 'idioms'
  | 'reading'
  | 'celpip-reading'
  | 'celpip-writing'
  | 'celpip-listening'
  | 'celpip-vocabulary';

export interface Exercise {
  id: string;
  type: ExerciseType;
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation?: string;
  category: LessonCategory;
  difficulty: 'easy' | 'medium' | 'hard';
}

export type ExerciseType =
  | 'multiple-choice'
  | 'fill-in-blank'
  | 'true-false'
  | 'matching'
  | 'reading-comprehension'
  | 'writing-email'
  | 'writing-survey'
  | 'listening-comprehension'
  | 'vocabulary-builder';

// ========== CELPIP-SPECIFIC TYPES ==========

// CELPIP Reading Types
export interface ReadingPassage {
  id: string;
  title: string;
  passageType: 'correspondence' | 'diagram' | 'information' | 'viewpoints';
  content: string;
  imageUrl?: string; // For diagrams, schedules, maps
  questions: ReadingQuestion[];
  difficulty: 'easy' | 'medium' | 'hard';
  estimatedTime: number; // in minutes
}

export interface ReadingQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation?: string;
}

export interface CELPIPReadingExercise extends Omit<Exercise, 'type'> {
  type: 'reading-comprehension';
  passage: ReadingPassage;
}

// CELPIP Writing Types
export interface WritingTask {
  id: string;
  taskType: 'email' | 'survey';
  prompt: string;
  context?: string; // Background information
  requirements: string[]; // What should be included in the response
  wordLimit: { min: number; max: number };
  estimatedTime: number; // in minutes
  difficulty: 'easy' | 'medium' | 'hard';
  sampleResponse?: string; // Optional sample answer
  evaluationCriteria: EvaluationCriteria;
}

export interface EvaluationCriteria {
  content: string[]; // Points to cover
  coherence: string[]; // Organization tips
  vocabulary: string[]; // Suggested vocabulary
  grammar: string[]; // Grammar points to focus on
}

export interface WritingSubmission {
  taskId: string;
  userResponse: string;
  wordCount: number;
  submittedAt: string;
  score?: number;
  feedback?: string;
}

export interface CELPIPWritingExercise extends Omit<Exercise, 'type'> {
  type: 'writing-email' | 'writing-survey';
  writingTask: WritingTask;
}

// CELPIP Listening Types
export interface ListeningExercise {
  id: string;
  title: string;
  listeningType: 'problem-solving' | 'daily-life' | 'discussion' | 'viewpoints' | 'predictions';
  audioText: string; // Text to be converted to speech
  audioUrl?: string; // Optional pre-recorded audio
  questions: ListeningQuestion[];
  difficulty: 'easy' | 'medium' | 'hard';
  estimatedTime: number;
  playbackSpeed?: number; // 1.0 = normal speed
}

export interface ListeningQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation?: string;
  timestamp?: number; // When in audio the answer appears
}

export interface CELPIPListeningExercise extends Omit<Exercise, 'type'> {
  type: 'listening-comprehension';
  listening: ListeningExercise;
}

// CELPIP Vocabulary Builder
export interface VocabularyItem {
  id: string;
  word: string;
  definition: string;
  pronunciation?: string;
  partOfSpeech: string;
  exampleSentences: string[];
  synonyms: string[];
  antonyms?: string[];
  canadianContext?: string; // Canadian English specific usage
  difficulty: 'easy' | 'medium' | 'hard';
  category: 'workplace' | 'daily-life' | 'academic' | 'healthcare' | 'housing' | 'shopping' | 'general';
}

export interface VocabularyExercise {
  id: string;
  vocabularyItems: VocabularyItem[];
  exercises: Exercise[];
  totalWords: number;
  category: VocabularyItem['category'];
}

export interface CELPIPVocabularyExercise extends Omit<Exercise, 'type'> {
  type: 'vocabulary-builder';
  vocabulary: VocabularyExercise;
}

export interface Quote {
  text: string;
  author: string;
}

// Define ExerciseResult BEFORE UserProgress since UserProgress uses it
export interface ExerciseResult {
  exerciseId: string;
  lessonId: string;
  isCorrect: boolean;
  attemptDate: string;
  timeTaken?: number;
}

export interface UserProgress {
  userId: string;
  currentStreak: number;
  longestStreak: number;
  totalLessonsCompleted: number;
  lastCompletedDate: string;
  completedLessons: string[];
  exerciseResults: ExerciseResult[];
  totalPoints: number;
  achievements: string[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  condition: (progress: UserProgress) => boolean;
  unlockedAt?: string;
}

export interface DailyStats {
  date: string;
  exercisesCompleted: number;
  correctAnswers: number;
  pointsEarned: number;
  timeSpent: number;
}
