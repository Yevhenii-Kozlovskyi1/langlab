import { useState, useEffect, useRef } from 'react';
import type { ListeningExercise as ListeningExerciseType, ListeningQuestion } from '../types/index.ts';

interface ListeningExerciseProps {
  exercise: ListeningExerciseType;
  onComplete: (score: number, totalQuestions: number) => void;
  onNext?: () => void;
}

const ListeningExercise = ({
  exercise,
  onComplete,
  onNext
}: ListeningExerciseProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const [showTranscript, setShowTranscript] = useState(false);

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const currentQuestion = exercise.questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === exercise.questions.length - 1;
  const totalQuestions = exercise.questions.length;

  useEffect(() => {
    // Cleanup on unmount or exercise change
    return () => {
      if (utteranceRef.current) {
        window.speechSynthesis.cancel();
      }
    };
  }, [exercise.id]);

  useEffect(() => {
    setCurrentQuestionIndex(0);
    setAnswers({});
    setShowResults(false);
    setScore(0);
    setHasPlayed(false);
    setShowTranscript(false);
  }, [exercise.id]);

  const handlePlayAudio = () => {
    if (!window.speechSynthesis) {
      alert('Text-to-speech is not supported in your browser.');
      return;
    }

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(exercise.audioText);
    utterance.rate = exercise.playbackSpeed || 1.0;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    utterance.onstart = () => {
      setIsPlaying(true);
    };

    utterance.onend = () => {
      setIsPlaying(false);
      setHasPlayed(true);
    };

    utterance.onerror = () => {
      setIsPlaying(false);
      alert('Error playing audio. Please try again.');
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const handleStopAudio = () => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
  };

  const handleAnswerSelect = (questionId: string, answer: string) => {
    if (showResults) return;
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < exercise.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmit = () => {
    const correctCount = exercise.questions.filter(
      q => answers[q.id] === q.correctAnswer
    ).length;

    setScore(correctCount);
    setShowResults(true);
    onComplete(correctCount, totalQuestions);
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      'problem-solving': 'bg-blue-100 text-blue-700',
      'daily-life': 'bg-green-100 text-green-700',
      'discussion': 'bg-purple-100 text-purple-700',
      'viewpoints': 'bg-orange-100 text-orange-700',
      'predictions': 'bg-pink-100 text-pink-700'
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

  const allQuestionsAnswered = exercise.questions.every(q => answers[q.id]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getTypeColor(exercise.listeningType)}`}>
              🎧 {exercise.listeningType}
            </span>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getDifficultyColor(exercise.difficulty)}`}>
              {exercise.difficulty}
            </span>
            <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
              ⏱️ ~{exercise.estimatedTime} min
            </span>
          </div>
        </div>

        <h2 className="text-2xl font-bold text-gray-800 mb-2">{exercise.title}</h2>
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

      {/* Audio Player */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Listen to the Audio</h3>

        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200 rounded-lg p-6">
          <div className="flex flex-col items-center space-y-4">
            <div className="text-6xl">
              {isPlaying ? '🔊' : hasPlayed ? '✅' : '🎧'}
            </div>

            <div className="flex space-x-3">
              <button
                onClick={handlePlayAudio}
                disabled={isPlaying}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                <span>{isPlaying ? '▶️ Playing...' : hasPlayed ? '🔄 Replay Audio' : '▶️ Play Audio'}</span>
              </button>

              {isPlaying && (
                <button
                  onClick={handleStopAudio}
                  className="btn-secondary flex items-center space-x-2"
                >
                  <span>⏸️ Stop</span>
                </button>
              )}
            </div>

            {hasPlayed && !showResults && (
              <button
                onClick={() => setShowTranscript(!showTranscript)}
                className="text-sm text-indigo-600 hover:text-indigo-800 underline"
              >
                {showTranscript ? 'Hide Transcript' : 'Show Transcript'}
              </button>
            )}

            <p className="text-xs text-gray-500 text-center max-w-md">
              In the actual CELPIP test, you can only listen to the audio once.
              Here you can replay it for practice purposes.
            </p>
          </div>
        </div>

        {/* Transcript (hidden until after first play) */}
        {showTranscript && hasPlayed && (
          <div className="mt-4 p-4 bg-gray-50 border-2 border-gray-200 rounded-lg">
            <h4 className="font-semibold text-gray-700 mb-2">Audio Transcript:</h4>
            <div className="text-sm text-gray-600 whitespace-pre-wrap leading-relaxed">
              {exercise.audioText}
            </div>
          </div>
        )}
      </div>

      {/* Questions (shown after playing) */}
      {hasPlayed && (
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

          {/* Explanation */}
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
      )}

      {/* Results Summary */}
      {showResults && (
        <div className={`card ${score === totalQuestions ? 'bg-green-50 border-2 border-green-200' : 'bg-yellow-50 border-2 border-yellow-200'}`}>
          <div className="flex items-start space-x-3">
            <span className="text-3xl">{score === totalQuestions ? '🎉' : '🎧'}</span>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                Your Score: {score} / {totalQuestions}
              </h3>
              <p className="text-gray-700 mb-2">
                Percentage: {Math.round((score / totalQuestions) * 100)}%
              </p>
              {score === totalQuestions ? (
                <p className="text-green-700 font-medium">
                  Perfect! Excellent listening comprehension!
                </p>
              ) : score >= totalQuestions * 0.7 ? (
                <p className="text-yellow-700 font-medium">
                  Good work! Listen carefully to the details and review the explanations.
                </p>
              ) : (
                <p className="text-orange-700 font-medium">
                  Keep practicing! Try listening multiple times and taking notes.
                </p>
              )}
              <div className="mt-3 p-3 bg-white rounded border border-gray-200">
                <p className="text-sm text-gray-600">
                  💡 <strong>Tip:</strong> In CELPIP listening, you can take notes while listening.
                  Practice writing down key information during the audio!
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ListeningExercise;
