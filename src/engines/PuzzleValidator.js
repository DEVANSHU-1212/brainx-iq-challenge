export const VALID_CATEGORIES = ['logic', 'tricky', 'math', 'hidden', 'observation'];
export const VALID_DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
export const VALID_TYPES = [
  'drag_puzzle',
  'keypad_trick',
  'hidden_find',
  'observation_pick',
  'multi_tap',
  'choice_trick',
];

/**
 * Validates a single puzzle definition object for completeness and playability.
 * @param {object} puzzle
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validatePuzzleSchema(puzzle) {
  const errors = [];
  if (!puzzle || typeof puzzle !== 'object') {
    return { valid: false, errors: ['Puzzle must be an object'] };
  }

  if (puzzle.id === undefined || puzzle.id === null) errors.push('Missing puzzle id');
  if (!VALID_CATEGORIES.includes(puzzle.category)) {
    errors.push(`Invalid category "${puzzle.category}" for puzzle ${puzzle.id}`);
  }
  if (!VALID_DIFFICULTIES.includes(puzzle.difficulty)) {
    errors.push(`Invalid difficulty "${puzzle.difficulty}" for puzzle ${puzzle.id}`);
  }
  if (!VALID_TYPES.includes(puzzle.type)) {
    errors.push(`Invalid type "${puzzle.type}" for puzzle ${puzzle.id}`);
  }
  if (typeof puzzle.question !== 'string' || puzzle.question.trim().length < 4) {
    errors.push(`Missing/short question for puzzle ${puzzle.id}`);
  }
  if (typeof puzzle.hint !== 'string' || puzzle.hint.trim().length < 4) {
    errors.push(`Missing/short hint for puzzle ${puzzle.id}`);
  }
  if (typeof puzzle.explanation !== 'string' || puzzle.explanation.trim().length < 4) {
    errors.push(`Missing/short explanation for puzzle ${puzzle.id}`);
  }

  if (puzzle.type === 'keypad_trick') {
    if (puzzle.answer === undefined || puzzle.answer === null || String(puzzle.answer).trim() === '') {
      errors.push(`keypad_trick puzzle ${puzzle.id} requires a non-empty answer`);
    }
  } else if (puzzle.type === 'choice_trick') {
    if (!Array.isArray(puzzle.options) || puzzle.options.length < 2) {
      errors.push(`choice_trick puzzle ${puzzle.id} requires >= 2 options`);
    } else if (!puzzle.options.some((o) => o.correct === true) && !puzzle.secretTarget) {
      errors.push(`choice_trick puzzle ${puzzle.id} must have a correct option or secretTarget`);
    }
  } else if (puzzle.type === 'observation_pick') {
    if (!Array.isArray(puzzle.items) || puzzle.items.length < 2) {
      errors.push(`observation_pick puzzle ${puzzle.id} requires items array`);
    }
    const hasCorrect = Array.isArray(puzzle.items) && puzzle.items.some((i) => i.correct);
    const hasSequence = Array.isArray(puzzle.sequence) && puzzle.sequence.length >= 2;
    if (!hasCorrect && !hasSequence) {
      errors.push(`observation_pick puzzle ${puzzle.id} requires correct item(s) or sequence`);
    }
  } else if (puzzle.type === 'hidden_find') {
    if (!Array.isArray(puzzle.targets) || puzzle.targets.length < 1) {
      errors.push(`hidden_find puzzle ${puzzle.id} requires >= 1 target`);
    }
  } else if (puzzle.type === 'multi_tap') {
    if (!puzzle.target || typeof puzzle.requiredTaps !== 'number' || puzzle.requiredTaps < 2) {
      errors.push(`multi_tap puzzle ${puzzle.id} requires target and requiredTaps >= 2`);
    }
  } else if (puzzle.type === 'drag_puzzle') {
    if (typeof puzzle.setup !== 'function' && !puzzle.preset) {
      errors.push(`drag_puzzle puzzle ${puzzle.id} requires a preset or setup function`);
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Validates an array of campaign puzzles to prevent duplicates and invalid entries.
 * @param {Array<object>} puzzles
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validatePuzzleSet(puzzles) {
  const errors = [];
  const seenIds = new Set();
  const seenQuestions = new Set();

  for (const puzzle of puzzles) {
    const res = validatePuzzleSchema(puzzle);
    if (!res.valid) {
      errors.push(...res.errors);
    }

    if (seenIds.has(puzzle.id)) {
      errors.push(`Duplicate puzzle id: ${puzzle.id}`);
    }
    seenIds.add(puzzle.id);

    const qNorm = String(puzzle.question || '')
      .trim()
      .toLowerCase();
    if (qNorm && seenQuestions.has(qNorm)) {
      errors.push(`Duplicate question on puzzle ${puzzle.id}: "${puzzle.question}"`);
    }
    seenQuestions.add(qNorm);
  }

  return { valid: errors.length === 0, errors };
}
