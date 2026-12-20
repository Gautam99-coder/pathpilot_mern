const VALID_DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

export const normalizeTextKey = (value) =>
  typeof value === 'string'
    ? value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
    : '';

export const normalizeDifficulty = (value, fallback = 'Medium') => {
  if (typeof value !== 'string') return fallback;
  const lower = value.trim().toLowerCase();
  if (lower === 'easy') return 'Easy';
  if (lower === 'medium') return 'Medium';
  if (lower === 'hard') return 'Hard';
  return VALID_DIFFICULTIES.includes(fallback) ? fallback : 'Medium';
};

/**
 * Validate and normalize a single AI-generated MCQ question.
 * Returns { valid: true, question } or { valid: false, errors: string[] }.
 */
export const validateGeneratedQuizQuestion = (raw, fallbackDifficulty = 'Medium') => {
  const errors = [];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { valid: false, errors: ['Question must be an object.'] };
  }

  const questionText = typeof raw.question === 'string' ? raw.question.trim() : '';
  if (questionText.length < 8) {
    errors.push('Question text must be at least 8 characters.');
  }

  if (!Array.isArray(raw.options) || raw.options.length !== 4) {
    errors.push('Question must have exactly 4 options.');
    return { valid: false, errors };
  }

  const options = raw.options.map((opt) => (typeof opt === 'string' ? opt.trim() : ''));
  if (options.some((opt) => !opt)) {
    errors.push('All 4 options must be non-empty strings.');
  }

  const uniqueOptionKeys = new Set(options.map((opt) => opt.toLowerCase()));
  if (uniqueOptionKeys.size !== options.length) {
    errors.push('All 4 options must be distinct.');
  }

  let correctAnswer = '';
  if (Number.isInteger(raw.correctAnswer) && raw.correctAnswer >= 0 && raw.correctAnswer < options.length) {
    correctAnswer = options[raw.correctAnswer];
  } else if (typeof raw.correctAnswer === 'string') {
    const trimmed = raw.correctAnswer.trim();
    const exactMatch = options.find((opt) => opt === trimmed);
    const caseMatch = options.find((opt) => opt.toLowerCase() === trimmed.toLowerCase());
    correctAnswer = exactMatch || caseMatch || '';
  }

  if (!correctAnswer || !options.includes(correctAnswer)) {
    errors.push('correctAnswer must match one of the 4 option strings exactly.');
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  const explanation = typeof raw.explanation === 'string' ? raw.explanation.trim() : '';
  const difficulty = normalizeDifficulty(raw.difficulty, fallbackDifficulty);
  const topicTags = Array.isArray(raw.topicTags)
    ? [...new Set(raw.topicTags.map((t) => (typeof t === 'string' ? t.trim() : '')).filter(Boolean))].slice(0, 6)
    : [];

  return {
    valid: true,
    question: {
      question: questionText,
      options,
      correctAnswer,
      explanation,
      difficulty,
      topicTags,
      status: raw.status === 'approved' || raw.status === 'rejected' ? raw.status : 'draft'
    }
  };
};

/**
 * Validate an array of AI-generated questions, removing invalid entries and duplicates
 * (both within the batch and against existingQuestions).
 */
export const validateAndDeduplicateQuizQuestions = (
  rawQuestions,
  { existingQuestions = [], fallbackDifficulty = 'Medium' } = {}
) => {
  if (!Array.isArray(rawQuestions)) {
    return { valid: [], invalidCount: 1, duplicateCount: 0, errors: ['Questions payload must be an array.'] };
  }

  const seenKeys = new Set(
    existingQuestions
      .map((q) => normalizeTextKey(typeof q === 'string' ? q : q?.question))
      .filter(Boolean)
  );

  const valid = [];
  const errors = [];
  let invalidCount = 0;
  let duplicateCount = 0;

  rawQuestions.forEach((raw, index) => {
    const result = validateGeneratedQuizQuestion(raw, fallbackDifficulty);
    if (!result.valid) {
      invalidCount += 1;
      errors.push(`Question ${index + 1}: ${result.errors.join(' ')}`);
      return;
    }

    const key = normalizeTextKey(result.question.question);
    if (seenKeys.has(key)) {
      duplicateCount += 1;
      return;
    }

    seenKeys.add(key);
    valid.push(result.question);
  });

  return { valid, invalidCount, duplicateCount, errors };
};
