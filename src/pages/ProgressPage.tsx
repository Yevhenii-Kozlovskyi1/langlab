import type { UserProgress } from '../types/index.ts';
import { achievements } from '../data/achievements';

interface ProgressPageProps {
  progress: UserProgress;
}

const ProgressPage = ({ progress }: ProgressPageProps) => {
  const accuracy = progress.exerciseResults.length > 0
    ? Math.round(
        (progress.exerciseResults.filter((r) => r.isCorrect).length /
          progress.exerciseResults.length) *
          100
      )
    : 0;

  const unlockedAchievements = achievements.filter((a) =>
    progress.achievements.includes(a.id)
  );

  const lockedAchievements = achievements.filter(
    (a) => !progress.achievements.includes(a.id)
  );

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="card">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Your Progress</h2>
        <p className="text-gray-600">
          Track your learning journey and celebrate your achievements!
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card bg-gradient-to-br from-orange-50 to-orange-100 border-2 border-orange-200">
          <div className="text-center">
            <span className="text-5xl block mb-2">🔥</span>
            <p className="text-3xl font-bold text-orange-600 mb-1">
              {progress.currentStreak}
            </p>
            <p className="text-sm text-gray-600">Day Streak</p>
            <p className="text-xs text-gray-500 mt-1">
              Longest: {progress.longestStreak} days
            </p>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-200">
          <div className="text-center">
            <span className="text-5xl block mb-2">📚</span>
            <p className="text-3xl font-bold text-blue-600 mb-1">
              {progress.totalLessonsCompleted}
            </p>
            <p className="text-sm text-gray-600">Lessons Completed</p>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-200">
          <div className="text-center">
            <span className="text-5xl block mb-2">🎯</span>
            <p className="text-3xl font-bold text-green-600 mb-1">{accuracy}%</p>
            <p className="text-sm text-gray-600">Accuracy</p>
            <p className="text-xs text-gray-500 mt-1">
              {progress.exerciseResults.filter((r) => r.isCorrect).length} /{' '}
              {progress.exerciseResults.length} correct
            </p>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-yellow-50 to-yellow-100 border-2 border-yellow-200">
          <div className="text-center">
            <span className="text-5xl block mb-2">⭐</span>
            <p className="text-3xl font-bold text-yellow-600 mb-1">
              {progress.totalPoints}
            </p>
            <p className="text-sm text-gray-600">Total Points</p>
          </div>
        </div>
      </div>

      {/* Achievements Section */}
      <div>
        <h3 className="text-2xl font-bold text-gray-800 mb-4">
          Achievements ({unlockedAchievements.length}/{achievements.length})
        </h3>

        {/* Unlocked Achievements */}
        {unlockedAchievements.length > 0 && (
          <div className="mb-6">
            <h4 className="text-lg font-semibold text-gray-700 mb-3">
              Unlocked 🎉
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {unlockedAchievements.map((achievement) => (
                <div
                  key={achievement.id}
                  className="card bg-gradient-to-br from-yellow-50 to-yellow-100 border-2 border-yellow-300"
                >
                  <div className="flex items-start space-x-3">
                    <span className="text-4xl">{achievement.icon}</span>
                    <div>
                      <h5 className="font-bold text-gray-800 mb-1">
                        {achievement.title}
                      </h5>
                      <p className="text-sm text-gray-600">
                        {achievement.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Locked Achievements */}
        {lockedAchievements.length > 0 && (
          <div>
            <h4 className="text-lg font-semibold text-gray-700 mb-3">
              Locked 🔒
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {lockedAchievements.map((achievement) => (
                <div
                  key={achievement.id}
                  className="card bg-gray-50 border-2 border-gray-200 opacity-60"
                >
                  <div className="flex items-start space-x-3">
                    <span className="text-4xl grayscale">
                      {achievement.icon}
                    </span>
                    <div>
                      <h5 className="font-bold text-gray-600 mb-1">
                        {achievement.title}
                      </h5>
                      <p className="text-sm text-gray-500">
                        {achievement.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Recent Activity */}
      {progress.exerciseResults.length > 0 && (
        <div className="card">
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            Recent Activity
          </h3>
          <div className="space-y-2">
            {progress.exerciseResults
              .slice(-10)
              .reverse()
              .map((result, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-xl">
                      {result.isCorrect ? '✅' : '❌'}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-gray-800">
                        Exercise {result.exerciseId}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(result.attemptDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-primary-600">
                    +{result.isCorrect ? 10 : 2} pts
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProgressPage;
