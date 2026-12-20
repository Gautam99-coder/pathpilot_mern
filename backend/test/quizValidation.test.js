import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateGeneratedQuizQuestion,
  validateAndDeduplicateQuizQuestions,
  normalizeDifficulty
} from '../utils/quizValidation.js';

test('normalizeDifficulty handles case variations and invalid values', () => {
  assert.equal(normalizeDifficulty('easy'), 'Easy');
  assert.equal(normalizeDifficulty('HARD'), 'Hard');
  assert.equal(normalizeDifficulty('unknown', 'Easy'), 'Easy');
});

test('validateGeneratedQuizQuestion accepts valid 4-option MCQ with exact match', () => {
  const result = validateGeneratedQuizQuestion({
    question: 'Which document is required to file income tax returns in India?',
    options: ['PAN Card', 'Library Card', 'Bus Pass', 'Student ID'],
    correctAnswer: 'PAN Card',
    explanation: 'A Permanent Account Number (PAN) is used for tax filing.',
    difficulty: 'easy',
    topicTags: ['Taxation', 'Commerce', 'Taxation']
  });

  assert.equal(result.valid, true);
  assert.equal(result.question.correctAnswer, 'PAN Card');
  assert.equal(result.question.difficulty, 'Easy');
  assert.deepEqual(result.question.topicTags, ['Taxation', 'Commerce']);
  assert.equal(result.question.status, 'draft');
});

test('validateGeneratedQuizQuestion converts valid numeric index to exact option text', () => {
  const result = validateGeneratedQuizQuestion({
    question: 'Which organ produces insulin in the human body?',
    options: ['Heart', 'Pancreas', 'Kidney', 'Lungs'],
    correctAnswer: 1
  });

  assert.equal(result.valid, true);
  assert.equal(result.question.correctAnswer, 'Pancreas');
});

test('validateGeneratedQuizQuestion rejects duplicate options and mismatched answer', () => {
  const dupOpts = validateGeneratedQuizQuestion({
    question: 'Which HTTP status code means Not Found?',
    options: ['404', '404', '500', '200'],
    correctAnswer: '404'
  });
  assert.equal(dupOpts.valid, false);

  const badAns = validateGeneratedQuizQuestion({
    question: 'Which HTTP status code means Not Found?',
    options: ['400', '401', '404', '500'],
    correctAnswer: '403'
  });
  assert.equal(badAns.valid, false);
});

test('validateAndDeduplicateQuizQuestions removes duplicates within batch and existing set', () => {
  const batch = [
    {
      question: 'What is the primary function of hemoglobin?',
      options: ['Carry oxygen', 'Digest food', 'Pump blood', 'Store calcium'],
      correctAnswer: 'Carry oxygen'
    },
    {
      question: 'what is the primary function of hemoglobin',
      options: ['Carry oxygen', 'Digest food', 'Pump blood', 'Store calcium'],
      correctAnswer: 'Carry oxygen'
    },
    {
      question: 'Which branch of design focuses on user flows and wireframes?',
      options: ['UX Design', 'Carpentry', 'Welding', 'Tailoring'],
      correctAnswer: 'UX Design'
    },
    {
      question: 'Broken?',
      options: ['Only one'],
      correctAnswer: 'Only one'
    }
  ];

  const existing = [{ question: 'Which branch of design focuses on user flows and wireframes?' }];
  const res = validateAndDeduplicateQuizQuestions(batch, { existingQuestions: existing });

  assert.equal(res.valid.length, 1);
  assert.equal(res.duplicateCount, 2);
  assert.equal(res.invalidCount, 1);
});
