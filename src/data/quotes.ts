import type { Quote } from '../types/index.ts';
import { generateQuote } from '../services/aiService';

// Fallback quotes in case API fails
const fallbackQuotes: Quote[] = [
  {
    text: 'The limits of my language mean the limits of my world.',
    author: 'Ludwig Wittgenstein'
  },
  {
    text: 'Learning is a treasure that will follow its owner everywhere.',
    author: 'Chinese Proverb'
  },
  {
    text: 'The beautiful thing about learning is that no one can take it away from you.',
    author: 'B.B. King'
  }
];

// Get a random quote from external API (dynamic)
export const getRandomQuote = async (): Promise<Quote> => {
  try {
    return await generateQuote();
  } catch (error) {
    console.error('Failed to fetch quote from API, using fallback:', error);
    return fallbackQuotes[Math.floor(Math.random() * fallbackQuotes.length)];
  }
};

export const encouragingMessages = [
  'Great job! Keep up the excellent work! 🎉',
  'You\'re on fire! Your dedication is inspiring! 🔥',
  'Fantastic progress! You\'re getting better every day! ⭐',
  'Well done! Consistency is key to mastery! 💪',
  'Amazing work! You\'re building a valuable skill! 🌟',
  'Keep it up! Every lesson brings you closer to fluency! 🚀',
  'Excellent! Your hard work is paying off! 👏',
  'Wonderful progress! You should be proud! 🎯',
  'Outstanding! You\'re making learning look easy! ✨',
  'Impressive! Your commitment is commendable! 🏆'
];

export const getEncouragingMessage = (): string => {
  return encouragingMessages[Math.floor(Math.random() * encouragingMessages.length)];
};
