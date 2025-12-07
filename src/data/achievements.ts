import type { Achievement } from '../types/index.ts';

// Dynamic achievement system - no hardcoded achievements!
// Achievement conditions are defined as reusable templates
// Achievement titles/descriptions are AI-generated and stored in localStorage

interface AchievementTemplate {
  id: string;
  conditionType: 'lessons-completed' | 'streak' | 'perfect-score' | 'exercises-count' | 'accuracy' | 'speed';
  conditionValue?: number;
  condition: (progress: any) => boolean;
}

// Core achievement condition templates (logic-based, not hardcoded data)
const achievementTemplates: AchievementTemplate[] = [
  {
    id: 'first-lesson',
    conditionType: 'lessons-completed',
    conditionValue: 1,
    condition: (progress) => progress.totalLessonsCompleted >= 1
  },
  {
    id: 'three-day-streak',
    conditionType: 'streak',
    conditionValue: 3,
    condition: (progress) => progress.currentStreak >= 3
  },
  {
    id: 'week-warrior',
    conditionType: 'streak',
    conditionValue: 7,
    condition: (progress) => progress.currentStreak >= 7
  },
  {
    id: 'perfect-score',
    conditionType: 'perfect-score',
    condition: (progress) => {
      const lessonResults = progress.exerciseResults.reduce((acc, result) => {
        if (!acc[result.lessonId]) {
          acc[result.lessonId] = { correct: 0, total: 0 };
        }
        acc[result.lessonId].total++;
        if (result.isCorrect) acc[result.lessonId].correct++;
        return acc;
      }, {} as Record<string, { correct: number; total: number }>);

      return Object.values(lessonResults).some(
        lesson => lesson.total >= 5 && lesson.correct === lesson.total
      );
    }
  },
  {
    id: 'ten-lessons',
    conditionType: 'lessons-completed',
    conditionValue: 10,
    condition: (progress) => progress.totalLessonsCompleted >= 10
  },
  {
    id: 'hundred-exercises',
    conditionType: 'exercises-count',
    conditionValue: 100,
    condition: (progress) => progress.exerciseResults.length >= 100
  },
  {
    id: 'two-week-streak',
    conditionType: 'streak',
    conditionValue: 14,
    condition: (progress) => progress.currentStreak >= 14
  },
  {
    id: 'month-streak',
    conditionType: 'streak',
    conditionValue: 30,
    condition: (progress) => progress.currentStreak >= 30
  },
  {
    id: 'quick-learner',
    conditionType: 'speed',
    conditionValue: 300,
    condition: (progress) => {
      const lessonTimes = progress.exerciseResults.reduce((acc, result) => {
        if (!acc[result.lessonId]) acc[result.lessonId] = 0;
        acc[result.lessonId] += result.timeTaken || 0;
        return acc;
      }, {} as Record<string, number>);

      return Object.values(lessonTimes).some(time => time < 300);
    }
  },
  {
    id: 'accuracy-master',
    conditionType: 'accuracy',
    conditionValue: 90,
    condition: (progress) => {
      if (progress.exerciseResults.length < 50) return false;
      const recentResults = progress.exerciseResults.slice(-50);
      const correctCount = recentResults.filter(r => r.isCorrect).length;
      return (correctCount / 50) >= 0.9;
    }
  }
];

// Fallback achievement data (used if AI generation fails)
const defaultAchievementData: Record<string, { title: string; description: string; icon: string }> = {
  'first-lesson': { title: 'First Steps', description: 'Complete your first lesson', icon: '🎯' },
  'three-day-streak': { title: 'Getting Consistent', description: 'Maintain a 3-day streak', icon: '🔥' },
  'week-warrior': { title: 'Week Warrior', description: 'Maintain a 7-day streak', icon: '⚡' },
  'perfect-score': { title: 'Perfectionist', description: 'Get 100% on a lesson', icon: '💯' },
  'ten-lessons': { title: 'Dedicated Learner', description: 'Complete 10 lessons', icon: '📚' },
  'hundred-exercises': { title: 'Practice Makes Perfect', description: 'Complete 100 exercises', icon: '💪' },
  'two-week-streak': { title: 'Unstoppable', description: 'Maintain a 14-day streak', icon: '🌟' },
  'month-streak': { title: 'Legend', description: 'Maintain a 30-day streak', icon: '👑' },
  'quick-learner': { title: 'Quick Learner', description: 'Complete a lesson in under 5 minutes', icon: '⚡' },
  'accuracy-master': { title: 'Accuracy Master', description: 'Achieve 90% accuracy over 50 exercises', icon: '🎯' }
};

// Get all achievements (loads from localStorage or uses defaults)
export const getAchievements = (): Achievement[] => {
  try {
    const storedAchievements = localStorage.getItem('achievements_data');

    if (storedAchievements) {
      const achievementData = JSON.parse(storedAchievements);

      // Combine stored data with condition functions
      return achievementTemplates.map(template => ({
        id: template.id,
        title: achievementData[template.id]?.title || defaultAchievementData[template.id].title,
        description: achievementData[template.id]?.description || defaultAchievementData[template.id].description,
        icon: achievementData[template.id]?.icon || defaultAchievementData[template.id].icon,
        condition: template.condition
      }));
    }
  } catch (error) {
    console.error('Error loading achievements from localStorage:', error);
  }

  // Return default achievements
  return achievementTemplates.map(template => ({
    id: template.id,
    title: defaultAchievementData[template.id].title,
    description: defaultAchievementData[template.id].description,
    icon: defaultAchievementData[template.id].icon,
    condition: template.condition
  }));
};

// For backward compatibility
export const achievements = getAchievements();

export const checkNewAchievements = (progress: any, previousProgress: any): Achievement[] => {
  const newAchievements: Achievement[] = [];
  const currentAchievements = getAchievements(); // Get fresh achievement list

  currentAchievements.forEach(achievement => {
    const wasUnlocked = previousProgress?.achievements?.includes(achievement.id);
    const isNowUnlocked = achievement.condition(progress);

    if (!wasUnlocked && isNowUnlocked) {
      newAchievements.push(achievement);
    }
  });

  return newAchievements;
};
