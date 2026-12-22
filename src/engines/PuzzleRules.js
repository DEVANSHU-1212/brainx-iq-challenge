/**
 * Pure, Phaser-free puzzle evaluation helpers for unit testing and PuzzleEngine.
 */

export function evaluateKeypadAnswer(puzzle, entered) {
  const clean = String(entered ?? '').trim();
  if (!clean) {
    return { correct: false, message: 'Enter a number first!' };
  }

  const accepted = Array.isArray(puzzle.answer)
    ? puzzle.answer.map((a) => String(a).trim())
    : [String(puzzle.answer).trim()];

  if (accepted.includes(clean)) {
    return { correct: true, message: '' };
  }

  const customMsg = puzzle.wrongResponses && puzzle.wrongResponses[clean];
  return {
    correct: false,
    message: customMsg || 'Wrong answer! Look closer at the puzzle.',
  };
}

export function evaluateObservationSelection(puzzle, selectedIds) {
  if (Array.isArray(puzzle.sequence) && puzzle.sequence.length > 0) {
    const idx = selectedIds.length - 1;
    const latest = selectedIds[idx];
    if (latest !== puzzle.sequence[idx]) {
      return { status: 'wrong', message: 'Wrong order! Check carefully.' };
    }
    if (selectedIds.length === puzzle.sequence.length) {
      return { status: 'complete' };
    }
    return { status: 'progress', count: selectedIds.length, total: puzzle.sequence.length };
  }

  const correctIds = (puzzle.items || []).filter((i) => i.correct).map((i) => i.id);
  const latest = selectedIds[selectedIds.length - 1];
  if (!correctIds.includes(latest)) {
    return { status: 'wrong', message: 'Not that one! Look closer.' };
  }
  const uniqueSelected = new Set(selectedIds);
  if (uniqueSelected.size >= correctIds.length) {
    return { status: 'complete' };
  }
  return { status: 'progress', count: uniqueSelected.size, total: correctIds.length };
}
