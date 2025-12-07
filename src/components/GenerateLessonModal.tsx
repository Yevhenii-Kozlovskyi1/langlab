import { useState } from 'react';
import { generateLesson } from '../services/aiService';
import type { LessonCategory } from '../types/index.ts';

interface GenerateLessonModalProps {
  onClose: () => void;
  onLessonGenerated: (lessonId: string) => void;
}

const GenerateLessonModal = ({ onClose, onLessonGenerated }: GenerateLessonModalProps) => {
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [categories, setCategories] = useState<LessonCategory[]>(['vocabulary', 'phrases']);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const allCategories: LessonCategory[] = ['vocabulary', 'grammar', 'phrases', 'idioms', 'reading'];

  const randomTopics = [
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

  const toggleCategory = (category: LessonCategory) => {
    if (categories.includes(category)) {
      setCategories(categories.filter(c => c !== category));
    } else {
      setCategories([...categories, category]);
    }
  };

  const handleRandomTopic = () => {
    const randomIndex = Math.floor(Math.random() * randomTopics.length);
    setTopic(randomTopics[randomIndex]);
    setError(null);
  };

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError('Please enter a topic');
      return;
    }

    if (categories.length === 0) {
      setError('Please select at least one category');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const generatedLesson = await generateLesson({
        topic: topic.trim(),
        difficulty,
        categories,
        exerciseCount: 5
      });

      // Store the generated lesson in localStorage
      const existingLessons = JSON.parse(localStorage.getItem('custom_lessons') || '[]');
      const newLesson = {
        id: `custom-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        title: generatedLesson.title,
        description: generatedLesson.description,
        categories,
        exercises: generatedLesson.exercises.map((ex: any, idx: number) => ({
          ...ex,
          id: `ex-custom-${Date.now()}-${idx}`
        })),
        motivationalQuote: {
          text: 'Custom lessons help you learn exactly what you need!',
          author: 'LangLab AI'
        }
      };

      existingLessons.push(newLesson);
      localStorage.setItem('custom_lessons', JSON.stringify(existingLessons));

      onLessonGenerated(newLesson.id);
      onClose();
    } catch (err) {
      console.error('Error generating lesson:', err);
      setError('Failed to generate lesson. Please check your API key and try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Generate Custom Lesson</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl"
              disabled={isGenerating}
            >
              ×
            </button>
          </div>

          {/* Topic Input */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Lesson Topic
            </label>
            <div className="flex space-x-2">
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Business Emails, Travel Phrases, Job Interviews..."
                className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-500 focus:outline-none"
                disabled={isGenerating}
              />
              <button
                onClick={handleRandomTopic}
                disabled={isGenerating}
                className="px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-medium hover:from-purple-600 hover:to-pink-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 whitespace-nowrap"
                title="Generate random topic"
              >
                <span className="text-xl">🎲</span>
                <span className="hidden sm:inline">Random</span>
              </button>
            </div>
            <p className="mt-2 text-xs text-gray-500">
              Click the Random button to get a topic suggestion, or type your own
            </p>
          </div>

          {/* Difficulty */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Difficulty Level
            </label>
            <div className="grid grid-cols-3 gap-3">
              {(['easy', 'medium', 'hard'] as const).map((level) => (
                <button
                  key={level}
                  onClick={() => setDifficulty(level)}
                  disabled={isGenerating}
                  className={`px-4 py-3 rounded-lg font-medium transition-colors ${
                    difficulty === level
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {level.charAt(0).toUpperCase() + level.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Categories */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Focus Areas (select at least one)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {allCategories.map((category) => (
                <button
                  key={category}
                  onClick={() => toggleCategory(category)}
                  disabled={isGenerating}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    categories.includes(category)
                      ? 'bg-primary-100 text-primary-700 border-2 border-primary-500'
                      : 'bg-gray-50 text-gray-600 border-2 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          {/* Info */}
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-700">
              <span className="font-semibold">Powered by Groq AI</span> - Your custom lesson will be generated in seconds with 5 tailored exercises!
            </p>
          </div>

          {/* Actions */}
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="flex-1 btn-secondary"
              disabled={isGenerating}
            >
              Cancel
            </button>
            <button
              onClick={handleGenerate}
              className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isGenerating}
            >
              {isGenerating ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Generating...
                </span>
              ) : (
                'Generate Lesson'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GenerateLessonModal;
