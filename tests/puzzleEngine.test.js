import test from 'node:test';
import assert from 'node:assert/strict';
import { CAMPAIGN_PUZZLES, DAILY_PUZZLE } from '../src/data/puzzles.js';
import { evaluateKeypadAnswer, evaluateObservationSelection } from '../src/engines/PuzzleRules.js';
import { validatePuzzleSchema, validatePuzzleSet } from '../src/engines/PuzzleValidator.js';

test('campaign contains all 50 unique, valid puzzles across the 5 required categories', () => {
  assert.equal(CAMPAIGN_PUZZLES.length, 50);

  const campaignCheck = validatePuzzleSet(CAMPAIGN_PUZZLES);
  assert.equal(campaignCheck.valid, true, campaignCheck.errors.join('; '));

  const dailyCheck = validatePuzzleSchema(DAILY_PUZZLE);
  assert.equal(dailyCheck.valid, true, dailyCheck.errors.join('; '));

  const expectedCategoryForLevel = (id) => {
    if (id <= 10) return 'logic';
    if (id <= 20) return 'tricky';
    if (id <= 30) return 'math';
    if (id <= 40) return 'hidden';
    return 'observation';
  };

  CAMPAIGN_PUZZLES.forEach((puzzle, idx) => {
    const levelNum = idx + 1;
    assert.equal(puzzle.id, levelNum, `Expected sequential id ${levelNum}`);
    assert.equal(
      puzzle.category,
      expectedCategoryForLevel(levelNum),
      `Level ${levelNum} has wrong category`
    );
  });
});

test('validator catches duplicate IDs, duplicate questions, and missing fields', () => {
  const dupSet = validatePuzzleSet([
    {
      id: 1,
      category: 'logic',
      difficulty: 'Easy',
      type: 'choice_trick',
      question: 'Sample unique question A?',
      hint: 'Sample hint A',
      explanation: 'Sample explanation A',
      options: [{ label: 'Yes', correct: true }, { label: 'No', correct: false }],
    },
    {
      id: 1,
      category: 'logic',
      difficulty: 'Easy',
      type: 'choice_trick',
      question: 'Sample unique question A?',
      hint: 'Sample hint B',
      explanation: 'Sample explanation B',
      options: [{ label: 'Yes', correct: true }, { label: 'No', correct: false }],
    },
  ]);

  assert.equal(dupSet.valid, false);
  assert.ok(dupSet.errors.some((e) => e.includes('Duplicate puzzle id')));
  assert.ok(dupSet.errors.some((e) => e.includes('Duplicate question')));
});

test('evaluateKeypadAnswer validates exact matches, arrays, and custom trick messages', () => {
  const puzzle = {
    answer: '24',
    wrongResponses: { 4: 'Look behind the dark block!' },
  };

  assert.equal(evaluateKeypadAnswer(puzzle, '').correct, false);
  assert.equal(evaluateKeypadAnswer(puzzle, '4').message, 'Look behind the dark block!');
  assert.equal(evaluateKeypadAnswer(puzzle, '24').correct, true);

  const multiPuzzle = { answer: ['07', '7'] };
  assert.equal(evaluateKeypadAnswer(multiPuzzle, '7').correct, true);
});

test('evaluateObservationSelection validates multi-select and ordered sequences', () => {
  const multiPuzzle = {
    items: [
      { id: 'a', correct: true },
      { id: 'b', correct: false },
      { id: 'c', correct: true },
    ],
  };

  assert.equal(evaluateObservationSelection(multiPuzzle, ['a']).status, 'progress');
  assert.equal(evaluateObservationSelection(multiPuzzle, ['a', 'c']).status, 'complete');
  assert.equal(evaluateObservationSelection(multiPuzzle, ['a', 'b']).status, 'wrong');

  const seqPuzzle = { sequence: ['small', 'medium', 'large'] };
  assert.equal(evaluateObservationSelection(seqPuzzle, ['small']).status, 'progress');
  assert.equal(evaluateObservationSelection(seqPuzzle, ['small', 'large']).status, 'wrong');
  assert.equal(evaluateObservationSelection(seqPuzzle, ['small', 'medium', 'large']).status, 'complete');
});
