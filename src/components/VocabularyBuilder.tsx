import { useState, useEffect } from 'react';
import type { VocabularyItem, VocabularyExercise, Exercise } from '../types/index.ts';

interface VocabularyBuilderProps {
  vocabularyExercise: VocabularyExercise;
  onComplete: (score: number, totalExercises: number) => void;
  onNext?: () => void;
}

const VocabularyBuilder = ({
  vocabularyExercise,
  onComplete,
  onNext
}: VocabularyBuilderProps) => {
  const [activeTab, setActiveTab] = useState<'learn' | 'practice'>('learn');
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [showDefinition, setShowDefinition] = useState(false);
  const [exerciseAnswers, setExerciseAnswers] = useState<Record<string, string>>({});
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);

  const currentWord = vocabularyExercise.vocabularyItems[currentWordIndex];
  const currentExercise = vocabularyExercise.exercises[currentExerciseIndex];
  const totalWords = vocabularyExercise.vocabularyItems.length;
  const totalExercises = vocabularyExercise.exercises.length;

  useEffect(() => {
    setActiveTab('learn');
    setCurrentWordIndex(0);
    setCurrentExerciseIndex(0);
    setShowDefinition(false);
    setExerciseAnswers({});
    setShowResults(false);
    setScore(0);
  }, [vocabularyExercise.id]);

  const handleNextWord = () => {
    if (currentWordIndex < totalWords - 1) {
      setCurrentWordIndex(prev => prev + 1);
      setShowDefinition(false);
    }
  };

  const handlePreviousWord = () => {
    if (currentWordIndex > 0) {
      setCurrentWordIndex(prev => prev - 1);
      setShowDefinition(false);
    }
  };

  const handleExerciseAnswer = (exerciseId: string, answer: string) => {
    if (showResults) return;
    setExerciseAnswers(prev => ({ ...prev, [exerciseId]: answer }));
  };

  const handleNextExercise = () => {
    if (currentExerciseIndex < totalExercises - 1) {
      setCurrentExerciseIndex(prev => prev + 1);
    }
  };

  const handlePreviousExercise = () => {
    if (currentExerciseIndex > 0) {
      setCurrentExerciseIndex(prev => prev - 1);
    }
  };

  const handleSubmitExercises = () => {
    const correctCount = vocabularyExercise.exercises.filter(
      ex => exerciseAnswers[ex.id]?.toLowerCase().trim() === ex.correctAnswer.toLowerCase().trim()
    ).length;

    setScore(correctCount);
    setShowResults(true);
    onComplete(correctCount, totalExercises);
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      workplace: 'bg-blue-100 text-blue-700',
      'daily-life': 'bg-green-100 text-green-700',
      academic: 'bg-purple-100 text-purple-700',
      healthcare: 'bg-red-100 text-red-700',
      housing: 'bg-orange-100 text-orange-700',
      shopping: 'bg-pink-100 text-pink-700',
      general: 'bg-gray-100 text-gray-700'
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

  const allExercisesAnswered = vocabularyExercise.exercises.every(ex => exerciseAnswers[ex.id]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(vocabularyExercise.category)}`}>
              {vocabularyExercise.category}
            </span>
            <span className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-xs font-medium">
              📚 {totalWords} words
            </span>
          </div>
        </div>

        <h2 className="text-2xl font-bold text-gray-800 mb-4">CELPIP Vocabulary Builder</h2>

        {/* Tab Navigation */}
        <div className="flex space-x-2 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('learn')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === 'learn'
                ? 'text-primary-600 border-b-2 border-primary-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            📖 Learn Words
          </button>
          <button
            onClick={() => setActiveTab('practice')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === 'practice'
                ? 'text-primary-600 border-b-2 border-primary-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            ✏️ Practice ({totalExercises} exercises)
          </button>
        </div>
      </div>

      {/* Learn Tab */}
      {activeTab === 'learn' && (
        <div className="space-y-4">
          {/* Progress */}
          <div className="card">
            <p className="text-sm text-gray-600 mb-2">
              Word {currentWordIndex + 1} of {totalWords}
            </p>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentWordIndex + 1) / totalWords) * 100}%` }}
              />
            </div>
          </div>

          {/* Flashcard */}
          <div className="card min-h-[400px] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getDifficultyColor(currentWord.difficulty)}`}>
                    {currentWord.difficulty}
                  </span>
                  <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
                    {currentWord.partOfSpeech}
                  </span>
                </div>
                <button
                  onClick={() => setShowDefinition(!showDefinition)}
                  className="btn-secondary text-sm"
                >
                  {showDefinition ? 'Hide' : 'Show'} Definition
                </button>
              </div>

              <h3 className="text-4xl font-bold text-gray-800 mb-2 text-center">
                {currentWord.word}
              </h3>

              {currentWord.pronunciation && (
                <p className="text-lg text-gray-500 mb-6 text-center italic">
                  {currentWord.pronunciation}
                </p>
              )}

              {showDefinition && (
                <div className="space-y-4 mt-6">
                  <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
                    <p className="font-semibold text-blue-800 mb-1">Definition:</p>
                    <p className="text-blue-700">{currentWord.definition}</p>
                  </div>

                  {currentWord.canadianContext && (
                    <div className="p-4 bg-red-50 border-2 border-red-200 rounded-lg flex items-start space-x-2">
                      <span className="text-xl">🍁</span>
                      <div className="flex-1">
                        <p className="font-semibold text-red-800 mb-1">Canadian English Context:</p>
                        <p className="text-red-700 text-sm">{currentWord.canadianContext}</p>
                      </div>
                    </div>
                  )}

                  <div className="p-4 bg-green-50 border-l-4 border-green-500 rounded">
                    <p className="font-semibold text-green-800 mb-2">Examples:</p>
                    <ul className="space-y-2">
                      {currentWord.exampleSentences.map((example, idx) => (
                        <li key={idx} className="text-green-700 text-sm">
                          • {example}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {currentWord.synonyms.length > 0 && (
                    <div>
                      <p className="font-semibold text-gray-700 mb-2">Synonyms:</p>
                      <div className="flex flex-wrap gap-2">
                        {currentWord.synonyms.map((syn, idx) => (
                          <span
                            key={idx}
                            className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm"
                          >
                            {syn}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {currentWord.antonyms && currentWord.antonyms.length > 0 && (
                    <div>
                      <p className="font-semibold text-gray-700 mb-2">Antonyms:</p>
                      <div className="flex flex-wrap gap-2">
                        {currentWord.antonyms.map((ant, idx) => (
                          <span
                            key={idx}
                            className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm"
                          >
                            {ant}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
              <button
                onClick={handlePreviousWord}
                disabled={currentWordIndex === 0}
                className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                ← Previous
              </button>
              <button
                onClick={handleNextWord}
                disabled={currentWordIndex === totalWords - 1}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Practice Tab */}
      {activeTab === 'practice' && (
        <div className="space-y-4">
          {/* Progress */}
          <div className="card">
            <p className="text-sm text-gray-600 mb-2">
              Exercise {currentExerciseIndex + 1} of {totalExercises}
            </p>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentExerciseIndex + 1) / totalExercises) * 100}%` }}
              />
            </div>
          </div>

          {/* Exercise */}
          <div className="card">
            <div className="flex items-center space-x-2 mb-4">
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(currentExercise.category)}`}>
                {currentExercise.category}
              </span>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getDifficultyColor(currentExercise.difficulty)}`}>
                {currentExercise.difficulty}
              </span>
            </div>

            <h3 className="text-xl font-semibold text-gray-800 mb-4">
              {currentExercise.question}
            </h3>

            {/* Answer Options */}
            {currentExercise.type === 'multiple-choice' && currentExercise.options && (
              <div className="space-y-3 mb-6">
                {currentExercise.options.map((option, index) => {
                  const isSelected = exerciseAnswers[currentExercise.id] === option;
                  const isCorrect = option === currentExercise.correctAnswer;
                  const showCorrect = showResults && isCorrect;
                  const showIncorrect = showResults && isSelected && !isCorrect;

                  return (
                    <button
                      key={index}
                      onClick={() => handleExerciseAnswer(currentExercise.id, option)}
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
            )}

            {/* Fill in blank */}
            {currentExercise.type === 'fill-in-blank' && (
              <div className="mb-6">
                <input
                  type="text"
                  value={exerciseAnswers[currentExercise.id] || ''}
                  onChange={(e) => handleExerciseAnswer(currentExercise.id, e.target.value)}
                  disabled={showResults}
                  placeholder="Type your answer..."
                  className={`w-full p-4 rounded-lg border-2 text-lg ${
                    showResults
                      ? exerciseAnswers[currentExercise.id]?.toLowerCase().trim() === currentExercise.correctAnswer.toLowerCase().trim()
                        ? 'border-green-500 bg-green-50'
                        : 'border-red-500 bg-red-50'
                      : 'border-gray-300 focus:border-primary-500 focus:outline-none'
                  }`}
                />
                {showResults && exerciseAnswers[currentExercise.id]?.toLowerCase().trim() !== currentExercise.correctAnswer.toLowerCase().trim() && (
                  <p className="mt-2 text-sm text-gray-600">
                    Correct answer: <span className="font-semibold text-green-600">{currentExercise.correctAnswer}</span>
                  </p>
                )}
              </div>
            )}

            {/* Explanation */}
            {showResults && currentExercise.explanation && (
              <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-lg mb-6">
                <p className="font-semibold text-blue-800 mb-1">Explanation:</p>
                <p className="text-sm text-blue-700">{currentExercise.explanation}</p>
              </div>
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between">
              <button
                onClick={handlePreviousExercise}
                disabled={currentExerciseIndex === 0}
                className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                ← Previous
              </button>

              <div className="flex space-x-3">
                {currentExerciseIndex < totalExercises - 1 ? (
                  <button
                    onClick={handleNextExercise}
                    disabled={!exerciseAnswers[currentExercise.id]}
                    className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next Exercise →
                  </button>
                ) : !showResults ? (
                  <button
                    onClick={handleSubmitExercises}
                    disabled={!allExercisesAnswered}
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

          {/* Results */}
          {showResults && (
            <div className={`card ${score === totalExercises ? 'bg-green-50 border-2 border-green-200' : 'bg-yellow-50 border-2 border-yellow-200'}`}>
              <div className="flex items-start space-x-3">
                <span className="text-3xl">{score === totalExercises ? '🎉' : '📚'}</span>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-800 mb-2">
                    Practice Score: {score} / {totalExercises}
                  </h3>
                  <p className="text-gray-700 mb-2">
                    Percentage: {Math.round((score / totalExercises) * 100)}%
                  </p>
                  {score === totalExercises ? (
                    <p className="text-green-700 font-medium">
                      Perfect! You've mastered these vocabulary words!
                    </p>
                  ) : (
                    <p className="text-yellow-700 font-medium">
                      Good effort! Review the words in the Learn tab and try again.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default VocabularyBuilder;
