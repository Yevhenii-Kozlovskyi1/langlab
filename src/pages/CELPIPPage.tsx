import { useState, useEffect } from 'react';
import type { UserProgress } from '../types/index.ts';
import ReadingComprehension from '../components/ReadingComprehension';
import WritingTask from '../components/WritingTask';
import VocabularyBuilder from '../components/VocabularyBuilder';
import ListeningExercise from '../components/ListeningExercise';

interface CELPIPPageProps {
  progress: UserProgress;
  onExerciseComplete?: (isCorrect: boolean) => void;
}

type ExerciseType = 'reading' | 'writing' | 'listening' | 'vocabulary';
type GenerationStatus = 'idle' | 'generating' | 'ready' | 'practicing' | 'completed';

const CELPIPPage = ({ progress, onExerciseComplete }: CELPIPPageProps) => {
  const [selectedType, setSelectedType] = useState<ExerciseType | null>(null);
  const [status, setStatus] = useState<GenerationStatus>('idle');
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [currentExercise, setCurrentExercise] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  // Load saved CELPIP exercises from localStorage
  const [savedExercises, setSavedExercises] = useState<any[]>([]);

  useEffect(() => {
    loadSavedExercises();
  }, []);

  const loadSavedExercises = () => {
    try {
      const stored = localStorage.getItem('celpip_exercises');
      if (stored) {
        setSavedExercises(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading CELPIP exercises:', error);
    }
  };

  const saveExercise = (exercise: any) => {
    try {
      const exercises = [...savedExercises, exercise];
      localStorage.setItem('celpip_exercises', JSON.stringify(exercises));
      setSavedExercises(exercises);
    } catch (error) {
      console.error('Error saving exercise:', error);
    }
  };

  const handleSelectType = (type: ExerciseType) => {
    setSelectedType(type);
    setShowGenerateModal(true);
  };

  const handleExerciseComplete = (score: number, total: number) => {
    if (onExerciseComplete) {
      onExerciseComplete(score >= total * 0.7); // 70% pass rate
    }
  };

  const handleNext = () => {
    setStatus('completed');
    setCurrentExercise(null);
    setSelectedType(null);
  };

  const getTypeInfo = (type: ExerciseType) => {
    const info = {
      reading: {
        icon: '📖',
        title: 'Reading',
        description: 'Practice reading comprehension with CELPIP-style passages',
        color: 'from-blue-500 to-blue-600'
      },
      writing: {
        icon: '✍️',
        title: 'Writing',
        description: 'Practice email writing and survey responses',
        color: 'from-green-500 to-green-600'
      },
      listening: {
        icon: '🎧',
        title: 'Listening',
        description: 'Practice listening comprehension with text-to-speech',
        color: 'from-purple-500 to-purple-600'
      },
      vocabulary: {
        icon: '📚',
        title: 'Vocabulary',
        description: 'Build Canadian English vocabulary with context',
        color: 'from-orange-500 to-orange-600'
      }
    };
    return info[type];
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="card bg-gradient-to-r from-red-500 to-red-600 text-white">
        <div className="flex items-start space-x-4">
          <span className="text-6xl">🍁</span>
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-2">CELPIP Practice</h1>
            <p className="text-red-100 mb-4">
              Prepare for the Canadian English Language Proficiency Index Program test
              with AI-generated exercises covering Reading, Writing, Listening, and Vocabulary.
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 bg-white/20 rounded-full text-sm">
                ⏱️ Timed Practice
              </span>
              <span className="px-3 py-1 bg-white/20 rounded-full text-sm">
                🎯 Realistic Questions
              </span>
              <span className="px-3 py-1 bg-white/20 rounded-full text-sm">
                📊 Instant Feedback
              </span>
              <span className="px-3 py-1 bg-white/20 rounded-full text-sm">
                🤖 AI-Generated
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      {status === 'idle' || status === 'completed' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {(['reading', 'writing', 'listening', 'vocabulary'] as ExerciseType[]).map((type) => {
            const info = getTypeInfo(type);
            return (
              <div
                key={type}
                className="card border-2 border-gray-200 hover:border-primary-300 transition-all cursor-pointer group"
                onClick={() => handleSelectType(type)}
              >
                <div className={`w-full h-2 bg-gradient-to-r ${info.color} rounded-t-lg -mt-6 -mx-6 mb-4`} />
                <div className="flex items-start space-x-4">
                  <span className="text-5xl">{info.icon}</span>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-primary-600 transition-colors">
                      {info.title}
                    </h3>
                    <p className="text-gray-600 mb-4">{info.description}</p>
                    <button className="btn-primary w-full">
                      Generate {info.title} Exercise
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : status === 'practicing' && currentExercise ? (
        <div>
          {selectedType === 'reading' && (
            <ReadingComprehension
              passage={currentExercise}
              onComplete={handleExerciseComplete}
              onNext={handleNext}
            />
          )}
          {selectedType === 'writing' && (
            <WritingTask
              task={currentExercise}
              onComplete={(submission) => {
                console.log('Writing submission:', submission);
                handleExerciseComplete(1, 1); // Count as complete
              }}
              onNext={handleNext}
            />
          )}
          {selectedType === 'listening' && (
            <ListeningExercise
              exercise={currentExercise}
              onComplete={handleExerciseComplete}
              onNext={handleNext}
            />
          )}
          {selectedType === 'vocabulary' && (
            <VocabularyBuilder
              vocabularyExercise={currentExercise}
              onComplete={handleExerciseComplete}
              onNext={handleNext}
            />
          )}
        </div>
      ) : null}

      {/* Recent Practice History */}
      {(status === 'idle' || status === 'completed') && savedExercises.length > 0 && (
        <div className="card">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Recent Practice</h3>
          <div className="space-y-2">
            {savedExercises.slice(-5).reverse().map((exercise, idx) => (
              <div
                key={idx}
                className="p-3 bg-gray-50 rounded-lg flex items-center justify-between"
              >
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{getTypeInfo(exercise.type).icon}</span>
                  <div>
                    <p className="font-medium text-gray-800">{exercise.title || 'Practice Exercise'}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(exercise.completedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                {exercise.score !== undefined && (
                  <span className="text-sm font-semibold text-gray-600">
                    {exercise.score}%
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Generation Modal */}
      {showGenerateModal && selectedType && (
        <GenerateExerciseModal
          exerciseType={selectedType}
          onClose={() => {
            setShowGenerateModal(false);
            setSelectedType(null);
          }}
          onGenerated={(exercise) => {
            setCurrentExercise(exercise);
            setStatus('practicing');
            setShowGenerateModal(false);
            saveExercise({
              type: selectedType,
              title: exercise.title,
              completedAt: new Date().toISOString()
            });
          }}
        />
      )}
    </div>
  );
};

// Generation Modal Component
interface GenerateExerciseModalProps {
  exerciseType: ExerciseType;
  onClose: () => void;
  onGenerated: (exercise: any) => void;
}

const GenerateExerciseModal = ({
  exerciseType,
  onClose,
  onGenerated
}: GenerateExerciseModalProps) => {
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Type-specific options
  const [readingType, setReadingType] = useState<'correspondence' | 'diagram' | 'information' | 'viewpoints'>('correspondence');
  const [writingType, setWritingType] = useState<'email' | 'survey'>('email');
  const [listeningType, setListeningType] = useState<'problem-solving' | 'daily-life' | 'discussion' | 'viewpoints' | 'predictions'>('daily-life');
  const [vocabCategory, setVocabCategory] = useState<'workplace' | 'daily-life' | 'academic' | 'healthcare' | 'housing' | 'shopping' | 'general'>('workplace');

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError(null);

    try {
      let generatedExercise;

      const {
        generateCELPIPReading,
        generateCELPIPWriting,
        generateCELPIPListening,
        generateCELPIPVocabulary
      } = await import('../services/aiService');

      switch (exerciseType) {
        case 'reading':
          generatedExercise = await generateCELPIPReading(readingType, difficulty);
          generatedExercise.id = `reading-${Date.now()}`;
          break;
        case 'writing':
          generatedExercise = await generateCELPIPWriting(writingType, difficulty);
          generatedExercise.id = `writing-${Date.now()}`;
          break;
        case 'listening':
          generatedExercise = await generateCELPIPListening(listeningType, difficulty);
          generatedExercise.id = `listening-${Date.now()}`;
          break;
        case 'vocabulary':
          generatedExercise = await generateCELPIPVocabulary(vocabCategory, difficulty, 8);
          generatedExercise.id = `vocab-${Date.now()}`;
          break;
      }

      onGenerated(generatedExercise);
    } catch (err) {
      console.error('Error generating exercise:', err);
      setError('Failed to generate exercise. Please check your API key and try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const getTypeInfo = (type: ExerciseType) => {
    const info = {
      reading: { icon: '📖', title: 'Reading Exercise' },
      writing: { icon: '✍️', title: 'Writing Task' },
      listening: { icon: '🎧', title: 'Listening Exercise' },
      vocabulary: { icon: '📚', title: 'Vocabulary Builder' }
    };
    return info[type];
  };

  const typeInfo = getTypeInfo(exerciseType);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <span className="text-3xl">{typeInfo.icon}</span>
              <h2 className="text-2xl font-bold text-gray-800">Generate {typeInfo.title}</h2>
            </div>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl"
              disabled={isGenerating}
            >
              ×
            </button>
          </div>

          {/* Type-specific options */}
          {exerciseType === 'reading' && (
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Passage Type
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['correspondence', 'diagram', 'information', 'viewpoints'] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setReadingType(type)}
                    disabled={isGenerating}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      readingType === type
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          )}

          {exerciseType === 'writing' && (
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Task Type
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['email', 'survey'] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setWritingType(type)}
                    disabled={isGenerating}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      writingType === type
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          )}

          {exerciseType === 'listening' && (
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Conversation Type
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['problem-solving', 'daily-life', 'discussion', 'viewpoints', 'predictions'] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setListeningType(type)}
                    disabled={isGenerating}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      listeningType === type
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {type.replace('-', ' ')}
                  </button>
                ))}
              </div>
            </div>
          )}

          {exerciseType === 'vocabulary' && (
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Category
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['workplace', 'daily-life', 'academic', 'healthcare', 'housing', 'shopping', 'general'] as const).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setVocabCategory(cat)}
                    disabled={isGenerating}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      vocabCategory === cat
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {cat.replace('-', ' ')}
                  </button>
                ))}
              </div>
            </div>
          )}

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

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          {/* Info */}
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-700">
              <span className="font-semibold">Powered by Groq AI</span> - Your CELPIP exercise will be generated in seconds!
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
                'Generate Exercise'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CELPIPPage;
