import { useState, useEffect } from 'react';
import type { WritingTask as WritingTaskType, WritingSubmission } from '../types/index.ts';

interface WritingTaskProps {
  task: WritingTaskType;
  onComplete: (submission: WritingSubmission) => void;
  onNext?: () => void;
}

const WritingTask = ({ task, onComplete, onNext }: WritingTaskProps) => {
  const [userResponse, setUserResponse] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showSample, setShowSample] = useState(false);
  const [showCriteria, setShowCriteria] = useState(false);
  const [timeStarted] = useState(Date.now());

  const wordCount = userResponse.trim().split(/\s+/).filter(word => word.length > 0).length;
  const isWithinLimit = wordCount >= task.wordLimit.min && wordCount <= task.wordLimit.max;
  const isBelowMin = wordCount < task.wordLimit.min;
  const isAboveMax = wordCount > task.wordLimit.max;

  useEffect(() => {
    setUserResponse('');
    setIsSubmitted(false);
    setShowSample(false);
    setShowCriteria(false);
  }, [task.id]);

  const handleSubmit = () => {
    const submission: WritingSubmission = {
      taskId: task.id,
      userResponse,
      wordCount,
      submittedAt: new Date().toISOString()
    };

    setIsSubmitted(true);
    onComplete(submission);
  };

  const getTaskTypeIcon = (taskType: string) => {
    return taskType === 'email' ? '📧' : '📝';
  };

  const getTaskTypeColor = (taskType: string) => {
    return taskType === 'email'
      ? 'bg-blue-100 text-blue-700'
      : 'bg-purple-100 text-purple-700';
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
    <div className="space-y-6">
      {/* Header */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getTaskTypeColor(task.taskType)}`}>
              {getTaskTypeIcon(task.taskType)} {task.taskType === 'email' ? 'Email Writing' : 'Survey Response'}
            </span>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getDifficultyColor(task.difficulty)}`}>
              {task.difficulty}
            </span>
            <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
              ⏱️ ~{task.estimatedTime} min
            </span>
          </div>

          {!isSubmitted && (
            <button
              onClick={() => setShowCriteria(!showCriteria)}
              className="btn-secondary text-sm"
            >
              {showCriteria ? 'Hide Tips' : 'Show Tips'}
            </button>
          )}
        </div>

        <h2 className="text-2xl font-bold text-gray-800 mb-4">Writing Task</h2>

        {/* Word Count Display */}
        <div className="flex items-center space-x-4 text-sm">
          <span className="font-medium text-gray-600">Word Count:</span>
          <span
            className={`font-bold ${
              isWithinLimit
                ? 'text-green-600'
                : isBelowMin
                ? 'text-orange-600'
                : 'text-red-600'
            }`}
          >
            {wordCount} / {task.wordLimit.min}-{task.wordLimit.max}
          </span>
          {isBelowMin && (
            <span className="text-xs text-orange-600">
              (Need {task.wordLimit.min - wordCount} more words)
            </span>
          )}
          {isAboveMax && (
            <span className="text-xs text-red-600">
              (Exceeds by {wordCount - task.wordLimit.max} words)
            </span>
          )}
        </div>
      </div>

      {/* Evaluation Criteria (Tips) */}
      {showCriteria && !isSubmitted && (
        <div className="card bg-indigo-50 border-2 border-indigo-200">
          <h3 className="text-lg font-semibold text-indigo-800 mb-3 flex items-center space-x-2">
            <span>💡</span>
            <span>Writing Tips & Criteria</span>
          </h3>

          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-indigo-700 mb-2">Content to Include:</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-indigo-600">
                {task.evaluationCriteria.content.map((point, idx) => (
                  <li key={idx}>{point}</li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-indigo-700 mb-2">Organization:</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-indigo-600">
                {task.evaluationCriteria.coherence.map((point, idx) => (
                  <li key={idx}>{point}</li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-indigo-700 mb-2">Suggested Vocabulary:</h4>
              <div className="flex flex-wrap gap-2">
                {task.evaluationCriteria.vocabulary.map((word, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs"
                  >
                    {word}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-indigo-700 mb-2">Grammar Focus:</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-indigo-600">
                {task.evaluationCriteria.grammar.map((point, idx) => (
                  <li key={idx}>{point}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Task Prompt */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Task Prompt</h3>

        {task.context && (
          <div className="mb-4 p-4 bg-gray-50 border-l-4 border-primary-500 rounded">
            <p className="text-sm font-medium text-gray-600 mb-1">Context:</p>
            <p className="text-gray-700">{task.context}</p>
          </div>
        )}

        <p className="text-gray-700 mb-4 text-lg leading-relaxed">{task.prompt}</p>

        <div className="mb-4">
          <h4 className="font-semibold text-gray-700 mb-2">Your response should include:</h4>
          <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
            {task.requirements.map((req, idx) => (
              <li key={idx}>{req}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Writing Area */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Your Response</h3>

        <textarea
          value={userResponse}
          onChange={(e) => !isSubmitted && setUserResponse(e.target.value)}
          disabled={isSubmitted}
          placeholder={
            task.taskType === 'email'
              ? 'Start writing your email here...\n\nDear [Name],\n\n'
              : 'Start writing your survey response here...'
          }
          className={`w-full p-4 rounded-lg border-2 text-base leading-relaxed font-mono resize-none ${
            isSubmitted
              ? 'border-gray-300 bg-gray-50 text-gray-700'
              : 'border-gray-300 focus:border-primary-500 focus:outline-none'
          }`}
          rows={15}
        />

        <div className="mt-2 text-xs text-gray-500">
          Tip: In CELPIP, you'll type your response in a simple text box similar to this.
        </div>
      </div>

      {/* Action Buttons */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            {task.sampleResponse && (
              <button
                onClick={() => setShowSample(!showSample)}
                className="btn-secondary text-sm"
                disabled={!isSubmitted}
              >
                {showSample ? 'Hide Sample Answer' : 'View Sample Answer'}
              </button>
            )}
          </div>

          <div className="flex space-x-3">
            {!isSubmitted ? (
              <button
                onClick={handleSubmit}
                disabled={!isWithinLimit || wordCount === 0}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Submit Response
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

      {/* Sample Response */}
      {isSubmitted && showSample && task.sampleResponse && (
        <div className="card bg-green-50 border-2 border-green-200">
          <h3 className="text-lg font-semibold text-green-800 mb-3 flex items-center space-x-2">
            <span>✅</span>
            <span>Sample High-Scoring Response</span>
          </h3>
          <div className="prose prose-sm max-w-none">
            <div className="whitespace-pre-wrap text-gray-700 leading-relaxed font-mono text-sm">
              {task.sampleResponse}
            </div>
          </div>
          <div className="mt-4 p-3 bg-green-100 rounded-lg">
            <p className="text-sm text-green-700">
              <strong>Note:</strong> Compare your response with this sample. Look for differences
              in structure, vocabulary, and grammar. Use this as a learning opportunity!
            </p>
          </div>
        </div>
      )}

      {/* Submission Confirmation */}
      {isSubmitted && (
        <div className="card bg-blue-50 border-2 border-blue-200">
          <div className="flex items-start space-x-3">
            <span className="text-3xl">🎉</span>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                Response Submitted!
              </h3>
              <p className="text-gray-700 mb-2">
                You wrote {wordCount} words for this task.
              </p>
              <p className="text-blue-700 text-sm">
                In the actual CELPIP test, your response would be evaluated by trained raters
                based on content, coherence, vocabulary, and grammar. Keep practicing to improve!
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WritingTask;
