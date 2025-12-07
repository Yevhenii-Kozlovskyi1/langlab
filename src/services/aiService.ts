// AI Service for generating lessons using Groq API (free & fast!)

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

// Groq models (all free!)
// - llama-3.1-8b-instant: Fast, good for most tasks
// - llama-3.1-70b-versatile: More capable, balanced performance
// - llama-3.3-70b-versatile: Latest model, best quality
const DEFAULT_MODEL = 'llama-3.3-70b-versatile';

interface LessonGenerationRequest {
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  categories: string[];
  exerciseCount?: number;
}

async function callGroq(prompt: string, temperature = 0.7) {
  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GROQ_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: DEFAULT_MODEL,
      messages: [
        {
          role: 'system',
          content: 'You are an expert English teacher creating engaging and educational content. Always respond with valid JSON when requested.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature,
      max_tokens: 2048,
      top_p: 0.95
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Groq API error: ${error.error?.message || 'Unknown error'}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

export const generateLesson = async (request: LessonGenerationRequest) => {
  const prompt = `Create an engaging English lesson about "${request.topic}" for ${request.difficulty} level learners.

Include:
- A catchy title
- A brief description (2-3 sentences)
- ${request.exerciseCount || 5} exercises covering: ${request.categories.join(', ')}
- Mix of exercise types: multiple-choice, fill-in-the-blank, true/false

IMPORTANT: Respond ONLY with valid JSON, no markdown code blocks or extra text.

JSON structure:
{
  "title": "...",
  "description": "...",
  "exercises": [
    {
      "type": "multiple-choice" | "fill-in-blank" | "true-false",
      "category": "vocabulary" | "grammar" | "phrases" | "idioms" | "reading",
      "difficulty": "easy" | "medium" | "hard",
      "question": "...",
      "options": ["option1", "option2", "option3", "option4"],
      "correctAnswer": "...",
      "explanation": "..."
    }
  ]
}`;

  try {
    const generatedText = await callGroq(prompt, 0.7);

    // Extract JSON from markdown code blocks if present
    const jsonMatch = generatedText.match(/```json\s*([\s\S]*?)\s*```/) ||
                     generatedText.match(/```\s*([\s\S]*?)\s*```/) ||
                     generatedText.match(/\{[\s\S]*\}/);

    if (jsonMatch) {
      const jsonStr = jsonMatch[1] || jsonMatch[0];
      return JSON.parse(jsonStr.trim());
    }

    // Try parsing the entire response as JSON
    return JSON.parse(generatedText);
  } catch (error) {
    console.error('Error generating lesson:', error);
    throw error;
  }
};

export const generateQuote = async (): Promise<{ text: string; author: string }> => {
  try {
    // Use Quotable API (no API key required)
    const response = await fetch('https://api.quotable.io/random?tags=inspirational|education|success');

    if (!response.ok) {
      throw new Error('Failed to fetch quote');
    }

    const data = await response.json();
    return {
      text: data.content,
      author: data.author
    };
  } catch (error) {
    console.error('Error fetching quote:', error);
    // Fallback to hardcoded quotes if API fails
    return {
      text: 'The beautiful thing about learning is that no one can take it away from you.',
      author: 'B.B. King'
    };
  }
};

export const getWordDefinition = async (word: string) => {
  try {
    const response = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`
    );

    if (!response.ok) {
      throw new Error('Word not found');
    }

    const data = await response.json();
    return {
      word: data[0].word,
      phonetic: data[0].phonetic,
      meanings: data[0].meanings.map((m: any) => ({
        partOfSpeech: m.partOfSpeech,
        definition: m.definitions[0].definition,
        example: m.definitions[0].example
      }))
    };
  } catch (error) {
    console.error('Error fetching definition:', error);
    throw error;
  }
};

export const generateVocabularyExercise = async (level: string) => {
  const prompt = `Create a vocabulary exercise for ${level} English learners.

Include:
- 1 interesting word appropriate for ${level} level
- The definition
- 4 multiple choice options (1 correct, 3 plausible distractors)
- An example sentence using the word
- A brief explanation

IMPORTANT: Respond ONLY with valid JSON, no markdown or extra text.

{
  "word": "...",
  "question": "What does '[word]' mean?",
  "options": ["correct definition", "distractor 1", "distractor 2", "distractor 3"],
  "correctAnswer": "...",
  "explanation": "...",
  "exampleSentence": "..."
}`;

  try {
    const generatedText = await callGroq(prompt, 0.8);

    // Extract JSON
    const jsonMatch = generatedText.match(/```json\s*([\s\S]*?)\s*```/) ||
                     generatedText.match(/```\s*([\s\S]*?)\s*```/) ||
                     generatedText.match(/\{[\s\S]*\}/);

    if (jsonMatch) {
      const jsonStr = jsonMatch[1] || jsonMatch[0];
      return JSON.parse(jsonStr.trim());
    }

    return JSON.parse(generatedText);
  } catch (error) {
    console.error('Error generating exercise:', error);
    throw error;
  }
};

// New: Generate multiple daily lessons at once
export const generateDailyLessons = async (count = 3) => {
  const topics = [
    'Business Communication',
    'Travel English',
    'Academic Writing',
    'Casual Conversations',
    'Technical Vocabulary',
    'Creative Writing',
    'Job Interviews',
    'Social Media Language'
  ];

  const randomTopics = topics
    .sort(() => Math.random() - 0.5)
    .slice(0, count);

  const lessons = await Promise.all(
    randomTopics.map(topic =>
      generateLesson({
        topic,
        difficulty: ['easy', 'medium', 'hard'][Math.floor(Math.random() * 3)] as any,
        categories: ['vocabulary', 'grammar', 'phrases'],
        exerciseCount: 5
      })
    )
  );

  return lessons;
};

// New: AI-powered hint system for exercises
export const getExerciseHint = async (question: string, options: string[]) => {
  const prompt = `For this English learning question: "${question}"

Options: ${options.join(', ')}

Provide a helpful hint (1-2 sentences) without revealing the answer. Focus on teaching the concept.

Respond with just the hint text, no JSON or formatting.`;

  try {
    const hint = await callGroq(prompt, 0.6);
    return hint.replace(/^["']|["']$/g, '').trim(); // Remove quotes if present
  } catch (error) {
    console.error('Error generating hint:', error);
    return 'Try to think about the context and meaning of each word.';
  }
};

// ========== CELPIP-SPECIFIC AI GENERATION ==========

export const generateCELPIPReading = async (
  passageType: 'correspondence' | 'diagram' | 'information' | 'viewpoints',
  difficulty: 'easy' | 'medium' | 'hard'
) => {
  const typeDescriptions = {
    correspondence: 'an email or letter exchange (like workplace emails or personal correspondence)',
    diagram: 'a scenario with a schedule, map, or diagram that needs to be interpreted',
    information: 'an informational article or instruction document',
    viewpoints: 'an opinion piece or editorial with different perspectives'
  };

  const prompt = `Create a CELPIP-style reading comprehension passage about ${typeDescriptions[passageType]} for ${difficulty} level.

The passage should be realistic and similar to what appears in the actual CELPIP test.

Include:
- A realistic title
- A passage of 250-350 words (appropriate length for CELPIP)
- 4 comprehension questions with 4 multiple choice options each
- Clear correct answers and explanations

IMPORTANT: Respond ONLY with valid JSON, no markdown or extra text.

{
  "title": "...",
  "passageType": "${passageType}",
  "content": "...",
  "difficulty": "${difficulty}",
  "estimatedTime": 8,
  "questions": [
    {
      "id": "q1",
      "question": "...",
      "options": ["...", "...", "...", "..."],
      "correctAnswer": "...",
      "explanation": "..."
    }
  ]
}`;

  try {
    const generatedText = await callGroq(prompt, 0.7);

    const jsonMatch = generatedText.match(/```json\s*([\s\S]*?)\s*```/) ||
                     generatedText.match(/```\s*([\s\S]*?)\s*```/) ||
                     generatedText.match(/\{[\s\S]*\}/);

    if (jsonMatch) {
      const jsonStr = jsonMatch[1] || jsonMatch[0];
      return JSON.parse(jsonStr.trim());
    }

    return JSON.parse(generatedText);
  } catch (error) {
    console.error('Error generating CELPIP reading:', error);
    throw error;
  }
};

export const generateCELPIPWriting = async (
  taskType: 'email' | 'survey',
  difficulty: 'easy' | 'medium' | 'hard'
) => {
  const typeDescriptions = {
    email: 'writing an email (could be formal to a manager, semi-formal to a colleague, or informal to a friend)',
    survey: 'responding to a survey question with your opinion on a topic'
  };

  const prompt = `Create a CELPIP-style writing task for ${typeDescriptions[taskType]} at ${difficulty} level.

The task should be realistic and similar to actual CELPIP writing tasks.

Include:
- A clear prompt/scenario
- Context if needed
- Specific requirements (what to include in the response)
- Word limit (150-200 words for CELPIP)
- Evaluation criteria (content, coherence, vocabulary, grammar tips)
${taskType === 'email' ? '- A sample high-scoring response' : ''}

IMPORTANT: Respond ONLY with valid JSON, no markdown or extra text.

{
  "taskType": "${taskType}",
  "prompt": "...",
  "context": "...",
  "requirements": ["...", "...", "..."],
  "wordLimit": { "min": 150, "max": 200 },
  "estimatedTime": 27,
  "difficulty": "${difficulty}",
  ${taskType === 'email' ? '"sampleResponse": "...",' : ''}
  "evaluationCriteria": {
    "content": ["...", "..."],
    "coherence": ["...", "..."],
    "vocabulary": ["...", "...", "..."],
    "grammar": ["...", "..."]
  }
}`;

  try {
    const generatedText = await callGroq(prompt, 0.7);

    const jsonMatch = generatedText.match(/```json\s*([\s\S]*?)\s*```/) ||
                     generatedText.match(/```\s*([\s\S]*?)\s*```/) ||
                     generatedText.match(/\{[\s\S]*\}/);

    if (jsonMatch) {
      const jsonStr = jsonMatch[1] || jsonMatch[0];
      return JSON.parse(jsonStr.trim());
    }

    return JSON.parse(generatedText);
  } catch (error) {
    console.error('Error generating CELPIP writing:', error);
    throw error;
  }
};

export const generateCELPIPVocabulary = async (
  category: 'workplace' | 'daily-life' | 'academic' | 'healthcare' | 'housing' | 'shopping' | 'general',
  difficulty: 'easy' | 'medium' | 'hard',
  wordCount: number = 10
) => {
  const prompt = `Create ${wordCount} vocabulary words for CELPIP preparation focused on "${category}" at ${difficulty} level.

These should be words commonly used in Canadian English and relevant to the CELPIP test.

For each word include:
- The word
- Part of speech
- Clear definition
- Pronunciation (if notable)
- 2-3 example sentences showing usage
- 2-3 synonyms
- Antonyms if applicable
- Canadian English context (how it's specifically used in Canada, if relevant)

Also create 5 practice exercises using these words (multiple-choice and fill-in-blank).

IMPORTANT: Respond ONLY with valid JSON, no markdown or extra text.

{
  "category": "${category}",
  "totalWords": ${wordCount},
  "vocabularyItems": [
    {
      "id": "word1",
      "word": "...",
      "definition": "...",
      "pronunciation": "...",
      "partOfSpeech": "...",
      "exampleSentences": ["...", "..."],
      "synonyms": ["...", "..."],
      "antonyms": ["..."],
      "canadianContext": "...",
      "difficulty": "${difficulty}",
      "category": "${category}"
    }
  ],
  "exercises": [
    {
      "type": "multiple-choice" | "fill-in-blank",
      "category": "celpip-vocabulary",
      "difficulty": "${difficulty}",
      "question": "...",
      "options": ["...", "...", "...", "..."],
      "correctAnswer": "...",
      "explanation": "..."
    }
  ]
}`;

  try {
    const generatedText = await callGroq(prompt, 0.7);

    const jsonMatch = generatedText.match(/```json\s*([\s\S]*?)\s*```/) ||
                     generatedText.match(/```\s*([\s\S]*?)\s*```/) ||
                     generatedText.match(/\{[\s\S]*\}/);

    if (jsonMatch) {
      const jsonStr = jsonMatch[1] || jsonMatch[0];
      return JSON.parse(jsonStr.trim());
    }

    return JSON.parse(generatedText);
  } catch (error) {
    console.error('Error generating CELPIP vocabulary:', error);
    throw error;
  }
};

export const generateCELPIPListening = async (
  listeningType: 'problem-solving' | 'daily-life' | 'discussion' | 'viewpoints' | 'predictions',
  difficulty: 'easy' | 'medium' | 'hard'
) => {
  const typeDescriptions = {
    'problem-solving': 'a conversation where people discuss and solve a problem',
    'daily-life': 'an everyday conversation (at a store, bank, or casual setting)',
    'discussion': 'a discussion between 2-3 people on a topic',
    'viewpoints': 'people expressing different viewpoints on an issue',
    'predictions': 'a conversation making predictions or discussing future plans'
  };

  const prompt = `Create a CELPIP-style listening exercise about ${typeDescriptions[listeningType]} for ${difficulty} level.

Create a realistic dialogue/conversation (200-300 words) that would be read aloud in the CELPIP test.

Include:
- A title for the listening task
- The complete audio text (dialogue with speaker labels)
- 5 comprehension questions with 4 multiple choice options each
- Explanations for correct answers

IMPORTANT: Respond ONLY with valid JSON, no markdown or extra text.

{
  "title": "...",
  "listeningType": "${listeningType}",
  "audioText": "Speaker 1: ...\\nSpeaker 2: ...\\n...",
  "difficulty": "${difficulty}",
  "estimatedTime": 6,
  "playbackSpeed": 1.0,
  "questions": [
    {
      "id": "q1",
      "question": "...",
      "options": ["...", "...", "...", "..."],
      "correctAnswer": "...",
      "explanation": "...",
      "timestamp": 0
    }
  ]
}`;

  try {
    const generatedText = await callGroq(prompt, 0.7);

    const jsonMatch = generatedText.match(/```json\s*([\s\S]*?)\s*```/) ||
                     generatedText.match(/```\s*([\s\S]*?)\s*```/) ||
                     generatedText.match(/\{[\s\S]*\}/);

    if (jsonMatch) {
      const jsonStr = jsonMatch[1] || jsonMatch[0];
      return JSON.parse(jsonStr.trim());
    }

    return JSON.parse(generatedText);
  } catch (error) {
    console.error('Error generating CELPIP listening:', error);
    throw error;
  }
};
