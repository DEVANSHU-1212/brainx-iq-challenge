import test from 'node:test';
import assert from 'node:assert/strict';
import { CAMPAIGN_PUZZLES, DAILY_PUZZLE } from '../src/data/puzzles.js';
import { evaluateKeypadAnswer, evaluateObservationSelection } from '../src/engines/PuzzleRules.js';
import { validatePuzzleSchema, validatePuzzleSet } from '../src/engines/PuzzleValidator.js';

test('QA Audit: all 50 levels are solvable via pure rule checks and within mobile bounds', () => {
  const setCheck = validatePuzzleSet(CAMPAIGN_PUZZLES);
  assert.equal(setCheck.valid, true, setCheck.errors.join('; '));
  assert.equal(validatePuzzleSchema(DAILY_PUZZLE).valid, true);

  for (const puzzle of [...CAMPAIGN_PUZZLES, DAILY_PUZZLE]) {
    if (puzzle.id !== 'daily') {
      const idxInCat = (puzzle.id - 1) % 10;
      const expectedDiff = idxInCat < 4 ? 'Easy' : idxInCat < 8 ? 'Medium' : 'Hard';
      assert.equal(
        puzzle.difficulty,
        expectedDiff,
        `Level ${puzzle.id} difficulty (${puzzle.difficulty}) does not match LevelSelect (${expectedDiff})`
      );
    }

    if (puzzle.type === 'keypad_trick') {
      const ans = Array.isArray(puzzle.answer) ? puzzle.answer[0] : puzzle.answer;
      assert.equal(
        evaluateKeypadAnswer(puzzle, String(ans)).correct,
        true,
        `Keypad puzzle ${puzzle.id} failed self-check with answer ${ans}`
      );
    } else if (puzzle.type === 'observation_pick') {
      if (Array.isArray(puzzle.sequence)) {
        const res = evaluateObservationSelection(puzzle, puzzle.sequence);
        assert.equal(res.status, 'complete', `Sequence puzzle ${puzzle.id} failed self-check`);
      } else {
        const correctIds = puzzle.items.filter((i) => i.correct).map((i) => i.id);
        assert.ok(correctIds.length >= 1, `Observation puzzle ${puzzle.id} has no correct items`);
        const res = evaluateObservationSelection(puzzle, correctIds);
        assert.equal(res.status, 'complete', `Multi-pick puzzle ${puzzle.id} failed self-check`);
      }
    } else if (puzzle.type === 'hidden_find') {
      for (const t of puzzle.targets) {
        assert.ok(t.x >= 46 && t.x <= 344, `Hidden target x out of bounds on level ${puzzle.id}: ${t.x}`);
        assert.ok(t.y >= 130 && t.y <= 685, `Hidden target y out of bounds on level ${puzzle.id}: ${t.y}`);
      }
    } else if (puzzle.type === 'choice_trick') {
      assert.ok(
        puzzle.options.some((o) => o.correct) || Boolean(puzzle.secretTarget),
        `Choice puzzle ${puzzle.id} has no winning option`
      );
    } else if (puzzle.type === 'multi_tap') {
      assert.ok(puzzle.requiredTaps >= 2, `Multi-tap puzzle ${puzzle.id} should require >= 2 taps`);
    } else if (puzzle.type === 'drag_puzzle') {
      assert.equal(typeof puzzle.setup, 'function', `Drag puzzle ${puzzle.id} missing setup()`);
    }
  }
});
