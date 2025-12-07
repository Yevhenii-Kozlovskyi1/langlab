import { useState, useEffect } from 'react';
import type { Exercise } from '../types/index.ts';
import { getExerciseHint } from '../services/aiService';

interface ExerciseCardProps {
  exercise: Exercise;
  onComplete: (isCorrect: boolean) => void;
  onNext: () => void;
  onPrevious?: () => void;
  isAnswered: boolean;
  previousAnswer?: boolean;
}

const ExerciseCard = ({
  exercise,
  onComplete,
  onNext,
  onPrevious,
  isAnswered,
  previousAnswer
}: ExerciseCardProps) => {
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [showResult, setShowResult] = useState(isAnswered);
  const [isCorrect, setIsCorrect] = useState(previousAnswer || false);
  const [hint, setHint] = useState<string | null>(null);
  const [loadingHint, setLoadingHint] = useState(false);

  useEffect(() => {
    setSelectedAnswer('');
    setShowResult(isAnswered);
    setIsCorrect(previousAnswer || false);
    setHint(null);
  }, [exercise.id, isAnswered, previousAnswer]);

  const handleSubmit = () => {
    if (!selectedAnswer) return;

    const correct = selectedAnswer.toLowerCase().trim() === exercise.correctAnswer.toLowerCase().trim();
    setIsCorrect(correct);
    setShowResult(true);

    if (!isAnswered) {
      onComplete(correct);
    }
  };

  const handleContinue = () => {
    onNext();
  };

  const handleGetHint = async () => {
    if (hint || !exercise.options) return;

    setLoadingHint(true);
    try {
      const generatedHint = await getExerciseHint(exercise.question, exercise.options);
      setHint(generatedHint);
    } catch (error) {
      console.error('Error getting hint:', error);
      setHint('Think about the meaning and context of each option. Take your time!');
    } finally {
      setLoadingHint(false);
    }
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      vocabulary: 'bg-blue-100 text-blue-700',
      grammar: 'bg-green-100 text-green-700',
      phrases: 'bg-purple-100 text-purple-700',
      idioms: 'bg-pink-100 text-pink-700',
      reading: 'bg-orange-100 text-orange-700'
    };
    return colors[category] || 'bg-gray-100 text-gray-700';
  };

  const getDifficultyColor = (difficulty: string) => {
    const colors: Record<string, string> = {
      easy: 'bg-green-100 text-green-700',
      medium: 'bg-yellow-100 text-yellow-700',
      hard: 'bg-red-100 text-red-700'
    };
    return colors[difficulty] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="card">
      {/* Exercise Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(exercise.category)}`}>
            {exercise.category}
          </span>
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getDifficultyColor(exercise.difficulty)}`}>
            {exercise.difficulty}
          </span>
        </div>

        {/* Get Hint Button */}
        {!showResult && exercise.options && (
          <button
            onClick={handleGetHint}
            disabled={loadingHint || !!hint}
            className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-lg text-sm font-medium hover:bg-indigo-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            <span className="text-lg">💡</span>
            <span>{loadingHint ? 'Getting hint...' : hint ? 'Hint shown' : 'Get Hint'}</span>
          </button>
        )}
      </div>

      {/* Question */}
      <h3 className="text-xl font-semibold text-gray-800 mb-6">
        {exercise.question}
      </h3>

      {/* AI Hint */}
      {hint && !showResult && (
        <div className="mb-6 p-4 bg-indigo-50 border-2 border-indigo-200 rounded-lg">
          <div className="flex items-start space-x-3">
            <span className="text-2xl">💡</span>
            <div>
              <p className="font-semibold text-indigo-800 mb-1">Hint from AI:</p>
              <p className="text-sm text-indigo-700">{hint}</p>
            </div>
          </div>
        </div>
      )}

      {/* Answer Input based on exercise type */}
      <div className="mb-6">
        {(exercise.type === 'multiple-choice' || exercise.type === 'reading-comprehension' || exercise.type === 'listening-comprehension' || exercise.type === 'vocabulary-builder') && exercise.options && (
          <div className="space-y-3">
            {exercise.options.map((option, index) => (
              <button
                key={index}
                onClick={() => !showResult && setSelectedAnswer(option)}
                disabled={showResult}
                className={`w-full p-4 rounded-lg text-left transition-all ${
                  showResult
                    ? option === exercise.correctAnswer
                      ? 'bg-green-100 border-2 border-green-500 text-green-800'
                      : selectedAnswer === option
                      ? 'bg-red-100 border-2 border-red-500 text-red-800'
                      : 'bg-gray-50 border border-gray-200 text-gray-500'
                    : selectedAnswer === option
                    ? 'bg-primary-100 border-2 border-primary-500 text-primary-800'
                    : 'bg-white border-2 border-gray-200 hover:border-primary-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">{option}</span>
                  {showResult && option === exercise.correctAnswer && (
                    <span className="text-green-600">✓</span>
                  )}
                  {showResult && selectedAnswer === option && option !== exercise.correctAnswer && (
                    <span className="text-red-600">✗</span>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}

        {(exercise.type === 'fill-in-blank' || exercise.type === 'matching') && (
          <div>
            <input
              type="text"
              value={selectedAnswer}
              onChange={(e) => !showResult && setSelectedAnswer(e.target.value)}
              disabled={showResult}
              placeholder="Type your answer..."
              className={`w-full p-4 rounded-lg border-2 text-lg ${
                showResult
                  ? isCorrect
                    ? 'border-green-500 bg-green-50'
                    : 'border-red-500 bg-red-50'
                  : 'border-gray-300 focus:border-primary-500 focus:outline-none'
              }`}
            />
            {showResult && !isCorrect && (
              <p className="mt-2 text-sm text-gray-600">
                Correct answer: <span className="font-semibold text-green-600">{exercise.correctAnswer}</span>
              </p>
            )}
          </div>
        )}

        {exercise.type === 'true-false' && (
          <div className="flex space-x-4">
            {['True', 'False'].map((option) => (
              <button
                key={option}
                onClick={() => !showResult && setSelectedAnswer(option)}
                disabled={showResult}
                className={`flex-1 p-4 rounded-lg font-semibold transition-all ${
                  showResult
                    ? option === exercise.correctAnswer
                      ? 'bg-green-100 border-2 border-green-500 text-green-800'
                      : selectedAnswer === option
                      ? 'bg-red-100 border-2 border-red-500 text-red-800'
                      : 'bg-gray-50 border border-gray-200 text-gray-500'
                    : selectedAnswer === option
                    ? 'bg-primary-100 border-2 border-primary-500 text-primary-800'
                    : 'bg-white border-2 border-gray-200 hover:border-primary-300'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        )}

        {(exercise.type === 'writing-email' || exercise.type === 'writing-survey') && (
          <div>
            <textarea
              value={selectedAnswer}
              onChange={(e) => !showResult && setSelectedAnswer(e.target.value)}
              disabled={showResult}
              placeholder="Type your response... (150-200 words)"
              rows={8}
              className={`w-full p-4 rounded-lg border-2 text-base resize-none ${
                showResult
                  ? isCorrect
                    ? 'border-green-500 bg-green-50'
                    : 'border-yellow-500 bg-yellow-50'
                  : 'border-gray-300 focus:border-primary-500 focus:outline-none'
              }`}
            />
            <div className="mt-2 flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Word count: <span className="font-semibold">{selectedAnswer.trim().split(/\s+/).filter(w => w).length}</span>
              </p>
              {showResult && (
                <p className="text-sm text-gray-600">
                  This is a writing exercise - review your response and the sample answer below.
                </p>
              )}
            </div>
            {showResult && exercise.correctAnswer && (
              <div className="mt-4 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                <p className="text-sm font-semibold text-gray-700 mb-2">Sample Response:</p>
                <p className="text-sm text-gray-700">{exercise.correctAnswer}</p>
              </div>
            )}
          </div>
        )}

        {/* Fallback for any unhandled exercise type or malformed exercises */}
        {exercise.type !== 'multiple-choice' &&
         exercise.type !== 'reading-comprehension' &&
         exercise.type !== 'listening-comprehension' &&
         exercise.type !== 'vocabulary-builder' &&
         exercise.type !== 'fill-in-blank' &&
         exercise.type !== 'matching' &&
         exercise.type !== 'true-false' &&
         exercise.type !== 'writing-email' &&
         exercise.type !== 'writing-survey' && (
          <div>
            <input
              type="text"
              value={selectedAnswer}
              onChange={(e) => !showResult && setSelectedAnswer(e.target.value)}
              disabled={showResult}
              placeholder="Type your answer..."
              className={`w-full p-4 rounded-lg border-2 text-lg ${
                showResult
                  ? isCorrect
                    ? 'border-green-500 bg-green-50'
                    : 'border-red-500 bg-red-50'
                  : 'border-gray-300 focus:border-primary-500 focus:outline-none'
              }`}
            />
            {showResult && !isCorrect && (
              <p className="mt-2 text-sm text-gray-600">
                Correct answer: <span className="font-semibold text-green-600">{exercise.correctAnswer}</span>
              </p>
            )}
            <p className="mt-2 text-xs text-orange-600">
              Note: Exercise type "{exercise.type}" - using default text input
            </p>
          </div>
        )}
      </div>

      {/* Result Feedback */}
      {showResult && (
        <div className={`p-4 rounded-lg mb-6 ${isCorrect ? 'bg-green-50' : 'bg-yellow-50'}`}>
          <div className="flex items-start space-x-3">
            <span className="text-2xl">{isCorrect ? '🎉' : '💡'}</span>
            <div>
              <p className={`font-semibold mb-1 ${isCorrect ? 'text-green-800' : 'text-yellow-800'}`}>
                {isCorrect ? 'Correct! Well done!' : 'Not quite right, but keep learning!'}
              </p>
              {exercise.explanation && (
                <p className="text-sm text-gray-700">{exercise.explanation}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center justify-between">
        <div>
          {onPrevious && (
            <button onClick={onPrevious} className="btn-secondary">
              ← Previous
            </button>
          )}
        </div>
        <div className="flex space-x-3">
          {!showResult ? (
            <button
              onClick={handleSubmit}
              disabled={!selectedAnswer}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Submit Answer
            </button>
          ) : (
            <button onClick={handleContinue} className="btn-primary">
              Continue →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExerciseCard;
