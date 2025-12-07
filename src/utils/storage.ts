import type { UserProgress, ExerciseResult } from '../types/index.ts';

const STORAGE_KEY = 'langlab_user_progress';

const defaultProgress: UserProgress = {
  userId: 'default-user',
  currentStreak: 0,
  longestStreak: 0,
  totalLessonsCompleted: 0,
  lastCompletedDate: '',
  completedLessons: [],
  exerciseResults: [],
  totalPoints: 0,
  achievements: []
};

export const loadProgress = (): UserProgress => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error loading progress:', error);
  }
  return { ...defaultProgress };
};

export const saveProgress = (progress: UserProgress): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (error) {
    console.error('Error saving progress:', error);
  }
};

export const updateStreak = (progress: UserProgress): UserProgress => {
  const today = new Date().toISOString().split('T')[0];
  const lastDate = progress.lastCompletedDate;

  if (!lastDate) {
    return {
      ...progress,
      currentStreak: 1,
      longestStreak: Math.max(1, progress.longestStreak),
      lastCompletedDate: today
    };
  }

  const lastCompletedDate = new Date(lastDate);
  const todayDate = new Date(today);
  const diffTime = todayDate.getTime() - lastCompletedDate.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  let newStreak = progress.currentStreak;

  if (diffDays === 0) {
    // Same day, no change
    return progress;
  } else if (diffDays === 1) {
    // Consecutive day
    newStreak = progress.currentStreak + 1;
  } else {
    // Streak broken
    newStreak = 1;
  }

  return {
    ...progress,
    currentStreak: newStreak,
    longestStreak: Math.max(newStreak, progress.longestStreak),
    lastCompletedDate: today
  };
};

export const addExerciseResult = (
  progress: UserProgress,
  result: Omit<ExerciseResult, 'attemptDate'>
): UserProgress => {
  const newResult: ExerciseResult = {
    ...result,
    attemptDate: new Date().toISOString()
  };

  const points = result.isCorrect ? 10 : 2; // 10 points for correct, 2 for attempt

  return {
    ...progress,
    exerciseResults: [...progress.exerciseResults, newResult],
    totalPoints: progress.totalPoints + points
  };
};

export const markLessonComplete = (
  progress: UserProgress,
  lessonId: string
): UserProgress => {
  if (progress.completedLessons.includes(lessonId)) {
    return progress;
  }

  const updatedProgress = {
    ...progress,
    completedLessons: [...progress.completedLessons, lessonId],
    totalLessonsCompleted: progress.totalLessonsCompleted + 1
  };

  return updateStreak(updatedProgress);
};

export const addAchievement = (
  progress: UserProgress,
  achievementId: string
): UserProgress => {
  if (progress.achievements.includes(achievementId)) {
    return progress;
  }

  return {
    ...progress,
    achievements: [...progress.achievements, achievementId]
  };
};

export const resetProgress = (): UserProgress => {
  const fresh = { ...defaultProgress };
  saveProgress(fresh);
  return fresh;
};
