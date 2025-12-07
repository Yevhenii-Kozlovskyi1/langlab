import { useState, useEffect } from 'react';
import type { UserProgress, ExerciseResult } from '../types/index.ts';
import {
  loadProgress,
  saveProgress,
  addExerciseResult,
  markLessonComplete,
  addAchievement
} from '../utils/storage';
import { checkNewAchievements } from '../data/achievements';

export const useProgress = () => {
  const [progress, setProgress] = useState<UserProgress>(loadProgress());
  const [newAchievements, setNewAchievements] = useState<string[]>([]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const recordExerciseResult = (result: Omit<ExerciseResult, 'attemptDate'>) => {
    setProgress(prev => {
      const newProgress = addExerciseResult(prev, result);

      // Check for new achievements
      const unlocked = checkNewAchievements(newProgress, prev);
      if (unlocked.length > 0) {
        setNewAchievements(unlocked.map(a => a.id));
        unlocked.forEach(achievement => {
          newProgress.achievements.push(achievement.id);
        });
      }

      return newProgress;
    });
  };

  const completLesson = (lessonId: string) => {
    setProgress(prev => {
      const newProgress = markLessonComplete(prev, lessonId);

      // Check for new achievements
      const unlocked = checkNewAchievements(newProgress, prev);
      if (unlocked.length > 0) {
        setNewAchievements(unlocked.map(a => a.id));
        unlocked.forEach(achievement => {
          newProgress.achievements.push(achievement.id);
        });
      }

      return newProgress;
    });
  };

  const unlockAchievement = (achievementId: string) => {
    setProgress(prev => addAchievement(prev, achievementId));
  };

  const clearNewAchievements = () => {
    setNewAchievements([]);
  };

  return {
    progress,
    recordExerciseResult,
    completLesson,
    unlockAchievement,
    newAchievements,
    clearNewAchievements
  };
};
