import { useEffect } from 'react';
import { achievements } from '../data/achievements';

interface AchievementNotificationProps {
  achievementIds: string[];
  onClose: () => void;
}

const AchievementNotification = ({
  achievementIds,
  onClose
}: AchievementNotificationProps) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 5000);

    return () => clearTimeout(timer);
  }, [onClose]);

  const unlockedAchievements = achievements.filter((a) =>
    achievementIds.includes(a.id)
  );

  if (unlockedAchievements.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-3">
      {unlockedAchievements.map((achievement) => (
        <div
          key={achievement.id}
          className="card bg-gradient-to-r from-yellow-400 to-orange-400 text-white shadow-2xl animate-bounce max-w-sm"
        >
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-3">
              <span className="text-5xl">{achievement.icon}</span>
              <div>
                <p className="text-sm font-semibold mb-1">
                  Achievement Unlocked!
                </p>
                <h4 className="text-xl font-bold mb-1">{achievement.title}</h4>
                <p className="text-sm opacity-90">{achievement.description}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 text-xl"
            >
              ×
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default AchievementNotification;
