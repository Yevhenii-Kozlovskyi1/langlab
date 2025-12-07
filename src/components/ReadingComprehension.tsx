import { useState, useEffect } from 'react';
import type { ReadingPassage, ReadingQuestion } from '../types/index.ts';

interface ReadingComprehensionProps {
  passage: ReadingPassage;
  onComplete: (score: number, totalQuestions: number) => void;
  onNext?: () => void;
}

const ReadingComprehension = ({
  passage,
  onComplete,
  onNext
}: ReadingComprehensionProps) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);

  const currentQuestion = passage.questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === passage.questions.length - 1;
  const totalQuestions = passage.questions.length;

  useEffect(() => {
    setCurrentQuestionIndex(0);
    setAnswers({});
    setShowResults(false);
    setScore(0);
  }, [passage.id]);

  const handleAnswerSelect = (questionId: string, answer: string) => {
    if (showResults) return;
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < passage.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmit = () => {
    const correctCount = passage.questions.filter(
      q => answers[q.id] === q.correctAnswer
    ).length;

    setScore(correctCount);
    setShowResults(true);
    onComplete(correctCount, totalQuestions);
  };

  const getPassageTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      correspondence: 'bg-blue-100 text-blue-700',
      diagram: 'bg-purple-100 text-purple-700',
      information: 'bg-green-100 text-green-700',
      viewpoints: 'bg-orange-100 text-orange-700'
    };
    return colors[type] || 'bg-gray-100 text-gray-700';
  };

  const getDifficultyColor = (difficulty: string) => {
    const colors: Record<string, string> = {
      easy: 'bg-green-100 text-green-700',
      medium: 'bg-yellow-100 text-yellow-700',
      hard: 'bg-red-100 text-red-700'
    };
    return colors[difficulty] || 'bg-gray-100 text-gray-700';
  };

  const allQuestionsAnswered = passage.questions.every(q => answers[q.id]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPassageTypeColor(passage.passageType)}`}>
              {passage.passageType}
            </span>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getDifficultyColor(passage.difficulty)}`}>
              {passage.difficulty}
            </span>
            <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
              ⏱️ ~{passage.estimatedTime} min
            </span>
          </div>
        </div>

        <h2 className="text-2xl font-bold text-gray-800 mb-2">{passage.title}</h2>
        <p className="text-sm text-gray-600">
          Question {currentQuestionIndex + 1} of {totalQuestions}
        </p>

        {/* Progress Bar */}
        <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentQuestionIndex + 1) / totalQuestions) * 100}%` }}
          />
        </div>
      </div>

      {/* Reading Passage */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Reading Passage</h3>

        {/* Image for diagrams/schedules if available */}
        {passage.imageUrl && (
          <div className="mb-4">
            <img
              src={passage.imageUrl}
              alt={passage.title}
              className="max-w-full h-auto rounded-lg border-2 border-gray-200"
            />
          </div>
        )}

        {/* Passage Content */}
        <div className="prose prose-sm max-w-none">
          <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
            {passage.content}
          </div>
        </div>
      </div>

      {/* Question */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Question {currentQuestionIndex + 1}
        </h3>

        <p className="text-gray-700 mb-6 text-lg">{currentQuestion.question}</p>

        {/* Answer Options */}
        <div className="space-y-3 mb-6">
          {currentQuestion.options.map((option, index) => {
            const isSelected = answers[currentQuestion.id] === option;
            const isCorrect = option === currentQuestion.correctAnswer;
            const showCorrect = showResults && isCorrect;
            const showIncorrect = showResults && isSelected && !isCorrect;

            return (
              <button
                key={index}
                onClick={() => handleAnswerSelect(currentQuestion.id, option)}
                disabled={showResults}
                className={`w-full p-4 rounded-lg text-left transition-all ${
                  showResults
                    ? showCorrect
                      ? 'bg-green-100 border-2 border-green-500 text-green-800'
                      : showIncorrect
                      ? 'bg-red-100 border-2 border-red-500 text-red-800'
                      : 'bg-gray-50 border border-gray-200 text-gray-500'
                    : isSelected
                    ? 'bg-primary-100 border-2 border-primary-500 text-primary-800'
                    : 'bg-white border-2 border-gray-200 hover:border-primary-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">{option}</span>
                  {showCorrect && <span className="text-green-600 text-xl">✓</span>}
                  {showIncorrect && <span className="text-red-600 text-xl">✗</span>}
                </div>
              </button>
            );
          })}
        </div>

        {/* Explanation (shown after submission) */}
        {showResults && currentQuestion.explanation && (
          <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-lg mb-6">
            <p className="font-semibold text-blue-800 mb-1">Explanation:</p>
            <p className="text-sm text-blue-700">{currentQuestion.explanation}</p>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between">
          <button
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
            className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ← Previous
          </button>

          <div className="flex space-x-3">
            {!isLastQuestion ? (
              <button
                onClick={handleNext}
                disabled={!answers[currentQuestion.id]}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next Question →
              </button>
            ) : !showResults ? (
              <button
                onClick={handleSubmit}
                disabled={!allQuestionsAnswered}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Submit All Answers
              </button>
            ) : (
              onNext && (
                <button onClick={onNext} className="btn-primary">
                  Continue →
                </button>
              )
            )}
          </div>
        </div>
      </div>

      {/* Results Summary */}
      {showResults && (
        <div className={`card ${score === totalQuestions ? 'bg-green-50 border-2 border-green-200' : 'bg-yellow-50 border-2 border-yellow-200'}`}>
          <div className="flex items-start space-x-3">
            <span className="text-3xl">{score === totalQuestions ? '🎉' : '📚'}</span>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                Your Score: {score} / {totalQuestions}
              </h3>
              <p className="text-gray-700 mb-2">
                Percentage: {Math.round((score / totalQuestions) * 100)}%
              </p>
              {score === totalQuestions ? (
                <p className="text-green-700 font-medium">
                  Perfect score! Excellent reading comprehension!
                </p>
              ) : score >= totalQuestions * 0.7 ? (
                <p className="text-yellow-700 font-medium">
                  Good job! Review the explanations to improve further.
                </p>
              ) : (
                <p className="text-orange-700 font-medium">
                  Keep practicing! Read the passage carefully and review the explanations.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReadingComprehension;
