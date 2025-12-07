import type { Lesson } from '../types/index.ts';
import { generateLesson } from '../services/aiService';

// No hardcoded lessons - everything is dynamically generated!

// Topics for auto-generating daily lessons
const dailyTopics = [
  'Business Communication',
  'Travel English',
  'Job Interviews',
  'Restaurant Conversations',
  'Medical Vocabulary',
  'Shopping and Retail',
  'Academic Writing',
  'Social Media Language',
  'Technology and Computers',
  'Sports and Fitness',
  'Food and Cooking',
  'Movies and Entertainment',
  'Weather and Climate',
  'Housing and Real Estate',
  'Banking and Finance',
  'Environmental Issues',
  'Health and Wellness',
  'Fashion and Style',
  'Education and Learning',
  'Transportation and Commuting',
  'Family and Relationships',
  'Hobbies and Leisure',
  'Cultural Events',
  'News and Current Events',
  'Email Etiquette'
];

// Get today's lesson (dynamically generated)
export const getTodayLesson = async (): Promise<Lesson | null> => {
  try {
    // Check if we already have a lesson for today in localStorage
    const today = new Date().toISOString().split('T')[0];
    const storedLessons = localStorage.getItem('daily_lessons');

    if (storedLessons) {
      const lessons: Lesson[] = JSON.parse(storedLessons);
      const todayLesson = lessons.find(l => l.date === today);
      if (todayLesson) {
        return todayLesson;
      }
    }

    // Generate a new lesson for today
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
    const topicIndex = dayOfYear % dailyTopics.length;
    const topic = dailyTopics[topicIndex];

    const difficulties: Array<'easy' | 'medium' | 'hard'> = ['easy', 'medium', 'hard'];
    const difficulty = difficulties[dayOfYear % 3];

    const generatedLesson = await generateLesson({
      topic,
      difficulty,
      categories: ['vocabulary', 'grammar', 'phrases'],
      exerciseCount: 5
    });

    const newLesson: Lesson = {
      id: `daily-${today}`,
      date: today,
      title: generatedLesson.title,
      description: generatedLesson.description,
      categories: ['vocabulary', 'grammar', 'phrases'],
      exercises: generatedLesson.exercises.map((ex: any, idx: number) => ({
        ...ex,
        id: `ex-daily-${today}-${idx}`
      })),
      motivationalQuote: {
        text: 'Every day is a new opportunity to learn!',
        author: 'LangLab AI'
      }
    };

    // Store the generated lesson
    const allLessons = storedLessons ? JSON.parse(storedLessons) : [];
    allLessons.push(newLesson);

    // Keep only last 7 days of lessons
    const recentLessons = allLessons.slice(-7);
    localStorage.setItem('daily_lessons', JSON.stringify(recentLessons));

    return newLesson;
  } catch (error) {
    console.error('Error generating today\'s lesson:', error);
    return null;
  }
};

// Get lesson by ID (checks custom lessons, daily lessons, and localStorage)
export const getLessonById = (id: string): Lesson | undefined => {
  // Check custom lessons first
  if (id.startsWith('custom-')) {
    try {
      const customLessons = JSON.parse(localStorage.getItem('custom_lessons') || '[]');
      const customLesson = customLessons.find((lesson: Lesson) => lesson.id === id);
      if (customLesson) return customLesson;
    } catch (error) {
      console.error('Error loading custom lesson:', error);
    }
  }

  // Check daily lessons
  if (id.startsWith('daily-')) {
    try {
      const dailyLessons = JSON.parse(localStorage.getItem('daily_lessons') || '[]');
      const dailyLesson = dailyLessons.find((lesson: Lesson) => lesson.id === id);
      if (dailyLesson) return dailyLesson;
    } catch (error) {
      console.error('Error loading daily lesson:', error);
    }
  }

  return undefined;
};

// Get all available lessons (custom + daily)
export const getAllLessons = (): Lesson[] => {
  const allLessons: Lesson[] = [];

  try {
    const customLessons = JSON.parse(localStorage.getItem('custom_lessons') || '[]');
    allLessons.push(...customLessons);
  } catch (error) {
    console.error('Error loading custom lessons:', error);
  }

  try {
    const dailyLessons = JSON.parse(localStorage.getItem('daily_lessons') || '[]');
    allLessons.push(...dailyLessons);
  } catch (error) {
    console.error('Error loading daily lessons:', error);
  }

  return allLessons;
};

// For backward compatibility - export empty array
export const lessons: Lesson[] = [];
