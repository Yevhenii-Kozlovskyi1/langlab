# LangLab - Daily English Learning Application

An engaging and interactive web application for daily English learning, built with React, TypeScript, and Tailwind CSS.

## Features

### Learning System
- **Daily Lessons**: Fresh content covering vocabulary, grammar, phrases, idioms, and reading comprehension
- **Interactive Exercises**: Multiple choice, fill-in-the-blank, and true/false questions
- **Instant Feedback**: Get explanations for correct and incorrect answers
- **Progressive Difficulty**: Easy, medium, and hard difficulty levels

### Gamification & Motivation
- **Streak Tracking**: Build daily learning habits with streak counters
- **Points System**: Earn 10 points for correct answers, 2 for attempts
- **Achievement Badges**: Unlock 10+ achievements as you progress
- **Motivational Quotes**: Inspiring quotes from famous thinkers
- **Encouraging Messages**: Positive reinforcement throughout your journey

### Progress Tracking
- **Statistics Dashboard**: Track lessons completed, accuracy rate, and total points
- **Achievement Gallery**: View unlocked and locked achievements
- **Recent Activity**: Review your recent exercise attempts
- **Longest Streak**: Keep track of your best performance

## Getting Started

### Prerequisites
- Node.js 20.9+ (or upgrade to 20.19+ for optimal performance)
- npm

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:5173/`

### Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

## Project Structure

```
langlab/
├── src/
│   ├── components/        # Reusable UI components
│   │   ├── AchievementNotification.tsx
│   │   └── ExerciseCard.tsx
│   ├── pages/            # Page components
│   │   ├── HomePage.tsx
│   │   ├── LessonPage.tsx
│   │   └── ProgressPage.tsx
│   ├── data/             # Lesson content and achievements
│   │   ├── lessons.ts
│   │   ├── achievements.ts
│   │   └── quotes.ts
│   ├── types/            # TypeScript type definitions
│   │   └── index.ts
│   ├── utils/            # Utility functions
│   │   └── storage.ts
│   ├── hooks/            # Custom React hooks
│   │   └── useProgress.ts
│   ├── App.tsx           # Main application component
│   └── index.css         # Global styles with Tailwind
└── package.json
```

## Lesson Categories

- **Vocabulary**: Learn new words and their meanings
- **Grammar**: Master English grammar rules
- **Phrases**: Common expressions for daily conversations
- **Idioms**: Colorful English idioms and their origins
- **Reading**: Comprehension and advanced vocabulary

## Achievements

Unlock achievements by:
- Completing your first lesson
- Building 3, 7, 14, and 30-day streaks
- Getting perfect scores
- Completing 10+ lessons
- Achieving 90%+ accuracy
- And more!

## Local Storage

User progress is automatically saved to your browser's local storage, including:
- Streak information
- Completed lessons
- Exercise results
- Achievement unlocks
- Total points

## Future Enhancements

The project is designed to be easily extensible. Future features could include:
- More lesson content
- Pronunciation exercises
- Writing practice
- Social features (leaderboards, challenges)
- Spaced repetition system
- Custom learning paths
- Backend integration for multi-device sync

## Technologies Used

- **React 19** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Local Storage API** - Client-side data persistence

## Contributing

This is a learning project. Feel free to fork and extend it with your own features!

## License

This project is open source and available for educational purposes.
