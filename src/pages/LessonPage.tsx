import { useState, useEffect } from 'react';
import type { UserProgress, ExerciseResult } from '../types/index.ts';
import { getLessonById } from '../data/lessons';
import ExerciseCard from '../components/ExerciseCard';
import { getEncouragingMessage } from '../data/quotes';

interface LessonPageProps {
  lessonId: string;
  progress: UserProgress;
  onComplete: () => void;
  onExerciseComplete: (result: Omit<ExerciseResult, 'attemptDate'>) => void;
  onLessonComplete: (lessonId: string) => void;
}

const LessonPage = ({
  lessonId,
  onComplete,
  onExerciseComplete,
  onLessonComplete
}: LessonPageProps) => {
  const lesson = getLessonById(lessonId);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [startTime] = useState(Date.now());

  if (!lesson) {
    return (
      <div className="card">
        <p className="text-red-600">Lesson not found!</p>
        <button onClick={onComplete} className="btn-primary mt-4">
          Back to Home
        </button>
      </div>
    );
  }

  const currentExercise = lesson.exercises[currentExerciseIndex];
  const isLastExercise = currentExerciseIndex === lesson.exercises.length - 1;
  const completedCount = Object.keys(answers).length;
  const correctCount = Object.values(answers).filter(Boolean).length;

  const handleExerciseComplete = (isCorrect: boolean) => {
    const timeTaken = Math.floor((Date.now() - startTime) / 1000);

    onExerciseComplete({
      exerciseId: currentExercise.id,
      lessonId: lesson.id,
      isCorrect,
      timeTaken
    });

    setAnswers((prev) => ({
      ...prev,
      [currentExercise.id]: isCorrect
    }));
  };

  const handleNext = () => {
    if (isLastExercise) {
      // Complete the lesson
      onLessonComplete(lesson.id);
      setCurrentExerciseIndex(lesson.exercises.length); // Move to results
    } else {
      setCurrentExerciseIndex((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentExerciseIndex > 0) {
      setCurrentExerciseIndex((prev) => prev - 1);
    }
  };

  // Results screen
  if (currentExerciseIndex >= lesson.exercises.length) {
    const percentage = Math.round((correctCount / lesson.exercises.length) * 100);

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="card text-center">
          <div className="text-6xl mb-4">
            {percentage >= 90 ? '🎉' : percentage >= 70 ? '👏' : '💪'}
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            Lesson Complete!
          </h2>
          <p className="text-xl text-primary-600 font-semibold mb-6">
            {getEncouragingMessage()}
          </p>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-blue-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-1">Score</p>
              <p className="text-3xl font-bold text-blue-600">{percentage}%</p>
            </div>
            <div className="bg-green-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-1">Correct</p>
              <p className="text-3xl font-bold text-green-600">
                {correctCount}/{lesson.exercises.length}
              </p>
            </div>
            <div className="bg-yellow-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-1">Points</p>
              <p className="text-3xl font-bold text-yellow-600">
                +{correctCount * 10 + (lesson.exercises.length - correctCount) * 2}
              </p>
            </div>
          </div>

          {lesson.motivationalQuote && (
            <div className="bg-gradient-to-r from-primary-50 to-indigo-50 rounded-lg p-6 mb-6">
              <p className="text-lg italic text-gray-700 mb-2">
                "{lesson.motivationalQuote.text}"
              </p>
              <p className="text-sm text-gray-600">
                — {lesson.motivationalQuote.author}
              </p>
            </div>
          )}

          <button onClick={onComplete} className="btn-primary">
            Back to Home →
          </button>
        </div>

        {/* Review incorrect answers */}
        {correctCount < lesson.exercises.length && (
          <div className="card">
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              Review Your Answers
            </h3>
            <div className="space-y-4">
              {lesson.exercises.map((exercise, index) => (
                <div
                  key={exercise.id}
                  className={`p-4 rounded-lg ${
                    answers[exercise.id]
                      ? 'bg-green-50 border border-green-200'
                      : 'bg-red-50 border border-red-200'
                  }`}
                >
                  <div className="flex items-start space-x-2">
                    <span className="text-xl">
                      {answers[exercise.id] ? '✅' : '❌'}
                    </span>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800 mb-1">
                        {index + 1}. {exercise.question}
                      </p>
                      {!answers[exercise.id] && exercise.explanation && (
                        <p className="text-sm text-gray-600 mt-2">
                          💡 {exercise.explanation}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Lesson Header */}
      <div className="card mb-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-1">
              {lesson.title}
            </h2>
            <p className="text-gray-600">{lesson.description}</p>
          </div>
          <button onClick={onComplete} className="text-gray-500 hover:text-gray-700">
            ✕
          </button>
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">
              Question {currentExerciseIndex + 1} of {lesson.exercises.length}
            </span>
            <span className="text-sm font-medium text-primary-600">
              {completedCount > 0 && `${correctCount}/${completedCount} correct`}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-primary-600 h-2 rounded-full transition-all duration-300"
              style={{
                width: `${((currentExerciseIndex + 1) / lesson.exercises.length) * 100}%`
              }}
            />
          </div>
        </div>
      </div>

      {/* Current Exercise */}
      <ExerciseCard
        exercise={currentExercise}
        onComplete={handleExerciseComplete}
        onNext={handleNext}
        onPrevious={currentExerciseIndex > 0 ? handlePrevious : undefined}
        isAnswered={currentExercise.id in answers}
        previousAnswer={answers[currentExercise.id]}
      />
    </div>
  );
};

export default LessonPage;
