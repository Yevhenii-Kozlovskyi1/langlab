import { useState } from 'react';
import { useProgress } from './hooks/useProgress';
import HomePage from './pages/HomePage';
import LessonPage from './pages/LessonPage';
import ProgressPage from './pages/ProgressPage';
import CELPIPPage from './pages/CELPIPPage';
import AchievementNotification from './components/AchievementNotification';

type Page = 'home' | 'lesson' | 'progress' | 'celpip';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const progressHook = useProgress();

  const navigateToLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setCurrentPage('lesson');
  };

  const navigateToHome = () => {
    setCurrentPage('home');
    setSelectedLessonId(null);
  };

  const navigateToProgress = () => {
    setCurrentPage('progress');
  };

  const navigateToCELPIP = () => {
    setCurrentPage('celpip');
  };

  return (
    <div className="min-h-screen">
      {/* Navigation Header */}
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-3xl">📚</span>
              <h1 className="text-2xl font-bold text-primary-600">LangLab</h1>
            </div>
            <nav className="flex space-x-4">
              <button
                onClick={navigateToHome}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentPage === 'home'
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Home
              </button>
              <button
                onClick={navigateToCELPIP}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentPage === 'celpip'
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                🍁 CELPIP
              </button>
              <button
                onClick={navigateToProgress}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentPage === 'progress'
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Progress
              </button>
            </nav>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 bg-orange-100 px-3 py-1 rounded-full">
                <span className="text-xl">🔥</span>
                <span className="font-bold text-orange-600">
                  {progressHook.progress.currentStreak}
                </span>
              </div>
              <div className="flex items-center space-x-2 bg-yellow-100 px-3 py-1 rounded-full">
                <span className="text-xl">⭐</span>
                <span className="font-bold text-yellow-600">
                  {progressHook.progress.totalPoints}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentPage === 'home' && (
          <HomePage
            progress={progressHook.progress}
            onStartLesson={navigateToLesson}
            onNavigateToCELPIP={navigateToCELPIP}
          />
        )}
        {currentPage === 'lesson' && selectedLessonId && (
          <LessonPage
            lessonId={selectedLessonId}
            progress={progressHook.progress}
            onComplete={navigateToHome}
            onExerciseComplete={progressHook.recordExerciseResult}
            onLessonComplete={progressHook.completLesson}
          />
        )}
        {currentPage === 'celpip' && (
          <CELPIPPage
            progress={progressHook.progress}
            onExerciseComplete={(isCorrect) => {
              progressHook.recordExerciseResult({
                exerciseId: `celpip-${Date.now()}`,
                lessonId: 'celpip-practice',
                isCorrect
              });
            }}
          />
        )}
        {currentPage === 'progress' && (
          <ProgressPage progress={progressHook.progress} />
        )}
      </main>

      {/* Achievement Notifications */}
      {progressHook.newAchievements.length > 0 && (
        <AchievementNotification
          achievementIds={progressHook.newAchievements}
          onClose={progressHook.clearNewAchievements}
        />
      )}
    </div>
  );
}

export default App;
