import { useState, useEffect } from 'react';
import type { UserProgress, Lesson, Quote } from '../types/index.ts';
import { getTodayLesson, getAllLessons } from '../data/lessons';
import { getRandomQuote } from '../data/quotes';
import GenerateLessonModal from '../components/GenerateLessonModal';

interface HomePageProps {
  progress: UserProgress;
  onStartLesson: (lessonId: string) => void;
  onNavigateToCELPIP?: () => void;
}

const HomePage = ({ progress, onStartLesson, onNavigateToCELPIP }: HomePageProps) => {
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [todayLesson, setTodayLesson] = useState<Lesson | null>(null);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [allLessons, setAllLessons] = useState<Lesson[]>([]);
  const [isLoadingLesson, setIsLoadingLesson] = useState(true);

  // Load today's lesson and quote
  useEffect(() => {
    const loadData = async () => {
      setIsLoadingLesson(true);
      try {
        // Load today's lesson (AI-generated)
        const lesson = await getTodayLesson();
        setTodayLesson(lesson);

        // Load random quote (from API)
        const randomQuote = await getRandomQuote();
        setQuote(randomQuote);

        // Load all lessons
        const lessons = getAllLessons();
        setAllLessons(lessons);
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setIsLoadingLesson(false);
      }
    };

    loadData();
  }, [showGenerateModal]); // Reload when modal closes

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">
              Welcome to LangLab! 👋
            </h2>
            <p className="text-gray-600">
              Your daily English learning journey starts here. Stay consistent and watch yourself improve!
            </p>
          </div>
          <button
            onClick={() => setShowGenerateModal(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <span className="text-xl">✨</span>
            <span>Generate Lesson</span>
          </button>
        </div>
      </div>

      {/* Motivational Quote */}
      {quote && (
        <div className="card bg-gradient-to-r from-primary-500 to-indigo-600 text-white">
          <div className="flex items-start space-x-3">
            <span className="text-3xl">💭</span>
            <div>
              <p className="text-lg italic mb-2">"{quote.text}"</p>
              <p className="text-sm text-primary-100">— {quote.author}</p>
            </div>
          </div>
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card bg-gradient-to-br from-orange-50 to-orange-100 border-2 border-orange-200">
          <div className="flex items-center space-x-3">
            <span className="text-4xl">🔥</span>
            <div>
              <p className="text-sm text-gray-600">Current Streak</p>
              <p className="text-2xl font-bold text-orange-600">
                {progress.currentStreak} days
              </p>
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-200">
          <div className="flex items-center space-x-3">
            <span className="text-4xl">📚</span>
            <div>
              <p className="text-sm text-gray-600">Lessons Completed</p>
              <p className="text-2xl font-bold text-blue-600">
                {progress.totalLessonsCompleted}
              </p>
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-yellow-50 to-yellow-100 border-2 border-yellow-200">
          <div className="flex items-center space-x-3">
            <span className="text-4xl">⭐</span>
            <div>
              <p className="text-sm text-gray-600">Total Points</p>
              <p className="text-2xl font-bold text-yellow-600">
                {progress.totalPoints}
              </p>
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-purple-50 to-purple-100 border-2 border-purple-200">
          <div className="flex items-center space-x-3">
            <span className="text-4xl">🏆</span>
            <div>
              <p className="text-sm text-gray-600">Achievements</p>
              <p className="text-2xl font-bold text-purple-600">
                {progress.achievements.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CELPIP Practice Callout */}
      {onNavigateToCELPIP && (
        <div className="card bg-gradient-to-r from-red-500 to-red-600 text-white border-2 border-red-700">
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-4 flex-1">
              <span className="text-6xl">🍁</span>
              <div className="flex-1">
                <h3 className="text-2xl font-bold mb-2">CELPIP Test Preparation</h3>
                <p className="text-red-100 mb-4">
                  Prepare for the Canadian English Language Proficiency Index Program with
                  AI-generated exercises for Reading, Writing, Listening, and Vocabulary.
                </p>
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="px-3 py-1 bg-white/20 rounded-full text-sm">📖 Reading</span>
                  <span className="px-3 py-1 bg-white/20 rounded-full text-sm">✍️ Writing</span>
                  <span className="px-3 py-1 bg-white/20 rounded-full text-sm">🎧 Listening</span>
                  <span className="px-3 py-1 bg-white/20 rounded-full text-sm">📚 Vocabulary</span>
                </div>
                <button
                  onClick={onNavigateToCELPIP}
                  className="bg-white text-red-600 px-6 py-3 rounded-lg font-semibold hover:bg-red-50 transition-colors"
                >
                  Start CELPIP Practice →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Today's Lesson - Loading State */}
      {isLoadingLesson && !todayLesson && (
        <div className="card border-2 border-primary-200">
          <div className="flex items-center space-x-4">
            <div className="animate-spin text-4xl">⏳</div>
            <div>
              <h3 className="text-xl font-bold text-gray-800">Generating Today's Lesson...</h3>
              <p className="text-gray-600">AI is creating a personalized lesson just for you!</p>
            </div>
          </div>
        </div>
      )}

      {/* Today's Lesson */}
      {todayLesson && (
        <div className="card border-2 border-primary-200">
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-2xl">🎯</span>
                <h3 className="text-2xl font-bold text-gray-800">Today's Lesson</h3>
              </div>
              <h4 className="text-xl font-semibold text-primary-600 mb-2">
                {todayLesson.title}
              </h4>
              <p className="text-gray-600 mb-4">{todayLesson.description}</p>

              {/* Categories */}
              <div className="flex flex-wrap gap-2 mb-4">
                {todayLesson.categories.map((category) => (
                  <span
                    key={category}
                    className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-medium"
                  >
                    {category}
                  </span>
                ))}
              </div>

              <div className="flex items-center space-x-4 text-sm text-gray-600 mb-4">
                <span>📝 {todayLesson.exercises.length} exercises</span>
                <span>⏱️ ~10 minutes</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onStartLesson(todayLesson.id)}
            className="btn-primary w-full md:w-auto"
            disabled={progress.completedLessons.includes(todayLesson.id)}
          >
            {progress.completedLessons.includes(todayLesson.id)
              ? '✓ Completed Today'
              : 'Start Learning →'}
          </button>
        </div>
      )}

      {/* All Lessons */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-2xl font-bold text-gray-800">
            All Lessons {allLessons.filter(l => l.id.startsWith('custom-')).length > 0 && `(${allLessons.filter(l => l.id.startsWith('custom-')).length} custom)`}
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {allLessons.map((lesson) => {
            const isCompleted = progress.completedLessons.includes(lesson.id);
            const isCustom = lesson.id.startsWith('custom-');
            return (
              <div
                key={lesson.id}
                className={`card border-2 transition-all ${
                  isCompleted
                    ? 'border-green-200 bg-green-50'
                    : isCustom
                    ? 'border-purple-200 bg-purple-50 hover:border-purple-400'
                    : 'border-gray-200 hover:border-primary-300'
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      {isCompleted && <span className="text-xl">✅</span>}
                      {isCustom && <span className="text-xl">✨</span>}
                      <h4 className="text-lg font-semibold text-gray-800">
                        {lesson.title}
                      </h4>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{lesson.description}</p>
                    <div className="flex flex-wrap gap-2">
                      {lesson.categories.map((category: string) => (
                        <span
                          key={category}
                          className={`px-2 py-1 rounded text-xs ${
                            isCustom
                              ? 'bg-purple-100 text-purple-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {category}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => onStartLesson(lesson.id)}
                  className={`${
                    isCompleted ? 'btn-secondary' : 'btn-primary'
                  } w-full text-sm`}
                >
                  {isCompleted ? 'Review Lesson' : 'Start Lesson'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Generate Lesson Modal */}
      {showGenerateModal && (
        <GenerateLessonModal
          onClose={() => setShowGenerateModal(false)}
          onLessonGenerated={(lessonId) => {
            setShowGenerateModal(false);
            onStartLesson(lessonId);
          }}
        />
      )}
    </div>
  );
};

export default HomePage;
